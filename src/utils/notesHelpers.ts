import type {
  DictionaryEntry,
  GermanArticle,
  MistakeLog,
  NoteItem,
  NoteSourceContext,
  NoteSourceRef,
  NoteSourceType,
  VocabItem,
} from '../db/database';
import type { GrammarChapter, MasteryQuestion } from '../types/grammar';
import type { SelfTypeSentenceDrill, TileSentenceDrill } from '../data/sentenceDrills';

export interface SaveNoteDraft {
  title: string;
  content?: string;
  tags?: string[];
  sourceType: Exclude<NoteSourceType, 'personal'>;
  sourceLabel: string;
  topic?: string;
  dedupeKey: string;
  context?: NoteSourceContext;
  sourceRef?: NoteSourceRef;
}

export type NoteFilter = 'all' | 'saved' | 'personal';

const MAX_TAGS = 12;

export function normalizeTags(raw: string | string[]): string[] {
  const parts = Array.isArray(raw) ? raw : raw.split(/[,\n]+/);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of parts) {
    const cleaned = part.trim().replace(/^#+/, '').trim().toLowerCase();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    out.push(cleaned);
    if (out.length >= MAX_TAGS) break;
  }
  return out;
}

function formatWithArticle(article: GermanArticle | undefined, word: string): string {
  const trimmed = word.trim();
  if (!article || article === 'none') return trimmed;
  if (trimmed.toLowerCase().startsWith(`${article.toLowerCase()} `)) return trimmed;
  return `${article} ${trimmed}`;
}

export function buildVocabNoteDraft(
  vocab: VocabItem,
  sourceType: 'vocab' | 'test' = 'vocab',
): SaveNoteDraft {
  const headline = formatWithArticle(vocab.article, vocab.german);
  const translation = vocab.meaningVi ? `${vocab.meaning} (${vocab.meaningVi})` : vocab.meaning;
  const grammarParts: string[] = [];
  if (vocab.plural && vocab.plural !== '—') grammarParts.push(`Pl: ${vocab.plural}`);
  if (vocab.verbForms) grammarParts.push(vocab.verbForms);
  if (vocab.adjectiveForms) grammarParts.push(vocab.adjectiveForms);
  if (vocab.requiredCase) grammarParts.push(`Case: ${vocab.requiredCase}`);
  if (vocab.grammarNote) grammarParts.push(vocab.grammarNote);

  return {
    title: headline,
    content: '',
    tags: normalizeTags([vocab.level, vocab.partOfSpeech, sourceType === 'test' ? 'review' : 'vocab']),
    sourceType,
    sourceLabel: sourceType === 'test' ? `Test · ${vocab.level}` : `Vocab · ${vocab.level}`,
    topic: vocab.topic || vocab.level,
    dedupeKey: vocab.id !== undefined ? `vocab:${vocab.id}` : `vocab:${vocab.german.trim().toLowerCase()}`,
    context: {
      german: vocab.german,
      article: vocab.article,
      translation,
      exampleDe: vocab.exampleDe || undefined,
      exampleEn: vocab.exampleEn || undefined,
      grammarRule: grammarParts.length > 0 ? grammarParts.join(' · ') : undefined,
      level: vocab.level,
      topic: vocab.topic,
    },
    sourceRef: {
      kind: 'vocab',
      vocabId: vocab.id,
      german: vocab.german,
      label: `Vocab · ${vocab.level}`,
    },
  };
}

export function buildDictionaryNoteDraft(entry: DictionaryEntry): SaveNoteDraft {
  const headline = formatWithArticle(entry.article, entry.german);
  const grammarParts: string[] = [];
  if (entry.plural && entry.plural !== '—') grammarParts.push(`Pl: ${entry.plural}`);
  if (entry.conjugation) {
    grammarParts.push(
      `${entry.conjugation.erSieEs} · ${entry.conjugation.praeteritum} · ${entry.conjugation.perfekt}`,
    );
  }
  if (entry.comparative && entry.superlative) {
    grammarParts.push(`${entry.comparative} · ${entry.superlative}`);
  }
  if (entry.grammarNotes) grammarParts.push(entry.grammarNotes);

  return {
    title: headline,
    content: '',
    tags: normalizeTags([entry.level, entry.partOfSpeech, 'dictionary']),
    sourceType: 'dictionary',
    sourceLabel: `Dictionary · ${entry.level}`,
    topic: entry.partOfSpeech,
    dedupeKey: `dict:${entry.german.trim().toLowerCase()}|${entry.partOfSpeech}`,
    context: {
      german: entry.german,
      article: entry.article,
      translation: entry.english,
      exampleDe: entry.examples[0]?.de || undefined,
      exampleEn: entry.examples[0]?.en || undefined,
      grammarRule: grammarParts.length > 0 ? grammarParts.join(' · ') : undefined,
      level: entry.level,
      topic: entry.partOfSpeech,
    },
    sourceRef: {
      kind: 'dictionary',
      german: entry.german,
      label: 'Dictionary',
    },
  };
}

export function buildWordLookupNoteDraft(params: {
  word: string;
  lemma: string;
  article: GermanArticle;
  meaning: string;
  meaningVi?: string;
  exampleDe?: string;
  exampleEn?: string;
  grammarNote?: string;
  level?: string;
  vocabId?: number;
}): SaveNoteDraft {
  const lemma = params.lemma.trim() || params.word.trim();
  const headline = formatWithArticle(params.article, lemma);
  const translation = params.meaningVi ? `${params.meaning} (${params.meaningVi})` : params.meaning;
  const dedupeKey =
    params.vocabId !== undefined
      ? `vocab:${params.vocabId}`
      : `dict:${lemma.toLowerCase()}`;

  return {
    title: headline,
    content: '',
    tags: normalizeTags([params.level || '', 'lookup']),
    sourceType: 'dictionary',
    sourceLabel: params.level ? `Lookup · ${params.level}` : 'Word Lookup',
    topic: params.level,
    dedupeKey,
    context: {
      german: lemma,
      article: params.article,
      translation,
      exampleDe: params.exampleDe || undefined,
      exampleEn: params.exampleEn || undefined,
      grammarRule: params.grammarNote || undefined,
      level: params.level,
    },
    sourceRef:
      params.vocabId !== undefined
        ? {
            kind: 'vocab',
            vocabId: params.vocabId,
            german: lemma,
            label: params.level ? `Vocab · ${params.level}` : 'Vocab',
          }
        : {
            kind: 'dictionary',
            german: lemma,
            label: 'Dictionary',
          },
  };
}

export function buildGrammarChapterNoteDraft(chapter: GrammarChapter): SaveNoteDraft {
  const coreRule =
    chapter.quickRule ||
    chapter.revisionSummary?.coreRules?.[0] ||
    chapter.learningObjective ||
    chapter.summary;

  return {
    title: `${chapter.id.toUpperCase()} · ${chapter.title}`,
    content: '',
    tags: normalizeTags([chapter.level, 'grammar', chapter.id]),
    sourceType: 'grammar',
    sourceLabel: `Grammar · ${chapter.id.toUpperCase()}`,
    topic: chapter.germanTitle || chapter.level,
    dedupeKey: `grammar:${chapter.id}`,
    context: {
      german: chapter.germanTitle,
      grammarRule: coreRule,
      explanation: chapter.summary,
      level: chapter.level,
      topic: chapter.title,
      exampleDe: chapter.formulaBox?.exampleDe,
      exampleEn: chapter.formulaBox?.exampleEn,
    },
    sourceRef: {
      kind: 'grammar',
      chapterId: chapter.id,
      label: `Grammar · ${chapter.id.toUpperCase()}`,
    },
  };
}

export function buildGrammarBookNoteDraft(subChapter: {
  id: string;
  chapterId: string;
  code: string;
  title: string;
  germanTitle?: string;
  level?: string;
  summary?: string;
}): SaveNoteDraft {
  return {
    title: `${subChapter.code} · ${subChapter.title}`,
    content: '',
    tags: normalizeTags([subChapter.level || '', 'grammar', subChapter.code]),
    sourceType: 'grammar',
    sourceLabel: `Grammar · ${subChapter.code}`,
    topic: subChapter.germanTitle || subChapter.level,
    dedupeKey: `grammar-book:${subChapter.id}`,
    context: {
      german: subChapter.germanTitle,
      grammarRule: subChapter.summary,
      level: subChapter.level,
      topic: subChapter.title,
    },
    sourceRef: {
      kind: 'grammar',
      chapterId: subChapter.chapterId,
      label: `Grammar · ${subChapter.code}`,
    },
  };
}

export function buildGrammarQuestionNoteDraft(
  chapter: GrammarChapter,
  question: MasteryQuestion,
): SaveNoteDraft {
  return {
    title: question.itemLabel || `${chapter.id.toUpperCase()} · ${question.mistakeType}`,
    content: '',
    tags: normalizeTags([chapter.level, 'grammar', question.mistakeType]),
    sourceType: 'grammar',
    sourceLabel: `Grammar · ${chapter.id.toUpperCase()}`,
    topic: question.mistakeType,
    dedupeKey: `grammar-q:${chapter.id}:${question.id}`,
    context: {
      german: question.sourceSentence || question.answer,
      correctAnswer: question.answer,
      grammarRule: question.ruleName || chapter.title,
      explanation: question.explanation,
      exampleDe: question.extraExample?.de,
      exampleEn: question.extraExample?.en,
      level: chapter.level,
      topic: question.prompt,
    },
    sourceRef: {
      kind: 'grammar',
      chapterId: chapter.id,
      label: `Grammar · ${chapter.id.toUpperCase()}`,
    },
  };
}

export function buildSatzbauTileNoteDraft(drill: TileSentenceDrill): SaveNoteDraft {
  const targetSentence = drill.correctTokens.join(' ');
  return {
    title: targetSentence,
    content: '',
    tags: normalizeTags([drill.level, 'satzbau', drill.grammarRule]),
    sourceType: 'satzbau',
    sourceLabel: `Satzbau · ${drill.level}`,
    topic: drill.grammarRule,
    dedupeKey: `satzbau:${drill.id}`,
    context: {
      german: targetSentence,
      translation: drill.english,
      grammarRule: drill.grammarRule,
      explanation: drill.explanation,
      level: drill.level,
    },
    sourceRef: {
      kind: 'satzbau',
      drillId: drill.id,
      label: `Satzbau · ${drill.level}`,
    },
  };
}

export function buildSatzbauTypeNoteDraft(drill: SelfTypeSentenceDrill): SaveNoteDraft {
  return {
    title: drill.targetSentence,
    content: '',
    tags: normalizeTags([drill.level, 'satzbau', drill.targetTag]),
    sourceType: 'satzbau',
    sourceLabel: `Satzbau · ${drill.level}`,
    topic: drill.targetTag,
    dedupeKey: `satzbau:${drill.id}`,
    context: {
      german: drill.targetSentence,
      translation: drill.english,
      grammarRule: drill.targetTag,
      explanation: drill.explanation,
      level: drill.level,
    },
    sourceRef: {
      kind: 'satzbau',
      drillId: drill.id,
      label: `Satzbau · ${drill.level}`,
    },
  };
}

export function buildMistakeNoteDraft(
  mistake: MistakeLog,
  linkedVocab?: VocabItem,
): SaveNoteDraft {
  return {
    title: mistake.itemTitle,
    content: mistake.userNote?.trim() || '',
    tags: normalizeTags([mistake.mistakeType, 'mistake']),
    sourceType: 'mistake',
    sourceLabel: `Mistake · ${mistake.mistakeType}`,
    topic: mistake.mistakeType,
    dedupeKey: `mistake:${mistake.id ?? mistake.itemTitle.trim().toLowerCase()}`,
    context: {
      german: linkedVocab?.german || mistake.correctAnswer,
      article: linkedVocab?.article,
      translation: linkedVocab?.meaning,
      wrongAnswer: mistake.lastWrongAnswer,
      correctAnswer: mistake.correctAnswer,
      explanation: mistake.explanation,
      grammarRule: mistake.chapterRef || mistake.chapterId,
      level: linkedVocab?.level,
    },
    sourceRef: {
      kind: 'mistake',
      mistakeId: mistake.id,
      vocabId: mistake.vocabId ?? undefined,
      chapterId: mistake.chapterId,
      label: 'Mistake Notebook',
    },
  };
}

function collectSearchableText(note: NoteItem): string {
  const ctx = note.context;
  return [
    note.title,
    note.content,
    note.sourceLabel,
    note.topic,
    note.sourceType,
    note.tags.join(' '),
    ctx?.german,
    ctx?.article && ctx.article !== 'none' ? ctx.article : '',
    ctx?.translation,
    ctx?.exampleDe,
    ctx?.exampleEn,
    ctx?.grammarRule,
    ctx?.explanation,
    ctx?.wrongAnswer,
    ctx?.correctAnswer,
    ctx?.level,
    ctx?.topic,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function filterAndSortNotes(
  notes: NoteItem[],
  filter: NoteFilter,
  query: string,
  activeTag: string | null = null,
): { pinned: NoteItem[]; recent: NoteItem[]; totalMatches: number } {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedTag = activeTag ? activeTag.trim().toLowerCase() : null;

  const matched = notes.filter((note) => {
    if (filter !== 'all' && note.kind !== filter) return false;
    if (normalizedTag && !note.tags.some((t) => t.toLowerCase() === normalizedTag)) return false;
    if (!normalizedQuery) return true;
    const haystack = collectSearchableText(note);
    return normalizedQuery
      .split(/\s+/)
      .every((term) => haystack.includes(term));
  });

  const byUpdatedDesc = (a: NoteItem, b: NoteItem) =>
    b.updatedAt - a.updatedAt || (b.id ?? 0) - (a.id ?? 0);

  const pinned = matched.filter((n) => n.pinned).sort(byUpdatedDesc);
  const recent = matched.filter((n) => !n.pinned).sort(byUpdatedDesc);
  return { pinned, recent, totalMatches: matched.length };
}

export function stripMarkdownPreview(raw: string): string {
  return raw
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getNotePreviewText(note: NoteItem): string {
  const cleaned = stripMarkdownPreview(note.content);
  if (cleaned) return cleaned;
  const ctx = note.context;
  if (ctx?.translation) return ctx.translation;
  if (ctx?.grammarRule) return ctx.grammarRule;
  if (ctx?.explanation) return ctx.explanation;
  if (ctx?.exampleDe) return ctx.exampleDe;
  if (ctx?.correctAnswer) return `Correct: ${ctx.correctAnswer}`;
  return 'No text yet';
}

export function formatNoteTimestamp(ms: number, now: number = Date.now()): string {
  const diffMs = Math.max(0, now - ms);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return 'Just now';
  if (diffMs < hour) return `${Math.floor(diffMs / minute)}m ago`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)}h ago`;

  const date = new Date(ms);
  const today = new Date(now);
  const yesterday = new Date(now - day);
  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return 'Yesterday';
  }

  const opts: Intl.DateTimeFormatOptions =
    date.getFullYear() === today.getFullYear()
      ? { month: 'short', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', opts);
}
