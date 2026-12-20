import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { CefrLevel, GrammarProgress } from '../db/database';
import { GRAMMAR_CHAPTERS } from '../data/grammar';
import type { GrammarChapter } from '../types/grammar';
import { getLevelStyle } from '../utils/german';
import { getChapterStatus, getChapterStatusMeta } from '../utils/grammarMastery';
import { InlineRichText } from './MarkdownRenderer';

interface GrammarBookIndexProps {
  progressMap: Map<string, GrammarProgress>;
  progressLoaded: boolean;
  onOpenChapter: (chapter: GrammarChapter) => void;
}

const LEVELS: ('ALL' | CefrLevel)[] = ['ALL', 'A0', 'A1', 'A2', 'B1'];

export const GrammarBookIndex: React.FC<GrammarBookIndexProps> = ({
  progressMap,
  progressLoaded,
  onOpenChapter,
}) => {
  const [topicQuery, setTopicQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [savedOnly, setSavedOnly] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const studiedCount = useMemo(
    () => GRAMMAR_CHAPTERS.filter((ch) => progressMap.get(ch.id)?.isStudied).length,
    [progressMap],
  );

  const savedCount = useMemo(
    () => GRAMMAR_CHAPTERS.filter((ch) => progressMap.get(ch.id)?.bookmarked).length,
    [progressMap],
  );

  // "Continue Reading" persisted in Dexie grammarProgress.lastReadAt
  const continueTarget = useMemo(() => {
    const rows = Array.from(progressMap.values()).sort((a, b) => b.lastReadAt - a.lastReadAt);
    const latest = rows[0];
    if (latest) {
      if (!latest.isStudied) {
        const ch = GRAMMAR_CHAPTERS.find((c) => c.id === latest.chapterId);
        if (ch) return { chapter: ch, isResume: true };
      }
      const latestIdx = GRAMMAR_CHAPTERS.findIndex((c) => c.id === latest.chapterId);
      const nextUnread =
        GRAMMAR_CHAPTERS.slice(latestIdx + 1).find((c) => !progressMap.get(c.id)?.isStudied) ??
        GRAMMAR_CHAPTERS.find((c) => !progressMap.get(c.id)?.isStudied);
      if (nextUnread) return { chapter: nextUnread, isResume: true };
      const fallback = GRAMMAR_CHAPTERS.find((c) => c.id === latest.chapterId);
      if (fallback) return { chapter: fallback, isResume: true };
    }
    return {
      chapter: GRAMMAR_CHAPTERS[0],
      isResume: false,
    };
  }, [progressMap]);

  const filteredChapters = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    return GRAMMAR_CHAPTERS.filter((ch) => {
      if (levelFilter !== 'ALL' && ch.level !== levelFilter) return false;
      if (savedOnly && !progressMap.get(ch.id)?.bookmarked) return false;
      if (!q) return true;
      const haystack = [
        ch.id,
        ch.title,
        ch.germanTitle,
        ch.summary,
        ch.learningObjective ?? '',
        ch.quickRule ?? '',
        ch.stageSubtitle ?? '',
        ...ch.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
        ...ch.achtungTips.map((t) => `${t.title} ${t.ruleTag ?? ''}`),
        ...(ch.exceptions ?? []).map((e) => `${e.title} ${e.summary}`),
        ...(ch.revisionSummary?.coreRules ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [topicQuery, levelFilter, savedOnly, progressMap]);

  const stageGroups = useMemo(() => {
    const groups: { label: string; chapters: GrammarChapter[] }[] = [];
    const bySubtitle = new Map<string, GrammarChapter[]>();
    for (const ch of filteredChapters) {
      const key = ch.stageSubtitle ?? `Stage ${ch.stage} · ${ch.level}`;
      const arr = bySubtitle.get(key) ?? [];
      arr.push(ch);
      bySubtitle.set(key, arr);
    }
    for (const [label, chapters] of bySubtitle.entries()) {
      groups.push({ label, chapters });
    }
    return groups;
  }, [filteredChapters]);

  const handleOpen = (chapter: GrammarChapter) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    searchInputRef.current?.blur();
    window.scrollTo(0, 0);
    onOpenChapter(chapter);
  };

  return (
    <div className="space-y-3.5">
      {/* Topic Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          ref={searchInputRef}
          type="text"
          value={topicQuery}
          onChange={(e) => setTopicQuery(e.target.value)}
          placeholder="Search topics, Konjunktiv, Passiv, Dativ..."
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="w-full rounded-2xl border border-stone-300 bg-white py-2.5 pr-9 pl-10 text-sm font-medium text-slate-950 placeholder:text-stone-400 focus:border-blue-700 focus:outline-none"
        />
        {topicQuery && (
          <button
            type="button"
            onClick={() => setTopicQuery('')}
            aria-label="Clear topic search"
            className="sv-surface-inset absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full sv-text-main"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Level & Bookmark Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            data-active={levelFilter === lvl ? 'true' : 'false'}
            onClick={() => setLevelFilter(lvl)}
            className="sv-section-pill rounded-full px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95"
          >
            {lvl === 'ALL' ? 'All' : lvl}
          </button>
        ))}
        <button
          type="button"
          data-active={savedOnly ? 'true' : 'false'}
          onClick={() => setSavedOnly((v) => !v)}
          className="sv-section-pill ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95"
        >
          <Bookmark className={`h-3 w-3 ${savedOnly ? 'fill-current' : ''}`} />
          Saved{savedCount > 0 ? ` (${savedCount})` : ''}
        </button>
      </div>

      {/* Continue Reading Hero Card */}
      {progressLoaded && !topicQuery.trim() && !savedOnly && continueTarget.chapter && (
        <button
          type="button"
          onClick={() => handleOpen(continueTarget.chapter)}
          className="sv-continue-card flex w-full items-center justify-between gap-3 rounded-3xl p-4 text-left shadow-xs transition active:scale-[0.985]"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest sv-text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              {continueTarget.isResume ? 'Continue Reading' : 'Recommended Start'}
            </div>
            <p className="font-editorial mt-1 truncate text-base font-bold sv-text-main">
              {continueTarget.chapter.id.toUpperCase()} · {continueTarget.chapter.title}
            </p>
            <p className="mt-0.5 truncate text-xs sv-text-muted">
              {continueTarget.chapter.germanTitle} · ~{continueTarget.chapter.readingMinutes}m ·{' '}
              {studiedCount}/{GRAMMAR_CHAPTERS.length} studied
            </p>
          </div>
          <span className="sv-primary-cta flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl">
            <ChevronRight className="h-5 w-5" />
          </span>
        </button>
      )}

      {/* Open-Access Chapter Groups */}
      {stageGroups.length === 0 ? (
        <div className="sv-surface-card rounded-3xl p-6 text-center">
          <BookOpen className="mx-auto h-7 w-7 sv-text-muted" />
          <p className="mt-2 text-sm font-bold sv-text-main">
            {savedOnly
              ? 'No bookmarked chapters yet'
              : `No chapters match “${topicQuery}”`}
          </p>
          <p className="mt-0.5 text-xs sv-text-muted">
            {savedOnly
              ? 'Tap the bookmark icon inside any chapter to save it here.'
              : 'Try searching Dativ, Perfekt, Konjunktiv, Passiv, or Relativsätze.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {stageGroups.map((group) => (
            <section key={group.label} className="sv-surface-card overflow-hidden rounded-3xl shadow-xs">
              <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
                <span className="sv-chapter-badge inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  {group.label}
                </span>
                <span className="text-[10px] font-bold sv-text-muted">
                  {group.chapters.length} ch.
                </span>
              </div>

              <div className="sv-divider-inner px-3 pb-3">
                {group.chapters.map((ch) => {
                  const p = progressMap.get(ch.id);
                  const isStudied = Boolean(p?.isStudied);
                  const bestScore = p?.bestScore ?? 0;
                  const status = getChapterStatus(p);
                  const statusMeta = getChapterStatusMeta(status);
                  const isBookmarked = Boolean(p?.bookmarked);

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleOpen(ch)}
                      className="sv-subchapter-row flex w-full items-center justify-between gap-2.5 rounded-2xl px-2.5 py-3 text-left transition active:scale-[0.99]"
                    >
                      <span
                        data-read={isStudied || status === 'mastered' ? 'true' : 'false'}
                        className="sv-read-dot flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                      >
                        {isStudied || status === 'mastered' ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <BookOpen className="h-3.5 w-3.5" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-extrabold uppercase sv-text-accent">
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
                        <p className="truncate text-[11px] sv-text-muted">
                          <InlineRichText text={ch.learningObjective ?? ch.summary} />
                        </p>
                      </div>

                      <ChevronRight className="h-4 w-4 shrink-0 sv-text-muted" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
