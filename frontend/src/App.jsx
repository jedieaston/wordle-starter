import { useState, useEffect, useEffectEvent, useRef } from 'react';
import { createGame, getGame, submitGuess } from './api.js';
import Keyboard from './Keyboard.jsx';
import Guess from './Guess.jsx';
import Settings from './Settings.jsx';
import { readSettings } from './settings.js';
import './App.css';

const GAME_ID_KEY = 'wordle-game-id';
const FEEDBACK_COLORS = { Green: '#86c98a', Yellow: '#f2d675', Grey: '#c4c4c4' };

function App() {
  const [wordLength, setWordLength] = useState(5);
  const [gameId, setGameId] = useState(null);
  const [game, setGame] = useState(null);
  const [guess, setGuess] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [settings, setSettings] = useState(readSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let cancelled = false;
    async function restoreGame() {
      try {
        const savedId = sessionStorage.getItem(GAME_ID_KEY);
        if (savedId === null) return;
        const id = Number(savedId);
        if (!Number.isSafeInteger(id) || id < 1) {
          sessionStorage.removeItem(GAME_ID_KEY);
          return;
        }
        const state = await getGame(id);
        if (!cancelled) {
          setGameId(id);
          setGame(state);
          setWordLength(state.word_length);
        }
      } catch (error) {
        if (!cancelled) setError(`Could not resume game: ${error.message}`);
      } finally {
        if (!cancelled) setBusy(false);
      }
    }
    restoreGame();
    return () => {
      cancelled = true;
    };
  }, []);

  async function startGame(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { id } = await createGame(wordLength);
      sessionStorage.setItem(GAME_ID_KEY, String(id));
      setGameId(id);
      setGame(null);
      setGuess('');
      setGame(await getGame(id));
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const gameOver = game && (game.status !== 'in_progress' || game.guesses_remaining <= 0);

  function addLetter(letter) {
    if (busy || settingsOpen || !game || gameOver || submitting.current) return;
    const normalized = letter.toLowerCase();
    if (!/^[a-z]$/.test(normalized) || guess.length >= game.word_length) return;
    const nextGuess = guess + normalized;
    setGuess(nextGuess);
    if (settings.autosubmitOnFilled && nextGuess.length === game.word_length) {
      makeGuess(undefined, nextGuess);
    }
  }

  function deleteLetter() {
    if (busy || !game || gameOver || submitting.current) return;
    setGuess((current) => current.slice(0, -1));
  }

  async function makeGuess(event, wordToSubmit = guess) {
    event?.preventDefault();
    if (busy || settingsOpen || submitting.current || !game || gameOver || wordToSubmit.length !== game.word_length) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const word = wordToSubmit.trim().toLowerCase();
      const result = await submitGuess(gameId, word);
      // Keep the successful result even if fetching the updated state fails.
      setGame((current) => ({
        ...current,
        guesses: { ...current.guesses, [word]: result.letter_breakdown },
        guesses_remaining: result.guesses_remaining,
        status: result.correct ? 'won' : result.guesses_remaining <= 0 ? 'lost' : 'in_progress',
      }));
      setGuess('');
      const state = await getGame(gameId);
      setGame({ ...state, status: result.correct ? 'won' : state.status });
    } catch (error) {
      setError(error.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const handleKeyDown = useEffectEvent((event) => {
    if (settingsOpen || busy || !game || gameOver || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [data-new-game]'))) return;

    if (/^[a-z]$/i.test(event.key)) {
      event.preventDefault();
      addLetter(event.key);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      deleteLetter();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) makeGuess();
    }
  });

  useEffect(() => {
    const onKeyDown = (event) => handleKeyDown(event);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main>
      <h1>Wordle!</h1>

      {settingsOpen && <Settings settings={settings} onSave={setSettings} onClose={() => setSettingsOpen(false)} />}
      <form onSubmit={startGame} data-new-game>
        <label htmlFor="word-length">Letters</label>
        <select id="word-length" value={wordLength} disabled={busy} onChange={(event) => setWordLength(Number(event.target.value))}>
          {[5, 6, 7, 8].map((length) => (
            <option key={length} value={length}>
              {length}
            </option>
          ))}
        </select>
        <button disabled={busy}>New game</button>
      </form>
      {busy && <p role="status">Loading…</p>}
      {error && <p role="alert">{error}</p>}
      {game && (
        <section aria-label="Current game">
          <p>
            Game {gameId} · {game.word_length} letters
          </p>
          {game.status === 'in_progress' ? (
            <p role="status">Guesses remaining: {game.guesses_remaining}</p>
          ) : (
            <p role="status">
              You've {game.status === 'won' ? <span className="success">won!</span> : <span className="failure">lost.</span>} The word was{' '}
              {game.word}.
            </p>
          )}
          <div className="controls">
            <div
              style={{
                display: 'grid',
                gap: '0.5rem',
                marginBottom: '0.75rem',
                width: '100%',
                maxWidth: `${game.word_length * 3.25}rem`,
              }}
            >
              {Object.entries(game.guesses).map(([word, feedback]) => (
                <Guess key={word} word={word} colors={feedback.map((color) => FEEDBACK_COLORS[color])} />
              ))}
              {!gameOver && (
                <div aria-live="polite">
                  <Guess word={guess} wordLength={game.word_length} />
                </div>
              )}
            </div>
            <Keyboard
              disabledLetters={busy || gameOver || guess.length >= game.word_length ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'] : []}
              greyLetters={game.dead_letters}
              onLetterClick={addLetter}
            />
            <form onSubmit={makeGuess}>
              <button type="button" onClick={deleteLetter} disabled={busy || gameOver || !guess.length}>
                Backspace
              </button>
              <button disabled={busy || gameOver || guess.length !== game.word_length}>Submit guess</button>
              <button type="button" onClick={() => setSettingsOpen(true)}>
                Settings
              </button>
            </form>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
