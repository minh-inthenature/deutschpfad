import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { renderInline } from './MarkdownRenderer';
import { WordLookupSheet } from './WordLookupSheet';

interface InteractiveSentenceProps {
  text: string;
  context?: string;
  enabled?: boolean;
  blank?: ReactNode;
  markdown?: boolean;
  renderRange?: (start: number, end: number) => ReactNode;
}

export function InteractiveSentence({
  text, context, enabled = true, blank, markdown = false, renderRange,
}: InteractiveSentenceProps) {
  const [active, setActive] = useState<{ index: number; word: string; text: string }>();
  const activeWord = enabled && active?.text === text ? active : undefined;

  useEffect(() => {
    setActive(undefined);
  }, [text, context, enabled]);

  let nextIndex = 0;
  const tokenize = (value: string) => {
    const tokens: ReactNode[] = [];
    // Consume blanks before words so underscores never become lookup targets.
    const matches = value.matchAll(/_{2,}|\p{L}[\p{L}\p{M}]*(?:[-’']\p{L}[\p{L}\p{M}]*)*/gu);
    const range = (start: number, end: number) => renderRange?.(start, end) ?? value.slice(start, end);
    let end = 0;
    for (const match of matches) {
      const word = match[0];
      const start = match.index;
      const index = nextIndex++;
      if (start > end) tokens.push(range(end, start));
      end = start + word.length;
      if (word.startsWith('_')) {
        tokens.push(<Fragment key={index}>{blank ?? range(start, end)}</Fragment>);
      } else if (!enabled) {
        tokens.push(range(start, end));
      } else {
        tokens.push(
          <button key={index} type="button" aria-label={`Look up ${word}`} aria-haspopup="dialog"
            aria-expanded={activeWord?.index === index}
            className="test-lookup-word"
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              setActive({ index, word, text });
            }}>
            {range(start, end)}
          </button>,
        );
      }
    }
    if (end < value.length) tokens.push(range(end, value.length));
    return <Fragment key={`words-${nextIndex++}`}>{tokens}</Fragment>;
  };

  return (
    <span className="whitespace-pre-wrap">
      {markdown ? renderInline(text, tokenize) : tokenize(text)}
      {activeWord && (
        <span
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <WordLookupSheet word={activeWord.word}
            sentence={context ?? (markdown ? text.replace(/[`*]/g, '') : text)}
            onClose={() => setActive(undefined)} />
        </span>
      )}
    </span>
  );
}
