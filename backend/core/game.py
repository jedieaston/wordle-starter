# Core game logic.
from collections import Counter
from typing import Literal

from core.data import Game, save_game
from core.models import Feedback, GameStateResponse


def score_guess(answer: str, guess: str) -> list[Feedback]:
    """
    Score a single guess.
    """
    if len(answer) != len(guess):
        raise ValueError('Guess must match the answer length')

    feedback: list[Feedback] = ['Grey'] * len(guess)
    remaining = Counter(answer)

    for i, letter in enumerate(guess):
        if letter == answer[i]:
            feedback[i] = 'Green'
            remaining[letter] -= 1

    for i, letter in enumerate(guess):
        if feedback[i] == 'Green':
            continue
        if remaining[letter] > 0:
            feedback[i] = 'Yellow'
            remaining[letter] -= 1

    return feedback


def get_game_state(game: Game) -> GameStateResponse:
    """
    Get the current state of the game, including guesses and their feedback.
    Yes, we're recomputing it every time but there's not that many guesses.
    """
    guesses_feedback = {guess: score_guess(game.word.lower(), guess.lower()) for guess in game.guesses}
    dead_letters = [letter for letter in Counter(''.join(game.guesses)) if letter not in game.word]
    status: Literal['in_progress', 'won', 'lost']
    if game.word in game.guesses:
        status = 'won'
    elif len(game.guesses) >= len(game.word) + 1:
        status = 'lost'
    else:
        status = 'in_progress'
    remaining_guesses = len(game.word) + 1 - len(game.guesses)
    return GameStateResponse(
        guesses=guesses_feedback,
        word_length=len(game.word),
        status=status,
        guesses_remaining=remaining_guesses,
        dead_letters=dead_letters,
        word=game.word if status != 'in_progress' else None,
    )


def save_guess(game: Game, guess: str) -> bool:
    """
    Save a guess to the game.
    """
    game.guesses.append(guess)
    if not save_game(game):
        raise RuntimeError('Failed to save guess.')
    return True
