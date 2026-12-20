import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { VocabItem } from '../db/database';
import { deriveGrammarDetails } from '../utils/germanGrammar';

interface GrammarDetailsSectionProps {
  item: VocabItem;
  defaultExpanded?: boolean;
  compact?: boolean;
}

export const GrammarDetailsSection: React.FC<GrammarDetailsSectionProps> = ({
  item,
  defaultExpanded = false,
  compact = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const details = useMemo(() => deriveGrammarDetails(item), [item]);

  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div
      className={compact ? 'mt-2.5 text-left' : 'mt-3 text-left'}
      onClick={stop}
      onPointerDown={stop}
      onTouchStart={stop}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="sv-surface-inset inline-flex items-center rounded-lg border border-stone-200 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
            {details.posLabel}
          </span>
          {details.noun && (
            <span className="text-[11px] font-semibold sv-text-muted">
              {details.noun.genderLabel} · {details.essentialSummary}
            </span>
          )}
          {details.verb && (
            <span className="truncate text-[11px] font-semibold sv-text-muted">
              {details.verb.auxiliary} · {details.verb.isIrregular ? 'irregular' : 'regular'}
              {details.verb.prefixType !== 'none' ? ` · ${details.verb.prefixType}` : ''}
            </span>
          )}
          {details.adjective && details.adjective.komparativ && (
            <span className="truncate text-[11px] font-semibold sv-text-muted">
              {details.essentialSummary}
            </span>
          )}
          {!details.noun && !details.verb && !details.adjective && details.requiredCase && (
            <span className="text-[11px] font-semibold sv-text-accent">
              + {details.requiredCase}
            </span>
          )}
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          className="sv-pill-btn inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold active:scale-95"
        >
          {expanded ? 'Hide grammar' : 'Grammar details'}
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>

      {expanded && (
        <div className="sv-surface-inset mt-2 space-y-2 rounded-2xl border border-stone-200/80 p-3 text-xs">
          {/* NOUN */}
          {details.noun && (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              <div>
                <span className="block text-[10px] font-bold uppercase sv-text-muted">Singular</span>
                <span className="font-bold sv-text-main">{details.noun.singular}</span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase sv-text-muted">Gender</span>
                <span className="font-bold sv-text-main">{details.noun.genderLabel}</span>
              </div>
              <div className="col-span-2">
                <span className="block text-[10px] font-bold uppercase sv-text-muted">Plural</span>
                <span className="font-bold sv-text-main">{details.noun.plural}</span>
              </div>
            </div>
          )}

          {/* VERB */}
          {details.verb && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-bold sv-text-main">
                  {details.verb.isIrregular ? 'Irregular verb' : 'Regular verb'}
                </span>
                {details.verb.prefixType !== 'none' && (
                  <span className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-bold sv-text-main">
                    {details.verb.prefixType === 'separable' ? 'Separable' : 'Inseparable'}
                  </span>
                )}
                {details.verb.isReflexive && (
                  <span className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-bold sv-text-main">
                    Reflexive (sich)
                  </span>
                )}
                <span className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-bold sv-text-main">
                  Aux: {details.verb.auxiliary}
                </span>
                {details.verb.requiredCase && (
                  <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    Case: {details.verb.requiredCase}
                  </span>
                )}
              </div>

              {(details.verb.praesens3 || details.verb.praeteritum || details.verb.partizipII) && (
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="rounded-xl border border-stone-200/80 bg-white px-2 py-1.5">
                    <span className="block text-[9px] font-bold uppercase sv-text-muted">Präsens</span>
                    <span className="font-bold sv-text-main">{details.verb.praesens3 || '—'}</span>
                  </div>
                  <div className="rounded-xl border border-stone-200/80 bg-white px-2 py-1.5">
                    <span className="block text-[9px] font-bold uppercase sv-text-muted">Präteritum</span>
                    <span className="font-bold sv-text-main">{details.verb.praeteritum || '—'}</span>
                  </div>
                  <div className="rounded-xl border border-stone-200/80 bg-white px-2 py-1.5">
                    <span className="block text-[9px] font-bold uppercase sv-text-muted">Partizip II</span>
                    <span className="font-bold sv-text-main">{details.verb.partizipII || '—'}</span>
                  </div>
                </div>
              )}

              <div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider sv-text-muted">
                  Präsens Conjugation
                </p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-xl border border-stone-200/80 bg-white p-2 text-[11px]">
                  <div><span className="sv-text-muted">ich </span><strong className="sv-text-main">{details.verb.conjugation.ich}</strong></div>
                  <div><span className="sv-text-muted">wir </span><strong className="sv-text-main">{details.verb.conjugation.wir}</strong></div>
                  <div><span className="sv-text-muted">du </span><strong className="sv-text-main">{details.verb.conjugation.du}</strong></div>
                  <div><span className="sv-text-muted">ihr </span><strong className="sv-text-main">{details.verb.conjugation.ihr}</strong></div>
                  <div><span className="sv-text-muted">er/sie/es </span><strong className="sv-text-main">{details.verb.conjugation.erSieEs}</strong></div>
                  <div><span className="sv-text-muted">sie/Sie </span><strong className="sv-text-main">{details.verb.conjugation.sieSie}</strong></div>
                </div>
              </div>
            </div>
          )}

          {/* ADJECTIVE */}
          {details.adjective && (
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-xl border border-stone-200/80 bg-white px-2 py-1.5">
                <span className="block text-[9px] font-bold uppercase sv-text-muted">Positive</span>
                <span className="font-bold sv-text-main">{details.adjective.positive}</span>
              </div>
              <div className="rounded-xl border border-stone-200/80 bg-white px-2 py-1.5">
                <span className="block text-[9px] font-bold uppercase sv-text-muted">Komparativ</span>
                <span className="font-bold sv-text-main">{details.adjective.komparativ || '—'}</span>
              </div>
              <div className="rounded-xl border border-stone-200/80 bg-white px-2 py-1.5">
                <span className="block text-[9px] font-bold uppercase sv-text-muted">Superlativ</span>
                <span className="font-bold sv-text-main">{details.adjective.superlativ || '—'}</span>
              </div>
            </div>
          )}

          {/* OTHER WORD TYPES */}
          {!details.noun && !details.verb && !details.adjective && details.requiredCase && (
            <div>
              <span className="block text-[10px] font-bold uppercase sv-text-muted">Required Case</span>
              <span className="font-bold sv-text-main">{details.requiredCase}</span>
            </div>
          )}

          {details.note && (
            <p className="border-t border-stone-200/70 pt-1.5 text-[11px] leading-relaxed sv-text-muted">
              <strong className="sv-text-main">Note:</strong> {details.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
