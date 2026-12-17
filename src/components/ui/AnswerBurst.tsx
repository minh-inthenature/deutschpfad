import type { CSSProperties } from 'react';

const DIRECTIONS = [
  [-34, -26], [-4, -36], [28, -32], [39, -2],
  [25, 27], [-9, 31], [-40, 16],
];

export function AnswerBurst() {
  return (
    <span className="answer-burst" aria-hidden="true">
      {DIRECTIONS.map(([x, y], index) => (
        <svg
          key={index}
          viewBox="0 0 8 8"
          style={{ '--particle-x': `${x}px`, '--particle-y': `${y}px` } as CSSProperties}
        >
          {index % 2 === 0 ? <path d="M4 0 8 4 4 8 0 4Z" /> : <circle cx="4" cy="4" r="2.7" />}
        </svg>
      ))}
    </span>
  );
}
