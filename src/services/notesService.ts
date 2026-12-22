import { db, type NoteItem } from '../db/database';
import { normalizeTags, type SaveNoteDraft } from '../utils/notesHelpers';

/**
 * Saves a learning item into the unified Notebook, or opens the existing note
 * when the same `dedupeKey` has already been saved. Never overwrites user edits.
 */
export async function saveOrOpenLearningNote(
  draft: SaveNoteDraft,
): Promise<{ note: NoteItem; created: boolean }> {
  const now = Date.now();
  return db.transaction('rw', db.notes, async () => {
    const existing = await db.notes.where('dedupeKey').equals(draft.dedupeKey).first();
    if (existing?.id !== undefined) {
      const mergedContext = draft.context
        ? { ...draft.context, ...existing.context }
        : existing.context;
      const mergedRef = existing.sourceRef ?? draft.sourceRef;
      const needsBackfill =
        (!existing.sourceRef && Boolean(draft.sourceRef)) ||
        (!existing.context && Boolean(draft.context));
      if (needsBackfill) {
        await db.notes.update(existing.id, {
          context: mergedContext,
          sourceRef: mergedRef,
        });
      }
      return {
        note: {
          ...existing,
          context: mergedContext,
          sourceRef: mergedRef,
        },
        created: false,
      };
    }

    const row: NoteItem = {
      kind: 'saved',
      title: draft.title.trim(),
      content: (draft.content ?? '').trim(),
      tags: normalizeTags(draft.tags ?? []),
      pinned: false,
      sourceType: draft.sourceType,
      sourceLabel: draft.sourceLabel,
      topic: draft.topic,
      dedupeKey: draft.dedupeKey,
      context: draft.context,
      sourceRef: draft.sourceRef,
      createdAt: now,
      updatedAt: now,
    };
    const id = await db.notes.add(row);
    return {
      note: { ...row, id: Number(id) },
      created: true,
    };
  });
}

export async function createPersonalNote(input: {
  title?: string;
  content?: string;
  tags?: string[];
  topic?: string;
  pinned?: boolean;
} = {}): Promise<NoteItem> {
  const now = Date.now();
  const row: NoteItem = {
    kind: 'personal',
    title: (input.title ?? '').trim(),
    content: input.content ?? '',
    tags: normalizeTags(input.tags ?? []),
    pinned: Boolean(input.pinned),
    sourceType: 'personal',
    sourceLabel: 'Personal',
    topic: input.topic?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };
  const id = await db.notes.add(row);
  return { ...row, id: Number(id) };
}

export async function updateNote(
  id: number,
  patch: Partial<Pick<NoteItem, 'title' | 'content' | 'tags' | 'pinned' | 'topic'>>,
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', [db.notes, db.mistakeLogs], async () => {
    const existing = await db.notes.get(id);
    if (!existing) return;

    const nextPatch: Partial<NoteItem> = {
      updatedAt: now,
    };
    if (patch.title !== undefined) nextPatch.title = patch.title;
    if (patch.content !== undefined) nextPatch.content = patch.content;
    if (patch.tags !== undefined) nextPatch.tags = normalizeTags(patch.tags);
    if (patch.pinned !== undefined) nextPatch.pinned = patch.pinned;
    if (patch.topic !== undefined) nextPatch.topic = patch.topic.trim() || undefined;

    await db.notes.update(id, nextPatch);

    // Keep Mistake Notebook note preview in sync without altering mistake review logic.
    if (
      existing.sourceType === 'mistake' &&
      existing.sourceRef?.mistakeId !== undefined &&
      patch.content !== undefined
    ) {
      const mRow = await db.mistakeLogs.get(existing.sourceRef.mistakeId);
      if (mRow) {
        await db.mistakeLogs.update(existing.sourceRef.mistakeId, {
          userNote: patch.content.trim(),
          updatedAt: now,
        });
      }
    }
  });
}

export async function toggleNotePinned(id: number): Promise<boolean> {
  const now = Date.now();
  let nextPinned = false;
  await db.transaction('rw', db.notes, async () => {
    const existing = await db.notes.get(id);
    if (!existing) return;
    nextPinned = !existing.pinned;
    await db.notes.update(id, { pinned: nextPinned, updatedAt: now });
  });
  return nextPinned;
}

export async function deleteNote(id: number): Promise<void> {
  await db.notes.delete(id);
}

/**
 * Idempotent startup safeguard ensuring any non-empty Mistake Notebook notes
 * exist inside the unified `notes` table without duplicating or overwriting edits.
 */
export async function ensureMistakeNotesMigrated(): Promise<void> {
  await db.transaction('rw', [db.mistakeLogs, db.notes], async () => {
    const mistakes = await db.mistakeLogs.toArray();
    const now = Date.now();
    const toAdd: NoteItem[] = [];
    for (const m of mistakes) {
      const trimmed = m.userNote?.trim();
      if (!trimmed || m.id === undefined) continue;
      const dedupeKey = `mistake:${m.id}`;
      const existing = await db.notes.where('dedupeKey').equals(dedupeKey).first();
      if (existing) continue;
      toAdd.push({
        kind: 'saved',
        title: m.itemTitle,
        content: trimmed,
        tags: normalizeTags([m.mistakeType, 'mistake']),
        pinned: false,
        sourceType: 'mistake',
        sourceLabel: `Mistake · ${m.mistakeType}`,
        topic: m.mistakeType,
        dedupeKey,
        context: {
          german: m.correctAnswer,
          wrongAnswer: m.lastWrongAnswer,
          correctAnswer: m.correctAnswer,
          explanation: m.explanation,
          grammarRule: m.chapterRef || m.chapterId,
        },
        sourceRef: {
          kind: 'mistake',
          mistakeId: m.id,
          vocabId: m.vocabId ?? undefined,
          chapterId: m.chapterId,
          label: 'Mistake Notebook',
        },
        createdAt: m.updatedAt || now,
        updatedAt: m.updatedAt || now,
      });
    }
    if (toAdd.length > 0) {
      await db.notes.bulkAdd(toAdd);
    }
  });
}
