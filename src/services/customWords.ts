import {
  db,
  type CefrLevel,
  type GermanArticle,
  type NoteItem,
  type PartOfSpeech,
  type VocabItem,
  type VocabStatus,
} from '../db/database';

export const CUSTOM_WORDS_STORAGE_KEY = 'deutschpfad_custom_words';

export interface CustomWordInput {
  level: CefrLevel;
  topic: string;
  article: GermanArticle;
  gender?: string;
  word: string;
  plural: string;
  meaning: string;
  meaningVi?: string;
  exampleDe: string;
  exampleEn: string;
  partOfSpeech?: PartOfSpeech;
  detailedPos?: VocabItem['detailedPos'];
  verbForms?: string;
  adjectiveForms?: string;
  requiredCase?: string;
  isCustom?: boolean;
}

export interface CustomWordStored extends CustomWordInput {
  german: string;
  partOfSpeech: PartOfSpeech;
  isCustom: true;
  createdAt: number;
}

function makeWordKey(word: string, article: string): string {
  return `${word.trim().toLowerCase()}|${(article || 'none').trim().toLowerCase()}`;
}

function normalizeArticle(raw: unknown): GermanArticle {
  const s = typeof raw === 'string' ? raw.trim().toLowerCase() : 'none';
  if (s === 'der' || s === 'die' || s === 'das') return s;
  return 'none';
}

function normalizeGender(article: GermanArticle, rawGender?: unknown): string {
  if (article === 'der') return 'masc.';
  if (article === 'die') return 'fem.';
  if (article === 'das') return 'neut.';
  return typeof rawGender === 'string' ? rawGender.trim() : '';
}

function normalizeLevel(raw: unknown): CefrLevel {
  const s = typeof raw === 'string' ? raw.trim().toUpperCase() : 'A1';
  if (s === 'A0' || s === 'A1' || s === 'A2' || s === 'B1') return s;
  return 'A1';
}

function normalizePartOfSpeech(
  article: GermanArticle,
  rawPos?: unknown,
): PartOfSpeech {
  const s = typeof rawPos === 'string' ? rawPos.trim().toLowerCase() : '';
  if (s === 'noun' || s === 'verb' || s === 'adjective' || s === 'phrase') return s;
  if (article !== 'none') return 'noun';
  return 'phrase';
}

export function getStoredCustomWords(): CustomWordStored[] {
  try {
    const raw = localStorage.getItem(CUSTOM_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomWordStored =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CustomWordStored).word === 'string' &&
        (item as CustomWordStored).word.trim().length > 0,
    );
  } catch {
    return [];
  }
}

function saveStoredCustomWords(words: CustomWordStored[]): void {
  try {
    localStorage.setItem(CUSTOM_WORDS_STORAGE_KEY, JSON.stringify(words));
  } catch {
    // ignore quota/storage errors
  }
}

export function toCustomWordStored(input: CustomWordInput): CustomWordStored | null {
  const word = (input.word ?? '').trim();
  const meaning = (input.meaning ?? '').trim();
  if (!word || !meaning) return null;

  const article = normalizeArticle(input.article);
  const gender = normalizeGender(article, input.gender);
  const partOfSpeech = normalizePartOfSpeech(article, input.partOfSpeech);
  const level = normalizeLevel(input.level);
  const topic = (input.topic ?? '').trim() || 'AI Custom';
  const plural =
    (input.plural ?? '').trim() || (article !== 'none' ? `die ${word}` : '—');
  const exampleDe = (input.exampleDe ?? '').trim() || `${word}.`;
  const exampleEn = (input.exampleEn ?? '').trim() || meaning;

  return {
    level,
    topic,
    article,
    gender,
    word,
    german: word,
    plural,
    meaning,
    exampleDe,
    exampleEn,
    partOfSpeech,
    isCustom: true,
    createdAt: Date.now(),
  };
}

function toNewVocabRow(item: CustomWordStored): VocabItem {
  return {
    german: item.word,
    word: item.word,
    article: item.article,
    gender: item.gender,
    plural: item.plural,
    meaning: item.meaning,
    exampleDe: item.exampleDe,
    exampleEn: item.exampleEn,
    level: item.level,
    topic: item.topic,
    partOfSpeech: item.partOfSpeech,
    isCustom: true,
    status: 'new',
    easeFactor: 2.5,
    intervalDays: 0,
    nextReviewAt: Date.now(),
  };
}

export function normalizeVocabWord(word: string): string {
  return word.trim().normalize('NFC').toLowerCase();
}

export function matchesVocabWord(item: VocabItem, words: Set<string>): boolean {
  return words.has(normalizeVocabWord(item.german)) ||
    (item.word !== undefined && words.has(normalizeVocabWord(item.word)));
}

export async function saveLookupWord(
  input: CustomWordInput,
  surfaceWord: string,
  grammarNote: string,
): Promise<VocabItem> {
  const item = toCustomWordStored(input);
  if (!item) throw new Error('A word and translation are required.');

  const words = new Set([item.word, surfaceWord].map(normalizeVocabWord));
  const result = await db.transaction('rw', db.vocab, async () => {
    const existing = await db.vocab.filter((row) => matchesVocabWord(row, words)).first();
    if (existing) return { row: existing, inserted: false };

    const isInflected = normalizeVocabWord(surfaceWord) !== normalizeVocabWord(item.word);
    const row: VocabItem = {
      ...toNewVocabRow(item),
      meaningVi: input.meaningVi || undefined,
      grammarNote: grammarNote || undefined,
      detailedPos: input.detailedPos,
      requiredCase: input.requiredCase || undefined,
      verbForms: input.verbForms || (isInflected && item.partOfSpeech === 'verb' ? surfaceWord : undefined),
      adjectiveForms: input.adjectiveForms || (isInflected && item.partOfSpeech === 'adjective' ? surfaceWord : undefined),
      status: 'learning',
      lapses: 0,
      isLeech: false,
    };
    const id = await db.vocab.add(row);
    return { row: { ...row, id }, inserted: true };
  });

  if (result.inserted) {
    saveStoredCustomWords([...getStoredCustomWords(), item]);
  }
  return result.row;
}

/**
 * Adds custom words to `deutschpfad_custom_words` in localStorage and syncs them into
 * Dexie `db.vocab`, strictly deduplicated by `lowercase word + article`.
 */
export async function addCustomWords(
  inputs: CustomWordInput[],
): Promise<{ added: CustomWordStored[]; skippedCount: number }> {
  const result = await db.transaction('rw', db.vocab, async () => {
    const existing = await db.vocab.toArray();
    const seenKeys = new Set([
      ...existing.map((word) => makeWordKey(word.word ?? word.german, word.article)),
      ...getStoredCustomWords().map((word) => makeWordKey(word.word, word.article)),
    ]);
    const added: CustomWordStored[] = [];
    for (const input of inputs) {
      const word = toCustomWordStored(input);
      if (!word) continue;
      const key = makeWordKey(word.word, word.article);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      added.push(word);
    }
    if (added.length > 0) await db.vocab.bulkAdd(added.map(toNewVocabRow));
    return { added, skippedCount: inputs.length - added.length };
  });

  if (result.added.length > 0) {
    saveStoredCustomWords([...getStoredCustomWords(), ...result.added]);
  }
  return result;
}

/**
 * Ensures any words stored in `deutschpfad_custom_words` are present in `db.vocab`
 * on app startup (without duplicating built-in or existing entries).
 */
export async function syncCustomWordsToDb(): Promise<void> {
  const stored = getStoredCustomWords();
  if (stored.length === 0) return;

  const existingDbVocab = await db.vocab.toArray();
  const existingKeys = new Map<string, VocabItem>();
  for (const v of existingDbVocab) {
    existingKeys.set(makeWordKey(v.word ?? v.german, v.article), v);
  }

  const now = Date.now();
  const toInsert: VocabItem[] = [];

  for (const item of stored) {
    const key = makeWordKey(item.word, item.article);
    const match = existingKeys.get(key);
    if (!match) {
      toInsert.push({
        german: item.word,
        word: item.word,
        article: item.article,
        gender: item.gender,
        plural: item.plural,
        meaning: item.meaning,
        exampleDe: item.exampleDe,
        exampleEn: item.exampleEn,
        level: item.level,
        topic: item.topic,
        partOfSpeech: item.partOfSpeech,
        isCustom: true,
        status: 'new',
        easeFactor: 2.5,
        intervalDays: 0,
        nextReviewAt: now,
      });
    } else if (match.id && !match.isCustom && item.isCustom) {
      // Ensure custom flag is preserved
      await db.vocab.update(match.id, { isCustom: true });
    }
  }

  if (toInsert.length > 0) {
    await db.vocab.bulkAdd(toInsert);
  }
}

export interface CustomDeckBackupPayload {
  version: 1;
  exportedAt: string;
  customWords: CustomWordStored[];
  studyProgress: Array<{
    word: string;
    article: GermanArticle;
    status: VocabStatus;
    easeFactor: number;
    intervalDays: number;
    nextReviewAt: number;
  }>;
  notes?: NoteItem[];
}

export async function exportCustomWordsBackup(): Promise<CustomDeckBackupPayload> {
  const customWords = getStoredCustomWords();
  const [allVocab, notes] = await Promise.all([
    db.vocab.toArray(),
    db.notes.toArray(),
  ]);

  const studyProgress = allVocab
    .filter((v) => v.status !== 'new' || v.isCustom)
    .map((v) => ({
      word: v.word ?? v.german,
      article: v.article,
      status: v.status,
      easeFactor: v.easeFactor,
      intervalDays: v.intervalDays,
      nextReviewAt: v.nextReviewAt,
    }));

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    customWords,
    studyProgress,
    notes,
  };
}

export async function importCustomWordsBackup(
  rawJson: string,
): Promise<{ importedWords: number; restoredProgress: number; importedNotes: number }> {
  const parsed = JSON.parse(rawJson) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON backup file.');
  }

  const obj = parsed as Partial<CustomDeckBackupPayload>;
  const wordsToImport = Array.isArray(obj.customWords) ? obj.customWords : [];
  const progressList = Array.isArray(obj.studyProgress) ? obj.studyProgress : [];
  const notesToImport = Array.isArray(obj.notes) ? obj.notes : [];

  const { added } = await addCustomWords(wordsToImport);

  let restoredProgress = 0;
  if (progressList.length > 0) {
    const allVocab = await db.vocab.toArray();
    const vocabByKey = new Map<string, VocabItem>();
    for (const v of allVocab) {
      vocabByKey.set(makeWordKey(v.word ?? v.german, v.article), v);
    }

    for (const prog of progressList) {
      if (!prog || typeof prog.word !== 'string') continue;
      const key = makeWordKey(prog.word, prog.article ?? 'none');
      const match = vocabByKey.get(key);
      if (match?.id && (prog.status === 'new' || prog.status === 'learning' || prog.status === 'mastered')) {
        await db.vocab.update(match.id, {
          status: prog.status,
          easeFactor: typeof prog.easeFactor === 'number' ? prog.easeFactor : match.easeFactor,
          intervalDays: typeof prog.intervalDays === 'number' ? prog.intervalDays : match.intervalDays,
          nextReviewAt: typeof prog.nextReviewAt === 'number' ? prog.nextReviewAt : match.nextReviewAt,
        });
        restoredProgress++;
      }
    }
  }

  let importedNotes = 0;
  if (notesToImport.length > 0) {
    await db.transaction('rw', db.notes, async () => {
      const existing = await db.notes.toArray();
      const dedupeKeys = new Set(
        existing.map((n) => n.dedupeKey).filter((k): k is string => Boolean(k)),
      );
      const signatureKeys = new Set(
        existing.map((n) => `${n.kind}|${n.title}|${n.content}|${n.createdAt}`),
      );
      const batch: NoteItem[] = [];
      for (const raw of notesToImport) {
        if (!raw || typeof raw !== 'object') continue;
        if (raw.kind !== 'saved' && raw.kind !== 'personal') continue;
        if (raw.dedupeKey && dedupeKeys.has(raw.dedupeKey)) continue;
        const sig = `${raw.kind}|${raw.title ?? ''}|${raw.content ?? ''}|${raw.createdAt ?? 0}`;
        if (signatureKeys.has(sig)) continue;
        const { id: _ignoreId, ...rest } = raw;
        if (rest.dedupeKey) dedupeKeys.add(rest.dedupeKey);
        signatureKeys.add(sig);
        batch.push({
          ...rest,
          title: typeof rest.title === 'string' ? rest.title : '',
          content: typeof rest.content === 'string' ? rest.content : '',
          tags: Array.isArray(rest.tags) ? rest.tags.filter((t): t is string => typeof t === 'string') : [],
          pinned: Boolean(rest.pinned),
          createdAt: typeof rest.createdAt === 'number' ? rest.createdAt : Date.now(),
          updatedAt: typeof rest.updatedAt === 'number' ? rest.updatedAt : Date.now(),
        });
      }
      if (batch.length > 0) {
        await db.notes.bulkAdd(batch);
        importedNotes = batch.length;
      }
    });
  }

  return {
    importedWords: added.length,
    restoredProgress,
    importedNotes,
  };
}

/**
 * Deletes a single custom word from `deutschpfad_custom_words` in localStorage,
 * `db.vocab`, `db.dictionaryCache`, and `db.mistakeLogs`.
 */
export async function deleteCustomWord(params: {
  word: string;
  article?: string;
  vocabId?: number;
}): Promise<void> {
  const targetWordLower = params.word.trim().toLowerCase();
  const targetArticleLower = (params.article || '').trim().toLowerCase();

  // 1. Remove from localStorage
  const stored = getStoredCustomWords();
  const filtered = stored.filter((item) => {
    const wMatch = item.word.trim().toLowerCase() === targetWordLower;
    if (!wMatch) return true;
    if (targetArticleLower) {
      return item.article.trim().toLowerCase() !== targetArticleLower;
    }
    return false;
  });
  saveStoredCustomWords(filtered);

  // 2. Remove from db.vocab and db.mistakeLogs
  const matchingVocab = await db.vocab
    .filter((v) => {
      if (!v.isCustom) return false;
      const wMatch = (v.word ?? v.german).trim().toLowerCase() === targetWordLower;
      if (!wMatch) return false;
      return targetArticleLower
        ? v.article.trim().toLowerCase() === targetArticleLower
        : true;
    })
    .toArray();

  const idsToDelete = new Set<number>();
  if (params.vocabId !== undefined) idsToDelete.add(params.vocabId);
  for (const v of matchingVocab) {
    if (v.id !== undefined) idsToDelete.add(v.id);
  }

  for (const id of idsToDelete) {
    await db.vocab.delete(id);
    await db.mistakeLogs.where('vocabId').equals(id).delete();
  }

  // Also remove any mistakeLogs whose itemTitle references the deleted custom word
  const withArticle =
    targetArticleLower && targetArticleLower !== 'none'
      ? `${targetArticleLower} ${targetWordLower}`
      : targetWordLower;
  await db.mistakeLogs
    .filter((m) => {
      const titleLower = m.itemTitle.trim().toLowerCase();
      return titleLower === targetWordLower || titleLower === withArticle;
    })
    .delete();
}

/**
 * Clears all custom AI words from `localStorage`, `db.vocab`, and related `db.mistakeLogs`.
 */
export async function clearAllCustomWords(): Promise<number> {
  const customVocab = await db.vocab.filter((v) => Boolean(v.isCustom)).toArray();
  const customIds = customVocab.map((v) => v.id).filter((id): id is number => id !== undefined);

  for (const id of customIds) {
    await db.vocab.delete(id);
    await db.mistakeLogs.where('vocabId').equals(id).delete();
  }

  const storedCount = getStoredCustomWords().length;
  saveStoredCustomWords([]);
  return Math.max(customIds.length, storedCount);
}
