import React, { createContext, useCallback, useContext, useState } from 'react';
import type { NoteSourceRef } from '../db/database';
import { saveOrOpenLearningNote } from '../services/notesService';
import type { SaveNoteDraft } from '../utils/notesHelpers';
import { QuickNoteSheet } from '../components/QuickNoteSheet';

interface NotebookContextValue {
  openNotebook: () => void;
  openQuickNote: (draft?: SaveNoteDraft) => Promise<void>;
  openNoteById: (noteId: number) => void;
  jumpToSource: (ref: NoteSourceRef) => void;
}

const NotebookContext = createContext<NotebookContextValue | null>(null);

interface QuickNoteState {
  open: boolean;
  noteId: number | null;
  isNewPersonal: boolean;
  banner: string | null;
}

interface NotebookProviderProps {
  onOpenNotebook: () => void;
  onJumpToSource: (ref: NoteSourceRef) => void;
  children: React.ReactNode;
}

export const NotebookProvider: React.FC<NotebookProviderProps> = ({
  onOpenNotebook,
  onJumpToSource,
  children,
}) => {
  const [sheetState, setSheetState] = useState<QuickNoteState>({
    open: false,
    noteId: null,
    isNewPersonal: false,
    banner: null,
  });

  const openQuickNote = useCallback(async (draft?: SaveNoteDraft) => {
    if (!draft) {
      setSheetState({
        open: true,
        noteId: null,
        isNewPersonal: true,
        banner: null,
      });
      return;
    }

    const { note, created } = await saveOrOpenLearningNote(draft);
    setSheetState({
      open: true,
      noteId: note.id ?? null,
      isNewPersonal: false,
      banner: created
        ? 'Saved to Notebook — add your own explanation below'
        : 'Already saved — editing your note',
    });
  }, []);

  const openNoteById = useCallback((noteId: number) => {
    setSheetState({
      open: true,
      noteId,
      isNewPersonal: false,
      banner: null,
    });
  }, []);

  const closeSheet = useCallback(() => {
    setSheetState((prev) => ({ ...prev, open: false, banner: null }));
  }, []);

  const jumpToSource = useCallback(
    (ref: NoteSourceRef) => {
      setSheetState((prev) => ({ ...prev, open: false, banner: null }));
      onJumpToSource(ref);
    },
    [onJumpToSource],
  );

  return (
    <NotebookContext.Provider
      value={{
        openNotebook: onOpenNotebook,
        openQuickNote,
        openNoteById,
        jumpToSource,
      }}
    >
      {children}
      <QuickNoteSheet
        open={sheetState.open}
        noteId={sheetState.noteId}
        isNewPersonal={sheetState.isNewPersonal}
        banner={sheetState.banner}
        onClose={closeSheet}
        onJumpToSource={jumpToSource}
      />
    </NotebookContext.Provider>
  );
};

export function useNotebook(): NotebookContextValue {
  const ctx = useContext(NotebookContext);
  if (!ctx) {
    throw new Error('useNotebook must be used within a NotebookProvider');
  }
  return ctx;
}
