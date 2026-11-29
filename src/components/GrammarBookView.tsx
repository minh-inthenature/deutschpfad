import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  db,
  markBookSubChapterOpened,
  type GrammarBookProgress,
} from '../db/database';
import {
  ALL_BOOK_SUBCHAPTERS,
  findBookSubChapter,
  GRAMMAR_BOOK_CHAPTERS,
  type BookSubChapter,
} from '../data/grammarBook';
import { getLevelStyle } from '../utils/german';
import { GrammarBookReader } from './GrammarBookReader';
import { InlineRichText } from './MarkdownRenderer';

interface GrammarBookViewProps {
  onOpenReference: () => void;
}

export const GrammarBookView: React.FC<GrammarBookViewProps> = ({ onOpenReference }) => {
  const progressRows = useLiveQuery(() => db.grammarBookProgress.toArray(), []);
  const [activeSubChapterId, setActiveSubChapterId] = useState<string | null>(null);
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    ch1: true,
    ch2: true,
    ch3: true,
    ch4: true,
  });

  const progressMap = useMemo(() => {
    const map = new Map<string, GrammarBookProgress>();
    for (const row of progressRows ?? []) {
      map.set(row.subChapterId, row);
    }
    return map;
  }, [progressRows]);

  const readCount = useMemo(
    () => ALL_BOOK_SUBCHAPTERS.filter((sc) => progressMap.get(sc.id)?.isRead).length,
    [progressMap],
  );

  // "Continue Reading" saved in Dexie.js:
  // 1. Most recently opened unread sub-chapter, OR
  // 2. Next unread sub-chapter right after most recently opened sub-chapter, OR
  // 3. Featured Chapter 3.1 (The 4 Cases) for first-time readers.
  const continueTarget = useMemo(() => {
    const rows = [...(progressRows ?? [])].sort((a, b) => b.lastOpenedAt - a.lastOpenedAt);
    const latest = rows[0];
    if (latest) {
      if (!latest.isRead) {
        const sub = findBookSubChapter(latest.subChapterId);
        if (sub) return { sub, isResume: true };
      }
      const latestIdx = ALL_BOOK_SUBCHAPTERS.findIndex((s) => s.id === latest.subChapterId);
      const nextUnread =
        ALL_BOOK_SUBCHAPTERS.slice(latestIdx + 1).find((s) => !progressMap.get(s.id)?.isRead) ??
        ALL_BOOK_SUBCHAPTERS.find((s) => !progressMap.get(s.id)?.isRead);
      if (nextUnread) return { sub: nextUnread, isResume: true };
      const sub = findBookSubChapter(latest.subChapterId);
      if (sub) return { sub, isResume: true };
    }
    return {
      sub: findBookSubChapter('3.1') ?? ALL_BOOK_SUBCHAPTERS[0],
      isResume: false,
    };
  }, [progressRows, progressMap]);

  const activeSubChapter = activeSubChapterId ? findBookSubChapter(activeSubChapterId) ?? null : null;

  const openSubChapter = (sc: BookSubChapter) => {
    void markBookSubChapterOpened(sc.id, sc.chapterId);
    setActiveSubChapterId(sc.id);
  };

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  return (
    <div className="space-y-4">
      {/* Continue Reading Hero Card */}
      {progressRows !== undefined && continueTarget.sub && (
        <button
          type="button"
          onClick={() => openSubChapter(continueTarget.sub)}
          className="sv-continue-card flex w-full items-center justify-between gap-3 rounded-3xl p-4 text-left shadow-xs transition active:scale-[0.985]"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest sv-text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              {continueTarget.isResume ? 'Continue Reading' : 'Recommended Chapter'}
            </div>
            <p className="font-editorial mt-1 truncate text-base font-bold sv-text-main">
              {continueTarget.sub.code} · {continueTarget.sub.title}
            </p>
            <p className="mt-0.5 truncate text-xs sv-text-muted">
              {continueTarget.sub.germanTitle} · ~{continueTarget.sub.readingMinutes} min ·{' '}
              {readCount}/{ALL_BOOK_SUBCHAPTERS.length} sections read
            </p>
          </div>
          <span className="sv-primary-cta flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl">
            <ChevronRight className="h-5 w-5" />
          </span>
        </button>
      )}

      {/* Chapter-by-Chapter Open-Access Index (Chapters 1–4) */}
      <div className="space-y-3.5">
        {GRAMMAR_BOOK_CHAPTERS.map((chapter) => {
          const doneInChapter = chapter.subChapters.filter(
            (sc) => progressMap.get(sc.id)?.isRead,
          ).length;
          const allChapterDone = doneInChapter === chapter.subChapters.length;
          const totalMins = chapter.subChapters.reduce((acc, sc) => acc + sc.readingMinutes, 0);
          const isOpen = expandedChapters[chapter.id] ?? true;

          return (
            <section key={chapter.id} className="sv-surface-card overflow-hidden rounded-3xl shadow-xs">
              {/* Chapter Accordion Header */}
              <button
                type="button"
                onClick={() => toggleChapter(chapter.id)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left transition active:opacity-80"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="sv-chapter-badge rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                      Chapter {chapter.number}
                    </span>
                    <span className="sv-surface-inset rounded-md px-2 py-0.5 text-[10px] font-bold sv-text-muted">
                      {chapter.levelRange}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold sv-text-muted">
                      <Clock className="h-3 w-3" />~{totalMins}m
                    </span>
                  </div>

                  <h2 className="font-editorial mt-1.5 text-base font-bold leading-snug sv-text-main">
                    {chapter.title}{' '}
                    <span className="text-sm font-normal sv-text-muted">
                      ({chapter.germanTitle})
                    </span>
                  </h2>
                  <p className="mt-0.5 text-[11px] leading-snug sv-text-muted">
                    {chapter.subtitle}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    data-complete={allChapterDone ? 'true' : 'false'}
                    className="sv-chapter-progress inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold"
                  >
                    {allChapterDone && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {doneInChapter}/{chapter.subChapters.length}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 sv-text-muted" />
                  ) : (
                    <ChevronRight className="h-4 w-4 sv-text-muted" />
                  )}
                </div>
              </button>

              {/* Sub-Chapter List */}
              {isOpen && (
                <div className="sv-divider-top divide-y sv-divider-inner px-3 pb-3 pt-1">
                  {chapter.subChapters.map((sc) => {
                    const p = progressMap.get(sc.id);
                    const isRead = Boolean(p?.isRead);
                    const bestScore = p?.bestScore ?? 0;

                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => openSubChapter(sc)}
                        className="sv-subchapter-row flex w-full items-center justify-between gap-2.5 rounded-2xl px-2.5 py-3 text-left transition active:scale-[0.99]"
                      >
                        <span
                          data-read={isRead ? 'true' : 'false'}
                          className="sv-read-dot flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                        >
                          {isRead ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <BookOpen className="h-3.5 w-3.5" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-extrabold sv-text-accent">
                              {sc.code}
                            </span>
                            <span
                              className={`rounded border px-1.5 py-0 text-[9px] font-extrabold ${getLevelStyle(sc.level)}`}
                            >
                              {sc.level}
                            </span>
                            <span className="text-[10px] font-semibold sv-text-muted">
                              ~{sc.readingMinutes} min
                            </span>
                            {bestScore > 0 && (
                              <span className="rounded-full bg-amber-50 px-2 py-0 text-[10px] font-extrabold text-amber-900">
                                Quiz {bestScore}%
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-sm font-bold sv-text-main">
                            {sc.title}
                          </p>
                          <p className="truncate text-[11px] sv-text-muted">
                            <InlineRichText text={sc.summary} />
                          </p>
                        </div>

                        <ChevronRight className="h-4 w-4 shrink-0 sv-text-muted" />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Full-Screen Interactive Grammar Book Reader */}
      {activeSubChapter && (
        <GrammarBookReader
          key={activeSubChapter.id}
          subChapter={activeSubChapter}
          progress={progressMap.get(activeSubChapter.id)}
          onClose={() => setActiveSubChapterId(null)}
          onSelectSubChapter={(sc) => openSubChapter(sc)}
          onOpenReference={onOpenReference}
        />
      )}
    </div>
  );
};
