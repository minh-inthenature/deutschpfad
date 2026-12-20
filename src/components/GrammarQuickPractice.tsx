import { TactileButton } from './ui/TactileButton';
import { useAnswerFeedback } from '../hooks/useAnswerFeedback';
import { CelebrationScreen } from './CelebrationScreen';
import { SessionProgress } from './ui/SessionProgress';
import { AnswerBurst } from './ui/AnswerBurst';
import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type {
  ClozeQuickPracticeItem,
  McqQuickPracticeItem,
  QuickPracticeItem,
  WordOrderQuickPracticeItem,
} from '../types/grammar';
import { InlineRichText } from './MarkdownRenderer';

const UMLAUT_HELPER = ['ä', 'ö', 'ü', 'ß'] as const;

interface GrammarQuickPracticeProps {
  items: QuickPracticeItem[];
  onSolvedCountChange?: (count: number) => void;
}

const ClozeDrillCard: React.FC<{
  item: ClozeQuickPracticeItem;
  index: number;
  onSolved: (correct: boolean) => void;
}> = ({ item, index, onSolved }) => {
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  const [isRight, setIsRight] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const insertChar = (ch: string) => {
    if (checked) return;
    const el = inputRef.current;
    if (!el) {
      setValue((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + ch + value.slice(end);
    setValue(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  const handleCheck = () => {
    if (checked || !value.trim()) return;
    const cleaned = value.trim().toLowerCase();
    const accepted = item.acceptedAnswers ?? [item.answer];
    const right = accepted.some((a) => a.trim().toLowerCase() === cleaned);
    setChecked(true);
    setIsRight(right);
    onSolved(right);
  };

  const handleReset = () => {
    setValue('');
    setChecked(false);
    setIsRight(false);
  };

  return (
    <div className="sv-surface-inset rounded-2xl p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider sv-text-accent">
          Drill {index + 1} · Fill in Blank
        </span>
        {checked && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[10px] font-bold sv-text-muted"
          >
            <RotateCcw className="h-3 w-3" />
            Retry
          </button>
        )}
      </div>

      <p className="text-xs font-bold leading-snug sv-text-main">
        <InlineRichText text={item.prompt} />
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-sm font-medium sv-text-main">
        {item.sentenceBefore && <span>{item.sentenceBefore}</span>}
        <input
          ref={inputRef}
          type="text"
          disabled={checked}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCheck();
          }}
          placeholder={item.hint ?? 'Type answer...'}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="sv-cloze-input inline-block min-w-[110px] max-w-[175px] flex-1 rounded-xl px-2.5 py-1.5 text-center text-sm font-bold focus:outline-none"
        />
        {item.sentenceAfter && <span>{item.sentenceAfter}</span>}
      </div>

      {/* Compact quick-tap Umlaut helper bar below the input */}
      {!checked && (
        <div className="mt-2 flex items-center gap-1.5">
          <div className="grid flex-1 grid-cols-4 gap-1.5">
            {UMLAUT_HELPER.map((ch) => (
              <button
                key={ch}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertChar(ch)}
                aria-label={`Insert ${ch}`}
                className="sv-pill-btn flex h-8 items-center justify-center rounded-xl text-xs font-extrabold active:scale-95"
              >
                {ch}
              </button>
            ))}
          </div>
          <TactileButton
            type="button"
            disabled={!value.trim()}
            onClick={handleCheck}
            className="sv-primary-cta h-8 shrink-0 rounded-xl px-3.5 text-xs font-bold transition disabled:opacity-40"
          >
            Check
          </TactileButton>
        </div>
      )}

      {checked && (
        <div
          data-correct={isRight ? 'true' : 'false'}
          data-answer-motion={isRight ? 'correct' : 'wrong'}
          className="sv-quiz-feedback mt-2.5 rounded-xl p-2.5 text-xs leading-snug"
        >
          {isRight && <AnswerBurst />}
          <div className="flex items-center gap-1.5 font-extrabold">
            {isRight ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                Correct!
              </>
            ) : (
              <>
                <XCircle className="h-3.5 w-3.5 shrink-0" />
                Answer: {item.answer}
              </>
            )}
          </div>
          <p className="mt-1 opacity-95">
            <InlineRichText text={item.explanation} />
          </p>
        </div>
      )}
    </div>
  );
};

const McqDrillCard: React.FC<{
  item: McqQuickPracticeItem;
  index: number;
  onSolved: (correct: boolean) => void;
}> = ({ item, index, onSolved }) => {
  const [picked, setPicked] = useState<string | null>(null);

  const handlePick = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    onSolved(opt === item.answer);
  };

  return (
    <div className="sv-surface-inset rounded-2xl p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider sv-text-accent">
          Drill {index + 1} · Quick Check
        </span>
        {picked !== null && (
          <button
            type="button"
            onClick={() => setPicked(null)}
            className="inline-flex items-center gap-1 text-[10px] font-bold sv-text-muted"
          >
            <RotateCcw className="h-3 w-3" />
            Retry
          </button>
        )}
      </div>

      <p className="text-xs font-bold leading-snug sv-text-main">
        <InlineRichText text={item.prompt} />
      </p>

      <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {item.options.map((opt) => {
          const isPicked = picked === opt;
          let stateAttr: 'default' | 'selected' | 'correct' | 'wrong' = 'default';
          if (picked !== null) {
            if (opt === item.answer) stateAttr = 'correct';
            else if (isPicked) stateAttr = 'wrong';
          }
          return (
            <TactileButton
              key={opt}
              type="button"
              disabled={picked !== null}
              onClick={() => handlePick(opt)}
              data-state={stateAttr}
              answerOutcome={isPicked ? opt === item.answer ? 'correct' : 'wrong' : undefined}
              className="sv-quiz-opt rounded-xl px-3 py-2 text-left text-xs font-semibold transition"
            >
              {opt}
            </TactileButton>
          );
        })}
      </div>

      {picked !== null && (
        <div
          data-correct={picked === item.answer ? 'true' : 'false'}
          className="sv-quiz-feedback mt-2.5 rounded-xl p-2.5 text-xs leading-snug"
        >
          <p className="font-extrabold">
            {picked === item.answer ? '✓ Spot on!' : `✗ Answer: ${item.answer}`}
          </p>
          <p className="mt-0.5 opacity-95">
            <InlineRichText text={item.explanation} />
          </p>
        </div>
      )}
    </div>
  );
};

const WordOrderDrillCard: React.FC<{
  item: WordOrderQuickPracticeItem;
  index: number;
  onSolved: (correct: boolean) => void;
}> = ({ item, index, onSolved }) => {
  const [pickedIdx, setPickedIdx] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [isRight, setIsRight] = useState(false);

  const builtWords = pickedIdx.map((i) => item.words[i]);
  const allPlaced = pickedIdx.length === item.words.length;

  const handleCheck = () => {
    if (checked || !allPlaced) return;
    const norm = (arr: string[]) =>
      arr.join(' ').trim().replace(/\s+/g, ' ').replace(/[.,!?;:]+$/g, '').toLowerCase();
    const valid = [item.correctOrder, ...(item.acceptedOrders ?? [])];
    const right = valid.some((order) => norm(order) === norm(builtWords));
    setChecked(true);
    setIsRight(right);
    onSolved(right);
  };

  const handleReset = () => {
    setPickedIdx([]);
    setChecked(false);
    setIsRight(false);
  };

  return (
    <div className="sv-surface-inset rounded-2xl p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider sv-text-accent">
          Drill {index + 1} · Word Order
        </span>
        {pickedIdx.length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[10px] font-bold sv-text-muted"
          >
            <RotateCcw className="h-3 w-3" />
            {checked ? 'Retry' : 'Clear'}
          </button>
        )}
      </div>

      <p className="text-xs font-bold leading-snug sv-text-main">
        <InlineRichText text={item.prompt} />
      </p>

      {/* Assembled tray */}
      <div className="sv-surface-card mt-2.5 min-h-[46px] rounded-xl p-2">
        {pickedIdx.length === 0 ? (
          <p className="py-1 text-center text-[11px] sv-text-muted">
            Tap sentence chips below in order
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {pickedIdx.map((wordIdx, pos) => (
              <button
                key={`${wordIdx}-${pos}`}
                type="button"
                disabled={checked}
                onClick={() =>
                  setPickedIdx((prev) => prev.filter((_, p) => p !== pos))
                }
                className="sv-inline-code rounded-lg px-2.5 py-1 text-xs font-bold active:scale-95"
              >
                {item.words[wordIdx]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Word bank chips */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {item.words.map((word, idx) => {
          const used = pickedIdx.includes(idx);
          return (
            <button
              key={`${word}-${idx}`}
              type="button"
              disabled={checked || used}
              onClick={() => setPickedIdx((prev) => [...prev, idx])}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                used ? 'opacity-30 sv-surface-card' : 'sv-pill-btn'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>

      {!checked && (
        <TactileButton
          type="button"
          disabled={!allPlaced}
          onClick={handleCheck}
          className="sv-primary-cta mt-2.5 w-full rounded-xl py-2 text-xs font-bold transition disabled:opacity-40"
        >
          Check Word Order
        </TactileButton>
      )}

      {checked && (
        <div
          data-correct={isRight ? 'true' : 'false'}
          data-answer-motion={isRight ? 'correct' : 'wrong'}
          className="sv-quiz-feedback mt-2.5 rounded-xl p-2.5 text-xs leading-snug"
        >
          {isRight && <AnswerBurst />}
          <p className="font-extrabold">
            {isRight ? '✓ Correct word order!' : `✗ Order: ${item.correctOrder.join(' ')}`}
          </p>
          <p className="mt-0.5 opacity-95">
            <InlineRichText text={item.explanation} />
          </p>
        </div>
      )}
    </div>
  );
};

export const GrammarQuickPractice: React.FC<GrammarQuickPracticeProps> = ({
  items,
  onSolvedCountChange,
}) => {
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set());
  const { giveAnswerFeedback, comboCount, bestCombo, correctCount, answerCount } = useAnswerFeedback();
  const [showCelebration, setShowCelebration] = useState(false);
  const completed = useRef(false);

  useEffect(() => {
    if (!completed.current && items.length > 0 && items.every((item) => solvedIds.has(item.id))) {
      completed.current = true;
      setShowCelebration(true);
    }
  }, [items, solvedIds]);

  const markSolved = (id: string, right: boolean) => {
    giveAnswerFeedback(right);
    if (!right) return;
    setSolvedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      onSolvedCountChange?.(next.size);
      return next;
    });
  };

  if (items.length === 0) return null;

  return (
    <section className="sv-surface-card rounded-3xl p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 sv-text-accent" />
          <h3 className="text-sm font-extrabold tracking-tight sv-text-main">
            Quick Practice
          </h3>
        </div>
        <span className="sv-surface-inset rounded-full px-2.5 py-0.5 text-[11px] font-extrabold sv-text-muted">
          {solvedIds.size}/{items.length} solved
        </span>
      </div>

      <div className="mb-2">
        <SessionProgress percent={100 * solvedIds.size / items.length} combo={comboCount} />
      </div>
      <div className="space-y-3">
        {items.map((item, idx) => {
          if (item.type === 'cloze') {
            return (
              <ClozeDrillCard
                key={item.id}
                item={item}
                index={idx}
                onSolved={(ok) => markSolved(item.id, ok)}
              />
            );
          }
          if (item.type === 'mcq') {
            return (
              <McqDrillCard
                key={item.id}
                item={item}
                index={idx}
                onSolved={(ok) => markSolved(item.id, ok)}
              />
            );
          }
          return (
            <WordOrderDrillCard
              key={item.id}
              item={item}
              index={idx}
              onSolved={(ok) => markSolved(item.id, ok)}
            />
          );
        })}
      </div>
      {showCelebration && (
        <CelebrationScreen
          title="Quick Practice complete!"
          correct={correctCount}
          answered={answerCount}
          itemLabel="Questions Mastered"
          itemCount={solvedIds.size}
          bestCombo={bestCombo}
          onContinue={() => setShowCelebration(false)}
        />
      )}
    </section>
  );
};
