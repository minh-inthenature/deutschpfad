import React from 'react';
import { Volume2, X } from 'lucide-react';
import type { VocabItem } from '../db/database';
import { formatWordWithArticle, speakGerman } from '../utils/german';
import { useTheme } from '../context/ThemeContext';
import { useBackHandler } from '../context/BackNavigationContext';

interface SpiderVerseToastProps {
  word: VocabItem | null;
  onDismiss: () => void;
  onDrill: (word: VocabItem) => void;
}

const SpiderMaskEmblem: React.FC = () => (
  <svg
    viewBox="0 0 80 90"
    className="h-14 w-14 shrink-0"
    aria-hidden="true"
  >
    <ellipse
      cx="40"
      cy="46"
      rx="26"
      ry="33"
      fill="#151318"
      stroke="#BE3048"
      strokeWidth="2.8"
    />
    <path
      d="M40 13V79M15 46H65M22 23L58 69M58 23L22 69"
      stroke="#30232B"
      strokeWidth="1.2"
      opacity="0.85"
    />
    <path
      d="M36 44L19 32C17 44 24 53 35 51Z"
      fill="#F0E8EB"
      stroke="#09090C"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M44 44L61 32C63 44 56 53 45 51Z"
      fill="#F0E8EB"
      stroke="#09090C"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const SpiderVerseToast: React.FC<SpiderVerseToastProps> = ({
  word,
  onDismiss,
  onDrill,
}) => {
  const { theme } = useTheme();
  useBackHandler(Boolean(word), onDismiss);
  if (!word) return null;

  const fullWord = formatWordWithArticle(word.article, word.german);
  const meaningText = word.meaningVi
    ? `${word.meaning} · ${word.meaningVi}`
    : word.meaning;

  if (theme === 'polished') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-x-0 top-3 z-50 mx-auto w-[calc(100%-1.5rem)] max-w-md px-1 pt-safe"
      >
        <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xl ring-1 ring-stone-900/5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-blue-800">
                Learn List Reminder
              </p>
              <p className="mt-0.5 font-editorial text-xl font-bold text-slate-950">
                {fullWord}
              </p>
              <p className="mt-0.5 text-xs font-medium text-stone-600">
                {meaningText}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => void speakGerman(fullWord)}
              aria-label="Pronounce word"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-800 active:scale-90"
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDrill(word)}
              className="rounded-xl bg-blue-800 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs active:scale-95"
            >
              DRILL -&gt;
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-3 z-50 mx-auto w-[calc(100%-1.5rem)] max-w-md px-1 pt-safe"
    >
      {/* Double RGB chromatic aberration offset shadow layer */}
      <div className="spiderverse-enter relative">
        <div
          aria-hidden="true"
          className="spiderverse-panel-clip pointer-events-none absolute inset-0 translate-x-[-2px] translate-y-[2px] bg-[#BE3048]/35"
        />

        {/* Restrained Scarlet Noir panel */}
        <div
          style={{ backgroundColor: '#151318' }}
          className="spiderverse-panel-clip relative overflow-hidden border border-[#30232B] p-3.5 text-[#F0E8EB] shadow-lg"
        >
          <div className="mb-2 flex items-start justify-between gap-2">
            <div className="inline-block rounded-md border border-[#BE3048]/40 bg-[#BE3048]/15 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#E06B7D] uppercase">
              Learn List Reminder
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#30232B] bg-[#1E1A21] text-[#F0E8EB] transition hover:border-[#BE3048] active:scale-90"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative flex items-center gap-3">
            <div className="relative flex shrink-0 flex-col items-center pr-1">
              <SpiderMaskEmblem />
            </div>

            <div
              aria-hidden="true"
              className="h-14 w-px shrink-0 bg-[#30232B]"
            />

            {/* Vocabulary Content */}
            <div className="min-w-0 flex-1">
              <p className="truncate font-editorial text-2xl font-bold tracking-tight text-[#F0E8EB]">
                {fullWord}
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-[#9B929E]">
                {meaningText}
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void speakGerman(fullWord)}
                  aria-label="Pronounce word"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#30232B] bg-[#1E1A21] text-[#F0E8EB] transition active:scale-90"
                >
                  <Volume2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onDrill(word)}
                  className="rounded-lg border border-[#BE3048] bg-[#BE3048] px-3 py-1 text-xs font-extrabold tracking-wider text-[#FDF8F9] uppercase transition hover:bg-[#A8273D] active:scale-95"
                >
                  Drill →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
