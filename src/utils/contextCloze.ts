import type { AiFillQuestion, CefrLevel, PartOfSpeech, VocabItem } from '../db/database';
import { shuffleArray } from './german';

export interface ContextClozeData {
  vocab: VocabItem;
  sentenceDe: string;
  sentenceEn: string;
  beforeBlank: string;
  afterBlank: string;
  expectedAnswer: string;
  lemma: string;
  precedingArticle: string | null;
  isInflected: boolean;
  isSeparableSplit: boolean;
  customDistractors?: string[];
  grammarHint?: string;
}

export interface ContextClozeEvalResult {
  isCorrect: boolean;
  hadRedundantArticle: boolean;
  strippedArticle?: string;
  normalizedInput: string;
}

const IRREGULAR_VERB_FORMS: Record<string, string[]> = {
  sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'war', 'warst', 'waren', 'wart', 'gewesen'],
  haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'hatte', 'hattest', 'hatten', 'hattet', 'gehabt'],
  werden: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'wurde', 'wurdest', 'wurden', 'geworden'],
  können: ['kann', 'kannst', 'können', 'könnt', 'konnte', 'konntest', 'konnten'],
  müssen: ['muss', 'musst', 'müssen', 'müsst', 'musste', 'musstest', 'mussten'],
  wollen: ['will', 'willst', 'wollen', 'wollt', 'wollte', 'wolltest', 'wollten'],
  dürfen: ['darf', 'darfst', 'dürfen', 'dürft', 'durfte', 'durftest', 'durften'],
  sollen: ['soll', 'sollst', 'sollen', 'sollt', 'sollte', 'solltest', 'sollten'],
  mögen: ['mag', 'magst', 'mögen', 'mögt', 'möchte', 'möchtest', 'möchten', 'mochte', 'mochten'],
  wissen: ['weiß', 'weißt', 'wissen', 'wisst', 'wusste', 'wussten', 'gewusst'],
};

const SEPARABLE_PREFIXES = [
  'zurück',
  'zusammen',
  'weiter',
  'fern',
  'fest',
  'fort',
  'nach',
  'teil',
  'auf',
  'aus',
  'bei',
  'ein',
  'her',
  'hin',
  'los',
  'mit',
  'vor',
  'weg',
  'ab',
  'an',
  'um',
  'zu',
];

const VERB_SKIP_TOKENS = new Set([
  'hat',
  'ist',
  'hatte',
  'war',
  'auf',
  'an',
  'aus',
  'ein',
  'mit',
  'zu',
  'ab',
  'vor',
  'weg',
  'zurück',
  'sich',
]);

const PRECEDING_ARTICLE_RE =
  /(?:^|[^A-Za-zÄÖÜäöüß])(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines)$/i;

const LEADING_ARTICLE_INPUT_RE =
  /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines)\s+(.+)$/i;

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchWholeToken(text: string, token: string): { startIdx: number; matched: string } | null {
  if (!token) return null;
  const re = new RegExp(
    `(^|[^A-Za-zÄÖÜäöüß])(${escapeRegex(token)})(?=$|[^A-Za-zÄÖÜäöüß])`,
    'i',
  );
  const m = text.match(re);
  if (!m || m.index === undefined) return null;
  return {
    startIdx: m.index + m[1].length,
    matched: m[2],
  };
}

/**
 * Masks the target vocabulary word (or its inflected form) inside `vocab.exampleDe`.
 * Keeps any preceding article visible as a grammatical cue and returns `null` when
 * the card lacks an example pair or no clean whole-token match exists.
 */
export function buildContextCloze(vocab: VocabItem): ContextClozeData | null {
  const sentenceDe = vocab.exampleDe?.trim() ?? '';
  const sentenceEn = vocab.exampleEn?.trim() ?? '';
  const raw = vocab.german?.trim() ?? '';
  if (!sentenceDe || !sentenceEn || !raw) return null;

  const clean = raw.replace(/[?!.,;:]+$/g, '').trim();
  const noSich = clean.replace(/^sich\s+/i, '').trim();
  const bare =
    vocab.partOfSpeech === 'noun'
      ? clean.replace(/^(der|die|das)\s+/i, '').trim()
      : clean;
  if (!bare) return null;

  const candidates: string[] = [];
  const detachedKeys = new Set<string>();
  const addCandidate = (value: string | undefined, isDetached = false) => {
    const trimmed = (value ?? '').trim();
    if (!trimmed) return;
    if (!candidates.includes(trimmed)) {
      candidates.push(trimmed);
    }
    if (isDetached) {
      detachedKeys.add(trimmed.toLowerCase());
    }
  };

  addCandidate(raw);
  addCandidate(clean);
  if (noSich && noSich !== clean) addCandidate(noSich);

  if (vocab.partOfSpeech === 'noun') {
    addCandidate(bare);
    addCandidate(`${bare}s`);
    addCandidate(`${bare}es`);
    addCandidate(`${bare}n`);
    addCandidate(`${bare}en`);
    addCandidate(`${bare}e`);

    if (vocab.plural && vocab.plural !== '—') {
      const pluralClean = vocab.plural.replace(/^die\s+/i, '').trim();
      if (pluralClean) {
        addCandidate(pluralClean);
        addCandidate(`${pluralClean}n`);
      }
    }
  } else if (vocab.partOfSpeech === 'adjective') {
    for (const suffix of [
      'e',
      'en',
      'er',
      'es',
      'em',
      'ere',
      'eren',
      'erer',
      'eres',
      'erem',
      'ste',
      'sten',
      'ster',
      'stes',
    ]) {
      addCandidate(`${clean}${suffix}`);
    }
    if (clean.endsWith('el') && clean.length > 3) {
      const stem = `${clean.slice(0, -2)}l`;
      for (const suffix of ['e', 'en', 'er', 'es', 'em']) {
        addCandidate(`${stem}${suffix}`);
      }
    }
    if (clean.endsWith('er') && clean.length > 3) {
      const stem = `${clean.slice(0, -2)}r`;
      for (const suffix of ['e', 'en', 'er', 'es', 'em']) {
        addCandidate(`${stem}${suffix}`);
      }
    }
    if (clean.toLowerCase() === 'hoch') {
      for (const f of ['hohe', 'hohen', 'hoher', 'hohes', 'hohem', 'höher', 'höchste', 'höchsten']) {
        addCandidate(f);
      }
    }
    if (vocab.adjectiveForms) {
      for (const part of vocab.adjectiveForms.split(/[·,/]/)) {
        const cleanedForm = part.replace(/^am\s+/i, '').trim();
        addCandidate(cleanedForm);
      }
    }
  } else if (vocab.partOfSpeech === 'verb') {
    const baseVerb = noSich.toLowerCase();
    const irregulars = IRREGULAR_VERB_FORMS[baseVerb];
    if (irregulars) {
      for (const f of irregulars) addCandidate(f);
    }

    const stems = new Set<string>();
    const detachedStems = new Set<string>();
    if (baseVerb.endsWith('en')) stems.add(baseVerb.slice(0, -2));
    else if (baseVerb.endsWith('n')) stems.add(baseVerb.slice(0, -1));

    // Only allow detached separable verb root if its separable prefix stands as a whole token
    for (const pref of SEPARABLE_PREFIXES) {
      if (baseVerb.startsWith(pref) && baseVerb.length > pref.length + 3) {
        if (matchWholeToken(sentenceDe, pref) !== null) {
          const rest = baseVerb.slice(pref.length);
          addCandidate(rest, true);
          if (rest.endsWith('en')) detachedStems.add(rest.slice(0, -2));
          else if (rest.endsWith('n')) detachedStems.add(rest.slice(0, -1));
        }
      }
    }

    if (vocab.verbForms) {
      for (const part of vocab.verbForms.split(/[·,/]/)) {
        const words = part.trim().split(/\s+/);
        for (const w of words) {
          const lower = w.toLowerCase();
          if (!lower || VERB_SKIP_TOKENS.has(lower)) continue;
          const isDetachedForm = words.some((p) => SEPARABLE_PREFIXES.includes(p.toLowerCase()));
          addCandidate(w, isDetachedForm);
          if (lower.endsWith('t') && lower.length > 3) {
            const targetSet = isDetachedForm ? detachedStems : stems;
            targetSet.add(lower.slice(0, -1));
            if (lower.endsWith('et')) targetSet.add(lower.slice(0, -2));
          }
        }
      }
    }

    const verbEndings = ['e', 'st', 't', 'est', 'et', 'en', 'n', 'te', 'test', 'ten', 'tet'];
    for (const st of stems) {
      if (st.length < 2) continue;
      for (const end of verbEndings) addCandidate(`${st}${end}`);
    }
    for (const st of detachedStems) {
      if (st.length < 2) continue;
      for (const end of verbEndings) addCandidate(`${st}${end}`, true);
    }
  }

  // Longer forms first so full phrases and inflections beat short fragments
  const sortedCandidates = [...candidates].sort((a, b) => b.length - a.length);

  let bestMatch: { startIdx: number; matched: string; isDetached: boolean } | null = null;
  for (const cand of sortedCandidates) {
    const hit = matchWholeToken(sentenceDe, cand);
    if (hit) {
      bestMatch = {
        ...hit,
        isDetached: detachedKeys.has(cand.toLowerCase()),
      };
      break;
    }
  }

  if (!bestMatch) return null;

  const beforeBlank = sentenceDe.slice(0, bestMatch.startIdx);
  const afterBlank = sentenceDe.slice(bestMatch.startIdx + bestMatch.matched.length);

  const trimmedBefore = beforeBlank.trimEnd();
  const articleMatch = trimmedBefore.match(PRECEDING_ARTICLE_RE);
  const precedingArticle = articleMatch ? articleMatch[1] : null;

  const lemma = vocab.partOfSpeech === 'noun' ? bare : clean;
  const isInflected = bestMatch.matched.toLowerCase() !== lemma.toLowerCase();

  return {
    vocab,
    sentenceDe,
    sentenceEn,
    beforeBlank,
    afterBlank,
    expectedAnswer: bestMatch.matched,
    lemma,
    precedingArticle,
    isInflected,
    isSeparableSplit: bestMatch.isDetached,
  };
}

function formatDistractorForCloze(
  candidate: VocabItem,
  cloze: ContextClozeData,
  usePluralForm: boolean,
  startsSentence: boolean,
): string {
  let raw = candidate.german.trim().replace(/[?!.,;:]+$/g, '').trim();

  if (candidate.partOfSpeech === 'noun') {
    if (usePluralForm && candidate.plural && candidate.plural !== '—') {
      const pl = candidate.plural.replace(/^die\s+/i, '').trim();
      if (pl) raw = pl;
    } else {
      raw = raw.replace(/^(der|die|das)\s+/i, '').trim();
    }
  } else if (candidate.partOfSpeech === 'verb' && cloze.isInflected && candidate.verbForms) {
    const firstChunk = candidate.verbForms.split(/[·,/]/)[0]?.trim() ?? '';
    if (firstChunk && !firstChunk.includes(' ')) {
      raw = firstChunk;
    }
  }

  if (!raw) return candidate.german.trim();

  if (startsSentence) {
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  return raw;
}

/**
 * Generates 4 unique German options (1 correct + 3 distractors preferring the
 * same CEFR level and part of speech).
 */
export function generateContextClozeChoices(
  cloze: ContextClozeData,
  allVocab: VocabItem[],
): string[] {
  if (cloze.customDistractors && cloze.customDistractors.length >= 3) {
    return shuffleArray([cloze.expectedAnswer, ...cloze.customDistractors.slice(0, 3)]);
  }
  const targetLower = cloze.expectedAnswer.toLowerCase();
  const lemmaLower = cloze.lemma.toLowerCase();

  const startsSentence =
    cloze.beforeBlank.trim() === '' &&
    cloze.expectedAnswer.charAt(0) === cloze.expectedAnswer.charAt(0).toUpperCase();

  const nounPluralClean =
    cloze.vocab.plural && cloze.vocab.plural !== '—'
      ? cloze.vocab.plural.replace(/^die\s+/i, '').trim().toLowerCase()
      : '';
  const usePluralForm =
    cloze.vocab.partOfSpeech === 'noun' &&
    cloze.isInflected &&
    Boolean(nounPluralClean) &&
    targetLower === nounPluralClean;

  const isEligible = (v: VocabItem) => {
    if (cloze.vocab.id !== undefined && v.id === cloze.vocab.id) return false;
    const bareG = v.german.trim().toLowerCase().replace(/^(der|die|das)\s+/i, '');
    if (bareG === targetLower || bareG === lemmaLower) return false;
    return Boolean(v.german.trim());
  };

  const tier1 = shuffleArray(
    allVocab.filter(
      (v) =>
        isEligible(v) &&
        v.level === cloze.vocab.level &&
        v.partOfSpeech === cloze.vocab.partOfSpeech,
    ),
  );
  const tier2 = shuffleArray(
    allVocab.filter(
      (v) =>
        isEligible(v) &&
        v.level !== cloze.vocab.level &&
        v.partOfSpeech === cloze.vocab.partOfSpeech,
    ),
  );
  const tier3 = shuffleArray(
    allVocab.filter(
      (v) =>
        isEligible(v) &&
        v.level === cloze.vocab.level &&
        v.partOfSpeech !== cloze.vocab.partOfSpeech,
    ),
  );
  const tier4 = shuffleArray(allVocab.filter((v) => isEligible(v)));

  const seen = new Set<string>([targetLower]);
  const distractors: string[] = [];

  for (const item of [...tier1, ...tier2, ...tier3, ...tier4]) {
    if (distractors.length >= 3) break;
    const formatted = formatDistractorForCloze(item, cloze, usePluralForm, startsSentence);
    const key = formatted.toLowerCase();
    if (!formatted || seen.has(key)) continue;
    seen.add(key);
    distractors.push(formatted);
  }

  return shuffleArray([cloze.expectedAnswer, ...distractors]);
}

/**
 * Evaluates typed/selected answers against `expectedAnswer` (and `lemma` when uninflected),
 * stripping a redundant preceding article on nouns (`das Buch` when `das` is already shown).
 */
export function evaluateContextClozeAnswer(
  input: string,
  cloze: ContextClozeData,
): ContextClozeEvalResult {
  const normalized = input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[?!.,;:]+$/g, '')
    .trim();

  if (!normalized) {
    return {
      isCorrect: false,
      hadRedundantArticle: false,
      normalizedInput: '',
    };
  }

  const lower = normalized.toLowerCase();
  const expectedLower = cloze.expectedAnswer.toLowerCase();
  const lemmaLower = cloze.lemma.toLowerCase();

  if (lower === expectedLower || (!cloze.isInflected && lower === lemmaLower)) {
    return {
      isCorrect: true,
      hadRedundantArticle: false,
      normalizedInput: normalized,
    };
  }

  if (cloze.vocab.partOfSpeech === 'noun') {
    const artMatch = normalized.match(LEADING_ARTICLE_INPUT_RE);
    if (artMatch) {
      const strippedArticle = artMatch[1];
      const remainder = artMatch[2].trim();
      const remLower = remainder.toLowerCase();
      const remainderMatches =
        remLower === expectedLower || (!cloze.isInflected && remLower === lemmaLower);
      const articleAllowed =
        cloze.precedingArticle !== null ||
        strippedArticle.toLowerCase() === cloze.vocab.article.toLowerCase();

      if (remainderMatches && articleAllowed) {
        return {
          isCorrect: true,
          hadRedundantArticle: true,
          strippedArticle,
          normalizedInput: remainder,
        };
      }
    }
  }

  return {
    isCorrect: false,
    hadRedundantArticle: false,
    normalizedInput: normalized,
  };
}

export function buildContextClozeFromAiQuestion(
  q: AiFillQuestion,
  linkedVocab?: VocabItem,
  packLevel: CefrLevel = 'A2',
  packTitle = 'AI Pack',
): ContextClozeData | null {
  const markerIdx = q.sentence.indexOf('___');
  if (markerIdx === -1 || !q.targetWord.trim()) return null;

  const beforeBlank = q.sentence.slice(0, markerIdx);
  const afterBlank = q.sentence.slice(markerIdx + 3);
  const sentenceDe = `${beforeBlank}${q.targetWord}${afterBlank}`;
  const artMatch = beforeBlank.trimEnd().match(PRECEDING_ARTICLE_RE);
  const precedingArticle = artMatch ? artMatch[1] : null;

  const posRaw = (q.partOfSpeech ?? '').toLowerCase();
  const mappedPos: PartOfSpeech =
    posRaw === 'noun' || posRaw === 'verb' || posRaw === 'adjective' || posRaw === 'phrase'
      ? posRaw
      : q.article
        ? 'noun'
        : 'phrase';

  const syntheticVocab: VocabItem = linkedVocab ?? {
    german: q.targetWord,
    article: q.article || 'none',
    plural: '—',
    meaning: q.translation,
    exampleDe: sentenceDe,
    exampleEn: q.translation,
    level: packLevel,
    topic: packTitle,
    partOfSpeech: mappedPos,
    status: 'learning',
    easeFactor: 2.5,
    intervalDays: 0,
    nextReviewAt: Date.now(),
  };

  return {
    vocab: syntheticVocab,
    sentenceDe,
    sentenceEn: q.translation,
    beforeBlank,
    afterBlank,
    expectedAnswer: q.targetWord,
    lemma: linkedVocab?.german ?? q.targetWord,
    precedingArticle,
    isInflected:
      (linkedVocab?.german ?? q.targetWord).toLowerCase() !== q.targetWord.toLowerCase(),
    isSeparableSplit: false,
    customDistractors: q.distractors,
    grammarHint: q.hint,
  };
}
