import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bookmark,
  BookMarked,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  GitBranch,
  Library,
  Play,
  Shuffle,
} from 'lucide-react';
import {
  db,
  markGrammarChapterOpened,
  type CefrLevel,
  type GrammarProgress,
} from '../db/database';
import { GRAMMAR_CHAPTERS } from '../data/grammar';
import type { GrammarChapter } from '../types/grammar';
import { getLevelStyle } from '../utils/german';
import {
  CHAPTER_PASS_THRESHOLD,
  getChapterStatus,
  getChapterStatusMeta,
} from '../utils/grammarMastery';
import { GrammarBookIndex } from '../components/GrammarBookIndex';
import { GrammarLessonModal } from '../components/GrammarLessonModal';
import { GrammarMixedReviewModal } from '../components/GrammarMixedReviewModal';

interface MilestonesViewProps {
  initialMilestoneCode: string | null;
  onClearInitialMilestone: () => void;
  onOpenReference: () => void;
}

const LEVELS: ('ALL' | CefrLevel)[] = ['ALL', 'A0', 'A1', 'A2', 'B1'];

export const MilestonesView: React.FC<MilestonesViewProps> = ({
  initialMilestoneCode,
  onClearInitialMilestone,
  onOpenReference,
}) => {
  const progressRows = useLiveQuery(() => db.grammarProgress.toArray(), []);
  const [grammarMode, setGrammarMode] = useState<'path' | 'book'>('path');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [mixedModalMode, setMixedModalMode] = useState<'mixed' | 'weak' | null>(null);

  const progressMap = useMemo(() => {
    const map = new Map<string, GrammarProgress>();
    for (const row of progressRows ?? []) {
      map.set(row.chapterId, row);
    }
    return map;
  }, [progressRows]);

  // Free navigation: no chapter is ever locked; highlight the recommended next unmastered chapter.
  const recommendedChapterId = useMemo(() => {
    return (
      GRAMMAR_CHAPTERS.find(
        (ch) => (progressMap.get(ch.id)?.bestScore ?? 0) < CHAPTER_PASS_THRESHOLD,
      )?.id ?? GRAMMAR_CHAPTERS[0]?.id
    );
  }, [progressMap]);

  const weakConceptCount = useMemo(() => {
    let count = 0;
    for (const ch of GRAMMAR_CHAPTERS) {
      const p = progressMap.get(ch.id);
      if (!p) continue;
      count += p.missedQuestionIds?.length ?? 0;
    }
    return count;
  }, [progressMap]);

  useEffect(() => {
    if (!initialMilestoneCode) return;
    const match =
      GRAMMAR_CHAPTERS.find((c) => c.id === initialMilestoneCode) ?? GRAMMAR_CHAPTERS[0];
    if (match) {
      setGrammarMode('path');
      setSelectedChapterId(match.id);
      void markGrammarChapterOpened(match.id);
    }
    onClearInitialMilestone();
  }, [initialMilestoneCode, onClearInitialMilestone]);

  const filteredChapters = useMemo(
    () =>
      levelFilter === 'ALL'
        ? GRAMMAR_CHAPTERS
        : GRAMMAR_CHAPTERS.filter((c) => c.level === levelFilter),
    [levelFilter],
  );

  const stageGroups = useMemo(() => {
    const map = new Map<string, { stage: GrammarChapter['stage']; label: string; chapters: GrammarChapter[] }>();
    for (const ch of filteredChapters) {
      const label = ch.stageSubtitle ?? `Stage ${ch.stage} · ${ch.level}`;
      const existing = map.get(label);
      if (existing) existing.chapters.push(ch);
      else map.set(label, { stage: ch.stage, label, chapters: [ch] });
    }
    return Array.from(map.values());
  }, [filteredChapters]);

  const masteredCount = useMemo(
    () =>
      GRAMMAR_CHAPTERS.filter(
        (ch) => (progressMap.get(ch.id)?.bestScore ?? 0) >= CHAPTER_PASS_THRESHOLD,
      ).length,
    [progressMap],
  );

  const studiedCount = useMemo(
    () => GRAMMAR_CHAPTERS.filter((ch) => progressMap.get(ch.id)?.isStudied).length,
    [progressMap],
  );

  const selectedChapter = useMemo(() => {
    if (!selectedChapterId) return null;
    return GRAMMAR_CHAPTERS.find((c) => c.id === selectedChapterId) ?? null;
  }, [selectedChapterId]);

  const nextChapter = useMemo(() => {
    if (!selectedChapter) return null;
    const idx = GRAMMAR_CHAPTERS.findIndex((c) => c.id === selectedChapter.id);
    return idx >= 0 && idx + 1 < GRAMMAR_CHAPTERS.length ? GRAMMAR_CHAPTERS[idx + 1] : null;
  }, [selectedChapter]);

  const openChapter = (ch: GrammarChapter) => {
    void markGrammarChapterOpened(ch.id);
    setSelectedChapterId(ch.id);
  };

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-slate-950">
            Grammar
          </h1>
          <p className="text-xs text-stone-500">
            A0–B1 · {GRAMMAR_CHAPTERS.length} chapters · Free navigation
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenReference}
            className="sv-ref-cta inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold shadow-2xs transition active:scale-95"
          >
            <BookMarked className="h-3.5 w-3.5" />
            Handbook
          </button>
          <span className="sv-pill-btn rounded-full px-2.5 py-1 text-xs font-extrabold">
            {grammarMode === 'path'
              ? `${masteredCount}/${GRAMMAR_CHAPTERS.length}`
              : `${studiedCount}/${GRAMMAR_CHAPTERS.length}`}
          </span>
        </div>
      </header>

      {/* Top Mode Switcher: Skill Path | Grammar Book */}
      <div
        className="sv-drill-track grid grid-cols-2 gap-1 rounded-2xl border border-stone-200 bg-stone-100 p-1"
        role="tablist"
        aria-label="Grammar mode switcher"
      >
        <button
          type="button"
          role="tab"
          aria-selected={grammarMode === 'path'}
          data-active={grammarMode === 'path' ? 'true' : 'false'}
          onClick={() => setGrammarMode('path')}
          className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            grammarMode === 'path' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'
          }`}
        >
          <GitBranch className="h-3.5 w-3.5" />
          Skill Path
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={grammarMode === 'book'}
          data-active={grammarMode === 'book' ? 'true' : 'false'}
          onClick={() => setGrammarMode('book')}
          className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            grammarMode === 'book' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'
          }`}
        >
          <Library className="h-3.5 w-3.5" />
          Grammar Book
        </button>
      </div>

      {/* Compact Mixed Revision & Weak Concepts Strip */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMixedModalMode('mixed')}
          className="sv-surface-card flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-extrabold sv-text-main shadow-2xs transition active:scale-[0.98]"
        >
          <Shuffle className="h-3.5 w-3.5 sv-text-accent" />
          Mixed Revision
        </button>
        <button
          type="button"
          onClick={() => setMixedModalMode('weak')}
          className="sv-surface-card flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-extrabold sv-text-main shadow-2xs transition active:scale-[0.98]"
        >
          <Flame className="h-3.5 w-3.5 text-amber-600" />
          Weak Drill{weakConceptCount > 0 ? ` (${weakConceptCount})` : ''}
        </button>
      </div>

      {grammarMode === 'book' ? (
        <GrammarBookIndex
          progressMap={progressMap}
          progressLoaded={progressRows !== undefined}
          onOpenChapter={openChapter}
        />
      ) : (
        <div className="space-y-5">
          {/* CEFR Level Filter Pills */}
          <div className="flex items-center gap-1.5">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                data-active={levelFilter === lvl ? 'true' : 'false'}
                onClick={() => setLevelFilter(lvl)}
                className="sv-section-pill rounded-full px-3 py-1 text-[11px] font-extrabold transition active:scale-95"
              >
                {lvl === 'ALL' ? 'All' : lvl}
              </button>
            ))}
          </div>

          {stageGroups.map((group) => (
            <section key={group.label}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="sv-chapter-badge rounded-lg px-2.5 py-0.5 text-xs font-extrabold">
                  {group.label}
                </span>
                <span className="text-[11px] font-bold sv-text-muted">
                  {
                    group.chapters.filter(
                      (c) => (progressMap.get(c.id)?.bestScore ?? 0) >= CHAPTER_PASS_THRESHOLD,
                    ).length
                  }
                  /{group.chapters.length} mastered
                </span>
              </div>

              <div className="relative pl-6">
                <div
                  aria-hidden="true"
                  className="absolute top-5 bottom-5 left-[11px] w-0.5 bg-stone-300"
                />

                <div className="space-y-2.5">
                  {group.chapters.map((ch) => {
                    const p = progressMap.get(ch.id);
                    const bestScore = p?.bestScore ?? 0;
                    const status = getChapterStatus(p);
                    const statusMeta = getChapterStatusMeta(status);
                    const mastered = status === 'mastered';
                    const isRecommended = ch.id === recommendedChapterId;
                    const isBookmarked = Boolean(p?.bookmarked);

                    const nodeDot = mastered
                      ? 'border-emerald-700 bg-emerald-600 text-white'
                      : isRecommended
                        ? 'border-blue-700 bg-blue-700 text-white ring-4 ring-blue-100'
                        : 'border-stone-300 bg-white text-stone-500';

                    return (
                      <div key={ch.id} className="relative">
                        <span
                          className={`sv-milestone-dot absolute top-1/2 -left-6 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-2 ${nodeDot}`}
                        >
                          {mastered ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <Play className="h-2.5 w-2.5 fill-current" />
                          )}
                        </span>

                        <button
                          type="button"
                          onClick={() => openChapter(ch)}
                          className="sv-milestone-card sv-surface-card flex w-full items-center justify-between rounded-2xl p-3.5 text-left shadow-xs transition active:scale-[0.985]"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="sv-milestone-code text-[11px] font-extrabold uppercase tracking-wide sv-text-accent">
                                {ch.id}
                              </span>
                              <span
                                className={`rounded border px-1.5 py-0 text-[9px] font-extrabold ${getLevelStyle(ch.level)}`}
                              >
                                {ch.level}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold sv-text-muted">
                                <Clock className="h-2.5 w-2.5" />~{ch.readingMinutes}m
                              </span>
                              {isRecommended && !mastered && (
                                <span className="sv-chapter-badge rounded-full px-2 py-0 text-[9px] font-extrabold">
                                  Next
                                </span>
                              )}
                              {status !== 'unstarted' && (
                                <span
                                  data-status={status}
                                  className="sv-status-badge rounded-full px-1.5 py-0 text-[9px] font-extrabold"
                                >
                                  {statusMeta.label}
                                  {bestScore > 0 ? ` ${bestScore}%` : ''}
                                </span>
                              )}
                              {isBookmarked && (
                                <Bookmark className="h-3 w-3 fill-current sv-text-accent" />
                              )}
                            </div>

                            <p className="mt-0.5 truncate text-sm font-bold sv-text-main">
                              {ch.title}
                            </p>
                            <p className="text-[11px] sv-text-muted">
                              {ch.quickPractice.length} Drills · {ch.masteryTest.length}-Q Bank
                            </p>
                          </div>

                          <ChevronRight className="h-5 w-5 shrink-0 sv-text-muted" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Rich Full-Screen Lesson View */}
      {selectedChapter && (
        <GrammarLessonModal
          key={selectedChapter.id}
          chapter={selectedChapter}
          progress={progressMap.get(selectedChapter.id)}
          nextChapter={nextChapter}
          onClose={() => setSelectedChapterId(null)}
          onSelectChapter={(id) => {
            void markGrammarChapterOpened(id);
            setSelectedChapterId(id);
          }}
          onOpenReference={onOpenReference}
        />
      )}

      {/* Mixed Revision / Weak Concepts Modal */}
      {mixedModalMode && (
        <GrammarMixedReviewModal
          mode={mixedModalMode}
          chapters={GRAMMAR_CHAPTERS}
          progressMap={progressMap}
          onClose={() => setMixedModalMode(null)}
          onOpenChapter={(id) => {
            void markGrammarChapterOpened(id);
            setSelectedChapterId(id);
          }}
        />
      )}
    </div>
  );
};
