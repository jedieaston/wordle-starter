/**
 * Displays a draft or scored guess, with optional colors and a fixed word length.
 * @param {*} param0 The word, colors, and optional word length to use.
 * @returns a Guess block.
 */
export default function Guess({ word = '', colors = [], wordLength = word.length }) {
  const letters = [...word];
  const squareCount = Math.min(8, Math.max(5, wordLength));

  return (
    <div
      role="group"
      aria-label={`Guess: ${letters.slice(0, squareCount).join('') || 'empty'}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${squareCount}, minmax(0, 1fr))`,
        gap: '0.25rem',
        width: '100%',
        maxWidth: `${squareCount * 3.25}rem`,
      }}
    >
      {Array.from({ length: squareCount }, (_, index) => (
        <span
          key={index}
          style={{
            aspectRatio: '1',
            boxSizing: 'border-box',
            display: 'grid',
            placeItems: 'center',
            border: '1px solid #888',
            backgroundColor: colors[index] ?? 'transparent',
            fontSize: '1.5rem',
            fontWeight: 600,
          }}
        >
          {letters[index]}
        </span>
      ))}
    </div>
  );
}
