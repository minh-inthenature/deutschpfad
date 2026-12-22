import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bold,
  Code,
  ExternalLink,
  Eye,
  Italic,
  List,
  Pencil,
  Pin,
  Plus,
  Quote,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  db,
  type NoteItem,
  type NoteSourceContext,
  type NoteSourceRef,
  type NoteSourceType,
} from '../db/database';
import {
  createPersonalNote,
  deleteNote,
  updateNote,
} from '../services/notesService';
import { formatNoteTimestamp, normalizeTags } from '../utils/notesHelpers';
import { formatWordWithArticle, getArticleStyle, speakGerman } from '../utils/german';
import { hapticTap } from '../utils/haptics';
import { BottomSheet } from './BottomSheet';
import { MarkdownRenderer } from './MarkdownRenderer';

export interface QuickNoteSheetProps {
  open: boolean;
  noteId: number | null;
  isNewPersonal: boolean;
  banner: string | null;
  onClose: () => void;
  onJumpToSource: (ref: NoteSourceRef) => void;
}

const SAVE_DEBOUNCE_MS = 400;

export const QuickNoteSheet: React.FC<QuickNoteSheetProps> = ({
  open,
  noteId,
  isNewPersonal,
  banner,
  onClose,
  onJumpToSource,
}) => {
  const [loading, setLoading] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState<number | null>(noteId);
  const [kind, setKind] = useState<'saved' | 'personal'>(isNewPersonal ? 'personal' : 'saved');
  const [sourceType, setSourceType] = useState<NoteSourceType>('personal');
  const [sourceLabel, setSourceLabel] = useState<string>('Personal');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [pinned, setPinned] = useState(false);
  const [context, setContext] = useState<NoteSourceContext | undefined>(undefined);
  const [sourceRef, setSourceRef] = useState<NoteSourceRef | undefined>(undefined);
  const [createdAt, setCreatedAt] = useState<number>(Date.now());
  const [updatedAt, setUpdatedAt] = useState<number>(Date.now());
  const [previewMode, setPreviewMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const creatingPromiseRef = useRef<Promise<number> | null>(null);
  const activeNoteIdRef = useRef<number | null>(noteId);
  const dirtyRef = useRef(false);
  const deletedRef = useRef(false);

  const latestRef = useRef({
    title: '',
    content: '',
    tags: [] as string[],
    pinned: false,
  });
  latestRef.current = { title, content, tags, pinned };

  const clearTimer = () => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  };

  const applyLoadedNote = (row: NoteItem) => {
    activeNoteIdRef.current = row.id ?? null;
    setActiveNoteId(row.id ?? null);
    setKind(row.kind);
    setSourceType(row.sourceType);
    setSourceLabel(row.sourceLabel || (row.kind === 'personal' ? 'Personal' : 'Saved'));
    setTitle(row.title);
    setContent(row.content);
    setTags(row.tags);
    setPinned(row.pinned);
    setContext(row.context);
    setSourceRef(row.sourceRef);
    setCreatedAt(row.createdAt);
    setUpdatedAt(row.updatedAt);
    dirtyRef.current = false;
    deletedRef.current = false;
    setSaveState('idle');
  };

  // Load or reset state when sheet opens.
  useEffect(() => {
    if (!open) return;
    clearTimer();
    creatingPromiseRef.current = null;
    dirtyRef.current = false;
    deletedRef.current = false;
    setPreviewMode(false);
    setConfirmDelete(false);
    setTagDraft('');
    setSaveState('idle');

    if (isNewPersonal || noteId === null) {
      const now = Date.now();
      activeNoteIdRef.current = null;
      setActiveNoteId(null);
      setKind('personal');
      setSourceType('personal');
      setSourceLabel('Personal');
      setTitle('');
      setContent('');
      setTags([]);
      setPinned(false);
      setContext(undefined);
      setSourceRef(undefined);
      setCreatedAt(now);
      setUpdatedAt(now);
      setLoading(false);
      window.setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 140);
      return;
    }

    let cancelled = false;
    setLoading(true);
    void db.notes.get(noteId).then((row) => {
      if (cancelled) return;
      if (row) {
        applyLoadedNote(row);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [open, noteId, isNewPersonal]);

  const flushSave = useCallback(async () => {
    clearTimer();
    if (deletedRef.current || !dirtyRef.current) return;

    const snapshot = { ...latestRef.current };
    const hasContent =
      snapshot.title.trim().length > 0 ||
      snapshot.content.trim().length > 0 ||
      snapshot.tags.length > 0;

    let targetId = activeNoteIdRef.current;

    if (targetId === null) {
      if (!hasContent) {
        dirtyRef.current = false;
        setSaveState('idle');
        return;
      }
      setSaveState('saving');
      if (!creatingPromiseRef.current) {
        creatingPromiseRef.current = createPersonalNote({
          title: snapshot.title,
          content: snapshot.content,
          tags: snapshot.tags,
          pinned: snapshot.pinned,
        }).then((created) => {
          const newId = created.id!;
          activeNoteIdRef.current = newId;
          setActiveNoteId(newId);
          setCreatedAt(created.createdAt);
          setUpdatedAt(created.updatedAt);
          return newId;
        });
      }
      targetId = await creatingPromiseRef.current;
      creatingPromiseRef.current = null;
      dirtyRef.current = false;
      setSaveState('saved');
      return;
    }

    setSaveState('saving');
    dirtyRef.current = false;
    await updateNote(targetId, {
      title: snapshot.title,
      content: snapshot.content,
      tags: snapshot.tags,
      pinned: snapshot.pinned,
    });
    setUpdatedAt(Date.now());
    setSaveState('saved');
  }, []);

  const scheduleSave = useCallback(() => {
    dirtyRef.current = true;
    setSaveState('saving');
    clearTimer();
    saveTimerRef.current = window.setTimeout(() => {
      void flushSave();
    }, SAVE_DEBOUNCE_MS);
  }, [flushSave]);

  useEffect(() => {
    return () => {
      clearTimer();
      if (dirtyRef.current && !deletedRef.current) {
        void flushSave();
      }
    };
  }, [flushSave]);

  const handleClose = () => {
    clearTimer();
    if (dirtyRef.current && !deletedRef.current) {
      void flushSave();
    }
    onClose();
  };

  const handleTogglePin = () => {
    void hapticTap();
    setPinned((prev) => {
      const next = !prev;
      latestRef.current.pinned = next;
      return next;
    });
    scheduleSave();
  };

  const handleConfirmDelete = async () => {
    clearTimer();
    deletedRef.current = true;
    dirtyRef.current = false;
    const idToDelete = activeNoteIdRef.current;
    if (idToDelete !== null) {
      await deleteNote(idToDelete);
    }
    void hapticTap();
    onClose();
  };

  const commitTagDraft = (rawInput: string) => {
    const incoming = normalizeTags(rawInput);
    if (incoming.length === 0) {
      setTagDraft('');
      return;
    }
    setTags((prev) => {
      const merged = normalizeTags([...prev, ...incoming]);
      latestRef.current.tags = merged;
      return merged;
    });
    setTagDraft('');
    scheduleSave();
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => {
      const next = prev.filter((t) => t !== tagToRemove);
      latestRef.current.tags = next;
      return next;
    });
    scheduleSave();
  };

  const applyMarkdown = (mode: 'bold' | 'italic' | 'code' | 'bullet' | 'quote') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const selected = content.slice(start, end);

    let replacement = '';
    let cursorStart = start;
    let cursorEnd = end;

    if (mode === 'bold') {
      const inner = selected || 'text';
      replacement = `**${inner}**`;
      cursorStart = start + 2;
      cursorEnd = start + 2 + inner.length;
    } else if (mode === 'italic') {
      const inner = selected || 'text';
      replacement = `*${inner}*`;
      cursorStart = start + 1;
      cursorEnd = start + 1 + inner.length;
    } else if (mode === 'code') {
      const inner = selected || 'word';
      replacement = `\`${inner}\``;
      cursorStart = start + 1;
      cursorEnd = start + 1 + inner.length;
    } else if (mode === 'bullet') {
      const lineStart = content.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const before = content.slice(0, lineStart);
      const after = content.slice(lineStart);
      const next = `${before}- ${after}`;
      setContent(next);
      latestRef.current.content = next;
      scheduleSave();
      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start + 2, end + 2);
      });
      return;
    } else if (mode === 'quote') {
      const lineStart = content.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const before = content.slice(0, lineStart);
      const after = content.slice(lineStart);
      const next = `${before}> ${after}`;
      setContent(next);
      latestRef.current.content = next;
      scheduleSave();
      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start + 2, end + 2);
      });
      return;
    }

    const next = content.slice(0, start) + replacement + content.slice(end);
    setContent(next);
    latestRef.current.content = next;
    scheduleSave();
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const handleJump = () => {
    if (!sourceRef) return;
    void flushSave();
    onJumpToSource(sourceRef);
  };

  const canDelete = activeNoteId !== null;
  const articleStyle =
    context?.article && context.article !== 'none'
      ? getArticleStyle(context.article)
      : null;

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      label={kind === 'personal' ? 'Quick note editor' : 'Saved note editor'}
      portal
      backdropClassName="!z-[70] bg-slate-950/55 pt-[calc(env(safe-area-inset-top,0px)+12px)] backdrop-blur-[2px]"
      sheetClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl pb-safe"
    >
      {/* Top Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-stone-200 bg-white px-4 pt-2 pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
              kind === 'saved'
                ? 'border border-blue-200 bg-blue-50 text-blue-800'
                : 'border border-stone-200 bg-stone-100 text-slate-700'
            }`}
          >
            {sourceType === 'personal' ? 'Personal' : sourceLabel}
          </span>
          <span className="truncate text-[11px] font-semibold sv-text-muted">
            {saveState === 'saving'
              ? 'Saving…'
              : saveState === 'saved'
                ? 'Saved'
                : loading
                  ? 'Loading…'
                  : ''}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleTogglePin}
            aria-label={pinned ? 'Unpin note' : 'Pin note'}
            aria-pressed={pinned}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-90 ${
              pinned
                ? 'border-amber-300 bg-amber-50 text-amber-700'
                : 'border-stone-200 bg-stone-50 text-stone-500'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setPreviewMode((v) => !v)}
            aria-label={previewMode ? 'Switch to edit mode' : 'Preview Markdown'}
            aria-pressed={previewMode}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-90 ${
              previewMode
                ? 'border-blue-300 bg-blue-50 text-blue-800'
                : 'border-stone-200 bg-stone-50 text-stone-600'
            }`}
          >
            {previewMode ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>

          {canDelete && !confirmDelete && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="Delete note"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 active:scale-90"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close note editor"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-700 active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inline Delete Confirmation */}
      {confirmDelete && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-red-200 bg-red-50 px-4 py-2 text-xs">
          <span className="font-bold text-red-900">Delete this note permanently?</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleConfirmDelete()}
              className="rounded-lg bg-red-700 px-2.5 py-1 text-[11px] font-bold text-white"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Optional Save Feedback Banner */}
      {banner && (
        <div className="shrink-0 border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-[11px] font-bold text-emerald-900">
          {banner}
        </div>
      )}

      {/* Scrollable Editor Body */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
        {/* Preserved Learning Context Card */}
        {context && (
          <div className="sv-surface-inset rounded-2xl border border-stone-200 p-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1">
                {(context.german || context.level) && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {context.article && context.article !== 'none' && articleStyle && (
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold ${articleStyle.solid}`}
                      >
                        {context.article}
                      </span>
                    )}
                    {context.german && (
                      <span className="font-editorial text-sm font-bold sv-text-main">
                        {context.german}
                      </span>
                    )}
                    {context.level && (
                      <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-extrabold sv-text-muted">
                        {context.level}
                      </span>
                    )}
                  </div>
                )}

                {context.translation && (
                  <p className="font-semibold sv-text-main">{context.translation}</p>
                )}

                {(context.wrongAnswer || context.correctAnswer) && (
                  <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5 text-[11px]">
                    {context.wrongAnswer && (
                      <span className="text-red-700">
                        Wrong: <strong className="line-through">{context.wrongAnswer}</strong>
                      </span>
                    )}
                    {context.correctAnswer && (
                      <span className="text-emerald-800">
                        Correct: <strong>{context.correctAnswer}</strong>
                      </span>
                    )}
                  </div>
                )}

                {context.exampleDe && (
                  <div className="border-t border-stone-200/70 pt-1.5">
                    <p className="font-semibold leading-snug sv-text-main">{context.exampleDe}</p>
                    {context.exampleEn && (
                      <p className="text-[11px] sv-text-muted">{context.exampleEn}</p>
                    )}
                  </div>
                )}

                {context.grammarRule && (
                  <p className="text-[11px] font-medium sv-text-accent">
                    {context.grammarRule}
                  </p>
                )}

                {context.explanation && (
                  <p className="text-[11px] leading-relaxed sv-text-muted">
                    {context.explanation}
                  </p>
                )}
              </div>

              {context.german && (
                <button
                  type="button"
                  onClick={() =>
                    void speakGerman(
                      context.article && context.article !== 'none'
                        ? formatWordWithArticle(context.article, context.german!)
                        : context.german!,
                    )
                  }
                  aria-label="Pronounce saved German text"
                  className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {sourceRef && (
              <div className="mt-2 border-t border-stone-200/70 pt-2">
                <button
                  type="button"
                  onClick={handleJump}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-extrabold sv-text-accent transition active:scale-95"
                >
                  <ExternalLink className="h-3 w-3" />
                  Open {sourceRef.label}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => {
            const val = e.target.value;
            setTitle(val);
            latestRef.current.title = val;
            scheduleSave();
          }}
          onBlur={() => void flushSave()}
          placeholder="Title (optional)"
          className="font-editorial w-full bg-transparent text-lg font-bold tracking-tight sv-text-main placeholder:text-stone-400 focus:outline-none"
        />

        {/* Minimal Markdown Toolbar */}
        {!previewMode && (
          <div
            className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-1"
            role="toolbar"
            aria-label="Markdown formatting"
          >
            {(
              [
                { id: 'bold', icon: Bold, label: 'Bold' },
                { id: 'italic', icon: Italic, label: 'Italic' },
                { id: 'code', icon: Code, label: 'Highlight / code' },
                { id: 'bullet', icon: List, label: 'Bullet list' },
                { id: 'quote', icon: Quote, label: 'Callout quote' },
              ] as const
            ).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                title={label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyMarkdown(id)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-stone-100 active:scale-90"
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
            <span className="ml-auto pr-1.5 text-[10px] font-semibold text-stone-400">
              Markdown
            </span>
          </div>
        )}

        {/* Content Editor / Preview */}
        {previewMode ? (
          <div className="sv-surface-card min-h-[140px] rounded-2xl p-3.5">
            {content.trim() ? (
              <MarkdownRenderer markdown={content} />
            ) : (
              <p className="text-xs italic sv-text-muted">Nothing written yet.</p>
            )}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            rows={5}
            value={content}
            onChange={(e) => {
              const val = e.target.value;
              setContent(val);
              latestRef.current.content = val;
              scheduleSave();
            }}
            onBlur={() => void flushSave()}
            placeholder={
              kind === 'saved'
                ? 'Add your own explanation, mnemonic, or example sentence...'
                : 'Write a German rule, phrase, mnemonic, or study note...'
            }
            className="w-full resize-none rounded-2xl border border-stone-200 bg-white px-3.5 py-3 text-sm leading-relaxed sv-text-main placeholder:text-stone-400 focus:border-blue-600 focus:outline-none"
          />
        )}

        {/* Tags */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-bold sv-text-muted"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="text-stone-400 hover:text-red-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                commitTagDraft(tagDraft);
              }}
              className="inline-flex items-center"
            >
              <div className="inline-flex items-center gap-1 rounded-full border border-dashed border-stone-300 bg-stone-50 px-2 py-0.5">
                <Plus className="h-3 w-3 text-stone-400" />
                <input
                  type="text"
                  value={tagDraft}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.includes(',')) {
                      commitTagDraft(val);
                    } else {
                      setTagDraft(val);
                    }
                  }}
                  onBlur={() => {
                    if (tagDraft.trim()) commitTagDraft(tagDraft);
                  }}
                  placeholder="tag"
                  aria-label="Add tag"
                  className="w-16 bg-transparent text-[11px] font-semibold sv-text-main placeholder:text-stone-400 focus:outline-none"
                />
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Footer Timestamps */}
      <div className="flex shrink-0 items-center justify-between border-t border-stone-200 bg-white px-4 py-2 text-[10px] font-semibold sv-text-muted">
        <span>Created {formatNoteTimestamp(createdAt)}</span>
        <span>Edited {formatNoteTimestamp(updatedAt)}</span>
      </div>
    </BottomSheet>
  );
};
