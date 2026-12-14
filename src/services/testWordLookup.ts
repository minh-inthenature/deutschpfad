import { db, type VocabItem } from '../db/database';
import { matchesVocabWord, normalizeVocabWord } from './customWords';
import { hasGeminiKey, translateTestWord } from './geminiTutor';

type Translation = Awaited<ReturnType<typeof translateTestWord>>;

type WordLookupResult =
  | { kind: 'saved'; entry: VocabItem }
  | { kind: 'translation'; translation: Translation; topics: string[] }
  | { kind: 'offline' }
  | { kind: 'missing-key' };

const translations = new Map<string, Promise<Translation>>();
const maxCachedTranslations = 200;

function matchesKnownForm(entry: VocabItem, word: string): boolean {
  const forms = [entry.plural, entry.verbForms, entry.adjectiveForms];
  return forms.some((form) => form?.split(/\s*[·;,]\s*/).some((part) =>
    normalizeVocabWord(part.replace(/^(?:die|hat|ist|hat\/ist)\s+/i, '')) === word,
  ));
}

export async function lookupTestWord(word: string, sentence: string): Promise<WordLookupResult> {
  const normalized = normalizeVocabWord(word);
  const exact = await db.vocab.where('german').equalsIgnoreCase(normalized).first();
  if (exact) return { kind: 'saved', entry: exact };

  const rows = await db.vocab.toArray();
  const words = new Set([normalized]);
  const local = rows.find((entry) => matchesVocabWord(entry, words)) ??
    rows.find((entry) => matchesKnownForm(entry, normalized));
  if (local) return { kind: 'saved', entry: local };

  const key = JSON.stringify([normalized, sentence]);
  let pending = translations.get(key);
  if (!pending) {
    if (!navigator.onLine) return { kind: 'offline' };
    if (!hasGeminiKey()) return { kind: 'missing-key' };

    pending = translateTestWord(word, sentence).catch((error: unknown) => {
      if (translations.get(key) === pending) translations.delete(key);
      throw error;
    });
    translations.set(key, pending);
    if (translations.size > maxCachedTranslations) {
      const oldest = translations.keys().next();
      if (!oldest.done) translations.delete(oldest.value);
    }
  }

  const translation = await pending;
  words.add(normalizeVocabWord(translation.lemma));
  // The lemma can already be saved even when the tapped inflection was unknown.
  const saved = await db.vocab.filter((entry) => matchesVocabWord(entry, words)).first();
  if (saved) return { kind: 'saved', entry: saved };

  const topics = [...new Set(rows.filter((row) => row.isCustom && row.topic).map((row) => row.topic))]
    .sort((a, b) => a.localeCompare(b));
  return { kind: 'translation', translation, topics };
}
