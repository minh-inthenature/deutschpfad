import { Fragment } from 'react';
import { InteractiveSentence } from './InteractiveSentence';
import { InlineRichText } from './MarkdownRenderer';

export function InteractiveGrammarPrompt({ text }: { text: string }) {
  // Curriculum clozes use straight quotes. Full German examples use German
  // quotation marks so English translation prompts remain plain text.
  const examples = /„([^“]+)“|"([^"]*_{2,}[^"]*)"|`([^\n`]+)`/g;
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(examples)) {
    const start = match.index;
    const code = match[3];
    if (code && (code.startsWith('-') || !/\p{L}{2}/u.test(code))) continue;
    if (start > end) parts.push(<InlineRichText key={end} text={text.slice(end, start)} />);
    end = start + match[0].length;
    parts.push(
      <Fragment key={start}>
        {code ? (
          <InteractiveSentence text={match[0]} markdown />
        ) : (
          <>
            {match[0][0]}
            <InteractiveSentence text={match[1] ?? match[2]} markdown />
            {match[0].slice(-1)}
          </>
        )}
      </Fragment>,
    );
  }
  if (end < text.length) parts.push(<InlineRichText key={end} text={text.slice(end)} />);
  return <>{parts}</>;
}
