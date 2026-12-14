import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertCircle, Loader2, Play, Sparkles, Trash2, X } from 'lucide-react';
import { db, type CefrLevel, type VocabItem } from '../db/database';
import { generateAiQuestionPack, hasGeminiKey } from '../services/geminiTutor';
import { shuffleArray } from '../utils/german';
import { BottomSheet } from './BottomSheet';

interface AiQuestionPackModalProps {
  open: boolean;
  onClose: () => void;
  onPlayPack: (packId: number) => void;
}

type PackSource = 'mistakes' | 'due' | 'topic';

export const AiQuestionPackModal: React.FC<AiQuestionPackModalProps> = ({
  open,
  onClose,
  onPlayPack,
}) => {
  const [sourceType, setSourceType] = useState<PackSource>('mistakes');
  const [level, setLevel] = useState<'ALL' | CefrLevel>('A2');
  const [topic, setTopic] = useState<string>('ALL');
  const [count, setCount] = useState<10 | 15>(10);
  const [difficulty, setDifficulty] = useState<'standard' | 'tricky'>('standard');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allVocab = useLiveQuery(() => (open ? db.vocab.toArray() : []), [open]);
  const activeMistakes = useLiveQuery(
    () => (open ? db.mistakeLogs.where('status').equals('active').toArray() : []),
    [open],
  );
  const savedPacks = useLiveQuery(
    () => (open ? db.aiQuestionPacks.orderBy('createdAt').reverse().toArray() : []),
    [open],
  );

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    for (const v of allVocab ?? []) {
      if ((level === 'ALL' || v.level === level) && v.topic) {
        set.add(v.topic);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'de'));
  }, [allVocab, level]);

  const sourceWords = useMemo((): VocabItem[] => {
    const list = allVocab ?? [];
    if (list.length === 0) return [];

    if (sourceType === 'mistakes') {
      const mistakeVocabIds = new Set(
        (activeMistakes ?? []).map((m) => m.vocabId).filter((id): id is number => id !== null),
      );
      const priority = list.filter(
        (v) => v.isLeech || (v.lapses ?? 0) >= 3 || (v.id !== undefined && mistakeVocabIds.has(v.id)),
      );
      if (priority.length > 0) return shuffleArray(priority);
      const learned = list.filter((v) => v.status !== 'new');
      return shuffleArray(learned.length > 0 ? learned : list);
    }

    if (sourceType === 'due') {
      const now = Date.now();
      const due = list.filter((v) => v.status !== 'new' && v.nextReviewAt <= now);
      if (due.length > 0) return shuffleArray(due);
      const learned = list.filter((v) => v.status !== 'new');
      return shuffleArray(learned.length > 0 ? learned : list);
    }

    const filtered = list.filter((v) => {
      if (level !== 'ALL' && v.level !== level) return false;
      if (topic !== 'ALL' && v.topic !== topic) return false;
      return true;
    });
    return shuffleArray(filtered);
  }, [allVocab, activeMistakes, sourceType, level, topic]);

  const apiKeyReady = hasGeminiKey();

  const handleGenerate = async () => {
    if (isGenerating) return;
    setErrorMsg(null);
    if (!apiKeyReady) {
      setErrorMsg('Configure your Gemini API key in Settings first.');
      return;
    }
    if (sourceWords.length === 0) {
      setErrorMsg('No matching vocabulary found for this source filter.');
      return;
    }

    setIsGenerating(true);
    try {
      const created = await generateAiQuestionPack({
        words: sourceWords,
        count,
        level: sourceType === 'topic' ? level : 'ALL',
        difficulty,
        sourceType,
        topicLabel: topic,
      });
      if (created.id) {
        onPlayPack(created.id);
        onClose();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate AI Question Pack.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <BottomSheet
      label="AI question packs"
      open={open}
      onClose={onClose}
      dismissDisabled={isGenerating}
      backdropClassName="bg-slate-950/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      sheetClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl ring-1 ring-stone-900/10 sm:rounded-3xl pb-safe"
    >
      {/* Header */}
      <div className="shrink-0 border-b border-stone-200 bg-white px-5 pt-2.5 pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-slate-950">
                AI Question Packs
              </h2>
              <p className="text-[11px] text-stone-500">
                Fresh Context Fill sentences cached offline
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isGenerating}
            onClick={onClose}
            aria-label="Close AI Question Packs"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-700 active:scale-90 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Generator Card */}
        <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
          <div>
            <label className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
              Source Words ({sourceWords.length} available)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'mistakes', label: 'Mistakes' },
                  { id: 'due', label: 'Due Today' },
                  { id: 'topic', label: 'Topic & CEFR' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setSourceType(opt.id)}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold transition ${
                    sourceType === opt.id
                      ? 'border-blue-800 bg-blue-800 text-white'
                      : 'border-stone-200 bg-stone-50 text-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {sourceType === 'topic' && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-stone-500">
                  Level
                </label>
                <select
                  value={level}
                  disabled={isGenerating}
                  onChange={(e) => {
                    setLevel(e.target.value as 'ALL' | CefrLevel);
                    setTopic('ALL');
                  }}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-bold text-slate-900"
                >
                  <option value="ALL">All Levels</option>
                  <option value="A0">A0</option>
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-stone-500">
                  Topic
                </label>
                <select
                  value={topic}
                  disabled={isGenerating}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-bold text-slate-900"
                >
                  <option value="ALL">All Topics</option>
                  {availableTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-stone-500">
                Size
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-stone-200 bg-stone-100 p-0.5">
                {([10, 15] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setCount(sz)}
                    className={`rounded-lg py-1.5 text-xs font-extrabold transition ${
                      count === sz ? 'bg-white text-slate-950 shadow-2xs' : 'text-stone-600'
                    }`}
                  >
                    {sz} Qs
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-stone-500">
                Difficulty
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-stone-200 bg-stone-100 p-0.5">
                {(
                  [
                    { id: 'standard', label: 'Standard' },
                    { id: 'tricky', label: 'Tricky' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setDifficulty(d.id)}
                    className={`rounded-lg py-1.5 text-xs font-extrabold transition ${
                      difficulty === d.id
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-stone-600'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            disabled={isGenerating || sourceWords.length === 0 || !apiKeyReady}
            onClick={() => void handleGenerate()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 py-3.5 text-xs font-extrabold text-white shadow-xs transition active:scale-[0.98] disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating {count} Context Fill Questions…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {apiKeyReady
                  ? `Generate & Play ${count}-Question Pack`
                  : 'Add Gemini Key in Settings to Generate'}
              </>
            )}
          </button>
        </div>

        {/* Saved Packs */}
        <div className="space-y-2">
          <h3 className="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
            Saved Offline Packs ({savedPacks?.length ?? 0})
          </h3>
          {!savedPacks || savedPacks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-4 text-center text-xs text-stone-500">
              No AI Question Packs saved yet. Generate one above to drill offline anytime.
            </div>
          ) : (
            <div className="space-y-2">
              {savedPacks.map((pack) => (
                <div
                  key={pack.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white p-3 shadow-2xs"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-950">{pack.title}</p>
                    <p className="mt-0.5 text-[10px] font-semibold text-stone-500">
                      {pack.questions.length} questions · {pack.level} ·{' '}
                      {pack.difficulty === 'tricky' ? 'Tricky distractors' : 'Standard'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (pack.id) {
                          onPlayPack(pack.id);
                          onClose();
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-950 px-3 py-1.5 text-[11px] font-extrabold text-white active:scale-95"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      Play
                    </button>
                    <button
                      type="button"
                      onClick={() => pack.id && void db.aiQuestionPacks.delete(pack.id)}
                      aria-label="Delete pack"
                      className="flex h-7 w-7 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 active:scale-90"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </BottomSheet>
  );
};
