import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookmarkCheck, NotebookPen } from 'lucide-react';
import { db } from '../db/database';
import { useNotebook } from '../context/NotebookContext';
import type { SaveNoteDraft } from '../utils/notesHelpers';
import { hapticTap } from '../utils/haptics';

export interface SaveToNoteButtonProps {
  draft: SaveNoteDraft;
  variant?: 'icon' | 'pill';
  size?: 'sm' | 'md';
  label?: string;
  stopPropagation?: boolean;
  className?: string;
}

export const SaveToNoteButton: React.FC<SaveToNoteButtonProps> = ({
  draft,
  variant = 'icon',
  size = 'sm',
  label,
  stopPropagation = false,
  className = '',
}) => {
  const { openQuickNote } = useNotebook();
  const existing = useLiveQuery(
    () => db.notes.where('dedupeKey').equals(draft.dedupeKey).first(),
    [draft.dedupeKey],
  );
  const isSaved = Boolean(existing?.id);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) e.stopPropagation();
    void hapticTap();
    void openQuickNote(draft);
  };

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={isSaved ? 'Open saved note' : label || 'Save to note'}
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95 ${
          isSaved
            ? 'border-blue-300 bg-blue-50 text-blue-800'
            : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
        } ${className}`}
      >
        {isSaved ? (
          <BookmarkCheck className="h-3.5 w-3.5" />
        ) : (
          <NotebookPen className="h-3.5 w-3.5" />
        )}
        <span>{isSaved ? 'Saved' : label || 'Note'}</span>
      </button>
    );
  }

  const dim = size === 'md' ? 'h-9 w-9' : 'h-8 w-8';
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isSaved ? 'Edit saved note' : label || 'Save to note'}
      title={isSaved ? 'Edit saved note' : label || 'Save to note'}
      className={`flex ${dim} shrink-0 items-center justify-center rounded-full border transition active:scale-90 ${
        isSaved
          ? 'border-blue-300 bg-blue-50 text-blue-800'
          : 'border-stone-200 bg-stone-50 text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800'
      } ${className}`}
    >
      {isSaved ? (
        <BookmarkCheck className="h-4 w-4" />
      ) : (
        <NotebookPen className="h-3.5 w-3.5" />
      )}
    </button>
  );
};
