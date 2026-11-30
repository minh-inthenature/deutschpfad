import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookMarked,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  Library,
  Lock,
  Play,
} from 'lucide-react';
import {
  db,
  markGrammarChapterOpened,
  type GrammarProgress,
} from '../db/database';
import { GRAMMAR_CHAPTERS } from '../data/grammar';
import type { GrammarChapter } from '../types/grammar';
import { getLevelStyle } from '../utils/german';
import { GrammarBookIndex } from '../components/GrammarBookIndex';
import { GrammarLessonModal } from '../components/GrammarLessonModal';

interface MilestonesViewProps {
  initialMilestoneCode: string | null;
  onClearInitialMilestone: () => void;
  onOpenReference: () => void;
}

const PASS_THRESHOLD = 80;

export const MilestonesView: React.FC<MilestonesViewProps> = ({
  initialMilestoneCode,
  onClearInitialMilestone,
  onOpenReference,
}) => {
  const progressRows = useLiveQuery(() => db.grammarProgress.toArray(), []);
  const [grammarMode, setGrammarMode] = useState<'path' | 'book'>('path');
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);

  const progressMap = useMemo(() => {
    const map = new Map<string, GrammarProgress>();
    for (const row of progressRows ?? []) {
      map.set(row.chapterId, row);
    }
    return map;
  }, [progressRows]);

  // Strict global sequential unlock across all stages:
  // each chapter unlocks only when the previous chapter has bestScore >= 80%.
  const unlockedIdSet = useMemo(() => {
    const unlocked = new Set<string>();
    let chainOpen = true;
    for (const ch of GRAMMAR_CHAPTERS) {
      if (chainOpen) {
        unlocked.add(ch.id);
      }
      const best = progressMap.get(ch.id)?.bestScore ?? 0;
      chainOpen = chainOpen && best >= PASS_THRESHOLD;
    }
    return unlocked;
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

  const stageGroups = useMemo(() => {
    const map = new Map<string, { stage: 1 | 2; label: string; chapters: GrammarChapter[] }>();
    for (const ch of GRAMMAR_CHAPTERS) {
      const label =
        ch.stageSubtitle ??
        (ch.stage === 1 ? 'Stage 1 · Core Grammar' : 'Stage 2 · Syntax & Complex Grammar');
      const existing = map.get(label);
      if (existing) {
        existing.chapters.push(ch);
      } else {
        map.set(label, { stage: ch.stage, label, chapters: [ch] });
      }
    }
    return Array.from(map.values());
  }, []);

  const masteredCount = useMemo(
    () =>
      GRAMMAR_CHAPTERS.filter(
        (ch) => (progressMap.get(ch.id)?.bestScore ?? 0) >= PASS_THRESHOLD,
      ).length,
    [progressMap],
  );

  const studiedCount = useMemo(
    () => GRAMMAR_CHAPTERS.filter((ch) => progressMap.get(ch.id)?.isStudied).length,
    [progressMap],
  );

  const selectedChapter = useMemo(() => {
    if (!selectedChapterId) return null;
    if (grammarMode === 'path' && !unlockedIdSet.has(selectedChapterId)) {
      return null;
    }
    return GRAMMAR_CHAPTERS.find((c) => c.id === selectedChapterId) ?? null;
  }, [selectedChapterId, grammarMode, unlockedIdSet]);

  const nextChapter = useMemo(() => {
    if (!selectedChapter) return null;
    const idx = GRAMMAR_CHAPTERS.findIndex((c) => c.id === selectedChapter.id);
    return idx >= 0 && idx + 1 < GRAMMAR_CHAPTERS.length
      ? GRAMMAR_CHAPTERS[idx + 1]
      : null;
  }, [selectedChapter]);

  const openChapter = (ch: GrammarChapter) => {
    void markGrammarChapterOpened(ch.id);
    setSelectedChapterId(ch.id);
  };

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-slate-950">
            Grammar
          </h1>
          <p className="text-xs text-stone-500">
            {grammarMode === 'path'
              ? `Score ≥${PASS_THRESHOLD}% on a Mastery Test to unlock the next node`
              : 'Open-access grammar book · interactive tables & drills'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenReference}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-extrabold text-blue-800 shadow-2xs transition active:scale-95"
          >
            <BookMarked className="h-3.5 w-3.5" />
            Reference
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
            grammarMode === 'path'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-stone-600'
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
            grammarMode === 'book'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-stone-600'
          }`}
        >
          <Library className="h-3.5 w-3.5" />
          Grammar Book
        </button>
      </div>

      {grammarMode === 'book' ? (
        <GrammarBookIndex
          progressMap={progressMap}
          progressLoaded={progressRows !== undefined}
          onOpenChapter={openChapter}
        />
      ) : (
        <div className="space-y-6">
          {stageGroups.map((group) => (
            <section key={group.label}>
              <div className="mb-3 flex items-center gap-2">
                <span className="sv-chapter-badge rounded-lg px-2.5 py-0.5 text-xs font-extrabold">
                  {group.label}
                </span>
              </div>

              <div className="relative pl-6">
                <div
                  aria-hidden="true"
                  className="absolute top-5 bottom-5 left-[11px] w-0.5 bg-stone-300"
                />

                <div className="space-y-3">
                  {group.chapters.map((ch) => {
                    const p = progressMap.get(ch.id);
                    const bestScore = p?.bestScore ?? 0;
                    const attempts = p?.attempts ?? 0;
                    const mastered = bestScore >= PASS_THRESHOLD;
                    const needsReview = attempts > 0 && bestScore < PASS_THRESHOLD;
                    const nodeUnlocked = unlockedIdSet.has(ch.id);

                    const nodeDot = mastered
                      ? 'border-emerald-700 bg-emerald-600 text-white'
                      : nodeUnlocked
                        ? 'border-blue-700 bg-blue-700 text-white ring-4 ring-blue-100'
                        : 'border-stone-300 bg-stone-200 text-stone-400';

                    return (
                      <div
                        key={ch.id}
                        className="relative"
                        data-locked={!nodeUnlocked ? 'true' : 'false'}
                      >
                        <span
                          className={`sv-milestone-dot absolute top-1/2 -left-6 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-2 ${nodeDot}`}
                        >
                          {mastered ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : nodeUnlocked ? (
                            <Play className="h-2.5 w-2.5 fill-current" />
                          ) : (
                            <Lock className="h-3 w-3" />
                          )}
                        </span>

                        <button
                          type="button"
                          disabled={!nodeUnlocked}
                          onClick={() => nodeUnlocked && openChapter(ch)}
                          className={`sv-milestone-card flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                            nodeUnlocked
                              ? 'border-stone-200 bg-white shadow-xs active:scale-[0.985]'
                              : 'cursor-not-allowed border-stone-200/70 bg-stone-100/80 opacity-70'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="sv-milestone-code text-[11px] font-extrabold uppercase tracking-wide text-blue-800">
                                {ch.id}
                              </span>
                              <span
                                className={`rounded border px-1.5 py-0 text-[9px] font-extrabold ${getLevelStyle(ch.level)}`}
                              >
                                {ch.level}
                              </span>
                              {needsReview && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                  Needs Review
                                </span>
                              )}
                              {bestScore > 0 && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                    mastered
                                      ? 'bg-emerald-50 text-emerald-800'
                                      : 'bg-amber-50 text-amber-800'
                                  }`}
                                >
                                  Best {bestScore}%
                                </span>
                              )}
                              {!nodeUnlocked && (
                                <span className="text-[10px] font-semibold text-stone-400">
                                  Locked
                                </span>
                              )}
                            </div>

                            <p className="mt-0.5 truncate text-sm font-bold text-slate-950">
                              {ch.title}
                            </p>
                            <p className="text-[11px] text-stone-500">
                              {ch.quickPractice.length} Quick Drills · {ch.masteryTest.length}-question Mastery Test
                            </p>
                          </div>

                          {nodeUnlocked && (
                            <ChevronRight className="h-5 w-5 shrink-0 text-stone-400" />
                          )}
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
    </div>
  );
};
