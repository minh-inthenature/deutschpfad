import { TactileButton } from './ui/TactileButton';
import { useAnswerFeedback } from '../hooks/useAnswerFeedback';
import { CelebrationScreen } from './CelebrationScreen';
import { SessionProgress } from './ui/SessionProgress';
import { SaveToNoteButton } from './SaveToNoteButton';
import { buildGrammarBookNoteDraft } from '../utils/notesHelpers';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBackHandler } from '../context/BackNavigationContext';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import {
  logMistake,
  recordBookQuizResult,
  recordMistakeCorrect,
  recordStudyActivity,
  toggleBookSubChapterRead,
  type GrammarBookProgress,
} from '../db/database';
import type {
  BookCaseExamplesSection,
  BookDeclensionTableSection,
  BookSubChapter,
  CaseTag,
} from '../data/grammarBookTypes';
import { ALL_BOOK_SUBCHAPTERS } from '../data/grammarBook';
import { getLevelStyle, speakGerman } from '../utils/german';
import { InlineRichText } from './MarkdownRenderer';

const CASE_FILTERS: ('All' | CaseTag)[] = ['All', 'Nom', 'Akk', 'Dat', 'Gen'];

function caseBadgeClass(tag: CaseTag): string {
  switch (tag) {
    case 'Nom':
      return 'sv-case-nom';
    case 'Akk':
      return 'sv-case-akk';
    case 'Dat':
      return 'sv-case-dat';
    case 'Gen':
      return 'sv-case-gen';
  }
}

interface InteractiveDeclensionTableProps {
  section: BookDeclensionTableSection;
}

const InteractiveDeclensionTable: React.FC<InteractiveDeclensionTableProps> = ({ section }) => {
  const [caseFilter, setCaseFilter] = useState<'All' | CaseTag>('All');
  const [testMode, setTestMode] = useState(false);
  const [revealedCells, setRevealedCells] = useState<Set<string>>(() => new Set());

  const hasCaseRows = useMemo(
    () => section.supportsCaseFilter && section.rows.some((r) => Boolean(r.caseTag)),
    [section],
  );

  const toggleRevealCell = (cellKey: string) => {
    setRevealedCells((prev) => {
      const next = new Set(prev);
      if (next.has(cellKey)) {
        next.delete(cellKey);
      } else {
        next.add(cellKey);
      }
      return next;
    });
  };

  const handleToggleTestMode = () => {
    setTestMode((prev) => !prev);
    setRevealedCells(new Set());
  };

  return (
    <section className="sv-surface-card rounded-3xl p-4 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-extrabold tracking-tight sv-text-main">
            {section.heading}
          </h3>
          {section.subtitle && (
            <p className="mt-1 text-xs leading-relaxed sv-text-muted">
              <InlineRichText text={section.subtitle} />
            </p>
          )}
        </div>

        {section.supportsTestMode !== false && (
          <div className="flex items-center gap-1.5">
            {testMode && revealedCells.size > 0 && (
              <button
                type="button"
                onClick={() => setRevealedCells(new Set())}
                aria-label="Hide all revealed cells"
                className="sv-pill-btn inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold active:scale-95"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleTestMode}
              data-active={testMode ? 'true' : 'false'}
              className="sv-test-toggle inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition active:scale-95"
            >
              {testMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {testMode ? 'Show All' : 'Test Tables'}
            </button>
          </div>
        )}
      </div>

      {/* Case Highlight Filter Pills */}
      {hasCaseRows && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter case row">
          {CASE_FILTERS.map((tag) => {
            const active = caseFilter === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setCaseFilter(tag)}
                data-active={active ? 'true' : 'false'}
                className={`sv-case-filter-pill rounded-full px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95 ${
                  tag !== 'All' && active ? caseBadgeClass(tag) : ''
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      {testMode && (
        <p className="mt-2 text-[11px] font-semibold sv-text-accent">
          Hide Endings active — tap any masked <span className="font-extrabold">___</span> cell to reveal it.
        </p>
      )}

      <div className="sv-md-table-wrap mt-3 w-full max-w-full overflow-hidden rounded-2xl border border-stone-200">
        <table className="sv-md-table w-full table-fixed border-collapse text-left text-[11px] sm:text-xs">
          <thead className="sv-md-thead">
            <tr className="border-b border-stone-200 bg-stone-100/80">
              {hasCaseRows && (
                <th className="w-12 break-words px-2 py-2 align-top font-extrabold leading-tight">
                  Case
                </th>
              )}
              {section.columns.map((col) => (
                <th
                  key={col}
                  className="break-words px-2 py-2 align-top font-extrabold leading-tight"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200/60">
            {section.rows.map((row, rIdx) => {
              const isSpotlighted =
                caseFilter !== 'All' && row.caseTag === caseFilter;
              const isDimmed =
                caseFilter !== 'All' && row.caseTag !== undefined && row.caseTag !== caseFilter;

              return (
                <tr
                  key={`${row.label}-${rIdx}`}
                  data-spotlight={isSpotlighted ? 'true' : 'false'}
                  className={`sv-md-row transition-opacity ${
                    isDimmed ? 'opacity-35' : 'opacity-100'
                  } ${isSpotlighted ? 'sv-row-spotlight' : ''}`}
                >
                  {hasCaseRows && (
                    <td className="px-2 py-2 align-middle">
                      {row.caseTag ? (
                        <span
                          className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${caseBadgeClass(row.caseTag)}`}
                        >
                          {row.caseTag}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold">{row.label}</span>
                      )}
                    </td>
                  )}
                  {row.cells.map((cellVal, cIdx) => {
                    const isMaskable =
                      cellVal !== '—' &&
                      (row.maskIndices ? row.maskIndices.includes(cIdx) : true);
                    const cellKey = `${section.id}-${rIdx}-${cIdx}`;
                    const isMasked = testMode && isMaskable;
                    const isRevealed = revealedCells.has(cellKey);

                    return (
                      <td
                        key={cIdx}
                        className="break-words px-1.5 py-2 align-middle leading-snug"
                      >
                        {isMasked ? (
                          <button
                            type="button"
                            onClick={() => toggleRevealCell(cellKey)}
                            aria-label={isRevealed ? `Hide ${cellVal}` : 'Reveal hidden form'}
                            data-revealed={isRevealed ? 'true' : 'false'}
                            className="sv-mask-cell w-full rounded-lg px-1.5 py-1 text-left text-[11px] font-bold transition active:scale-95"
                          >
                            {isRevealed ? cellVal : '___'}
                          </button>
                        ) : (
                          <span className="font-medium">
                            <InlineRichText text={cellVal} />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

const CaseExamplesBlock: React.FC<{ section: BookCaseExamplesSection }> = ({ section }) => {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-extrabold tracking-tight sv-text-main">{section.heading}</h3>
        {section.intro && (
          <p className="mt-1 text-xs leading-relaxed sv-text-muted">
            <InlineRichText text={section.intro} />
          </p>
        )}
      </div>

      <div className="space-y-2.5">
        {section.items.map((item) => {
          const fullSentence = item.sentenceParts.map((p) => p.text).join('');
          return (
            <div
              key={item.caseTag}
              data-case={item.caseTag}
              className="sv-surface-card sv-case-card rounded-2xl p-3.5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${caseBadgeClass(item.caseTag)}`}
                >
                  {item.caseName}
                </span>
                <span className="sv-surface-inset rounded-full px-2.5 py-0.5 text-[10px] font-extrabold sv-text-muted">
                  Trigger: {item.trigger}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed sv-text-muted">
                <InlineRichText text={item.role} />
              </p>

              <div className="sv-surface-inset mt-2.5 flex items-start justify-between gap-2 rounded-xl p-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-snug sv-text-main">
                    {item.sentenceParts.map((part, idx) =>
                      part.highlight ? (
                        <span
                          key={idx}
                          className={`mx-0.5 inline rounded-md px-1.5 py-0.5 font-extrabold ${caseBadgeClass(item.caseTag)}`}
                        >
                          {part.text}
                        </span>
                      ) : (
                        <React.Fragment key={idx}>{part.text}</React.Fragment>
                      ),
                    )}
                  </p>
                  <p className="mt-1 text-xs sv-text-muted">{item.translation}</p>
                </div>

                <button
                  type="button"
                  onClick={() => void speakGerman(fullSentence)}
                  aria-label={`Listen to ${fullSentence}`}
                  className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {item.note && (
                <p className="mt-2 text-[11px] leading-snug sv-text-muted">
                  <InlineRichText text={item.note} />
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

interface GrammarBookReaderProps {
  subChapter: BookSubChapter;
  progress: GrammarBookProgress | undefined;
  onClose: () => void;
  onSelectSubChapter: (subChapter: BookSubChapter) => void;
  onOpenReference: () => void;
}

export const GrammarBookReader: React.FC<GrammarBookReaderProps> = ({
  subChapter,
  progress,
  onClose,
  onSelectSubChapter,
  onOpenReference,
}) => {
  const [readerTab, setReaderTab] = useState<'read' | 'quiz'>('read');
  useBackHandler(Boolean(subChapter), onClose);
  useBackHandler(Boolean(subChapter) && readerTab === 'quiz', () => setReaderTab('read'));
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [readerTab, subChapter.id]);

  const { giveAnswerFeedback, resetAnswerFeedback, comboCount, bestCombo } = useAnswerFeedback();
  const [showCelebration, setShowCelebration] = useState(false);
  const finishingQuiz = useRef(false);

  // 10-question targeted practice state
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isRight, setIsRight] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [loggedMistakesCount, setLoggedMistakesCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const isRead = Boolean(progress?.isRead);
  const bestScore = progress?.bestScore ?? 0;

  const currentIdx = ALL_BOOK_SUBCHAPTERS.findIndex((s) => s.id === subChapter.id);
  const nextSubChapter =
    currentIdx >= 0 && currentIdx + 1 < ALL_BOOK_SUBCHAPTERS.length
      ? ALL_BOOK_SUBCHAPTERS[currentIdx + 1]
      : null;

  const currentQuestion = subChapter.questions[qIndex];

  const startQuiz = () => {
    resetAnswerFeedback();
    setQIndex(0);
    setSelectedOpt(null);
    setSubmitted(false);
    setIsRight(false);
    setCorrectCount(0);
    setLoggedMistakesCount(0);
    setShowCelebration(false);
    setQuizFinished(false);
    setReaderTab('quiz');
  };

  const handleCheckAnswer = async () => {
    if (!currentQuestion || !selectedOpt || submitted) return;
    const right = selectedOpt === currentQuestion.answer;
    setSubmitted(true);
    setIsRight(right);
    giveAnswerFeedback(right);

    if (right) {
      setCorrectCount((c) => c + 1);
      await recordMistakeCorrect({
        itemTitle: currentQuestion.itemLabel,
        mistakeType: currentQuestion.mistakeType,
      });
    } else {
      setLoggedMistakesCount((n) => n + 1);
      await logMistake({
        vocabId: null,
        itemTitle: currentQuestion.itemLabel,
        mistakeType: currentQuestion.mistakeType,
        lastWrongAnswer: selectedOpt,
        correctAnswer: currentQuestion.answer,
      });
    }
  };

  const handleNextQuestion = async () => {
    if (qIndex + 1 < subChapter.questions.length) {
      setQIndex((idx) => idx + 1);
      setSelectedOpt(null);
      setSubmitted(false);
      setIsRight(false);
      return;
    }

    const finalScore = Math.round(
      (correctCount / Math.max(1, subChapter.questions.length)) * 100,
    );
    if (finishingQuiz.current) return;
    finishingQuiz.current = true;
    try {
      await recordBookQuizResult(subChapter.id, subChapter.chapterId, finalScore);
      await recordStudyActivity({
        minutesStudied: subChapter.readingMinutes,
        reviewsCompleted: subChapter.questions.length,
      });
      setQuizFinished(true);
      setShowCelebration(true);
    } finally {
      finishingQuiz.current = false;
    }
  };

  const finalScore = Math.round(
    (correctCount / Math.max(1, subChapter.questions.length)) * 100,
  );

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center bg-[#f1efe9] sv-fullscreen-bg">
      <div className="flex h-full w-full max-w-md flex-col bg-paper pb-safe">
        {/* Sticky Theme-Aware Full-Screen Header */}
        <header className="sv-lesson-header shrink-0 px-4 pt-safe pb-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Grammar Book"
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-[11px] font-extrabold text-slate-800 active:scale-95"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Book
            </button>

            <div className="flex items-center gap-1.5">
              <span className="sv-surface-inset inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold sv-text-muted">
                <Clock className="h-3 w-3" />~{subChapter.readingMinutes} min
              </span>
              {isRead && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3" />
                  Read
                </span>
              )}
              <SaveToNoteButton
                draft={buildGrammarBookNoteDraft(subChapter)}
                size="sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${getLevelStyle(subChapter.level)}`}
            >
              {subChapter.code} · {subChapter.level}
            </span>
            <span className="truncate text-[11px] font-bold sv-text-muted">
              {subChapter.germanTitle}
            </span>
            {bestScore > 0 && (
              <span className="ml-auto rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                Best {bestScore}%
              </span>
            )}
          </div>

          <h2 className="font-editorial sv-lesson-title mt-1 text-lg font-bold leading-snug">
            {subChapter.title}
          </h2>

          {/* Segmented Reader Switcher */}
          <div className="sv-drill-track mt-3 grid grid-cols-2 gap-1 rounded-2xl border border-stone-200 bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setReaderTab('read')}
              data-active={readerTab === 'read' ? 'true' : 'false'}
              className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                readerTab === 'read'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-stone-600'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read Chapter
            </button>
            <button
              type="button"
              onClick={() => {
                if (readerTab !== 'quiz') {
                  setReaderTab('quiz');
                }
              }}
              data-active={readerTab === 'quiz' ? 'true' : 'false'}
              className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                readerTab === 'quiz'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-stone-600'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              Practice ({subChapter.questions.length} Q)
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4"
        >
          {readerTab === 'read' && (
            <div className="space-y-4 pb-6">
              {/* Chapter Intro Summary */}
              <div className="sv-surface-inset rounded-2xl p-3.5 text-xs leading-relaxed sv-text-muted">
                <InlineRichText text={subChapter.summary} />
              </div>

              {subChapter.sections.map((section, idx) => {
                if (section.type === 'prose') {
                  return (
                    <section key={idx} className="sv-surface-card rounded-3xl p-4.5 shadow-xs">
                      {section.heading && (
                        <h3 className="font-editorial mb-2 text-base font-bold sv-text-main">
                          <InlineRichText text={section.heading} />
                        </h3>
                      )}
                      <div className="space-y-2 text-sm leading-relaxed sv-text-muted">
                        {section.paragraphs.map((p, pIdx) => (
                          <p key={pIdx}>
                            <InlineRichText text={p} />
                          </p>
                        ))}
                      </div>
                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {section.bullets.map((b, bIdx) => (
                            <li
                              key={bIdx}
                              className="flex items-start gap-2 text-sm leading-relaxed sv-text-muted"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
                              <span>
                                <InlineRichText text={b} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  );
                }

                if (section.type === 'callout') {
                  return (
                    <div
                      key={idx}
                      data-tone={section.tone}
                      className="sv-callout rounded-2xl p-4 text-xs leading-relaxed"
                    >
                      <div className="mb-1 flex items-center gap-1.5 font-extrabold">
                        {section.tone === 'warning' ? (
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                        ) : section.tone === 'rule' ? (
                          <Sparkles className="h-4 w-4 shrink-0" />
                        ) : (
                          <Lightbulb className="h-4 w-4 shrink-0" />
                        )}
                        <span>
                          <InlineRichText text={section.title} />
                        </span>
                      </div>
                      <div className="space-y-1.5 whitespace-pre-line">
                        <InlineRichText text={section.body} />
                      </div>
                    </div>
                  );
                }

                if (section.type === 'case-examples') {
                  return <CaseExamplesBlock key={idx} section={section} />;
                }

                if (section.type === 'declension-table') {
                  return <InteractiveDeclensionTable key={section.id} section={section} />;
                }

                if (section.type === 'word-grid') {
                  return (
                    <section key={idx} className="sv-surface-card rounded-3xl p-4 shadow-xs">
                      <h3 className="text-sm font-extrabold tracking-tight sv-text-main">
                        {section.heading}
                      </h3>
                      {section.subtitle && (
                        <p className="mt-1 text-xs sv-text-muted">
                          <InlineRichText text={section.subtitle} />
                        </p>
                      )}
                      <div className="mt-3 space-y-2">
                        {section.items.map((item) => (
                          <div
                            key={item.nominative}
                            className="sv-surface-inset rounded-2xl p-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-extrabold sv-text-main">
                                {item.nominative}
                              </span>
                              <span className="sv-inline-code rounded-md px-2 py-0.5 text-[11px] font-bold">
                                {item.shifted}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] sv-text-muted">{item.meaning}</p>
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <span className="text-xs font-medium italic sv-text-main">
                                &ldquo;{item.example}&rdquo;
                              </span>
                              <button
                                type="button"
                                onClick={() => void speakGerman(item.example)}
                                aria-label={`Speak ${item.example}`}
                                className="sv-pill-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full active:scale-90"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                }

                return null;
              })}

              {/* Quick Offline Reference Link */}
              <button
                type="button"
                onClick={onOpenReference}
                className="sv-ref-cta flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-extrabold transition active:scale-[0.98]"
              >
                <BookMarked className="h-4 w-4" />
                Open Offline Reference (Cases, 60 Verbs &amp; Prepositions)
              </button>

              {/* Bottom Reader Completion + Practice Actions */}
              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    void toggleBookSubChapterRead(
                      subChapter.id,
                      subChapter.chapterId,
                      !isRead,
                    )
                  }
                  data-read={isRead ? 'true' : 'false'}
                  className="sv-mark-read-btn flex items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-extrabold transition active:scale-[0.98]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isRead ? 'Chapter Read ✓' : 'Mark Chapter Read'}
                </button>

                <TactileButton
                  type="button"
                  onClick={startQuiz}
                  className="sv-primary-cta flex items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-extrabold shadow-xs transition"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Practice Chapter ({subChapter.questions.length} Questions)
                </TactileButton>
              </div>
            </div>
          )}

          {/* TARGETED 10-QUESTION CHAPTER QUIZ */}
          {readerTab === 'quiz' && !quizFinished && currentQuestion && (
            <div className="space-y-4 pb-6">
              <div className="flex items-center justify-between text-[11px] font-bold sv-text-muted">
                <span className="uppercase tracking-wider">
                  Chapter {subChapter.code} Practice · {currentQuestion.mistakeType}
                </span>
                <span>
                  {qIndex + 1} / {subChapter.questions.length}
                </span>
              </div>

              <SessionProgress percent={100 * (qIndex + Number(submitted)) / Math.max(1, subChapter.questions.length)} combo={comboCount} />

              <div className="sv-surface-card rounded-3xl p-5 shadow-xs">
                <p className="text-sm font-bold leading-snug sv-text-main">
                  <InlineRichText text={currentQuestion.prompt} />
                </p>

                <div className="mt-4 space-y-2.5">
                  {currentQuestion.options.map((opt) => {
                    const selected = selectedOpt === opt;
                    let stateAttr: 'default' | 'selected' | 'correct' | 'wrong' = 'default';
                    if (submitted) {
                      if (opt === currentQuestion.answer) stateAttr = 'correct';
                      else if (selected) stateAttr = 'wrong';
                    } else if (selected) {
                      stateAttr = 'selected';
                    }

                    return (
                      <TactileButton
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setSelectedOpt(opt)}
                        answerOutcome={submitted && selectedOpt === opt ? isRight ? 'correct' : 'wrong' : undefined}
                        data-state={stateAttr}
                        className="sv-quiz-opt w-full rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition"
                      >
                        {opt}
                      </TactileButton>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    data-correct={isRight ? 'true' : 'false'}
                    className="sv-quiz-feedback mt-4 rounded-2xl p-3.5 text-xs leading-relaxed"
                  >
                    <div className="flex items-center justify-between gap-2 font-extrabold">
                      <span className="flex items-center gap-1.5">
                        {isRight ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            Correct!
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 shrink-0" />
                            Answer: {currentQuestion.answer}
                          </>
                        )}
                      </span>
                      {!isRight && (
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-extrabold opacity-90">
                          Saved to Mistake Notebook
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 opacity-95">
                      <InlineRichText text={currentQuestion.explanation} />
                    </p>
                  </div>
                )}
              </div>

              {!submitted ? (
                <TactileButton
                  type="button"
                  disabled={!selectedOpt}
                  onClick={() => void handleCheckAnswer()}
                  className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition disabled:opacity-40"
                >
                  Check Answer
                </TactileButton>
              ) : (
                <TactileButton
                  type="button"
                  onClick={() => void handleNextQuestion()}
                  className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition"
                >
                  {qIndex + 1 < subChapter.questions.length ? 'Next Question' : 'Finish Practice'}
                </TactileButton>
              )}
            </div>
          )}

          {/* QUIZ RESULTS SUMMARY */}
          {readerTab === 'quiz' && quizFinished && (
            <div className="sv-surface-card rounded-3xl p-6 text-center shadow-xs">
              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                  finalScore >= 80
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="font-editorial mt-4 text-2xl font-bold sv-text-main">
                {finalScore}%
              </h3>
              <p className="mt-1 text-sm sv-text-muted">
                {correctCount} of {subChapter.questions.length} correct in Chapter{' '}
                {subChapter.code}.
              </p>
              {loggedMistakesCount > 0 && (
                <p className="mt-2 text-xs font-semibold sv-text-accent">
                  {loggedMistakesCount} missed item{loggedMistakesCount === 1 ? '' : 's'} logged to
                  your Mistake Notebook for targeted review.
                </p>
              )}

              <div className="mt-5 flex flex-col gap-2.5">
                {nextSubChapter && (
                  <button
                    type="button"
                    onClick={() => onSelectSubChapter(nextSubChapter)}
                    className="sv-primary-cta w-full rounded-2xl py-3.5 text-sm font-bold active:scale-[0.98]"
                  >
                    Next: {nextSubChapter.code} {nextSubChapter.title}
                  </button>
                )}
                <TactileButton
                  type="button"
                  onClick={startQuiz}
                  className="sv-pill-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold"
                >
                  <RotateCcw className="h-4 w-4" />
                  Practice Again
                </TactileButton>
              </div>
            </div>
          )}
        </div>
      </div>
      {showCelebration && (
        <CelebrationScreen
          title="Grammar quiz complete!"
          correct={correctCount}
          answered={subChapter.questions.length}
          itemLabel="Questions Answered"
          itemCount={subChapter.questions.length}
          bestCombo={bestCombo}
          onContinue={() => setShowCelebration(false)}
        />
      )}
    </div>,
    document.body,
  );
};
