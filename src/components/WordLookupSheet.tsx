import { useEffect, useId, useState } from 'react';
import { Check, Plus, Volume2, X } from 'lucide-react';
import type { VocabItem } from '../db/database';
import { normalizeVocabWord, saveLookupWord } from '../services/customWords';
import { lookupTestWord } from '../services/testWordLookup';
import { speakGerman } from '../utils/german';
import { BottomSheet } from './BottomSheet';

const defaultPack = 'Saved from Test';
const createPack = 'create:';

interface WordLookupSheetProps {
  word: string;
  sentence: string;
  onClose: () => void;
}

export function WordLookupSheet({ word, sentence, onClose }: WordLookupSheetProps) {
  const packId = useId();
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupTestWord>>>();
  const [attempt, setAttempt] = useState(0);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [saved, setSaved] = useState<VocabItem>();
  const [pack, setPack] = useState(`topic:${defaultPack}`);
  const [newPack, setNewPack] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const translation = result?.kind === 'translation' ? result.translation : undefined;
  const entry = saved ?? (result?.kind === 'saved' ? result.entry : undefined);
  const topics = result?.kind === 'translation' ? result.topics.filter((topic) => topic !== defaultPack) : [];

  useEffect(() => {
    let current = true;
    void lookupTestWord(word, sentence).then(
      (value) => { if (current) setResult(value); },
      () => { if (current) setLookupFailed(true); },
    );
    return () => { current = false; };
  }, [word, sentence, attempt]);

  const topic = pack === createPack ? newPack.trim() : pack.slice('topic:'.length);
  const lemma = entry?.word ?? entry?.german ?? translation?.lemma;
  const article = entry?.article ?? translation?.article;
  const pos = translation?.pos || entry?.partOfSpeech;
  const meaning = translation?.meaning || entry?.meaningVi || entry?.meaning;
  const note = translation?.pluralOrNote || [
    entry?.partOfSpeech === 'noun' && entry.plural !== '—' ? entry.plural : undefined,
    entry?.partOfSpeech === 'verb' ? entry.verbForms : undefined,
    entry?.grammarNote,
  ].filter(Boolean).join(' · ');

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!translation || !topic || saving || entry) return;
    setSaving(true);
    setSaveFailed(false);
    try {
      const { lemma, meaning, article, pos, pluralOrNote, cefr, sentenceEn } = translation;
      const partOfSpeech = pos === 'noun' || pos === 'verb' || pos === 'adjective' ? pos : undefined;
      setSaved(await saveLookupWord({
        word: lemma,
        meaning,
        article,
        partOfSpeech,
        level: cefr,
        topic,
        plural: pos === 'noun' ? pluralOrNote || '—' : '—',
        exampleDe: sentenceEn ? sentence : '',
        exampleEn: sentenceEn,
      }, word, pos === 'noun' ? '' : pluralOrNote));
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open onClose={onClose} label={`Lookup: ${word}`} portal
      sheetClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl pb-safe sm:rounded-3xl">
      <div className="overflow-y-auto px-5 pt-2 pb-5">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="font-editorial text-2xl font-bold sv-text-main">{word}</h2>
            {lemma && normalizeVocabWord(lemma) !== normalizeVocabWord(word) && (
              <p className="text-sm sv-text-muted">Base form <strong>{lemma}</strong></p>
            )}
          </div>
          <button type="button" aria-label={`Pronounce ${word}`}
            className="sv-pill-btn grid h-11 w-11 place-items-center rounded-full active:scale-95"
            onClick={() => void speakGerman(word)}>
            <Volume2 size={19} />
          </button>
          <button type="button" aria-label="Close word lookup"
            className="sv-pill-btn grid h-11 w-11 place-items-center rounded-full active:scale-95"
            onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        {!result && !lookupFailed && (
          <div role="status" aria-label="Looking up word" className="mt-4 space-y-2 motion-safe:animate-pulse">
            <div className="sv-surface-inset h-4 w-24 rounded-md" />
            <div className="sv-surface-inset h-5 w-2/3 rounded-md" />
          </div>
        )}
        {lookupFailed && (
          <div className="mt-4 flex items-center justify-between gap-2 text-sm sv-text-muted">
            <p role="status">Could not look up this word.</p>
            <button type="button" className="sv-pill-btn min-h-11 rounded-xl px-3 font-bold"
              onClick={() => { setLookupFailed(false); setAttempt((value) => value + 1); }}>
              Retry
            </button>
          </div>
        )}
        {(result?.kind === 'offline' || result?.kind === 'missing-key') && (
          <p role="status" className="mt-4 text-sm sv-text-muted">
            Not in the local dictionary. {result.kind === 'offline'
              ? 'Connect to translate.'
              : 'Add a Gemini API key in Settings to translate.'}
          </p>
        )}

        {meaning && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold sv-text-muted">
              {article && article !== 'none' && (
                <span className={`sv-pill-btn grammar-gender grammar-${article} rounded-full px-2.5 py-1`}>{article}</span>
              )}
              {pos && <span>{pos}</span>}
            </div>
            <p className="text-base font-semibold sv-text-main">{meaning}</p>
            {note && <p className="text-sm sv-text-muted">{note}</p>}
          </div>
        )}

        {entry ? (
          <p role="status" className="sv-surface-inset mt-4 flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold sv-text-main">
            <Check className="shrink-0" size={17} /> Saved in {entry.topic}
          </p>
        ) : translation && (
          <form onSubmit={(event) => void save(event)} className="mt-4 space-y-2">
            <div>
              <label htmlFor={packId} className="block text-xs font-bold sv-text-muted">Pack</label>
              <select id={packId} value={pack} onChange={(event) => setPack(event.target.value)}
                className="sv-surface-inset mt-1 block min-h-11 w-full rounded-xl px-3 text-sm sv-text-main">
                <option value={`topic:${defaultPack}`}>{defaultPack}</option>
                {topics.map((topic) => <option key={topic} value={`topic:${topic}`}>{topic}</option>)}
                <option value={createPack}>Create a pack…</option>
              </select>
            </div>
            {pack === createPack && (
              <input type="text" value={newPack} onChange={(event) => setNewPack(event.target.value)}
                aria-label="New pack name" placeholder="Pack name" maxLength={60}
                className="sv-surface-inset min-h-11 w-full rounded-xl px-3 text-sm sv-text-main" />
            )}
            <button type="submit" disabled={saving || !topic}
              className="sv-primary-cta flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold active:scale-[0.98] disabled:opacity-50">
              <Plus size={17} /> {saving ? 'Saving…' : 'Save to Pack'}
            </button>
            {saveFailed && <p role="alert" className="text-sm sv-text-muted">Could not save this word. Try again.</p>}
          </form>
        )}
      </div>
    </BottomSheet>
  );
}
