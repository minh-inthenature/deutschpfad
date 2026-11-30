import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { GrammarProgress } from '../db/database';
import { GRAMMAR_CHAPTERS } from '../data/grammar';
import type { GrammarChapter } from '../types/grammar';
import { getLevelStyle } from '../utils/german';
import { InlineRichText } from './MarkdownRenderer';

interface GrammarBookIndexProps {
  progressMap: Map<string, GrammarProgress>;
  progressLoaded: boolean;
  onOpenChapter: (chapter: GrammarChapter) => void;
}

const PASS_THRESHOLD = 80;

export const GrammarBookIndex: React.FC<GrammarBookIndexProps> = ({
  progressMap,
  progressLoaded,
  onOpenChapter,
}) => {
  const [topicQuery, setTopicQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const studiedCount = useMemo(
    () => GRAMMAR_CHAPTERS.filter((ch) => progressMap.get(ch.id)?.isStudied).length,
    [progressMap],
  );

  // "Continue Reading" persisted in Dexie grammarProgress.lastReadAt
  const continueTarget = useMemo(() => {
    const rows = Array.from(progressMap.values()).sort(
      (a, b) => b.lastReadAt - a.lastReadAt,
    );
    const latest = rows[0];
    if (latest) {
      if (!latest.isStudied) {
        const ch = GRAMMAR_CHAPTERS.find((c) => c.id === latest.chapterId);
        if (ch) return { chapter: ch, isResume: true };
      }
      const latestIdx = GRAMMAR_CHAPTERS.findIndex((c) => c.id === latest.chapterId);
      const nextUnread =
        GRAMMAR_CHAPTERS.slice(latestIdx + 1).find(
          (c) => !progressMap.get(c.id)?.isStudied,
        ) ?? GRAMMAR_CHAPTERS.find((c) => !progressMap.get(c.id)?.isStudied);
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
    if (!q) return GRAMMAR_CHAPTERS;
    return GRAMMAR_CHAPTERS.filter((ch) => {
      const haystack = [
        ch.id,
        ch.title,
        ch.germanTitle,
        ch.summary,
        ch.stageSubtitle ?? '',
        ...ch.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
        ...ch.achtungTips.map((t) => t.title),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [topicQuery]);

  const stageGroups = useMemo(() => {
    const groups: { label: string; chapters: GrammarChapter[] }[] = [];
    const bySubtitle = new Map<string, GrammarChapter[]>();
    for (const ch of filteredChapters) {
      const key =
        ch.stageSubtitle ??
        (ch.stage === 1 ? 'Stage 1 · Core Grammar' : 'Stage 2 · Syntax & Complex Grammar');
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
    // Dismiss mobile virtual keyboard cleanly before mounting full-screen lesson
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    searchInputRef.current?.blur();
    window.scrollTo(0, 0);
    onOpenChapter(chapter);
  };

  return (
    <div className="space-y-4">
      {/* Topic Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          ref={searchInputRef}
          type="text"
          value={topicQuery}
          onChange={(e) => setTopicQuery(e.target.value)}
          placeholder="Search topics, cases, verbs, Perfekt..."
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

      {/* Continue Reading Hero Card */}
      {progressLoaded && !topicQuery.trim() && continueTarget.chapter && (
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
              {continueTarget.chapter.germanTitle} · ~{continueTarget.chapter.readingMinutes} min
              · {studiedCount}/{GRAMMAR_CHAPTERS.length} studied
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
            No grammar chapters match &ldquo;{topicQuery}&rdquo;
          </p>
          <p className="mt-0.5 text-xs sv-text-muted">
            Try searching terms like Dativ, Adjective, Perfekt, N-Declension, or V2.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {stageGroups.map((group) => (
            <section key={group.label} className="sv-surface-card overflow-hidden rounded-3xl shadow-xs">
              <div className="px-4 pt-3.5 pb-2">
                <span className="sv-chapter-badge inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  {group.label}
                </span>
              </div>

              <div className="sv-divider-inner px-3 pb-3">
                {group.chapters.map((ch) => {
                  const p = progressMap.get(ch.id);
                  const isStudied = Boolean(p?.isStudied);
                  const bestScore = p?.bestScore ?? 0;
                  const attempts = p?.attempts ?? 0;
                  const needsReview = attempts > 0 && bestScore < PASS_THRESHOLD;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleOpen(ch)}
                      className="sv-subchapter-row flex w-full items-center justify-between gap-2.5 rounded-2xl px-2.5 py-3 text-left transition active:scale-[0.99]"
                    >
                      <span
                        data-read={isStudied ? 'true' : 'false'}
                        className="sv-read-dot flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                      >
                        {isStudied ? (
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
                          {needsReview && (
                            <span className="rounded-full bg-amber-50 px-2 py-0 text-[10px] font-extrabold text-amber-900">
                              Needs Review
                            </span>
                          )}
                          {bestScore >= PASS_THRESHOLD && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0 text-[10px] font-extrabold text-emerald-800">
                              {bestScore}%
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-bold sv-text-main">
                          {ch.title}
                        </p>
                        <p className="truncate text-[11px] sv-text-muted">
                          <InlineRichText text={ch.summary} />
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
