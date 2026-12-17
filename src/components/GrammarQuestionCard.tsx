import { AnswerBurst } from './ui/AnswerBurst';
import { TactileButton } from './ui/TactileButton';
import { InteractiveGrammarPrompt } from './InteractiveGrammarPrompt';
import { InteractiveSentence } from './InteractiveSentence';
import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flame, RotateCcw, XCircle } from 'lucide-react';
import type { GrammarChapter, MasteryQuestion } from '../types/grammar';
import { getLevelStyle } from '../utils/german';
import { InlineRichText } from './MarkdownRenderer';
import { InlineMistakeNote } from './InlineMistakeNote';

const UMLAUT_BAR = ['ä', 'ö', 'ü', 'ß'] as const;

export interface GrammarQuestionCardProps {
  chapter: GrammarChapter;
  question: MasteryQuestion;
  isWeakPriority?: boolean;
  interactivePrompt?: boolean;
  onSubmitAnswer: (result: {
    isCorrect: boolean;
    wrongAnswerLabel: string;
  }) => Promise<number | null | void> | number | null | void;
  onNext?: () => void;
  nextLabel?: string;
  feedbackBadgeText?: string;
  showInlineMistakeNote?: boolean;
}

export const GrammarQuestionCard: React.FC<GrammarQuestionCardProps> = ({
  chapter,
  question,
  isWeakPriority = false,
  interactivePrompt = false,
  onSubmitAnswer,
  onNext,
  nextLabel = 'Next Item',
  feedbackBadgeText = 'Saved to Mistake Notebook',
  showInlineMistakeNote = true,
}) => {
  const [mcqChoice, setMcqChoice] = useState<string | null>(null);
  const [clozeValue, setClozeValue] = useState('');
  const [reorderPicked, setReorderPicked] = useState<number[]>([]);
  const submissionStarted = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [mistakeId, setMistakeId] = useState<number | null>(null);
  const clozeInputRef = useRef<HTMLInputElement | null>(null);

  const qType = question.type ?? 'mcq';

  useEffect(() => {
    setMcqChoice(null);
    setClozeValue('');
    setReorderPicked([]);
    submissionStarted.current = false;
    setSubmitted(false);
    setIsCorrect(false);
    setMistakeId(null);
  }, [chapter.id, question.id]);

  const insertClozeChar = (ch: string) => {
    if (submitted) return;
    const el = clozeInputRef.current;
    if (!el) {
      setClozeValue((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? clozeValue.length;
    const end = el.selectionEnd ?? clozeValue.length;
    const next = clozeValue.slice(0, start) + ch + clozeValue.slice(end);
    setClozeValue(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  const canSubmit =
    !submitted &&
    ((qType === 'mcq' && mcqChoice !== null) ||
      (qType === 'cloze' && clozeValue.trim().length > 0) ||
      (qType === 'word-order' &&
        Boolean(question.words) &&
        reorderPicked.length === question.words!.length));

  const handleCheck = async () => {
    if (submissionStarted.current || !canSubmit) return;
    submissionStarted.current = true;

    let right = false;
    let wrongAnswerLabel = '';

    if (qType === 'mcq') {
      right = mcqChoice === question.answer;
      wrongAnswerLabel = mcqChoice ?? '';
    } else if (qType === 'cloze') {
      const cleaned = clozeValue.trim().toLowerCase();
      const accepted = question.acceptedAnswers ?? [question.answer];
      right = accepted.some((a) => a.trim().toLowerCase() === cleaned);
      wrongAnswerLabel = clozeValue.trim() || '(blank)';
    } else if (qType === 'word-order') {
      const built = reorderPicked.map((i) => question.words?.[i] ?? '').join(' ');
      const target = (question.correctOrder ?? []).join(' ');
      right = built === target;
      wrongAnswerLabel = built;
    }

    setSubmitted(true);
    setIsCorrect(right);

    setSaving(true);
    try {
      const resId = await onSubmitAnswer({ isCorrect: right, wrongAnswerLabel });
      if (!right && typeof resId === 'number') setMistakeId(resId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="sv-surface-card rounded-3xl p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-800">
              Grammar
            </span>
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase ${getLevelStyle(chapter.level)}`}
            >
              {chapter.id.toUpperCase()} · {chapter.level}
            </span>
            {isWeakPriority && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                <Flame className="h-3 w-3" />
                Weak Priority
              </span>
            )}
          </div>
          <span className="text-[11px] font-bold sv-text-muted">{question.mistakeType}</span>
        </div>

        <p className="mb-1 text-[11px] font-bold sv-text-muted">{chapter.title}</p>

        <p className="text-sm font-bold leading-snug sv-text-main">
          {interactivePrompt ? <InteractiveGrammarPrompt text={question.prompt} /> : <InlineRichText text={question.prompt} />}
        </p>

        {qType === 'mcq' && question.options && (
          <div className="mt-4 space-y-2.5">
            {question.options.map((opt) => {
              const selected = mcqChoice === opt;
              let stateAttr: 'default' | 'selected' | 'correct' | 'wrong' = 'default';
              if (submitted) {
                if (opt === question.answer) stateAttr = 'correct';
                else if (selected) stateAttr = 'wrong';
              } else if (selected) {
                stateAttr = 'selected';
              }
              return (
                <TactileButton
                  key={opt}
                  type="button"
                  disabled={submitted}
                  onClick={() => setMcqChoice(opt)}
                  data-state={stateAttr}
                  answerOutcome={submitted && mcqChoice === opt ? isCorrect ? 'correct' : 'wrong' : undefined}
                  className="sv-quiz-opt w-full rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition"
                >
                  {opt}
                </TactileButton>
              );
            })}
          </div>
        )}

        {qType === 'cloze' && (
          <div className="mt-4 space-y-2.5">
            <div className="sv-surface-inset rounded-2xl p-4 text-sm leading-relaxed sv-text-main">
              {question.sentenceBefore && <span>{question.sentenceBefore} </span>}
              <input
                ref={clozeInputRef}
                type="text"
                disabled={submitted}
                value={clozeValue}
                onChange={(e) => setClozeValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canSubmit) void handleCheck();
                }}
                placeholder={question.hint ?? 'Answer...'}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="sv-cloze-input my-1 inline-block w-36 rounded-xl px-3 py-1.5 text-center text-sm font-bold focus:outline-none"
              />
              {question.sentenceAfter && <span> {question.sentenceAfter}</span>}
            </div>
            {!submitted && (
              <div className="grid grid-cols-4 gap-2">
                {UMLAUT_BAR.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertClozeChar(ch)}
                    className="sv-pill-btn flex h-9 items-center justify-center rounded-xl text-sm font-extrabold active:scale-95"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {qType === 'word-order' && question.words && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold sv-text-muted">Tap words in order</span>
              {!submitted && reorderPicked.length > 0 && (
                <TactileButton
                  type="button"
                  onClick={() => setReorderPicked([])}
                  className="inline-flex items-center gap-1 text-[11px] font-bold sv-text-muted"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </TactileButton>
              )}
            </div>
            <div className="sv-surface-inset min-h-[56px] rounded-2xl p-3">
              {reorderPicked.length === 0 ? (
                <p className="py-1.5 text-center text-xs sv-text-muted">
                  Tap chips below in order
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {interactivePrompt && submitted ? (
                    <span className="sv-inline-code rounded-xl px-3 py-1.5 text-sm font-bold">
                      <InteractiveSentence text={reorderPicked.map((idx) => question.words![idx]).join(' ')} />
                    </span>
                  ) : reorderPicked.map((wIdx, pos) => (
                    <TactileButton
                      key={`${wIdx}-${pos}`}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setReorderPicked((prev) => prev.filter((_, p) => p !== pos))
                      }
                      className="sv-inline-code rounded-xl px-3 py-1.5 text-sm font-bold"
                    >
                      {question.words![wIdx]}
                    </TactileButton>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {question.words.map((w, idx) => {
                const used = reorderPicked.includes(idx);
                return (
                  <TactileButton
                    key={`${w}-${idx}`}
                    type="button"
                    disabled={submitted || used}
                    onClick={() => setReorderPicked((prev) => [...prev, idx])}
                    className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                      used ? 'opacity-30 sv-surface-inset' : 'sv-pill-btn'
                    }`}
                  >
                    {w}
                  </TactileButton>
                );
              })}
            </div>
          </div>
        )}

        {submitted && (
          <div
            data-correct={isCorrect ? 'true' : 'false'}
            data-answer-motion={qType === 'mcq' ? undefined : isCorrect ? 'correct' : 'wrong'}
            className="sv-quiz-feedback mt-4 rounded-2xl p-3.5 text-xs leading-relaxed"
          >
            {qType !== 'mcq' && isCorrect && <AnswerBurst />}
            <div className="flex items-center justify-between gap-2 font-extrabold">
              <span className="flex items-center gap-1.5">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Correct!
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0" />
                    Answer: {question.answer}
                  </>
                )}
              </span>
              {!isCorrect && (
                <span className="rounded-full px-2 py-0.5 text-[10px] font-extrabold opacity-90">
                  {feedbackBadgeText}
                </span>
              )}
            </div>
            <p className="mt-1.5 opacity-95">
              <InlineRichText text={question.explanation} />
            </p>
            {!isCorrect && showInlineMistakeNote && mistakeId !== null && (
              <InlineMistakeNote mistakeId={mistakeId} />
            )}
          </div>
        )}
      </div>

      {!submitted ? (
        <TactileButton
          type="button"
          disabled={!canSubmit}
          onClick={() => void handleCheck()}
          className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition disabled:opacity-40"
        >
          Check Answer
        </TactileButton>
      ) : (
        onNext && (
          <TactileButton
            type="button"
            onClick={onNext}
            disabled={saving}
            className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition"
          >
            {nextLabel}
          </TactileButton>
        )
      )}
    </div>
  );
};
