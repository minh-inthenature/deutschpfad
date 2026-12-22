import { AnswerBurst } from './ui/AnswerBurst';
import { TactileButton } from './ui/TactileButton';
import { InteractiveSentence } from './InteractiveSentence';
import { useBackNavigationScope } from '../context/BackNavigationContext';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Lightbulb,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { VocabItem } from '../db/database';
import { stopAudio } from '../services/audioService';
import {
  evaluateContextClozeAnswer,
  generateContextClozeChoices,
  type ContextClozeData,
  type ContextClozeEvalResult,
} from '../utils/contextCloze';
import {
  formatWordWithArticle,
  getArticleStyle,
  getLevelStyle,
  speakGerman,
} from '../utils/german';
import { EditCardIconButton } from './CardIconButtons';
import { InlineMistakeNote } from './InlineMistakeNote';
import { SaveToNoteButton } from './SaveToNoteButton';
import { buildVocabNoteDraft } from '../utils/notesHelpers';

const UMLAUT_BAR = ['ä', 'ö', 'ü', 'ß'] as const;

export interface ContextFillCardProps {
  cloze: ContextClozeData;
  allVocab: VocabItem[];
  audioMode: boolean;
  onToggleAudioMode: () => void;
  hideEnglish: boolean;
  onToggleHideEnglish: () => void;
  onSubmitResult: (result: {
    isCorrect: boolean;
    userAnswer: string;
    hadRedundantArticle: boolean;
    usedChoiceFallback: boolean;
  }) => Promise<number | null | void> | number | null | void;
  onNext: () => void;
  nextLabel?: string;
  onEditCard?: (card: VocabItem) => void;
}

function formatPosBadgeLabel(vocab: VocabItem): string {
  if (vocab.partOfSpeech === 'noun') {
    return vocab.article !== 'none' ? `Noun · ${vocab.article}` : 'Noun';
  }
  return vocab.partOfSpeech.charAt(0).toUpperCase() + vocab.partOfSpeech.slice(1);
}

export const ContextFillCard: React.FC<ContextFillCardProps> = ({
  cloze,
  allVocab,
  audioMode,
  onToggleAudioMode,
  hideEnglish,
  onToggleHideEnglish,
  onSubmitResult,
  onNext,
  nextLabel = 'Next Item',
  onEditCard,
}) => {
  const { vocab } = cloze;
  const studyTabActive = useBackNavigationScope();
  const [preferredMode, setPreferredMode] = useState<'type' | 'choice'>('type');
  const [cardChoiceOverride, setCardChoiceOverride] = useState(false);
  const [typedValue, setTypedValue] = useState('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [rawUserAnswer, setRawUserAnswer] = useState('');
  const submissionStarted = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [evalResult, setEvalResult] = useState<ContextClozeEvalResult | null>(null);
  const [mistakeId, setMistakeId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const vocabListRef = useRef<VocabItem[]>(allVocab);
  vocabListRef.current = allVocab;

  const isChoiceActive = preferredMode === 'choice' || cardChoiceOverride;

  useEffect(() => {
    setCardChoiceOverride(false);
    setTypedValue('');
    setHintLevel(0);
    setRawUserAnswer('');
    submissionStarted.current = false;
    setSubmitted(false);
    setEvalResult(null);
    setMistakeId(null);
  }, [vocab.id, cloze.sentenceDe, cloze.expectedAnswer]);

  // Auto-play full sentence in Audio Context Fill mode and stop audio cleanly on leave
  useEffect(() => {
    if (!studyTabActive || !audioMode || submitted) return;
    void speakGerman(cloze.sentenceDe, 0.92);
    return () => {
      void stopAudio();
    };
  }, [studyTabActive, audioMode, submitted, cloze.sentenceDe]);

  const choices = useMemo(
    () => generateContextClozeChoices(cloze, vocabListRef.current),
    // Keep choices stable across hint/audio toggles & post-submit Dexie SM-2 updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vocab.id, cloze.sentenceDe, cloze.expectedAnswer],
  );

  const insertUmlaut = (ch: string) => {
    if (submitted) return;
    const el = inputRef.current;
    if (!el) {
      setTypedValue((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? typedValue.length;
    const end = el.selectionEnd ?? typedValue.length;
    const next = typedValue.slice(0, start) + ch + typedValue.slice(end);
    setTypedValue(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  const submitAnswer = async (rawAnswer: string, usedChoice: boolean) => {
    if (submissionStarted.current) return;
    submissionStarted.current = true;
    const evaluation = evaluateContextClozeAnswer(rawAnswer, cloze);
    setSubmitted(true);
    setEvalResult(evaluation);
    setRawUserAnswer(rawAnswer.trim() || '(blank)');

    setSaving(true);
    try {
      const resId = await onSubmitResult({
        isCorrect: evaluation.isCorrect,
        userAnswer: rawAnswer.trim() || '(blank)',
        hadRedundantArticle: evaluation.hadRedundantArticle,
        usedChoiceFallback: usedChoice,
      });
      if (!evaluation.isCorrect && typeof resId === 'number') {
        setMistakeId(resId);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleHint = () => {
    if (submitted) return;
    if (hintLevel === 0) {
      setHintLevel(1);
    } else if (hintLevel === 1) {
      setHintLevel(2);
      setCardChoiceOverride(true);
    }
  };

  const handleSwitchInputMode = (next: 'type' | 'choice') => {
    if (submitted) return;
    setPreferredMode(next);
    setCardChoiceOverride(false);
  };

  const dictForm = formatWordWithArticle(vocab.article, vocab.german);
  const pluralSuffix = vocab.plural && vocab.plural !== '—' ? ` (Pl. ${vocab.plural})` : '';
  const posLabel = formatPosBadgeLabel(vocab);
  const posBadgeClass =
    vocab.partOfSpeech === 'noun' && vocab.article !== 'none'
      ? getArticleStyle(vocab.article).badge
      : 'sv-surface-inset sv-text-muted border';

  const blankPlaceholder =
    hintLevel >= 1 ? `${cloze.expectedAnswer.slice(0, 1)}___` : '________';

  return (
    <div className="space-y-3">
      <div className="sv-surface-card rounded-3xl p-4 sm:p-5 shadow-xs">
        {/* Card Header: CEFR + Topic on left · POS / gender cue on right */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getLevelStyle(vocab.level)}`}
          >
            {vocab.level} · {vocab.topic}
          </span>
          <div className="flex items-center gap-1.5">
            <span className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${posBadgeClass}`}>
              {posLabel}
            </span>
            <SaveToNoteButton
              draft={buildVocabNoteDraft(vocab, 'test')}
              size="sm"
              stopPropagation
            />
            {onEditCard && vocab.id && vocab.id > 0 && (
              <EditCardIconButton
                onClick={(e) => {
                  e.stopPropagation();
                  onEditCard(vocab);
                }}
              />
            )}
          </div>
        </div>

        {/* Mini Mode Controls: Type | 4-Choice · Audio toggle */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div
            className="sv-drill-track grid flex-1 grid-cols-2 gap-1 rounded-xl border border-stone-200 bg-stone-100/90 p-0.5"
            role="tablist"
            aria-label="Context fill input mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isChoiceActive}
              data-active={!isChoiceActive ? 'true' : 'false'}
              disabled={submitted}
              onClick={() => handleSwitchInputMode('type')}
              className={`sv-drill-tab rounded-lg py-1.5 text-[11px] font-bold transition-colors duration-150 ${
                !isChoiceActive ? 'bg-white text-slate-950 shadow-2xs' : 'text-stone-600'
              }`}
            >
              Type
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isChoiceActive}
              data-active={isChoiceActive ? 'true' : 'false'}
              disabled={submitted}
              onClick={() => handleSwitchInputMode('choice')}
              className={`sv-drill-tab rounded-lg py-1.5 text-[11px] font-bold transition-colors duration-150 ${
                isChoiceActive ? 'bg-white text-slate-950 shadow-2xs' : 'text-stone-600'
              }`}
            >
              4-Choice
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleAudioMode}
            data-active={audioMode ? 'true' : 'false'}
            aria-pressed={audioMode}
            className="sv-test-toggle inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition-colors duration-150 active:scale-95"
          >
            <Headphones className="h-3.5 w-3.5" />
            Audio
          </button>
        </div>

        {/* Audio Mode Replay Strip */}
        {audioMode && !submitted && (
          <div className="mb-2.5 flex items-center justify-between gap-2 rounded-2xl sv-ref-cta px-3 py-2">
            <span className="text-[11px] font-bold">
              Listening Cloze · tap to replay sentence
            </span>
            <button
              type="button"
              onClick={() => void speakGerman(cloze.sentenceDe, 0.92)}
              className="sv-pill-btn inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold active:scale-95"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Listen again
            </button>
          </div>
        )}

        {/* Sentence & English Translation */}
        <div className="sv-surface-inset rounded-2xl p-4">
          <p
            className={`text-lg font-bold leading-relaxed sv-text-main transition-[filter] duration-200 ${
              audioMode && !submitted ? 'blur-[5px] select-none' : ''
            }`}
          >
            <InteractiveSentence
              text={`${cloze.beforeBlank}________${cloze.afterBlank}`}
              context={cloze.sentenceDe}
              enabled={!audioMode || submitted}
              blank={!submitted ? (
                <span className="sv-cloze-blank mx-0.5 align-baseline">{blankPlaceholder}</span>
              ) : (
                <>
                  {!evalResult?.isCorrect && (
                    <><span className="sv-cloze-miss mx-0.5 align-baseline">{rawUserAnswer}</span>{' '}</>
                  )}
                  <span className="sv-cloze-hit mx-0.5 align-baseline">
                    <InteractiveSentence text={cloze.expectedAnswer} context={cloze.sentenceDe} />
                  </span>
                </>
              )}
            />
          </p>

          <div className="mt-2.5 flex items-start justify-between gap-2 border-t sv-divider-top pt-2.5">
            <p
              className={`text-xs font-medium leading-snug sv-text-muted transition-[filter] duration-200 ${
                hideEnglish && !submitted ? 'blur-[5px] select-none' : ''
              }`}
            >
              {cloze.sentenceEn}
            </p>
            <button
              type="button"
              onClick={onToggleHideEnglish}
              aria-label="Toggle English translation"
              className="sv-pill-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:scale-90"
            >
              {hideEnglish ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
          </div>
          {hintLevel >= 1 && cloze.grammarHint && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900">
              <Lightbulb className="h-3 w-3 shrink-0" />
              Hint: {cloze.grammarHint}
            </p>
          )}
        </div>

        {/* Input Controls Before Submission */}
        {!submitted && !isChoiceActive && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (typedValue.trim()) void submitAnswer(typedValue, false);
            }}
            className="mt-3 space-y-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              placeholder={
                hintLevel >= 1
                  ? `Starts with "${cloze.expectedAnswer.slice(0, 1)}"...`
                  : 'Type missing German word...'
              }
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="sv-cloze-input w-full rounded-2xl px-3.5 py-2.5 text-center text-base font-bold focus:outline-none"
            />

            {/* Single compact bar: ä ö ü ß + Hint + Check */}
            <div className="flex items-center gap-1.5">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {UMLAUT_BAR.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertUmlaut(ch)}
                    aria-label={`Insert ${ch}`}
                    className="sv-pill-btn flex h-9 items-center justify-center rounded-xl text-sm font-extrabold active:scale-95"
                  >
                    {ch}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleHint}
                className="sv-pill-btn inline-flex h-9 shrink-0 items-center gap-1 rounded-xl px-2.5 text-xs font-extrabold active:scale-95"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {hintLevel === 0 ? 'Hint' : '4-Choice'}
              </button>
            </div>

            <TactileButton
              type="submit"
              disabled={!typedValue.trim()}
              className="sv-primary-cta w-full rounded-2xl py-3.5 text-sm font-bold shadow-xs transition-colors duration-150 disabled:opacity-40"
            >
              Check Answer
            </TactileButton>
          </form>
        )}

        {isChoiceActive && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {choices.map((opt) => (
              <TactileButton
                key={opt}
                type="button"
                disabled={submitted}
                answerOutcome={submitted && opt === rawUserAnswer
                  ? evalResult?.isCorrect ? 'correct' : 'wrong'
                  : undefined}
                onClick={() => void submitAnswer(opt, true)}
                className="sv-quiz-opt rounded-2xl px-3 py-3 text-center text-sm font-bold transition-colors duration-150"
              >
                {opt}
              </TactileButton>
            ))}
          </div>
        )}

        {/* Feedback State */}
        {submitted && evalResult && (
          <div
            data-correct={evalResult.isCorrect ? 'true' : 'false'}
            data-answer-motion={isChoiceActive ? undefined : evalResult.isCorrect ? 'correct' : 'wrong'}
            className="sv-quiz-feedback mt-3 rounded-2xl p-3.5 text-xs leading-relaxed"
          >
            {!isChoiceActive && evalResult.isCorrect && <AnswerBurst />}
            <div className="flex items-center justify-between gap-2 font-extrabold">
              <span className="flex items-center gap-1.5 text-sm">
                {evalResult.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Richtig!
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0" />
                    Answer: {cloze.expectedAnswer}
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => void speakGerman(cloze.sentenceDe, 0.92)}
                aria-label="Hear full sentence"
                className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            {evalResult.hadRedundantArticle && evalResult.strippedArticle && (
              <p className="mt-1 text-[11px] font-semibold opacity-90">
                Tip: &ldquo;{evalResult.strippedArticle}&rdquo; is already shown before the blank —
                you only need to type &ldquo;{cloze.expectedAnswer}&rdquo;.
              </p>
            )}

            <p className="mt-1.5 text-xs font-bold">
              {dictForm}
              {pluralSuffix} — {vocab.meaning}
            </p>

            {!evalResult.isCorrect && mistakeId !== null && (
              <InlineMistakeNote mistakeId={mistakeId} />
            )}
          </div>
        )}
      </div>

      {submitted && (
        <TactileButton
          type="button"
          onClick={onNext}
          disabled={saving}
          className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition-colors duration-150"
        >
          {nextLabel}
        </TactileButton>
      )}
    </div>
  );
};
