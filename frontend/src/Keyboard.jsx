/**
 * A clickable keyboard.
 * @param {*} Props. 
 * @returns the keyboard component.
 */
export default function Keyboard({ disabledLetters = [], greyLetters = [], onLetterClick }) {
  const disabled = new Set(disabledLetters.map((letter) => letter.toUpperCase()));
  const grey = new Set(greyLetters.map((letter) => letter.toUpperCase()));

  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  return (
    <div aria-label="Letter keyboard" role="group" style={{ display: 'grid', gap: '0.25rem', width: '100%', maxWidth: '30rem' }}>
      {rows.map((row) => (
        <div key={row} style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem' }}>
          {[...row].map((letter) => (
            <button
              key={letter}
              type="button"
              disabled={disabled.has(letter)}
              onClick={() => onLetterClick?.(letter)}
              style={{
                width: 'calc((100% - 2.25rem) / 10)',
                aspectRatio: '1',
                padding: 0,
                display: 'grid',
                placeItems: 'center',
                backgroundColor: grey.has(letter) ? '#c4c4c4' : undefined,
              }}
            >
              {letter}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
