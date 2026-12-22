import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ExternalLink,
  NotebookPen,
  Pin,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { db, type NoteItem } from '../db/database';
import { useBackHandler } from '../context/BackNavigationContext';
import { useNotebook } from '../context/NotebookContext';
import { toggleNotePinned } from '../services/notesService';
import {
  filterAndSortNotes,
  formatNoteTimestamp,
  getNotePreviewText,
  type NoteFilter,
} from '../utils/notesHelpers';
import { hapticTap } from '../utils/haptics';

interface NotebookViewProps {
  onClose: () => void;
}

export const NotebookView: React.FC<NotebookViewProps> = ({ onClose }) => {
  useBackHandler(true, onClose);
  const { openQuickNote, openNoteById, jumpToSource } = useNotebook();
  const notes = useLiveQuery(() => db.notes.toArray(), []);

  const [filter, setFilter] = useState<NoteFilter>('all');
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const counts = useMemo(() => {
    const all = notes ?? [];
    let saved = 0;
    let personal = 0;
    for (const n of all) {
      if (n.kind === 'saved') saved++;
      else personal++;
    }
    return { all: all.length, saved, personal };
  }, [notes]);

  const { pinned, recent, totalMatches } = useMemo(
    () => filterAndSortNotes(notes ?? [], filter, query, activeTag),
    [notes, filter, query, activeTag],
  );

  const renderNoteCard = (note: NoteItem) => {
    const preview = getNotePreviewText(note);
    const displayTitle =
      note.title.trim() ||
      note.context?.german ||
      (note.kind === 'saved' ? note.sourceLabel || 'Saved Note' : 'Untitled note');

    return (
      <article
        key={note.id}
        onClick={() => note.id !== undefined && openNoteById(note.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (note.id !== undefined) openNoteById(note.id);
          }
        }}
        className="sv-surface-card cursor-pointer rounded-2xl p-3.5 shadow-2xs transition active:scale-[0.99]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                note.kind === 'saved'
                  ? 'border border-blue-200 bg-blue-50 text-blue-800'
                  : 'border border-stone-200 bg-stone-100 text-slate-700'
              }`}
            >
              {note.kind === 'saved' ? note.sourceLabel || 'Saved' : 'Personal'}
            </span>
            {note.topic && note.kind === 'saved' && (
              <span className="sv-surface-inset truncate rounded-md px-1.5 py-0.5 text-[10px] font-bold sv-text-muted">
                {note.topic}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void hapticTap();
              if (note.id !== undefined) void toggleNotePinned(note.id);
            }}
            aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition active:scale-90 ${
              note.pinned
                ? 'border-amber-300 bg-amber-50 text-amber-700'
                : 'border-transparent text-stone-400 hover:bg-stone-100 hover:text-stone-600'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${note.pinned ? 'fill-current' : ''}`} />
          </button>
        </div>

        <h3 className="font-editorial mt-1.5 line-clamp-1 text-base font-bold leading-snug sv-text-main">
          {displayTitle}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed sv-text-muted">
          {preview}
        </p>

        {note.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {note.tags.slice(0, 4).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTag((prev) => (prev === tag ? null : tag));
                }}
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                  activeTag === tag
                    ? 'bg-slate-950 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-stone-100 pt-2 text-[10px] font-semibold sv-text-muted">
          <span>{formatNoteTimestamp(note.updatedAt)}</span>
          {note.sourceRef && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                jumpToSource(note.sourceRef!);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-stone-50 px-2 py-0.5 font-extrabold sv-text-accent hover:bg-stone-100 active:scale-95"
            >
              <ExternalLink className="h-2.5 w-2.5" />
              {note.sourceRef.label}
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-dvh w-full bg-[#f1efe9] sv-fullscreen-bg">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-paper shadow-xl ring-1 ring-stone-900/10 pt-safe pb-safe">
        {/* Sticky Header */}
        <header className="sv-lesson-header sticky top-0 z-20 shrink-0 px-4 pt-3 pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to Home"
                className="sv-pill-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full active:scale-90"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="font-editorial text-xl font-bold leading-none sv-text-main">
                  Notebook
                </h1>
                <p className="mt-1 truncate text-[11px] font-medium sv-text-muted">
                  {counts.all} note{counts.all === 1 ? '' : 's'} · {counts.saved} saved ·{' '}
                  {counts.personal} personal
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void hapticTap();
                void openQuickNote();
              }}
              className="sv-primary-cta inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-xs font-extrabold shadow-xs transition active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              New Note
            </button>
          </div>

          {/* Search */}
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes, words, grammar, tags..."
              autoCorrect="off"
              spellCheck={false}
              className="w-full rounded-2xl border border-stone-300 bg-white py-2 pr-9 pl-9 text-sm font-medium sv-text-main placeholder:text-stone-400 focus:border-blue-600 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-stone-200 text-slate-700"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-2xl border border-stone-200 bg-stone-100 p-1">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'saved', label: `Saved (${counts.saved})` },
                { id: 'personal', label: `Personal (${counts.personal})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl py-1.5 text-[11px] font-bold transition ${
                  filter === tab.id ? 'bg-white text-slate-950 shadow-2xs' : 'text-stone-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTag && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[11px] font-semibold sv-text-muted">Tag filter:</span>
              <button
                type="button"
                onClick={() => setActiveTag(null)}
                className="inline-flex items-center gap-1 rounded-full bg-slate-950 px-2.5 py-0.5 text-[11px] font-bold text-white"
              >
                #{activeTag}
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </header>

        {/* Body */}
        <main className="flex-1 space-y-5 px-4 py-4">
          {counts.all === 0 ? (
            <div className="sv-surface-card rounded-3xl p-7 text-center shadow-xs">
              <NotebookPen className="mx-auto h-10 w-10 text-blue-700" />
              <h2 className="font-editorial mt-3 text-lg font-bold sv-text-main">
                Your German Notebook is empty
              </h2>
              <p className="mt-1 text-xs leading-relaxed sv-text-muted">
                Save words, grammar rules, Satzbau sentences, or mistakes while studying — or jot
                down your own notes offline.
              </p>
              <button
                type="button"
                onClick={() => void openQuickNote()}
                className="sv-primary-cta mt-4 inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
              >
                <Plus className="h-4 w-4" />
                Create First Note
              </button>
            </div>
          ) : totalMatches === 0 ? (
            <div className="sv-surface-card rounded-3xl p-7 text-center shadow-xs">
              <p className="text-sm font-bold sv-text-main">No matching notes</p>
              <p className="mt-1 text-xs sv-text-muted">
                Try clearing your search, filter, or tag selection.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                  setActiveTag(null);
                }}
                className="sv-pill-btn mt-3 rounded-xl px-3.5 py-1.5 text-xs font-bold"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              {pinned.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="flex items-center gap-1.5 px-0.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-muted">
                    <Pin className="h-3 w-3 fill-current text-amber-600" />
                    Pinned ({pinned.length})
                  </h2>
                  <div className="space-y-2.5">{pinned.map(renderNoteCard)}</div>
                </section>
              )}

              {recent.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-muted">
                    {pinned.length > 0 ? 'Recent' : 'Notes'} ({recent.length})
                  </h2>
                  <div className="space-y-2.5">{recent.map(renderNoteCard)}</div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
