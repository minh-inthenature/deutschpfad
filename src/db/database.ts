import Dexie, { type EntityTable } from 'dexie';
import { createEmptyCard, fsrs, Rating, State, type Card } from 'ts-fsrs';
import { computeNextGrammarInterval } from '../utils/grammarReview';
import { dedupeVocabItems, isVocabMastered } from '../utils/vocabMastery';

export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1';
export type DictLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2';
export type GermanArticle = 'der' | 'die' | 'das' | 'none';
export type VocabStatus = 'new' | 'learning' | 'mastered';
export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'phrase';
export type DictPartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'preposition'
  | 'adverb'
  | 'phrase';
export type MistakeType =
  | 'Article'
  | 'Meaning'
  | 'Both'
  | 'Plural'
  | 'Spelling'
  | 'Case'
  | 'Satzbau'
  | 'Grammar';
export type MistakeStatus = 'active' | 'resolved';

export type NoteKind = 'saved' | 'personal';
export type NoteSourceType =
  | 'vocab'
  | 'dictionary'
  | 'grammar'
  | 'satzbau'
  | 'test'
  | 'mistake'
  | 'personal';

export interface NoteSourceContext {
  german?: string;
  article?: GermanArticle;
  translation?: string;
  exampleDe?: string;
  exampleEn?: string;
  grammarRule?: string;
  explanation?: string;
  level?: string;
  topic?: string;
  wrongAnswer?: string;
  correctAnswer?: string;
}

export interface NoteSourceRef {
  kind: 'vocab' | 'dictionary' | 'grammar' | 'satzbau' | 'mistake';
  vocabId?: number;
  german?: string;
  chapterId?: string;
  drillId?: string;
  mistakeId?: number;
  label: string;
}

export interface NoteItem {
  id?: number;
  kind: NoteKind;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  sourceType: NoteSourceType;
  sourceLabel?: string;
  topic?: string;
  dedupeKey?: string;
  context?: NoteSourceContext;
  sourceRef?: NoteSourceRef;
  createdAt: number;
  updatedAt: number;
}

export interface VerbConjugation {
  ich: string;
  du: string;
  erSieEs: string;
  wir: string;
  ihr: string;
  sieSie: string;
  praeteritum: string;
  perfekt: string;
  auxiliary: 'haben' | 'sein' | 'haben/sein';
}

export interface DictionaryEntry {
  id?: number;
  german: string;
  syllables: string;
  article: GermanArticle;
  plural: string;
  genitiveSingular: string;
  partOfSpeech: DictPartOfSpeech;
  level: DictLevel;
  english: string;
  conjugation?: VerbConjugation;
  comparative?: string;
  superlative?: string;
  grammarNotes?: string;
  collocations: { de: string; en: string }[];
  examples: { de: string; en: string }[];
  relatedWords: string[];
  searchAliases: string[];
  isFavorite: boolean;
  cachedAt?: number;
  source?: 'wiktionary' | 'mymemory' | 'vocab' | 'local';
}

export interface RecentLookup {
  id?: number;
  dictId: number;
  german: string;
  lookedUpAt: number;
}

export interface VocabItem {
  id?: number;
  german: string;
  word?: string;
  article: GermanArticle;
  gender?: string;
  plural: string;
  meaning: string;
  meaningVi?: string;
  exampleDe: string;
  exampleEn: string;
  level: CefrLevel;
  topic: string;
  partOfSpeech: PartOfSpeech;
  verbForms?: string;
  adjectiveForms?: string;
  grammarNote?: string;
  detailedPos?:
    | 'noun'
    | 'verb'
    | 'adjective'
    | 'adverb'
    | 'preposition'
    | 'pronoun'
    | 'conjunction'
    | 'article'
    | 'particle'
    | 'phrase';
  conjugation?: VerbConjugation;
  requiredCase?: string;
  isCustom?: boolean;
  enriched?: boolean;
  status: VocabStatus;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: number;
  lapses?: number;
  isLeech?: boolean;
  fsrsStability?: number;
  fsrsDifficulty?: number;
  fsrsReps?: number;
  fsrsState?: number;
  fsrsLastReview?: number;
}

export type SeedVocabInput = Omit<
  VocabItem,
  'status' | 'easeFactor' | 'intervalDays' | 'nextReviewAt'
>;

export interface McqQuestion {
  id: string;
  type: 'mcq';
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface FillBlankQuestion {
  id: string;
  type: 'fill';
  prompt: string;
  sentenceBefore: string;
  sentenceAfter: string;
  answer: string;
  acceptedAnswers?: string[];
  hint?: string;
  explanation: string;
}

export interface WordReorderQuestion {
  id: string;
  type: 'reorder';
  prompt: string;
  words: string[];
  correctOrder: string[];
  explanation: string;
}

export type MilestoneQuestion = McqQuestion | FillBlankQuestion | WordReorderQuestion;

export interface Milestone {
  id?: number;
  code: string;
  level: CefrLevel;
  title: string;
  orderIndex: number;
  ruleMarkdown: string;
  isUnlocked: boolean;
  bestScore: number;
  completed: boolean;
  questions: MilestoneQuestion[];
}

export type SeedMilestoneInput = Omit<Milestone, 'id'>;

export interface StudyLog {
  date: string; // YYYY-MM-DD
  minutesStudied: number;
  wordsLearned: number;
  reviewsCompleted: number;
  wordsMastered?: number;
  masteredTotalSnapshot?: number;
  againCount?: number;
  hardCount?: number;
  goodCount?: number;
  easyCount?: number;
}

export interface ReviewLogEntry {
  id?: number;
  date: string;         // local YYYY-MM-DD
  reviewedAt: number;   // epoch ms
  vocabId: number;
  german: string;
  level: CefrLevel;
  rating: ReviewRating; // 'again' | 'hard' | 'good' | 'easy'
  prevStatus: VocabStatus;
  nextStatus: VocabStatus;
}

export interface MistakeLog {
  id?: number;
  vocabId: number | null;
  itemTitle: string;
  mistakeType: MistakeType;
  lastWrongAnswer: string;
  correctAnswer: string;
  errorCount: number;
  consecutiveCorrect: number;
  userNote: string;
  status: MistakeStatus;
  updatedAt: number;
  chapterId?: string;
  chapterRef?: string;
  questionId?: string;
  prompt?: string;
  explanation?: string;
  grammarSubType?: MistakeType;
}

export interface ListeningDialogueLine {
  speaker: string;
  de: string;
  en: string;
}

export interface ListeningQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface ListeningLesson {
  id?: number;
  cacheKey: string;
  title: string;
  level: CefrLevel;
  lines: ListeningDialogueLine[];
  questions: ListeningQuestion[];
  audioBase64?: string;
  audioMimeType?: string;
  source: 'preset' | 'gemini';
  createdAt: number;
}

export interface GrammarBookProgress {
  subChapterId: string;
  chapterId: string;
  isRead: boolean;
  bestScore: number;
  lastOpenedAt: number;
  readAt?: number;
}

export interface GrammarProgress {
  chapterId: string;
  isStudied: boolean;
  bestScore: number;
  recentAccuracy: number;
  attempts: number;
  nextReviewAt: number;
  intervalDays: number;
  missedQuestionIds: string[];
  lastReadAt: number;
  bookmarked?: boolean;
  quickPracticeCompleted?: number;
  lastSectionId?: string;
  weakSubtopics?: string[];
  recentQuestionIds?: string[];
}

export interface AiFillQuestion {
  id: string;
  vocabId?: string | number;
  targetWord: string;
  article?: 'der' | 'die' | 'das' | '';
  partOfSpeech?: string;
  sentence: string;
  translation: string;
  distractors: [string, string, string];
  hint?: string;
}

export interface AiQuestionPack {
  id?: number;
  title: string;
  sourceType: 'mistakes' | 'due' | 'topic' | 'custom';
  level: 'A0' | 'A1' | 'A2' | 'B1' | 'ALL';
  difficulty: 'standard' | 'tricky';
  createdAt: number;
  questions: AiFillQuestion[];
}

export interface CachedWordLookup {
  cacheKey: string;
  word: string;
  lemma: string;
  meaning: string;
  meaningVi?: string;
  article: GermanArticle;
  pos: string;
  pluralOrNote: string;
  verbForms?: string;
  adjectiveForms?: string;
  requiredCase?: string;
  cefr: CefrLevel;
  sentenceEn: string;
  source: 'local-dict' | 'ai';
  cachedAt: number;
}

export class DeutschPfadDB extends Dexie {
  vocab!: EntityTable<VocabItem, 'id'>;
  milestones!: EntityTable<Milestone, 'id'>;
  studyLogs!: EntityTable<StudyLog, 'date'>;
  mistakeLogs!: EntityTable<MistakeLog, 'id'>;
  dictionary!: EntityTable<DictionaryEntry, 'id'>;
  dictionaryCache!: EntityTable<DictionaryEntry, 'id'>;
  recentLookups!: EntityTable<RecentLookup, 'id'>;
  listeningLessons!: EntityTable<ListeningLesson, 'id'>;
  grammarBookProgress!: EntityTable<GrammarBookProgress, 'subChapterId'>;
  grammarProgress!: EntityTable<GrammarProgress, 'chapterId'>;
  aiQuestionPacks!: EntityTable<AiQuestionPack, 'id'>;
  lookupCache!: EntityTable<CachedWordLookup, 'cacheKey'>;
  reviewLogs!: EntityTable<ReviewLogEntry, 'id'>;
  notes!: EntityTable<NoteItem, 'id'>;

  constructor() {
    super('DeutschPfadDB');

    this.version(1).stores({
      vocab: '++id, german, level, topic, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
    });

    this.version(2)
      .stores({
        vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
        milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
        studyLogs: '&date',
      })
      .upgrade(async (tx) => {
        await tx
          .table('vocab')
          .toCollection()
          .modify((item: Partial<VocabItem>) => {
            if (!item.partOfSpeech) {
              if (item.article && item.article !== 'none') {
                item.partOfSpeech = 'noun';
              } else if (item.topic === 'Verben') {
                item.partOfSpeech = 'verb';
              } else if (item.topic === 'Adjektive') {
                item.partOfSpeech = 'adjective';
              } else {
                item.partOfSpeech = 'phrase';
              }
            }
          });
      });

    this.version(3).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
    });

    this.version(4).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
    });

    this.version(5).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
      dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
      recentLookups: '++id, &dictId, lookedUpAt',
    });

    this.version(6).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
      dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
      dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
      recentLookups: '++id, &dictId, lookedUpAt',
    });

    this.version(7).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
      dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
      dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
      recentLookups: '++id, &dictId, lookedUpAt',
      listeningLessons: '++id, &cacheKey, level, createdAt',
    });

    this.version(8).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
      dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
      dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
      recentLookups: '++id, &dictId, lookedUpAt',
      listeningLessons: '++id, &cacheKey, level, createdAt',
      grammarBookProgress: '&subChapterId, chapterId, isRead, lastOpenedAt',
    });

    this.version(9).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
      dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
      dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
      recentLookups: '++id, &dictId, lookedUpAt',
      listeningLessons: '++id, &cacheKey, level, createdAt',
      grammarBookProgress: '&subChapterId, chapterId, isRead, lastOpenedAt',
      grammarProgress: '&chapterId, isStudied, bestScore, nextReviewAt, lastReadAt',
    });

    this.version(10)
      .stores({
        vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt, isLeech',
        milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
        studyLogs: '&date',
        mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
        dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
        dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
        recentLookups: '++id, &dictId, lookedUpAt',
        listeningLessons: '++id, &cacheKey, level, createdAt',
        grammarBookProgress: '&subChapterId, chapterId, isRead, lastOpenedAt',
        grammarProgress: '&chapterId, isStudied, bestScore, nextReviewAt, lastReadAt',
        aiQuestionPacks: '++id, sourceType, level, createdAt',
      })
      .upgrade(async (tx) => {
        await tx
          .table('vocab')
          .toCollection()
          .modify((item: Partial<VocabItem>) => {
            const lapses = item.lapses ?? 0;
            item.lapses = lapses;
            item.isLeech = lapses >= 3;
            if (item.fsrsStability === undefined && (item.intervalDays ?? 0) > 0) {
              item.fsrsStability = item.intervalDays;
            }
          });
      });

    this.version(11).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt, isLeech',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
      dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
      dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
      recentLookups: '++id, &dictId, lookedUpAt',
      listeningLessons: '++id, &cacheKey, level, createdAt',
      grammarBookProgress: '&subChapterId, chapterId, isRead, lastOpenedAt',
      grammarProgress: '&chapterId, isStudied, bestScore, nextReviewAt, lastReadAt',
      aiQuestionPacks: '++id, sourceType, level, createdAt',
      lookupCache: '&cacheKey, lemma, cachedAt',
    });

    this.version(12).stores({
      vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt, isLeech',
      milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
      studyLogs: '&date',
      mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
      dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
      dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
      recentLookups: '++id, &dictId, lookedUpAt',
      listeningLessons: '++id, &cacheKey, level, createdAt',
      grammarBookProgress: '&subChapterId, chapterId, isRead, lastOpenedAt',
      grammarProgress: '&chapterId, isStudied, bestScore, nextReviewAt, lastReadAt',
      aiQuestionPacks: '++id, sourceType, level, createdAt',
      lookupCache: '&cacheKey, lemma, cachedAt',
      reviewLogs: '++id, date, vocabId, rating, level, reviewedAt',
    });

    this.version(13)
      .stores({
        vocab: '++id, german, level, topic, partOfSpeech, status, nextReviewAt, isLeech',
        milestones: '++id, &code, level, orderIndex, isUnlocked, completed',
        studyLogs: '&date',
        mistakeLogs: '++id, vocabId, mistakeType, status, updatedAt',
        dictionary: '++id, german, partOfSpeech, level, isFavorite, *searchAliases',
        dictionaryCache: '++id, german, partOfSpeech, level, isFavorite, cachedAt, *searchAliases',
        recentLookups: '++id, &dictId, lookedUpAt',
        listeningLessons: '++id, &cacheKey, level, createdAt',
        grammarBookProgress: '&subChapterId, chapterId, isRead, lastOpenedAt',
        grammarProgress: '&chapterId, isStudied, bestScore, nextReviewAt, lastReadAt',
        aiQuestionPacks: '++id, sourceType, level, createdAt',
        lookupCache: '&cacheKey, lemma, cachedAt',
        reviewLogs: '++id, date, vocabId, rating, level, reviewedAt',
        notes: '++id, kind, sourceType, dedupeKey, pinned, updatedAt, createdAt, *tags',
      })
      .upgrade(async (tx) => {
        const mistakeTable = tx.table('mistakeLogs');
        const notesTable = tx.table('notes');
        const mistakes = (await mistakeTable.toArray()) as MistakeLog[];
        const now = Date.now();
        const toAdd: NoteItem[] = [];
        for (const m of mistakes) {
          const trimmed = m.userNote?.trim();
          if (!trimmed || m.id === undefined) continue;
          const dedupeKey = `mistake:${m.id}`;
          const existing = await notesTable.where('dedupeKey').equals(dedupeKey).first();
          if (existing) continue;
          toAdd.push({
            kind: 'saved',
            title: m.itemTitle,
            content: trimmed,
            tags: [m.mistakeType.toLowerCase(), 'mistake'],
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
          await notesTable.bulkAdd(toAdd);
        }
      });
  }
}

export const db = new DeutschPfadDB();

export function getTodayDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function recordStudyActivity(deltas: {
  minutesStudied?: number;
  wordsLearned?: number;
  reviewsCompleted?: number;
}): Promise<void> {
  const today = getTodayDateString();
  await db.transaction('rw', db.studyLogs, async () => {
    const existing = await db.studyLogs.get(today);
    const totals = {
      minutesStudied: (existing?.minutesStudied ?? 0) + (deltas.minutesStudied ?? 0),
      wordsLearned: (existing?.wordsLearned ?? 0) + (deltas.wordsLearned ?? 0),
      reviewsCompleted: (existing?.reviewsCompleted ?? 0) + (deltas.reviewsCompleted ?? 0),
    };
    if (existing) {
      await db.studyLogs.update(today, totals);
    } else {
      await db.studyLogs.add({ date: today, ...totals });
    }
  });
}

export function hasStudyActivity(log: Pick<StudyLog, 'minutesStudied' | 'wordsLearned' | 'reviewsCompleted'>): boolean {
  return log.minutesStudied > 0 || log.wordsLearned > 0 || log.reviewsCompleted > 0;
}

/**
 * Records an individual vocabulary review event in `reviewLogs` and updates
 * today's rating breakdown, newly mastered counter, and unique mastered snapshot
 * on `studyLogs` without altering existing `minutesStudied` / `wordsLearned` /
 * `reviewsCompleted` tracking or FSRS scheduling.
 */
export async function recordVocabReviewEvent(
  card: Pick<VocabItem, 'id' | 'german' | 'level' | 'status'>,
  rating: ReviewRating,
  nextStatus: VocabStatus,
  now: number = Date.now(),
): Promise<void> {
  if (!card.id) return;
  const dateStr = getTodayDateString(new Date(now));
  const newlyMastered = card.status !== 'mastered' && nextStatus === 'mastered' ? 1 : 0;

  await db.transaction('rw', [db.reviewLogs, db.studyLogs, db.vocab], async () => {
    await db.reviewLogs.add({
      date: dateStr,
      reviewedAt: now,
      vocabId: card.id!,
      german: card.german,
      level: card.level,
      rating,
      prevStatus: card.status,
      nextStatus,
    });

    const allVocab = await db.vocab.toArray();
    const uniqueVocab = dedupeVocabItems(allVocab);
    const masteredTotalSnapshot = uniqueVocab.filter(isVocabMastered).length;

    const existing = await db.studyLogs.get(dateStr);
    const ratingField =
      rating === 'again'
        ? 'againCount'
        : rating === 'hard'
          ? 'hardCount'
          : rating === 'good'
            ? 'goodCount'
            : 'easyCount';

    if (existing) {
      await db.studyLogs.update(dateStr, {
        wordsMastered: (existing.wordsMastered ?? 0) + newlyMastered,
        masteredTotalSnapshot,
        [ratingField]: (existing[ratingField] ?? 0) + 1,
      });
    } else {
      await db.studyLogs.add({
        date: dateStr,
        minutesStudied: 0,
        wordsLearned: 0,
        reviewsCompleted: 0,
        wordsMastered: newlyMastered,
        masteredTotalSnapshot,
        againCount: rating === 'again' ? 1 : 0,
        hardCount: rating === 'hard' ? 1 : 0,
        goodCount: rating === 'good' ? 1 : 0,
        easyCount: rating === 'easy' ? 1 : 0,
      });
    }
  });
}

/**
 * Ensures today's `studyLogs` row records an accurate `masteredTotalSnapshot`
 * without falsely marking today as an active study day when all activity counters are 0.
 */
export async function ensureTodayMasterySnapshot(
  todayStr: string = getTodayDateString(),
): Promise<void> {
  await db.transaction('rw', [db.studyLogs, db.vocab], async () => {
    const existing = await db.studyLogs.get(todayStr);
    if (existing && typeof existing.masteredTotalSnapshot === 'number') return;

    const allVocab = await db.vocab.toArray();
    const masteredTotalSnapshot = dedupeVocabItems(allVocab).filter(isVocabMastered).length;

    if (existing) {
      await db.studyLogs.update(todayStr, { masteredTotalSnapshot });
    } else if (masteredTotalSnapshot > 0) {
      await db.studyLogs.add({
        date: todayStr,
        minutesStudied: 0,
        wordsLearned: 0,
        reviewsCompleted: 0,
        masteredTotalSnapshot,
      });
    }
  });
}

/**
 * Logs a mistake into `mistakeLogs`.
 * If an active (or previously tracked) record exists for the same item + mistakeType,
 * increments errorCount, resets consecutiveCorrect to 0, updates lastWrongAnswer, and ensures status is 'active'.
 * Returns the mistake row id.
 */
export async function logMistake(input: {
  vocabId: number | null;
  itemTitle: string;
  mistakeType: MistakeType;
  lastWrongAnswer: string;
  correctAnswer: string;
  chapterId?: string;
  chapterRef?: string;
  questionId?: string;
  prompt?: string;
  explanation?: string;
  grammarSubType?: MistakeType;
  incrementVocabLapse?: boolean;
}): Promise<number> {
  const now = Date.now();
  const normalizedTitle = input.itemTitle.trim();

  return db.transaction('rw', [db.mistakeLogs, db.vocab], async () => {
    const candidates = await db.mistakeLogs
      .where('mistakeType')
      .equals(input.mistakeType)
      .toArray();

    const existing = candidates.find(
      (m) =>
        (input.vocabId !== null && m.vocabId === input.vocabId) ||
        (input.questionId !== undefined && m.questionId === input.questionId) ||
        m.itemTitle.toLowerCase() === normalizedTitle.toLowerCase(),
    );

    const metadata = {
      ...(input.chapterId !== undefined ? { chapterId: input.chapterId } : {}),
      ...(input.chapterRef !== undefined ? { chapterRef: input.chapterRef } : {}),
      ...(input.questionId !== undefined ? { questionId: input.questionId } : {}),
      ...(input.prompt !== undefined ? { prompt: input.prompt } : {}),
      ...(input.explanation !== undefined ? { explanation: input.explanation } : {}),
      ...(input.grammarSubType !== undefined ? { grammarSubType: input.grammarSubType } : {}),
    };

    if (input.vocabId !== null && input.incrementVocabLapse !== false) {
      const vocabRow = await db.vocab.get(input.vocabId);
      if (vocabRow) {
        const nextLapses = (vocabRow.lapses ?? 0) + 1;
        await db.vocab.update(input.vocabId, {
          lapses: nextLapses,
          isLeech: nextLapses >= 3,
        });
      }
    }

    if (existing?.id) {
      await db.mistakeLogs.update(existing.id, {
        ...metadata,
        lastWrongAnswer: input.lastWrongAnswer,
        correctAnswer: input.correctAnswer,
        errorCount: existing.errorCount + 1,
        consecutiveCorrect: 0,
        status: 'active',
        updatedAt: now,
      });
      return existing.id;
    }

    const newId = await db.mistakeLogs.add({
      vocabId: input.vocabId,
      itemTitle: normalizedTitle,
      mistakeType: input.mistakeType,
      lastWrongAnswer: input.lastWrongAnswer,
      correctAnswer: input.correctAnswer,
      errorCount: 1,
      consecutiveCorrect: 0,
      userNote: '',
      status: 'active',
      updatedAt: now,
      ...metadata,
    });
    return Number(newId);
  });
}

/**
 * Records a correct recall for a tracked active mistake.
 * Getting a mistake right 2 times in a row automatically marks it 'resolved'.
 * Returns true if the mistake was just resolved.
 */
export async function recordMistakeCorrect(input: {
  id?: number;
  vocabId?: number | null;
  itemTitle?: string;
  questionId?: string;
  mistakeType: MistakeType;
}): Promise<boolean> {
  const now = Date.now();
  let resolvedNow = false;

  await db.transaction('rw', db.mistakeLogs, async () => {
    let target: MistakeLog | undefined;

    if (input.id !== undefined) {
      target = await db.mistakeLogs.get(input.id);
    } else {
      const actives = await db.mistakeLogs
        .where('status')
        .equals('active')
        .filter((m) => m.mistakeType === input.mistakeType)
        .toArray();

      target = actives.find(
        (m) =>
          (input.vocabId !== undefined && input.vocabId !== null && m.vocabId === input.vocabId) ||
          (input.questionId !== undefined && m.questionId === input.questionId) ||
          (input.itemTitle !== undefined &&
            m.itemTitle.toLowerCase() === input.itemTitle.trim().toLowerCase()),
      );
    }

    if (target?.id && target.status === 'active') {
      const nextConsecutive = target.consecutiveCorrect + 1;
      const nextStatus: MistakeStatus = nextConsecutive >= 2 ? 'resolved' : 'active';
      resolvedNow = nextStatus === 'resolved';
      await db.mistakeLogs.update(target.id, {
        consecutiveCorrect: nextConsecutive,
        status: nextStatus,
        updatedAt: now,
      });
    }
  });

  return resolvedNow;
}

export async function updateMistakeNote(id: number, userNote: string): Promise<void> {
  const trimmed = userNote.trim();
  const now = Date.now();
  await db.transaction('rw', [db.mistakeLogs, db.notes], async () => {
    const mistake = await db.mistakeLogs.get(id);
    await db.mistakeLogs.update(id, {
      userNote: trimmed,
      updatedAt: now,
    });
    const dedupeKey = `mistake:${id}`;
    const existingNote = await db.notes.where('dedupeKey').equals(dedupeKey).first();
    if (existingNote?.id !== undefined) {
      await db.notes.update(existingNote.id, {
        content: trimmed,
        updatedAt: now,
      });
    } else if (trimmed.length > 0 && mistake) {
      await db.notes.add({
        kind: 'saved',
        title: mistake.itemTitle,
        content: trimmed,
        tags: [mistake.mistakeType.toLowerCase(), 'mistake'],
        pinned: false,
        sourceType: 'mistake',
        sourceLabel: `Mistake · ${mistake.mistakeType}`,
        topic: mistake.mistakeType,
        dedupeKey,
        context: {
          german: mistake.correctAnswer,
          wrongAnswer: mistake.lastWrongAnswer,
          correctAnswer: mistake.correctAnswer,
          explanation: mistake.explanation,
          grammarRule: mistake.chapterRef || mistake.chapterId,
        },
        sourceRef: {
          kind: 'mistake',
          mistakeId: mistake.id,
          vocabId: mistake.vocabId ?? undefined,
          chapterId: mistake.chapterId,
          label: 'Mistake Notebook',
        },
        createdAt: mistake.updatedAt || now,
        updatedAt: now,
      });
    }
  });
}

export async function recordRecentLookup(dictId: number, german: string): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.recentLookups, async () => {
    const existing = await db.recentLookups.where('dictId').equals(dictId).first();
    if (existing?.id) {
      await db.recentLookups.update(existing.id, { lookedUpAt: now, german });
    } else {
      await db.recentLookups.add({ dictId, german, lookedUpAt: now });
    }
    const all = await db.recentLookups.orderBy('lookedUpAt').reverse().toArray();
    if (all.length > 20) {
      const toDelete = all
        .slice(20)
        .map((r) => r.id)
        .filter((id): id is number => id !== undefined);
      if (toDelete.length > 0) {
        await db.recentLookups.bulkDelete(toDelete);
      }
    }
  });
}

export async function upsertDictionaryCache(
  entry: Omit<DictionaryEntry, 'id'>,
): Promise<DictionaryEntry> {
  const now = Date.now();
  return db.transaction('rw', db.dictionaryCache, async () => {
    const existingList = await db.dictionaryCache
      .where('german')
      .equalsIgnoreCase(entry.german.trim())
      .toArray();
    const existing = existingList.find((e) => e.partOfSpeech === entry.partOfSpeech) ?? existingList[0];

    if (existing?.id) {
      const merged: DictionaryEntry = {
        ...existing,
        ...entry,
        id: existing.id,
        isFavorite: existing.isFavorite || entry.isFavorite,
        cachedAt: now,
      };
      await db.dictionaryCache.put(merged);
      return merged;
    }

    const id = await db.dictionaryCache.add({
      ...entry,
      cachedAt: now,
    });
    return { ...entry, id: Number(id), cachedAt: now };
  });
}

export async function toggleDictionaryFavorite(entry: DictionaryEntry): Promise<DictionaryEntry> {
  if (entry.id !== undefined) {
    const existing = await db.dictionaryCache.get(entry.id);
    if (existing) {
      const next = !existing.isFavorite;
      await db.dictionaryCache.update(entry.id, { isFavorite: next });
      return { ...existing, isFavorite: next };
    }
  }
  const { id: _ignore, ...rest } = entry;
  return upsertDictionaryCache({ ...rest, isFavorite: !entry.isFavorite });
}

export async function addDictionaryEntryToStudyDeck(entry: DictionaryEntry): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', [db.vocab, db.studyLogs], async () => {
    const existing = await db.vocab.where('german').equals(entry.german).first();
    if (existing?.id) {
      if (existing.status === 'new') {
        await db.vocab.update(existing.id, {
          status: 'learning',
          intervalDays: 0,
          nextReviewAt: now,
        });
      }
      return;
    }

    const mappedPos: PartOfSpeech =
      entry.partOfSpeech === 'noun'
        ? 'noun'
        : entry.partOfSpeech === 'verb'
          ? 'verb'
          : entry.partOfSpeech === 'adjective'
            ? 'adjective'
            : 'phrase';
    const mappedLevel: CefrLevel = entry.level === 'B2' ? 'B1' : entry.level;
    const verbForms = entry.conjugation
      ? `${entry.conjugation.erSieEs} · ${entry.conjugation.praeteritum} · ${entry.conjugation.perfekt}`
      : undefined;
    const adjectiveForms =
      entry.comparative && entry.superlative
        ? `${entry.comparative} · ${entry.superlative}`
        : undefined;

    await db.vocab.add({
      german: entry.german,
      article: entry.article,
      plural: entry.plural || '—',
      meaning: entry.english,
      exampleDe: entry.examples[0]?.de ?? '',
      exampleEn: entry.examples[0]?.en ?? '',
      level: mappedLevel,
      topic: 'Wörterbuch',
      partOfSpeech: mappedPos,
      verbForms,
      adjectiveForms,
      grammarNote: entry.grammarNotes,
      status: 'learning',
      easeFactor: 2.5,
      intervalDays: 0,
      nextReviewAt: now,
    });
  });

  await recordStudyActivity({ wordsLearned: 1 });
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

const fsrsScheduler = fsrs({
  enable_fuzz: false,
  enable_short_term: true,
});

function toFsrsCard(item: VocabItem, now: number): Card {
  const DAY_MS = 24 * 60 * 60 * 1000;
  if (
    item.fsrsStability !== undefined &&
    item.fsrsDifficulty !== undefined &&
    item.fsrsState !== undefined
  ) {
    return {
      due: new Date(item.nextReviewAt || now),
      stability: Math.max(0.1, item.fsrsStability),
      difficulty: Math.min(10, Math.max(1, item.fsrsDifficulty)),
      scheduled_days: Math.max(0, item.intervalDays || 0),
      learning_steps: 0,
      reps: item.fsrsReps ?? 1,
      lapses: item.lapses ?? 0,
      state: item.fsrsState as State,
      last_review: item.fsrsLastReview ? new Date(item.fsrsLastReview) : undefined,
    };
  }

  if (item.status !== 'new' && (item.intervalDays || 0) > 0) {
    const days = Math.max(1, item.intervalDays);
    return {
      due: new Date(item.nextReviewAt || now),
      stability: days,
      difficulty: 5.5,
      scheduled_days: days,
      learning_steps: 0,
      reps: Math.max(1, Math.round(Math.log2(days + 1)) + 1),
      lapses: item.lapses ?? 0,
      state: State.Review,
      last_review: new Date((item.nextReviewAt || now) - days * DAY_MS),
    };
  }

  const empty = createEmptyCard(new Date(now));
  return {
    ...empty,
    lapses: item.lapses ?? 0,
  };
}

export function computeSm2Update(
  item: VocabItem,
  rating: ReviewRating,
  now: number = Date.now(),
): Pick<
  VocabItem,
  | 'easeFactor'
  | 'intervalDays'
  | 'nextReviewAt'
  | 'status'
  | 'lapses'
  | 'isLeech'
  | 'fsrsStability'
  | 'fsrsDifficulty'
  | 'fsrsReps'
  | 'fsrsState'
  | 'fsrsLastReview'
> {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MIN_MS = 60 * 1000;
  const card = toFsrsCard(item, now);
  const preview = fsrsScheduler.repeat(card, new Date(now));

  const againRec = preview[Rating.Again];
  const hardRec = preview[Rating.Hard];
  const goodRec = preview[Rating.Good];
  const easyRec = preview[Rating.Easy];

  const rawAgainMs = againRec.card.due.getTime();
  const rawHardMs = hardRec.card.due.getTime();
  const rawGoodMs = goodRec.card.due.getTime();
  const rawEasyMs = easyRec.card.due.getTime();

  // Enforce strict monotonic ordering: Again < Hard < Good < Easy
  const againMs = Math.max(now + MIN_MS, Math.min(rawAgainMs, now + 10 * MIN_MS));
  const rawGoodDays = Math.max(1, Math.round((rawGoodMs - now) / DAY_MS));

  let hardDays: number;
  let hardMs: number;
  const goodDays = rawGoodDays;
  const goodMs = now + goodDays * DAY_MS;

  if (goodDays <= 1) {
    hardDays = 0;
    hardMs = Math.max(againMs + 5 * MIN_MS, Math.min(rawHardMs, now + 12 * 60 * 60 * 1000));
  } else {
    const rawHardDays = Math.round((rawHardMs - now) / DAY_MS);
    hardDays = Math.max(1, Math.min(rawHardDays, goodDays - 1));
    hardMs = now + hardDays * DAY_MS;
  }

  const rawEasyDays = Math.max(goodDays + 1, Math.round((rawEasyMs - now) / DAY_MS));
  const easyDays = (item.intervalDays || 0) === 0 ? Math.max(4, rawEasyDays) : rawEasyDays;
  const easyMs = now + easyDays * DAY_MS;

  const chosen =
    rating === 'again'
      ? { rec: againRec, days: 0, dueMs: againMs }
      : rating === 'hard'
        ? { rec: hardRec, days: hardDays, dueMs: hardMs }
        : rating === 'good'
          ? { rec: goodRec, days: goodDays, dueMs: goodMs }
          : { rec: easyRec, days: easyDays, dueMs: easyMs };

  const prevLapses = item.lapses ?? 0;
  const nextLapses = rating === 'again' ? prevLapses + 1 : prevLapses;
  const isLeech = nextLapses >= 3;
  const nextStatus: VocabStatus =
    rating === 'again' ? 'learning' : chosen.days >= 14 ? 'mastered' : 'learning';

  const baseEase = item.easeFactor || 2.5;
  const nextEase =
    rating === 'again'
      ? Math.max(1.3, Number((baseEase - 0.2).toFixed(2)))
      : rating === 'hard'
        ? Math.max(1.3, Number((baseEase - 0.15).toFixed(2)))
        : rating === 'easy'
          ? Number((baseEase + 0.15).toFixed(2))
          : baseEase;

  return {
    easeFactor: nextEase,
    intervalDays: chosen.days,
    nextReviewAt: chosen.dueMs,
    status: nextStatus,
    lapses: nextLapses,
    isLeech,
    fsrsStability: Number(chosen.rec.card.stability.toFixed(4)),
    fsrsDifficulty: Number(chosen.rec.card.difficulty.toFixed(4)),
    fsrsReps: chosen.rec.card.reps,
    fsrsState: chosen.rec.card.state,
    fsrsLastReview: now,
  };
}

export const computeSrsUpdate = computeSm2Update;

export async function markBookSubChapterOpened(
  subChapterId: string,
  chapterId: string,
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.grammarBookProgress, async () => {
    const existing = await db.grammarBookProgress.get(subChapterId);
    if (existing) {
      await db.grammarBookProgress.update(subChapterId, { lastOpenedAt: now });
    } else {
      await db.grammarBookProgress.add({
        subChapterId,
        chapterId,
        isRead: false,
        bestScore: 0,
        lastOpenedAt: now,
      });
    }
  });
}

export async function toggleBookSubChapterRead(
  subChapterId: string,
  chapterId: string,
  isRead: boolean,
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.grammarBookProgress, async () => {
    const existing = await db.grammarBookProgress.get(subChapterId);
    if (existing) {
      await db.grammarBookProgress.update(subChapterId, {
        isRead,
        lastOpenedAt: now,
        readAt: isRead ? now : existing.readAt,
      });
    } else {
      await db.grammarBookProgress.add({
        subChapterId,
        chapterId,
        isRead,
        bestScore: 0,
        lastOpenedAt: now,
        readAt: isRead ? now : undefined,
      });
    }
  });
}

export async function recordBookQuizResult(
  subChapterId: string,
  chapterId: string,
  score: number,
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.grammarBookProgress, async () => {
    const existing = await db.grammarBookProgress.get(subChapterId);
    if (existing) {
      await db.grammarBookProgress.update(subChapterId, {
        bestScore: Math.max(existing.bestScore, score),
        lastOpenedAt: now,
      });
    } else {
      await db.grammarBookProgress.add({
        subChapterId,
        chapterId,
        isRead: score >= 80,
        bestScore: score,
        lastOpenedAt: now,
        readAt: score >= 80 ? now : undefined,
      });
    }
  });
}

export async function markGrammarChapterOpened(chapterId: string): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.grammarProgress, async () => {
    const existing = await db.grammarProgress.get(chapterId);
    if (existing) {
      await db.grammarProgress.update(chapterId, { lastReadAt: now });
    } else {
      await db.grammarProgress.add({
        chapterId,
        isStudied: false,
        bestScore: 0,
        recentAccuracy: 0,
        attempts: 0,
        nextReviewAt: 0,
        intervalDays: 0,
        missedQuestionIds: [],
        lastReadAt: now,
      });
    }
  });
}

export async function toggleGrammarChapterStudied(
  chapterId: string,
  isStudied: boolean,
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.grammarProgress, async () => {
    const existing = await db.grammarProgress.get(chapterId);
    if (existing) {
      await db.grammarProgress.update(chapterId, {
        isStudied,
        lastReadAt: now,
      });
    } else {
      await db.grammarProgress.add({
        chapterId,
        isStudied,
        bestScore: 0,
        recentAccuracy: 0,
        attempts: 0,
        nextReviewAt: 0,
        intervalDays: 0,
        missedQuestionIds: [],
        lastReadAt: now,
      });
    }
  });
}

export async function toggleGrammarBookmark(chapterId: string): Promise<boolean> {
  const now = Date.now();
  let nextState = false;
  await db.transaction('rw', db.grammarProgress, async () => {
    const existing = await db.grammarProgress.get(chapterId);
    if (existing) {
      nextState = !existing.bookmarked;
      await db.grammarProgress.update(chapterId, { bookmarked: nextState });
    } else {
      nextState = true;
      await db.grammarProgress.add({
        chapterId,
        isStudied: false,
        bestScore: 0,
        recentAccuracy: 0,
        attempts: 0,
        nextReviewAt: 0,
        intervalDays: 0,
        missedQuestionIds: [],
        lastReadAt: now,
        bookmarked: true,
      });
    }
  });
  return nextState;
}

export async function recordGrammarLastSection(
  chapterId: string,
  sectionId: string,
): Promise<void> {
  await db.transaction('rw', db.grammarProgress, async () => {
    const existing = await db.grammarProgress.get(chapterId);
    if (existing) {
      await db.grammarProgress.update(chapterId, { lastSectionId: sectionId });
    } else {
      await db.grammarProgress.add({
        chapterId,
        isStudied: false,
        bestScore: 0,
        recentAccuracy: 0,
        attempts: 0,
        nextReviewAt: 0,
        intervalDays: 0,
        missedQuestionIds: [],
        lastReadAt: Date.now(),
        lastSectionId: sectionId,
      });
    }
  });
}

export async function recordGrammarQuickPractice(
  chapterId: string,
  solvedCount: number,
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.grammarProgress, async () => {
    const existing = await db.grammarProgress.get(chapterId);
    if (existing) {
      await db.grammarProgress.update(chapterId, {
        quickPracticeCompleted: Math.max(existing.quickPracticeCompleted ?? 0, solvedCount),
        lastReadAt: now,
      });
    } else {
      await db.grammarProgress.add({
        chapterId,
        isStudied: false,
        bestScore: 0,
        recentAccuracy: 0,
        attempts: 0,
        nextReviewAt: 0,
        intervalDays: 0,
        missedQuestionIds: [],
        lastReadAt: now,
        quickPracticeCompleted: solvedCount,
      });
    }
  });
}

export async function recordGrammarMasteryResult(
  chapterId: string,
  score: number,
  missedQuestionIds: string[],
  meta?: { weakSubtopics?: string[]; recentQuestionIds?: string[] },
): Promise<void> {
  const now = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;
  await db.transaction('rw', db.grammarProgress, async () => {
    const existing = await db.grammarProgress.get(chapterId);
    const passed = score >= 80;
    const prevInterval = existing?.intervalDays ?? 0;
    const nextInterval = computeNextGrammarInterval(prevInterval, passed);
    const nextReviewAt = passed ? now + nextInterval * DAY_MS : now;

    const mergedRecent = meta?.recentQuestionIds
      ? Array.from(
          new Set([
            ...meta.recentQuestionIds,
            ...(existing?.recentQuestionIds ?? []),
          ]),
        ).slice(0, 20)
      : existing?.recentQuestionIds;

    if (existing) {
      await db.grammarProgress.update(chapterId, {
        isStudied: existing.isStudied || passed,
        bestScore: Math.max(existing.bestScore, score),
        recentAccuracy: score,
        attempts: existing.attempts + 1,
        intervalDays: nextInterval,
        nextReviewAt,
        missedQuestionIds,
        lastReadAt: now,
        ...(meta?.weakSubtopics !== undefined ? { weakSubtopics: meta.weakSubtopics } : {}),
        ...(mergedRecent !== undefined ? { recentQuestionIds: mergedRecent } : {}),
      });
    } else {
      await db.grammarProgress.add({
        chapterId,
        isStudied: passed,
        bestScore: score,
        recentAccuracy: score,
        attempts: 1,
        intervalDays: nextInterval,
        nextReviewAt,
        missedQuestionIds,
        lastReadAt: now,
        ...(meta?.weakSubtopics !== undefined ? { weakSubtopics: meta.weakSubtopics } : {}),
        ...(mergedRecent !== undefined ? { recentQuestionIds: mergedRecent } : {}),
      });
    }
  });
}

/**
 * Records a completed Grammar review slice inside the unified Test tab,
 * advancing SRS (`1d → 3d → 7d → 14d → 30d`) on >=80% accuracy or resetting
 * to due immediately (<80%), without bypassing the full Mastery Test `bestScore`.
 */
export async function recordGrammarReviewSession(
  chapterId: string,
  score: number,
  missedQuestionIds: string[],
  answeredQuestionIds: string[],
): Promise<void> {
  const now = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;
  await db.transaction('rw', db.grammarProgress, async () => {
    const existing = await db.grammarProgress.get(chapterId);
    if (!existing) return;

    const passed = score >= 80;
    const nextInterval = computeNextGrammarInterval(existing.intervalDays, passed);
    const nextReviewAt = passed ? now + nextInterval * DAY_MS : now;

    const answeredSet = new Set(answeredQuestionIds);
    const missedSet = new Set(missedQuestionIds);
    const mergedMissed = Array.from(
      new Set([
        ...(existing.missedQuestionIds ?? []).filter((id) => !answeredSet.has(id)),
        ...missedSet,
      ]),
    );

    await db.grammarProgress.update(chapterId, {
      recentAccuracy: score,
      attempts: existing.attempts + 1,
      intervalDays: nextInterval,
      nextReviewAt,
      missedQuestionIds: mergedMissed,
      lastReadAt: now,
    });
  });
}
