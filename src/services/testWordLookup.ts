import { db, type CachedWordLookup, type CefrLevel, type DictionaryEntry, type VocabItem } from '../db/database';
import { extractLemmaCandidates } from '../utils/germanGrammar';
import { matchesVocabWord, normalizeVocabWord } from './customWords';
import { hasGeminiKey, translateTestWord } from './geminiTutor';

export type LookupTranslation = Awaited<ReturnType<typeof translateTestWord>>;

export type WordLookupResult =
  | { kind: 'saved'; entry: VocabItem }
  | { kind: 'translation'; translation: LookupTranslation; topics: string[]; source: 'local-dict' | 'cache' | 'ai' }
  | { kind: 'offline' }
  | { kind: 'missing-key' };

const inFlight = new Map<string, Promise<LookupTranslation>>();

function matchesKnownForm(entry: VocabItem, candidateSet: Set<string>): boolean {
  const forms = [entry.plural, entry.verbForms, entry.adjectiveForms];
  return forms.some((form) =>
    form?.split(/\s*[·;,]\s*/).some((part) => {
      const cleaned = normalizeVocabWord(part.replace(/^(?:die|hat|ist|hat\/ist|am)\s+/i, ''));
      return cleaned.length > 0 && candidateSet.has(cleaned);
    }),
  );
}

function getCustomTopics(rows: VocabItem[]): string[] {
  return [...new Set(rows.filter((row) => row.isCustom && row.topic).map((row) => row.topic))]
    .sort((a, b) => a.localeCompare(b));
}

function dictEntryToTranslation(entry: DictionaryEntry, tappedWord: string): LookupTranslation {
  const level: CefrLevel = entry.level === 'B2' ? 'B1' : entry.level;
  const verbForms = entry.conjugation
    ? [entry.conjugation.erSieEs, entry.conjugation.praeteritum, entry.conjugation.perfekt]
        .filter(Boolean)
        .join(' · ')
    : '';
  const adjectiveForms =
    entry.comparative && entry.superlative
      ? `${entry.comparative} · ${entry.superlative}`
      : '';
  return {
    word: tappedWord,
    lemma: entry.german,
    meaning: entry.english,
    meaningVi: '',
    article: entry.article,
    pos: entry.partOfSpeech,
    pluralOrNote:
      entry.partOfSpeech === 'noun' && entry.plural && entry.plural !== '—'
        ? entry.plural
        : entry.grammarNotes ?? '',
    verbForms,
    adjectiveForms,
    requiredCase: '',
    cefr: level,
    sentenceEn: entry.examples[0]?.en ?? '',
  };
}

function cachedToTranslation(cached: CachedWordLookup): LookupTranslation {
  return {
    word: cached.word,
    lemma: cached.lemma,
    meaning: cached.meaning,
    meaningVi: cached.meaningVi ?? '',
    article: cached.article,
    pos: cached.pos,
    pluralOrNote: cached.pluralOrNote,
    verbForms: cached.verbForms ?? '',
    adjectiveForms: cached.adjectiveForms ?? '',
    requiredCase: cached.requiredCase ?? '',
    cefr: cached.cefr,
    sentenceEn: cached.sentenceEn,
  };
}

export async function lookupTestWord(word: string, sentence: string): Promise<WordLookupResult> {
  const normalized = normalizeVocabWord(word);
  const candidates = extractLemmaCandidates(word, sentence);
  const candidateSet = new Set(candidates.map(normalizeVocabWord));
  candidateSet.add(normalized);

  // 1. Offline-first: check db.vocab by exact, lemma candidates, and known inflected forms
  const exact = await db.vocab.where('german').equalsIgnoreCase(normalized).first();
  if (exact) return { kind: 'saved', entry: exact };

  const rows = await db.vocab.toArray();
  const local =
    rows.find((entry) => matchesVocabWord(entry, candidateSet)) ??
    rows.find((entry) => matchesKnownForm(entry, candidateSet));
  if (local) return { kind: 'saved', entry: local };

  const topics = getCustomTopics(rows);

  // 2. Offline-first: check local dictionary & dictionaryCache
  const matchDict = async (table: typeof db.dictionary): Promise<DictionaryEntry | undefined> => {
    const allDict = await table.toArray();
    for (const cand of candidates) {
      const lc = normalizeVocabWord(cand);
      const hit = allDict.find((d) => normalizeVocabWord(d.german) === lc);
      if (hit) return hit;
    }
    return undefined;
  };
  const dictHit = (await matchDict(db.dictionary)) ?? (await matchDict(db.dictionaryCache));
  if (dictHit) {
    return {
      kind: 'translation',
      translation: dictEntryToTranslation(dictHit, word),
      topics,
      source: 'local-dict',
    };
  }

  // 3. Offline-first: check persistent Dexie lookupCache
  const cacheKey = JSON.stringify([normalized, sentence.trim()]);
  const cachedExact = await db.lookupCache.get(cacheKey);
  if (cachedExact) {
    const cachedSet = new Set([normalizeVocabWord(cachedExact.lemma)]);
    const saved = rows.find((entry) => matchesVocabWord(entry, cachedSet));
    if (saved) return { kind: 'saved', entry: saved };
    return {
      kind: 'translation',
      translation: cachedToTranslation(cachedExact),
      topics,
      source: 'cache',
    };
  }

  // 4. Fallback: online AI translation (deduped in-flight & persisted to lookupCache)
  let pending = inFlight.get(cacheKey);
  if (!pending) {
    if (!navigator.onLine) return { kind: 'offline' };
    if (!hasGeminiKey()) return { kind: 'missing-key' };

    pending = translateTestWord(word, sentence)
      .then(async (translation) => {
        const record: CachedWordLookup = {
          cacheKey,
          word: translation.word,
          lemma: translation.lemma,
          meaning: translation.meaning,
          meaningVi: translation.meaningVi || undefined,
          article: translation.article,
          pos: translation.pos,
          pluralOrNote: translation.pluralOrNote,
          verbForms: translation.verbForms || undefined,
          adjectiveForms: translation.adjectiveForms || undefined,
          requiredCase: translation.requiredCase || undefined,
          cefr: translation.cefr,
          sentenceEn: translation.sentenceEn,
          source: 'ai',
          cachedAt: Date.now(),
        };
        await db.lookupCache.put(record).catch(() => {});
        return translation;
      })
      .finally(() => {
        inFlight.delete(cacheKey);
      });
    inFlight.set(cacheKey, pending);
  }

  const translation = await pending;
  candidateSet.add(normalizeVocabWord(translation.lemma));
  const saved = rows.find((entry) => matchesVocabWord(entry, candidateSet));
  if (saved) return { kind: 'saved', entry: saved };

  return { kind: 'translation', translation, topics, source: 'ai' };
}
