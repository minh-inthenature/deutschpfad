import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  GitFork,
  Languages,
  Search,
  Sparkles,
  Table2,
  UserRound,
  Volume2,
  X,
} from 'lucide-react';
import {
  CASE_OVERVIEW,
  COMMON_EXCEPTIONS_REF,
  CONNECTOR_GROUPS,
  CONTRACTIONS_REF,
  DATIVE_VERBS_REF,
  IRREGULAR_COMPARATIVES_REF,
  IRREGULAR_VERBS,
  MODAL_VERBS_REF,
  PREFIX_GROUPS_REF,
  PREPOSITION_GROUPS,
  PRONOUN_REFERENCE_ROWS,
  REFLEXIVE_VERBS_REF,
  RELATIVE_PRONOUN_ROWS,
  TENSE_STRUCTURES_REF,
  VERB_PREPOSITION_REF,
  WORD_ORDER_PATTERNS_REF,
} from '../data/referenceData';
import type { GrammarChapterId } from '../types/grammar';
import { speakGerman } from '../utils/german';
import { BottomSheet } from './BottomSheet';

interface ReferenceModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: ReferenceTab;
  onOpenChapter?: (chapterId: GrammarChapterId) => void;
}

export type ReferenceTab = 'cases' | 'pronouns' | 'adjectives' | 'verbs' | 'preps' | 'syntax';

const TABS: { id: ReferenceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'cases', label: 'Cases', icon: Table2 },
  { id: 'pronouns', label: 'Pronouns', icon: UserRound },
  { id: 'adjectives', label: 'Adj.', icon: Sparkles },
  { id: 'verbs', label: 'Verbs', icon: BookMarked },
  { id: 'preps', label: 'Preps', icon: GitFork },
  { id: 'syntax', label: 'Syntax', icon: Languages },
];

const ChapterJump: React.FC<{
  chapterId: GrammarChapterId;
  label?: string;
  onOpenChapter?: (id: GrammarChapterId) => void;
}> = ({ chapterId, label, onOpenChapter }) => {
  if (!onOpenChapter) return null;
  return (
    <button
      type="button"
      onClick={() => onOpenChapter(chapterId)}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full sv-surface-inset px-2 py-0.5 text-[10px] font-extrabold sv-text-accent active:scale-95"
    >
      {label ?? chapterId.toUpperCase()}
      <ArrowRight className="h-2.5 w-2.5" />
    </button>
  );
};

export const ReferenceModal: React.FC<ReferenceModalProps> = ({
  open,
  onClose,
  initialTab = 'cases',
  onOpenChapter,
}) => {
  const [tab, setTab] = useState<ReferenceTab>(initialTab);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredVerbs = useMemo(() => {
    if (!q) return IRREGULAR_VERBS;
    return IRREGULAR_VERBS.filter((v) =>
      `${v.infinitive} ${v.meaning} ${v.praesens} ${v.praeteritum} ${v.perfekt} ${v.konjunktiv2 ?? ''}`
        .toLowerCase()
        .includes(q),
    );
  }, [q]);

  const globalMatches = useMemo(() => {
    if (!q) return [];
    const hits: { category: string; title: string; detail: string; chapterId?: GrammarChapterId; speak?: string }[] = [];

    for (const c of CASE_OVERVIEW) {
      if (`${c.name} ${c.question} ${c.role}`.toLowerCase().includes(q)) {
        hits.push({ category: 'Cases', title: `${c.name} (${c.question})`, detail: c.role, chapterId: c.chapterId });
      }
    }
    for (const v of filteredVerbs.slice(0, 12)) {
      hits.push({
        category: 'Verbs',
        title: `${v.infinitive} — ${v.meaning}`,
        detail: `${v.praesens} · ${v.praeteritum} · ${v.perfekt}${v.konjunktiv2 ? ` · K.II: ${v.konjunktiv2}` : ''}`,
        speak: `${v.infinitive}, ${v.praesens}, ${v.praeteritum}, ${v.perfekt}`,
      });
    }
    for (const m of MODAL_VERBS_REF) {
      if (`${m.inf} ${m.ichEr} ${m.praet} ${m.k2} ${m.en}`.toLowerCase().includes(q)) {
        hits.push({ category: 'Modals', title: `${m.inf} (${m.en})`, detail: `${m.ichEr} · ${m.praet} · K.II: ${m.k2}`, chapterId: 'ch-11' });
      }
    }
    for (const dv of DATIVE_VERBS_REF) {
      if (`${dv.de} ${dv.en} ${dv.ex}`.toLowerCase().includes(q)) {
        hits.push({ category: 'Dativ Verb', title: `${dv.de} (${dv.en})`, detail: dv.ex, chapterId: 'ch-15', speak: dv.ex });
      }
    }
    for (const rv of REFLEXIVE_VERBS_REF) {
      if (`${rv.de} ${rv.en} ${rv.case}`.toLowerCase().includes(q)) {
        hits.push({ category: 'Reflexive', title: `${rv.de} (${rv.case})`, detail: rv.en, chapterId: 'ch-22' });
      }
    }
    for (const vp of VERB_PREPOSITION_REF) {
      if (`${vp.verb} ${vp.en} ${vp.da} ${vp.case}`.toLowerCase().includes(q)) {
        hits.push({ category: 'Verb + Prep', title: `${vp.verb} (+${vp.case})`, detail: `${vp.en} · ${vp.da}`, chapterId: 'ch-35' });
      }
    }
    for (const g of PREPOSITION_GROUPS) {
      for (const item of g.items) {
        if (`${item.de} ${item.en} ${item.ex} ${g.title}`.toLowerCase().includes(q)) {
          hits.push({ category: 'Preposition', title: `${item.de} — ${item.en}`, detail: `${g.title}: ${item.ex}`, chapterId: g.chapterId, speak: item.ex });
        }
      }
    }
    for (const g of CONNECTOR_GROUPS) {
      for (const item of g.items) {
        if (`${item.de} ${item.en} ${item.ex} ${g.title}`.toLowerCase().includes(q)) {
          hits.push({ category: 'Connector', title: `${item.de} (${item.en})`, detail: `${g.rule} — ${item.ex}`, chapterId: g.chapterId, speak: item.ex });
        }
      }
    }
    for (const t of TENSE_STRUCTURES_REF) {
      if (`${t.name} ${t.formula} ${t.ex}`.toLowerCase().includes(q)) {
        hits.push({ category: 'Tense', title: t.name, detail: `${t.formula} — ${t.ex}`, chapterId: t.chapterId, speak: t.ex });
      }
    }
    for (const ex of COMMON_EXCEPTIONS_REF) {
      if (`${ex.title} ${ex.rule}`.toLowerCase().includes(q)) {
        hits.push({ category: 'Exception', title: ex.title, detail: ex.rule, chapterId: ex.chapterId });
      }
    }
    return hits.slice(0, 40);
  }, [q, filteredVerbs]);

  if (!open) return null;

  return (
    <BottomSheet
      label="Grammar handbook"
      open={open}
      onClose={onClose}
      backdropClassName="bg-slate-950/55 backdrop-blur-[2px]"
      sheetClassName="flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl bg-paper shadow-2xl pb-safe"
    >
      {/* Header */}
      <div className="sv-lesson-header shrink-0 rounded-t-3xl px-4 pt-3 pb-3">
        <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-stone-400/50" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest sv-text-accent">
              100% Offline Handbook
            </p>
            <h2 className="font-editorial text-xl font-bold sv-text-main">
              Grammar Reference
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reference"
            className="sv-pill-btn flex h-9 w-9 items-center justify-center rounded-full active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Global Search */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 sv-text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cases, verbs, preps, weil, Passiv..."
            className="sv-surface-inset w-full rounded-2xl py-2 pr-9 pl-9 text-xs font-medium sv-text-main placeholder:opacity-60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full sv-pill-btn"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* 6 Category Pills */}
        {!q && (
          <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-active={active ? 'true' : 'false'}
                  onClick={() => setTab(id)}
                  className="sv-section-pill inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5">
        {/* Global Search Results */}
        {q ? (
          <div className="space-y-2 pb-6">
            <p className="text-[11px] font-bold sv-text-muted">
              {globalMatches.length} result{globalMatches.length === 1 ? '' : 's'} for &ldquo;{query}&rdquo;
            </p>
            {globalMatches.length === 0 ? (
              <div className="sv-surface-card rounded-2xl p-5 text-center text-xs sv-text-muted">
                No entries found. Try &ldquo;Dativ&rdquo;, &ldquo;warten&rdquo;, &ldquo;obwohl&rdquo;, or &ldquo;Passiv&rdquo;.
              </div>
            ) : (
              globalMatches.map((m, idx) => (
                <div key={idx} className="sv-surface-card rounded-2xl p-3 text-xs shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="sv-chapter-badge rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase">
                      {m.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {m.chapterId && <ChapterJump chapterId={m.chapterId} onOpenChapter={onOpenChapter} />}
                      {m.speak && (
                        <button
                          type="button"
                          onClick={() => void speakGerman(m.speak!, 0.9)}
                          aria-label={`Speak ${m.title}`}
                          className="sv-pill-btn flex h-7 w-7 items-center justify-center rounded-full active:scale-90"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 font-extrabold sv-text-main">{m.title}</p>
                  <p className="mt-0.5 sv-text-muted">{m.detail}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3.5 pb-6">
            {/* TAB 1: CASES & ARTICLES */}
            {tab === 'cases' && (
              <>
                <section className="sv-surface-card space-y-2 rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      The 4 German Cases
                    </h3>
                    <ChapterJump chapterId="ch-17" label="Ch-17 Grid" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="space-y-1.5">
                    {CASE_OVERVIEW.map((c) => (
                      <div
                        key={c.caseTag}
                        className="sv-surface-inset flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-extrabold sv-text-main">{c.name}</span>{' '}
                          <span className="sv-text-accent font-bold">({c.question})</span>
                          <p className="text-[11px] sv-text-muted">{c.role}</p>
                        </div>
                        <ChapterJump chapterId={c.chapterId} onOpenChapter={onOpenChapter} />
                      </div>
                    ))}
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                    Definite Articles (the)
                  </h3>
                  <div className="mt-2 overflow-x-auto">
                    <table className="sv-md-table w-full border-collapse text-left text-xs">
                      <thead className="sv-md-thead">
                        <tr className="border-b border-stone-200/60 text-[11px]">
                          <th className="py-1.5 pr-2 font-bold">Case</th>
                          <th className="px-2 py-1.5 font-extrabold">Masc.</th>
                          <th className="px-2 py-1.5 font-extrabold">Fem.</th>
                          <th className="px-2 py-1.5 font-extrabold">Neut.</th>
                          <th className="pl-2 py-1.5 font-extrabold">Plural</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/40 font-semibold">
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Nom.</td><td className="px-2">der</td><td className="px-2">die</td><td className="px-2">das</td><td className="pl-2">die</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Akk.</td><td className="px-2 font-extrabold">den</td><td className="px-2">die</td><td className="px-2">das</td><td className="pl-2">die</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Dat.</td><td className="px-2">dem</td><td className="px-2">der</td><td className="px-2">dem</td><td className="pl-2">den (+n)</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Gen.</td><td className="px-2">des (+s)</td><td className="px-2">der</td><td className="px-2">des (+s)</td><td className="pl-2">der</td></tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                    Indefinite / Negative (ein · kein · mein)
                  </h3>
                  <div className="mt-2 overflow-x-auto">
                    <table className="sv-md-table w-full border-collapse text-left text-xs">
                      <thead className="sv-md-thead">
                        <tr className="border-b border-stone-200/60 text-[11px]">
                          <th className="py-1.5 pr-2 font-bold">Case</th>
                          <th className="px-2 py-1.5 font-extrabold">Masc.</th>
                          <th className="px-2 py-1.5 font-extrabold">Fem.</th>
                          <th className="px-2 py-1.5 font-extrabold">Neut.</th>
                          <th className="pl-2 py-1.5 font-extrabold">Pl. (kein)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/40 font-semibold">
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Nom.</td><td className="px-2">ein</td><td className="px-2">eine</td><td className="px-2">ein</td><td className="pl-2">keine</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Akk.</td><td className="px-2 font-extrabold">einen</td><td className="px-2">eine</td><td className="px-2">ein</td><td className="pl-2">keine</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Dat.</td><td className="px-2">einem</td><td className="px-2">einer</td><td className="px-2">einem</td><td className="pl-2">keinen (+n)</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-2 font-bold">Gen.</td><td className="px-2">eines (+s)</td><td className="px-2">einer</td><td className="px-2">eines (+s)</td><td className="pl-2">keiner</td></tr>
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}

            {/* TAB 2: PRONOUNS */}
            {tab === 'pronouns' && (
              <>
                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Personal, Possessive &amp; Reflexive
                    </h3>
                    <ChapterJump chapterId="ch-16" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 overflow-x-auto">
                    <table className="sv-md-table w-full min-w-[330px] border-collapse text-left text-[11px]">
                      <thead className="sv-md-thead">
                        <tr className="border-b border-stone-200/60">
                          <th className="py-1.5 pr-1 font-bold">Nom</th>
                          <th className="px-1.5 font-extrabold">Akk</th>
                          <th className="px-1.5 font-extrabold">Dat</th>
                          <th className="px-1.5 font-extrabold">Poss.</th>
                          <th className="pl-1.5 font-extrabold">Refl.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/40 font-semibold">
                        {PRONOUN_REFERENCE_ROWS.map((r) => (
                          <tr key={r.person} className="sv-md-row">
                            <td className="py-1.5 pr-1 font-extrabold">{r.nom}</td>
                            <td className="px-1.5">{r.akk}</td>
                            <td className="px-1.5">{r.dat}</td>
                            <td className="px-1.5">{r.poss}</td>
                            <td className="pl-1.5">{r.refl}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Relative Pronouns (All 4 Cases)
                    </h3>
                    <ChapterJump chapterId="ch-33" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 overflow-x-auto">
                    <table className="sv-md-table w-full border-collapse text-left text-xs">
                      <thead className="sv-md-thead">
                        <tr className="border-b border-stone-200/60 text-[11px]">
                          <th className="py-1.5 pr-2 font-bold">Case</th>
                          <th className="px-2">Masc.</th>
                          <th className="px-2">Fem.</th>
                          <th className="px-2">Neut.</th>
                          <th className="pl-2">Plural</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/40 font-semibold">
                        {RELATIVE_PRONOUN_ROWS.map((r) => (
                          <tr key={r.caseTag} className="sv-md-row">
                            <td className="py-2 pr-2 font-bold">{r.caseTag}</td>
                            <td className="px-2">{r.m}</td>
                            <td className="px-2">{r.f}</td>
                            <td className="px-2">{r.n}</td>
                            <td className="pl-2 font-extrabold">{r.pl}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}

            {/* TAB 3: ADJECTIVES */}
            {tab === 'adjectives' && (
              <>
                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Adjective Endings (der / ein / none)
                    </h3>
                    <ChapterJump chapterId="ch-23" onOpenChapter={onOpenChapter} />
                  </div>
                  <p className="mt-1 text-[11px] sv-text-muted">
                    Format: <strong>weak (der)</strong> / <strong>mixed (ein)</strong> / <strong>strong (none)</strong>
                  </p>
                  <div className="mt-2 overflow-x-auto">
                    <table className="sv-md-table w-full min-w-[320px] border-collapse text-left text-[11px]">
                      <thead className="sv-md-thead">
                        <tr className="border-b border-stone-200/60">
                          <th className="py-1.5 pr-1 font-bold">Case</th>
                          <th className="px-1">Masc.</th>
                          <th className="px-1">Fem.</th>
                          <th className="px-1">Neut.</th>
                          <th className="pl-1">Plural</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/40 font-semibold">
                        <tr className="sv-md-row"><td className="py-2 pr-1 font-bold">Nom.</td><td className="px-1">-e/-er/-er</td><td className="px-1">-e/-e/-e</td><td className="px-1">-e/-es/-es</td><td className="pl-1">-en/-en/-e</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-1 font-bold">Akk.</td><td className="px-1">-en/-en/-en</td><td className="px-1">-e/-e/-e</td><td className="px-1">-e/-es/-es</td><td className="pl-1">-en/-en/-e</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-1 font-bold">Dat.</td><td className="px-1">-en/-en/-em</td><td className="px-1">-en/-en/-er</td><td className="px-1">-en/-en/-em</td><td className="pl-1">-en/-en/-en</td></tr>
                        <tr className="sv-md-row"><td className="py-2 pr-1 font-bold">Gen.</td><td className="px-1">-en/-en/-en</td><td className="px-1">-en/-en/-er</td><td className="px-1">-en/-en/-en</td><td className="pl-1">-en/-en/-er</td></tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Irregular Comparatives &amp; Superlatives
                    </h3>
                    <ChapterJump chapterId="ch-24" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 divide-y divide-stone-200/40 text-xs">
                    {IRREGULAR_COMPARATIVES_REF.map((c) => (
                      <div key={c.base} className="flex items-center justify-between gap-2 py-1.5">
                        <span className="font-bold sv-text-main">
                          {c.base} → {c.comp} → {c.sup}
                        </span>
                        <span className="text-[11px] sv-text-muted">{c.en}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* TAB 4: VERBS & TENSES */}
            {tab === 'verbs' && (
              <>
                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      All German Tense &amp; Voice Formulas
                    </h3>
                    <ChapterJump chapterId="ch-18" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 space-y-2">
                    {TENSE_STRUCTURES_REF.map((t) => (
                      <div key={t.name} className="sv-surface-inset rounded-xl p-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold sv-text-main">{t.name}</span>
                          <ChapterJump chapterId={t.chapterId} onOpenChapter={onOpenChapter} />
                        </div>
                        <p className="mt-0.5 font-semibold sv-text-accent">{t.formula}</p>
                        <p className="mt-0.5 text-[11px] sv-text-muted">{t.ex}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Modal Verbs (Präsens · Prät. · K.II)
                    </h3>
                    <ChapterJump chapterId="ch-11" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 divide-y divide-stone-200/40 text-xs">
                    {MODAL_VERBS_REF.map((m) => (
                      <div key={m.inf} className="flex items-center justify-between gap-2 py-1.5">
                        <div>
                          <span className="font-extrabold sv-text-main">{m.inf}</span>{' '}
                          <span className="text-[11px] sv-text-muted">({m.en})</span>
                          <p className="text-[11px] sv-text-accent font-semibold">
                            {m.ichEr} · {m.praet} · K.II: {m.k2}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Prefixes: Separable vs. Inseparable
                    </h3>
                    <ChapterJump chapterId="ch-12" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 space-y-2 text-xs">
                    {PREFIX_GROUPS_REF.map((p) => (
                      <div key={p.title} className="sv-surface-inset rounded-xl p-2.5">
                        <p className="font-extrabold sv-text-main">{p.title}</p>
                        <p className="mt-0.5 text-[11px] font-semibold sv-text-accent">{p.items}</p>
                        <p className="mt-0.5 text-[11px] sv-text-muted">{p.ex}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Dativ-Only &amp; Reflexive Verbs
                    </h3>
                    <ChapterJump chapterId="ch-15" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                    {DATIVE_VERBS_REF.map((v) => (
                      <span key={v.de} className="sv-surface-inset rounded-lg px-2 py-1 font-semibold sv-text-main">
                        <strong>{v.de}</strong> · {v.en}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone-200/40 pt-2.5">
                    <span className="text-[11px] font-extrabold sv-text-muted">Reflexive Verbs</span>
                    <ChapterJump chapterId="ch-22" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-1.5 divide-y divide-stone-200/40 text-[11px]">
                    {REFLEXIVE_VERBS_REF.map((v) => (
                      <div key={v.de} className="flex items-baseline justify-between gap-2 py-1">
                        <span className="font-bold sv-text-main">{v.de}</span>
                        <span className="sv-text-muted">{v.case} · {v.en}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                      Verbs With Fixed Prepositions
                    </h3>
                    <ChapterJump chapterId="ch-35" onOpenChapter={onOpenChapter} />
                  </div>
                  <div className="mt-2 divide-y divide-stone-200/40 text-[11px]">
                    {VERB_PREPOSITION_REF.map((v) => (
                      <div key={v.verb} className="py-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-extrabold sv-text-main">{v.verb} (+{v.case})</span>
                          <span className="sv-text-accent font-semibold">{v.da}</span>
                        </div>
                        <p className="sv-text-muted">{v.en}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-2">
                  <h3 className="px-1 text-xs font-extrabold uppercase tracking-wider sv-text-muted">
                    {IRREGULAR_VERBS.length} Strong &amp; Mixed Verbs
                  </h3>
                  {IRREGULAR_VERBS.map((v) => (
                    <div
                      key={v.infinitive}
                      className="sv-surface-card flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 shadow-2xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-extrabold sv-text-main">{v.infinitive}</span>
                          <span className="truncate text-[11px] sv-text-muted">{v.meaning}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] font-semibold sv-text-accent">
                          {v.praesens} · {v.praeteritum} · {v.perfekt}
                          {v.konjunktiv2 ? ` · K.II: ${v.konjunktiv2}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void speakGerman(`${v.infinitive}, ${v.praesens}, ${v.praeteritum}, ${v.perfekt}`)
                        }
                        aria-label={`Pronounce ${v.infinitive}`}
                        className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </section>
              </>
            )}

            {/* TAB 5: PREPOSITIONS */}
            {tab === 'preps' && (
              <>
                {PREPOSITION_GROUPS.map((group) => (
                  <section key={group.title} className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="sv-chapter-badge rounded-lg px-2 py-0.5 text-[11px] font-extrabold">
                        {group.title}
                      </span>
                      <ChapterJump chapterId={group.chapterId} onOpenChapter={onOpenChapter} />
                    </div>
                    <p className="mt-1.5 text-[11px] font-semibold sv-text-muted">{group.mnemonic}</p>
                    <div className="mt-2 divide-y divide-stone-200/40">
                      {group.items.map((item) => (
                        <div key={item.de} className="py-1.5 text-xs">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-extrabold sv-text-main">{item.de}</span>
                            <span className="text-[11px] sv-text-muted">{item.en}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] sv-text-muted">{item.ex}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                    Common Contractions
                  </h3>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                    {CONTRACTIONS_REF.map((c) => (
                      <div key={c.short} className="sv-surface-inset rounded-xl px-2.5 py-1.5">
                        <span className="font-extrabold sv-text-accent">{c.short}</span> = {c.full}{' '}
                        <span className="text-[10px] sv-text-muted">({c.case})</span>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* TAB 6: SYNTAX, CONNECTORS & EXCEPTIONS */}
            {tab === 'syntax' && (
              <>
                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                    Word-Order Patterns
                  </h3>
                  <div className="mt-2 space-y-2 text-xs">
                    {WORD_ORDER_PATTERNS_REF.map((w) => (
                      <div key={w.name} className="sv-surface-inset rounded-xl p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold sv-text-main">{w.name}</span>
                          <ChapterJump chapterId={w.chapterId} onOpenChapter={onOpenChapter} />
                        </div>
                        <p className="mt-0.5 font-semibold sv-text-accent">{w.pattern}</p>
                        <p className="mt-0.5 text-[11px] sv-text-muted">{w.ex}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {CONNECTOR_GROUPS.map((group) => (
                  <section key={group.title} className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="sv-chapter-badge rounded-lg px-2 py-0.5 text-[11px] font-extrabold">
                        {group.title}
                      </span>
                      <ChapterJump chapterId={group.chapterId} onOpenChapter={onOpenChapter} />
                    </div>
                    <p className="mt-1.5 sv-surface-inset rounded-lg px-2.5 py-1 text-[11px] font-bold sv-text-main">
                      {group.rule}
                    </p>
                    <div className="mt-2 divide-y divide-stone-200/40">
                      {group.items.map((item) => (
                        <div key={item.de} className="py-1.5 text-xs">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-extrabold sv-text-main">{item.de}</span>
                            <span className="text-[11px] sv-text-muted">{item.en}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] sv-text-muted">{item.ex}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}

                <section className="sv-surface-card rounded-2xl p-3.5 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider sv-text-main">
                    Top Grammar Exceptions Cheat-Sheet
                  </h3>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {COMMON_EXCEPTIONS_REF.map((ex) => (
                      <div
                        key={ex.title}
                        className="sv-surface-inset flex items-start justify-between gap-2 rounded-xl px-2.5 py-2"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold sv-text-main">{ex.title}</p>
                          <p className="text-[11px] sv-text-muted">{ex.rule}</p>
                        </div>
                        <ChapterJump chapterId={ex.chapterId} onOpenChapter={onOpenChapter} />
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
