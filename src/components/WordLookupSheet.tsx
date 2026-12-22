import { useEffect, useId, useState } from 'react';
import { Check, CheckCircle2, Play, Plus, Sparkles, Volume2, X } from 'lucide-react';
import { db, type PartOfSpeech, type VocabItem } from '../db/database';
import { normalizeVocabWord, saveLookupWord } from '../services/customWords';
import { lookupTestWord } from '../services/testWordLookup';
import { formatWordWithArticle, getLevelStyle, speakGerman } from '../utils/german';
import { BottomSheet } from './BottomSheet';
import { GrammarDetailsSection } from './GrammarDetailsSection';
import { SaveToNoteButton } from './SaveToNoteButton';
import { buildWordLookupNoteDraft } from '../utils/notesHelpers';

const defaultPack = 'Saved from Test';
const createPack = 'create:';

interface WordLookupSheetProps {
  word: string;
  sentence: string;
  onClose: () => void;
}

const DETAILED_POS_SET = new Set([
  'noun', 'verb', 'adjective', 'adverb', 'preposition',
  'pronoun', 'conjunction', 'article', 'particle', 'phrase',
]);

export function WordLookupSheet({ word, sentence, onClose }: WordLookupSheetProps) {
  const packId = useId();
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupTestWord>>>();
  const [attempt, setAttempt] = useState(0);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [saved, setSaved] = useState<VocabItem>();
  const [activated, setActivated] = useState(false);
  const [pack, setPack] = useState(`topic:${defaultPack}`);
  const [newPack, setNewPack] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const translation = result?.kind === 'translation' ? result.translation : undefined;
  const source = result?.kind === 'translation' ? result.source : undefined;
  const entry = saved ?? (result?.kind === 'saved' ? result.entry : undefined);
  const topics = result?.kind === 'translation' ? result.topics.filter((t) => t !== defaultPack) : [];

  useEffect(() => {
    let current = true;
    setLookupFailed(false);
    setResult(undefined);
    void lookupTestWord(word, sentence).then(
      (value) => { if (current) setResult(value); },
      () => { if (current) setLookupFailed(true); },
    );
    return () => { current = false; };
  }, [word, sentence, attempt]);

  const topic = pack === createPack ? newPack.trim() : pack.slice('topic:'.length);
  const lemma = entry?.word ?? entry?.german ?? translation?.lemma;
  const article = entry?.article ?? translation?.article;
  const pos = translation?.pos || entry?.detailedPos || entry?.partOfSpeech;
  const meaningEn = entry?.meaning ?? translation?.meaning;
  const meaningVi = entry?.meaningVi || translation?.meaningVi || '';

  const statusLabel = activated
    ? 'Learning'
    : entry?.status === 'mastered'
      ? 'Mastered'
      : entry?.status === 'learning'
        ? 'Learning'
        : 'New';

  const handleStartLearning = async () => {
    if (!entry?.id || activated || entry.status !== 'new') return;
    await db.vocab.update(entry.id, {
      status: 'learning',
      nextReviewAt: Date.now(),
    });
    setActivated(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!translation || !topic || saving || entry) return;
    setSaving(true);
    setSaveFailed(false);
    try {
      const {
        lemma: tLemma, meaning, meaningVi: tVi, article: tArt, pos: tPos,
        pluralOrNote, verbForms, adjectiveForms, requiredCase, cefr, sentenceEn,
      } = translation;
      const partOfSpeech: PartOfSpeech =
        tPos === 'noun' || tPos === 'verb' || tPos === 'adjective' ? tPos : 'phrase';
      const detailedPos = DETAILED_POS_SET.has(tPos) ? (tPos as VocabItem['detailedPos']) : undefined;

      setSaved(
        await saveLookupWord(
          {
            word: tLemma,
            meaning,
            meaningVi: tVi || undefined,
            article: tArt,
            partOfSpeech,
            detailedPos,
            verbForms: verbForms || undefined,
            adjectiveForms: adjectiveForms || undefined,
            requiredCase: requiredCase || undefined,
            level: cefr,
            topic,
            plural: partOfSpeech === 'noun' ? pluralOrNote || '—' : '—',
            exampleDe: sentenceEn ? sentence : '',
            exampleEn: sentenceEn,
          },
          word,
          partOfSpeech === 'noun' ? '' : pluralOrNote,
        ),
      );
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  const syntheticPreviewItem: VocabItem | undefined =
    !entry && translation
      ? {
          german: translation.lemma,
          word: translation.lemma,
          article: translation.article,
          plural: translation.pos === 'noun' ? translation.pluralOrNote || '—' : '—',
          meaning: translation.meaning,
          meaningVi: translation.meaningVi || undefined,
          exampleDe: sentence,
          exampleEn: translation.sentenceEn,
          level: translation.cefr,
          topic: defaultPack,
          partOfSpeech:
            translation.pos === 'noun' || translation.pos === 'verb' || translation.pos === 'adjective'
              ? translation.pos
              : 'phrase',
          detailedPos: DETAILED_POS_SET.has(translation.pos)
            ? (translation.pos as VocabItem['detailedPos'])
            : undefined,
          verbForms: translation.verbForms || undefined,
          adjectiveForms: translation.adjectiveForms || undefined,
          grammarNote: translation.pos === 'noun' ? undefined : translation.pluralOrNote || undefined,
          requiredCase: translation.requiredCase || undefined,
          status: 'new',
          easeFactor: 2.5,
          intervalDays: 0,
          nextReviewAt: Date.now(),
        }
      : undefined;

  return (
    <div onClick={stop} onPointerDown={stop} onTouchStart={stop}>
      <BottomSheet
        open
        onClose={onClose}
        label={`Lookup: ${word}`}
        portal
        sheetClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl pb-safe sm:rounded-3xl"
      >
        <div className="overflow-y-auto px-5 pt-2 pb-5">
          {/* Header */}
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {article && article !== 'none' && (
                  <span className={`grammar-gender grammar-${article} rounded-md border px-2 py-0.5 text-xs font-extrabold`}>
                    {article}
                  </span>
                )}
                <h2 className="font-editorial text-2xl font-bold sv-text-main">
                  {lemma || word}
                </h2>
              </div>
              {lemma && normalizeVocabWord(lemma) !== normalizeVocabWord(word) && (
                <p className="mt-0.5 text-xs sv-text-muted">
                  From form: <strong className="sv-text-main">{word}</strong>
                </p>
              )}
            </div>
            {(entry || translation) && (
              <SaveToNoteButton
                size="md"
                draft={buildWordLookupNoteDraft({
                  word,
                  lemma: lemma || word,
                  article: article ?? 'none',
                  meaning: meaningEn || '',
                  meaningVi: meaningVi || undefined,
                  exampleDe: entry?.exampleDe || sentence || undefined,
                  exampleEn: entry?.exampleEn || translation?.sentenceEn || undefined,
                  grammarNote: entry?.grammarNote || translation?.pluralOrNote || undefined,
                  level: entry?.level ?? translation?.cefr,
                  vocabId: entry?.id,
                })}
              />
            )}
            <button
              type="button"
              aria-label={`Pronounce ${lemma || word}`}
              className="sv-pill-btn grid h-10 w-10 shrink-0 place-items-center rounded-full active:scale-95"
              onClick={() =>
                void speakGerman(
                  article && article !== 'none' && lemma
                    ? formatWordWithArticle(article, lemma)
                    : lemma || word,
                )
              }
            >
              <Volume2 size={18} />
            </button>
            <button
              type="button"
              aria-label="Close word lookup"
              className="sv-pill-btn grid h-10 w-10 shrink-0 place-items-center rounded-full active:scale-95"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>

          {/* Loading */}
          {!result && !lookupFailed && (
            <div role="status" aria-label="Looking up word" className="mt-4 space-y-2 motion-safe:animate-pulse">
              <div className="sv-surface-inset h-4 w-24 rounded-md" />
              <div className="sv-surface-inset h-5 w-2/3 rounded-md" />
              <div className="sv-surface-inset h-12 w-full rounded-xl" />
            </div>
          )}

          {/* Error */}
          {lookupFailed && (
            <div className="mt-4 flex items-center justify-between gap-2 text-sm sv-text-muted">
              <p role="status">Could not look up this word.</p>
              <button
                type="button"
                className="sv-pill-btn min-h-10 rounded-xl px-3 text-xs font-bold"
                onClick={() => {
                  setLookupFailed(false);
                  setAttempt((value) => value + 1);
                }}
              >
                Retry
              </button>
            </div>
          )}

          {/* Offline / Missing key feedback */}
          {(result?.kind === 'offline' || result?.kind === 'missing-key') && (
            <div role="status" className="sv-surface-inset mt-4 rounded-2xl border border-stone-200 p-3.5 text-sm sv-text-muted">
              Not found in the offline dictionary or cache.{' '}
              {result.kind === 'offline'
                ? 'Connect to the internet to fetch its contextual meaning.'
                : 'Add a Gemini API key in Settings to translate unknown words.'}
            </div>
          )}

          {/* Meaning & Metadata */}
          {meaningEn && (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                {(entry?.level || translation?.cefr) && (
                  <span className={`rounded-md border px-2 py-0.5 ${getLevelStyle(entry?.level ?? translation!.cefr)}`}>
                    {entry?.level ?? translation!.cefr}
                  </span>
                )}
                {pos && (
                  <span className="sv-surface-inset rounded-md border border-stone-200 px-2 py-0.5 capitalize sv-text-muted">
                    {pos}
                  </span>
                )}
                {entry && (
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-800">
                    {statusLabel}
                  </span>
                )}
                {!entry && source === 'cache' && (
                  <span className="sv-surface-inset rounded-md px-2 py-0.5 text-[10px] sv-text-muted">
                    Cached offline
                  </span>
                )}
                {!entry && source === 'local-dict' && (
                  <span className="sv-surface-inset rounded-md px-2 py-0.5 text-[10px] sv-text-muted">
                    Local dictionary
                  </span>
                )}
                {!entry && source === 'ai' && (
                  <span className="inline-flex items-center gap-0.5 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] text-blue-800">
                    <Sparkles className="h-2.5 w-2.5" />
                    AI contextual
                  </span>
                )}
              </div>

              <p className="text-lg font-bold sv-text-main">{meaningEn}</p>
              {meaningVi && (
                <p className="inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-800">
                  {meaningVi}
                </p>
              )}

              {/* Progressive-disclosure Grammar Details */}
              {(entry || syntheticPreviewItem) && (
                <GrammarDetailsSection item={(entry ?? syntheticPreviewItem)!} />
              )}

              {/* Example Sentence */}
              {(entry?.exampleDe || translation?.sentenceEn) && (
                <div className="sv-surface-inset mt-2 rounded-2xl border border-stone-200/80 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {entry?.exampleDe && (
                        <p className="text-xs font-bold leading-relaxed sv-text-main">
                          {entry.exampleDe}
                        </p>
                      )}
                      {(entry?.exampleEn || translation?.sentenceEn) && (
                        <p className="mt-0.5 text-[11px] sv-text-muted">
                          {entry?.exampleEn || translation?.sentenceEn}
                        </p>
                      )}
                    </div>
                    {entry?.exampleDe && (
                      <button
                        type="button"
                        aria-label="Listen to example"
                        onClick={() => void speakGerman(entry.exampleDe)}
                        className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Existing Vocab Actions */}
          {entry ? (
            <div className="mt-4 space-y-2">
              {entry.status === 'new' && !activated ? (
                <button
                  type="button"
                  onClick={() => void handleStartLearning()}
                  className="sv-primary-cta flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold active:scale-[0.98]"
                >
                  <Play size={16} className="fill-current" />
                  Start Learning This Word
                </button>
              ) : (
                <p
                  role="status"
                  className="sv-surface-inset flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 px-3 text-xs font-bold sv-text-main"
                >
                  {activated ? (
                    <CheckCircle2 className="shrink-0 text-emerald-700" size={16} />
                  ) : (
                    <Check className="shrink-0 text-emerald-700" size={16} />
                  )}
                  {activated
                    ? `Added to active FSRS queue · ${entry.topic}`
                    : `In your deck (${statusLabel}) · ${entry.topic}`}
                </p>
              )}
            </div>
          ) : (
            translation && (
              <form onSubmit={(event) => void save(event)} className="mt-4 space-y-2 border-t border-stone-200/70 pt-3">
                <div>
                  <label htmlFor={packId} className="block text-[11px] font-bold uppercase tracking-wider sv-text-muted">
                    Add to Pack
                  </label>
                  <select
                    id={packId}
                    value={pack}
                    onChange={(event) => setPack(event.target.value)}
                    className="sv-surface-inset mt-1 block min-h-11 w-full rounded-xl border border-stone-200 px-3 text-sm sv-text-main"
                  >
                    <option value={`topic:${defaultPack}`}>{defaultPack}</option>
                    {topics.map((t) => (
                      <option key={t} value={`topic:${t}`}>
                        {t}
                      </option>
                    ))}
                    <option value={createPack}>Create a new pack…</option>
                  </select>
                </div>
                {pack === createPack && (
                  <input
                    type="text"
                    value={newPack}
                    onChange={(event) => setNewPack(event.target.value)}
                    aria-label="New pack name"
                    placeholder="Pack name"
                    maxLength={60}
                    className="sv-surface-inset min-h-11 w-full rounded-xl border border-stone-200 px-3 text-sm sv-text-main"
                  />
                )}
                <button
                  type="submit"
                  disabled={saving || !topic}
                  className="sv-primary-cta flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold active:scale-[0.98] disabled:opacity-50"
                >
                  <Plus size={17} /> {saving ? 'Adding…' : 'Add to Learning Vocabulary'}
                </button>
                {saveFailed && (
                  <p role="alert" className="text-xs font-semibold text-red-700">
                    Could not save this word. Try again.
                  </p>
                )}
              </form>
            )
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
