import type { EnrichmentMap } from './enrichTypes';

export const STAGE_2_ENRICHMENTS: EnrichmentMap = {
  'ch-18': {
    orderIndex: 24,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Form natural spoken past tense (`Perfekt`) using the right auxiliary (`haben`/`sein`) and `Partizip II` pattern.',
    quickRule:
      '**Perfekt** = conjugated **`haben` or `sein` in Position 2** + **`Partizip II` at the end**. Use **`sein`** for movement A → B, change of state, and the 3 exceptions **`sein, bleiben, passieren`**. Nearly everything else takes **`haben`**.',
    intuition: [
      'In spoken German, `Perfekt` does the work of BOTH English *"I ate"* and *"I have eaten"*. Treat it as the default everyday past tense for all regular action verbs.',
      '**Vietnamese contrast:** Vietnamese simply adds *đã* before the verb (*Tôi đã ăn*). German splits the tense into two pieces bracketing the entire clause (`habe ... gegessen`).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-18-c1',
        title: 'Auxiliary Split: `haben` (Action/Object) vs. `sein` (Movement/State)',
        items: [
          {
            spans: [{ text: 'Wir ' }, { text: 'haben', role: 'verb', tag: 'haben' }, { text: ' Pizza ' }, { text: 'gegessen', role: 'ending', tag: 'P.II' }, { text: '.' }],
            rawDe: 'Wir haben Pizza gegessen.',
            en: 'We ate pizza. (direct object → haben)',
            vi: 'Chúng tôi đã ăn pizza.',
          },
          {
            spans: [{ text: 'Wir ' }, { text: 'sind', role: 'verb', tag: 'sein' }, { text: ' nach Köln ' }, { text: 'gefahren', role: 'ending', tag: 'P.II' }, { text: '.' }],
            rawDe: 'Wir sind nach Köln gefahren.',
            en: 'We traveled to Cologne. (movement A→B → sein)',
            vi: 'Chúng tôi đã đi đến Cologne.',
          },
        ],
        deltaExplanation: 'If you have a direct object (even with movement verbs like *Er **hat** das Auto in die Garage **gefahren***), switch back to **`haben`**!',
      },
      {
        id: 'ch-18-c2',
        title: 'Separable (`auf-ge-macht`) vs. Inseparable (`besucht`)',
        items: [
          { spans: [{ text: 'Er hat das Fenster ' }, { text: 'auf', role: 'prep', tag: 'prefix' }, { text: 'ge', role: 'ending', tag: 'ge' }, { text: 'macht.' }], rawDe: 'Er hat das Fenster aufgemacht.', en: 'He opened the window.' },
          { spans: [{ text: 'Er hat Berlin ' }, { text: 'besucht', role: 'ending', tag: 'no ge-' }, { text: '.' }], rawDe: 'Er hat Berlin besucht.', en: 'He visited Berlin.' },
        ],
        deltaExplanation: 'Separable verbs wedge `-ge-` *inside*. Inseparable prefixes (`be-, ver-, er-, ent-, zer-`) and `-ieren` verbs take **zero `ge-`**.',
      },
    ],
    exceptions: [
      {
        id: 'ch-18-ex1',
        title: 'Dual Auxiliary Verbs (`fahren, fliegen, schwimmen`)',
        summary: 'Usually `sein` — switches to `haben` when moving an **object**!',
        details: '*Ich **bin** nach Hamburg gefahren* (I traveled there = no object). *Ich **habe** meinen Freund zum Bahnhof gefahren* (I drove my friend = direct object `meinen Freund` → `haben`).',
      },
      {
        id: 'ch-18-ex2',
        title: 'No `ge-` + `-en` Change in Mixed Verbs',
        summary: '`denken → gedacht`, `bringen → gebracht`, `wissen → gewusst`, `kennen → gekannt`.',
        details: 'Mixed verbs change their stem vowel *like strong verbs* AND end in `-t` *like weak verbs*.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Bracket: `Subject` + `haben/sein (Pos. 2)` + ... + `Partizip II (End)`.',
        'Use **`sein`** for movement A→B, state change, and **`sein, bleiben, passieren`**.',
        'Regular: `ge-...-t`; Irregular: `ge-...-en`; Separable: `prefix-ge-...`; Inseparable & `-ieren`: **no `ge-`**.',
      ],
      patterns: ['`machen → hat gemacht`', '`fahren → ist gefahren`', '`aufmachen → hat aufgemacht`', '`studieren → hat studiert`'],
      exceptions: ['`sein → ist gewesen`, `bleiben → ist geblieben`, `passieren → ist passiert`', '`essen → hat gegessen` (double `g`)'],
      keyExamples: [
        { de: 'Gestern sind wir um sechs Uhr aufgestanden.', en: 'Yesterday we got up at 6 o\'clock.' },
        { de: 'Hast du den Text verstanden?', en: 'Did you understand the text?' },
      ],
    },
    relatedChapters: [
      { id: 'ch-02', relation: 'prerequisite', note: 'sein & haben conjugation' },
      { id: 'ch-12', relation: 'prerequisite', note: 'Separable & inseparable verbs' },
      { id: 'ch-19', relation: 'next', note: 'Präteritum for sein, haben & modals' },
      { id: 'ch-38', relation: 'related', note: 'Plusquamperfekt (hatte/war + P.II)' },
    ],
  },

  'ch-19': {
    orderIndex: 25,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Use `Präteritum` naturally for `sein`, `haben`, modals, and common verbs in spoken and written German.',
    quickRule:
      'In **spoken German**, use **`Präteritum`** for **`sein` (`war`), `haben` (`hatte`), `werden` (`wurde`), `es gab`, and all 6 modal verbs (`konnte, musste, wollte, durfte, sollte, mochte`)**. Notice `ich` and `er/sie/es` are always identical!',
    intuition: [
      'Even in casual cafés, Germans prefer ***Ich war müde*** over *Ich bin müde gewesen* and ***Ich konnte nicht kommen*** over *Ich habe nicht kommen können*. For written news/stories, regular and strong verbs also appear in Präteritum.',
      '**Umlaut rule for modals:** In Präteritum, all 6 modals **drop their umlauts** (`können → konnte`, `müssen → musste`, `dürfen → durfte`, `mögen → mochte`).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-19-c1',
        title: 'Natural Spoken Choice: `Präteritum` vs. `Perfekt`',
        items: [
          { spans: [{ text: 'Ich ' }, { text: 'war', role: 'verb', tag: 'natural' }, { text: ' gestern im Kino.' }], rawDe: 'Ich war gestern im Kino.', en: 'I was at the cinema yesterday.' },
          { spans: [{ text: 'Ich ' }, { text: 'habe', role: 'verb', tag: 'Perfekt' }, { text: ' einen Film ' }, { text: 'gesehen', role: 'ending', tag: 'P.II' }, { text: '.' }], rawDe: 'Ich habe einen Film gesehen.', en: 'I watched a film.' },
        ],
        deltaExplanation: 'Mix both naturally: `war / hatte / konnte` for states and modals; `Perfekt` for actions (`habe gesehen`).',
      },
    ],
    exceptions: [
      {
        id: 'ch-19-ex1',
        title: 'High-Frequency Strong Verbs Common in Reading',
        summary: '`gehen→ging`, `kommen→kam`, `sehen→sah`, `geben→gab`, `nehmen→nahm`, `stehen→stand`, `fahren→fuhr`, `schreiben→schrieb`.',
        details: 'Strong Präteritum verbs have **zero ending** on `ich` and `er/sie/es` (*ich ging, er ging*). Weak/modal Präteritum ends in **`-te`** (*ich machte, er konnte*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Use `Präteritum` even in speech for **`war, hatte, wurde, es gab`** and **modals**.',
        '`ich` = `er/sie/es` always in `Präteritum`!',
        'Modals drop umlauts: `konnte, musste, durfte, mochte, wollte, sollte`.',
      ],
      patterns: ['`sein → war, warst, war, waren, wart, waren`', '`haben → hatte, hattest, hatte, hatten, hattet, hatten`'],
      exceptions: ['Weak/mixed use `-te` (`dachte, brachte, wusste`); strong use vowel change (`ging, kam, sah`)'],
      keyExamples: [
        { de: 'Früher hatte ich weniger Zeit als heute.', en: 'Previously I had less time than today.' },
        { de: 'Wir wollten ins Theater gehen, aber es gab keine Karten.', en: 'We wanted to go to the theater, but there were no tickets.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-18', relation: 'prerequisite', note: 'Perfekt spoken past' },
      { id: 'ch-11', relation: 'prerequisite', note: 'Modal verbs' },
      { id: 'ch-38', relation: 'next', note: 'Plusquamperfekt (uses war/hatte)' },
    ],
  },

  'ch-20': {
    orderIndex: 18,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    level: 'A1',
    learningObjective: 'Join two main clauses cleanly with Position-0 coordinating conjunctions (`und, aber, oder, denn, sondern`) without altering V2 order.',
    quickRule:
      '**`und, aber, oder, denn, sondern`** (`ADUSO`) sit in **Position 0** — they **never** move the verb! Follow them with a normal main clause (`Subject + V2`). Use **`sondern`** (instead of `aber`) to correct a **negated** statement.',
    intuition: [
      'Remember **`ADUSO`**: **A**ber, **D**enn, **U**nd, **S**ondern, **O**der. They act like a **bridge outside the sentence**: restart counting `1, 2` after the conjunction.',
      '**`aber` vs. `sondern`:** Use `aber` when both sides are true (*Er ist müde, **aber** er arbeitet*). Use `sondern` when the first side is **false/negated** and you replace it with the truth (*Er trinkt **keinen** Kaffee, **sondern** Tee*).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-20-c1',
        title: '`denn` (Position 0 = V2) vs. `weil` (Verb-Final)',
        items: [
          { spans: [{ text: 'Ich bleibe hier, ' }, { text: 'denn', role: 'connector', tag: 'Pos 0' }, { text: ' es ' }, { text: 'regnet', role: 'verb', tag: 'V2' }, { text: ' stark.' }], rawDe: 'Ich bleibe hier, denn es regnet stark.', en: 'I stay here because it is raining hard.' },
          { spans: [{ text: 'Ich bleibe hier, ' }, { text: 'weil', role: 'connector', tag: 'Subord.' }, { text: ' es stark ' }, { text: 'regnet', role: 'verb', tag: 'END' }, { text: '.' }], rawDe: 'Ich bleibe hier, weil es stark regnet.', en: 'I stay here because it is raining hard.' },
        ],
        deltaExplanation: 'Same meaning! `denn` leaves the verb in **Position 2**; `weil` kicks the verb to the **end**.',
      },
      {
        id: 'ch-20-c2',
        title: '`aber` vs. `sondern`',
        items: [
          { spans: [{ text: 'Das Auto ist alt, ' }, { text: 'aber', role: 'connector', tag: 'contrast' }, { text: ' es fährt gut.' }], rawDe: 'Das Auto ist alt, aber es fährt gut.', en: 'The car is old, but it drives well.' },
          { spans: [{ text: 'Das Auto ist nicht alt, ' }, { text: 'sondern', role: 'connector', tag: 'replace!' }, { text: ' neu.' }], rawDe: 'Das Auto ist nicht alt, sondern neu.', en: 'The car is not old, but rather new.' },
        ],
        deltaExplanation: 'Only use `sondern` after `nicht` or `kein` when replacing the negated idea with the correct one.',
      },
    ],
    exceptions: [
      {
        id: 'ch-20-ex1',
        title: 'Comma Rules With `ADUSO`',
        summary: 'Always put a comma before `aber, denn, sondern`.',
        details: 'Before `und` and `oder`, a comma is optional between two full clauses (recommended for clarity) and **omitted** in simple lists (*Äpfel und Birnen*). Before `aber, denn, sondern`, always write a comma.',
      },
      {
        id: 'ch-20-ex2',
        title: 'Do NOT Confuse `denn` With `deshalb`',
        summary: '`denn` = Pos. 0 (because); `deshalb` = Pos. 1 (therefore → inversion!).',
        details: '*Ich lerne, **denn** ich habe eine Prüfung* (V2 normal). *Ich habe eine Prüfung, **deshalb** lerne ich* (Pos. 1 forces inversion!).',
      },
    ],
    revisionSummary: {
      coreRules: [
        '**`ADUSO`** (`aber, denn, und, sondern, oder`) = **Position 0** (no inversion!).',
        'After `nicht/kein`, use **`sondern`** to state the correction.',
        'Always write a comma before `aber, denn, sondern`.',
      ],
      patterns: ['`Main Clause` + `, denn/aber/sondern` + `Subject` + `V2`'],
      exceptions: ['`denn` = because (Pos. 0), `deshalb` = therefore (Pos. 1 inversion)'],
      keyExamples: [
        { de: 'Ich komme nicht aus Köln, sondern aus München.', en: 'I am not from Cologne, but from Munich.' },
        { de: 'Er bleibt zu Hause, denn er ist krank.', en: 'He stays at home, because he is sick.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-04', relation: 'prerequisite', note: 'V2 word order' },
      { id: 'ch-21', relation: 'next', note: 'Verb-final subordinate clauses (weil, dass)' },
      { id: 'ch-39', relation: 'related', note: 'Paired conjunctions & discourse connectors' },
    ],
  },

  'ch-21': {
    orderIndex: 28,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Build comma-separated subordinate clauses with `weil, dass, wenn, obwohl` and apply the verb-comma-verb rule when fronting them.',
    quickRule:
      'Subordinating conjunctions (**`weil, dass, wenn, obwohl, damit, bevor, nachdem`**) ALWAYS follow a **comma** and send the **conjugated verb to the very end** (**Nebensatz**). If the Nebensatz goes FIRST, the main clause starts immediately with its **conjugated verb** (*Verb, Verb* rule)!',
    intuition: [
      'A `weil/dass/obwohl`-clause acts like **one giant puzzle piece**. If you place that puzzle piece in Position 1 of the main sentence, Position 2 is immediately next — so the **main verb hugs the comma**!',
      '**Vietnamese contrast:** Vietnamese keeps SVO word order after *bởi vì, rằng, mặc dù*. In German, the subordinator flips a switch that **locks the conjugated verb at the period**.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-21-c1',
        title: 'Normal Order vs. Fronted `Nebensatz` (Verb, Verb!)',
        items: [
          {
            spans: [{ text: 'Ich bleibe hier, ' }, { text: 'weil es regnet', role: 'clause', tag: 'Verb END' }, { text: '.' }],
            rawDe: 'Ich bleibe hier, weil es regnet.',
            en: 'I stay here because it is raining.',
          },
          {
            spans: [{ text: 'Weil es regnet', role: 'clause', tag: 'Pos 1 · Verb END' }, { text: ', ' }, { text: 'bleibe', role: 'verb', tag: 'V2!' }, { text: ' ich hier.' }],
            rawDe: 'Weil es regnet, bleibe ich hier.',
            en: 'Because it is raining, I stay here.',
          },
        ],
        deltaExplanation: 'Notice the comma kisses two verbs together: `..., weil es **regnet**, **bleibe** ich hier.`',
      },
    ],
    exceptions: [
      {
        id: 'ch-21-ex1',
        title: '`dass` (Conjunction, Double `s`) vs. `das` (Article / Pronoun)',
        summary: 'If you can replace it with "this/which", use **`das`**; if it means "that (clause)", use **`dass`**.',
        details: '*Ich weiß, **dass** er kommt* (conjunction → verb at end). *Ich kaufe **das** Buch, **das** neu ist* (article & relative pronoun).',
      },
      {
        id: 'ch-21-ex2',
        title: 'Two Verbs at the End (Modal / Perfekt)',
        summary: 'The **conjugated** verb ALWAYS stands **last**.',
        details: '*..., weil ich heute lernen **muss*** (NOT *muss lernen*). *..., weil ich gut geschlafen **habe*** (NOT *habe geschlafen*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Comma + `weil / dass / wenn / obwohl` + `Subject` + ... + **`Conjugated Verb` (last!)**.',
        'Fronted Nebensatz = Slot 1 → Main clause starts with **`Verb`** (**Verb, Verb**).',
        'With modals or Perfekt, the **conjugated** helper sits dead last.',
      ],
      patterns: ['`Main, weil + Subj + ... + Verb.`', '`Weil + Subj + ... + Verb, Verb + Subj + ...`'],
      exceptions: ['`dass` (that-clause) vs. `das` (the/that/which)', 'Spoken German sometimes puts V2 after `weil`, but standard/exam German requires verb-final'],
      keyExamples: [
        { de: 'Obwohl ich müde bin, lerne ich noch.', en: 'Although I am tired, I am still studying.' },
        { de: 'Ich hoffe, dass du morgen kommen kannst.', en: 'I hope that you can come tomorrow.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-20', relation: 'prerequisite', note: 'Position 0 conjunctions (denn vs. weil)' },
      { id: 'ch-34', relation: 'next', note: 'als vs. wenn, ob & indirect questions' },
      { id: 'ch-33', relation: 'related', note: 'Relative clauses (also verb-final)' },
      { id: 'ch-39', relation: 'related', note: 'Discourse connectors & paired conjunctions' },
    ],
  },

  'ch-22': {
    orderIndex: 26,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Use reflexive verbs with the correct Akkusativ (`mich/dich/sich`) or Dativ (`mir/dir/sich`) reflexive pronoun.',
    quickRule:
      'German reflexive verbs keep **`sich`** for `er/sie/es/sie/Sie`. Only **`ich`** and **`du`** split into **Akkusativ (`mich/dich`)** vs. **Dativ (`mir/dir`)**: use **Dativ** whenever there is **another Akkusativ object** (like a body part or clothing item)!',
    intuition: [
      'English skips "myself" in everyday actions (*I wash*, *I sit down*, *I hurry*). German makes the action visibly bounce back onto the subject (*Ich setze **mich***, *Ich beeile **mich***).',
      '**Golden A2 shortcut:** Look right after the verb. **No extra object?** → `mich/dich` (*Ich wasche **mich***). **Direct object present?** → `mir/dir` (*Ich wasche **mir** **die Hände***).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-22-c1',
        title: 'No Direct Object (`mich`) vs. Body Part / Object (`mir`)',
        items: [
          {
            spans: [{ text: 'Ich wasche ' }, { text: 'mich', role: 'object', tag: 'Akk' }, { text: '.' }],
            rawDe: 'Ich wasche mich.',
            en: 'I wash (myself). (no second object)',
            caseTag: 'Akk',
          },
          {
            spans: [{ text: 'Ich wasche ' }, { text: 'mir', role: 'indirectObject', tag: 'Dat' }, { text: ' ' }, { text: 'die Hände', role: 'object', tag: 'Akk' }, { text: '.' }],
            rawDe: 'Ich wasche mir die Hände.',
            en: 'I wash my hands. (die Hände = Akk!)',
            caseTag: 'Dat',
          },
        ],
        deltaExplanation: 'German prefers `mir die Hände` (NOT *meine Hände*)! Adding the Akkusativ object `die Hände` automatically shifts `mich → mir`.',
      },
    ],
    exceptions: [
      {
        id: 'ch-22-ex1',
        title: 'True Dativ Reflexives (`sich etwas vorstellen / merken / kaufen`)',
        summary: 'Some verbs take Dativ reflexives even with abstract objects.',
        details: '*Ich merke **mir** das Wort.* · *Ich stelle **mir** das vor.* · *Du kaufst **dir** einen Kaffee.*',
      },
      {
        id: 'ch-22-ex2',
        title: 'Pronoun Position in Inverted & Subordinate Clauses',
        summary: 'If the subject is a **pronoun**, `sich` follows it; if a **noun**, `sich` can precede the noun.',
        details: '*Heute freut **er sich*** (pronoun before `sich`). *Heute freut **sich** der Lehrer* (or *der Lehrer sich*). In `weil`-clauses: *..., weil **er sich** freut.*',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Reflexive pronouns equal personal pronouns except 3rd person/formal = **`sich`**.',
        'Default = **Akkusativ** (`mich, dich, sich, uns, euch, sich`).',
        'Extra Akkusativ object (e.g. body part) = **Dativ** (`mir, dir, sich, uns, euch, sich`).',
      ],
      patterns: ['`Ich putze mir die Zähne.`', '`Ich freue mich auf den Urlaub.`', '`Er interessiert sich für Musik.`'],
      exceptions: ['Always use `haben` in Perfekt for reflexive verbs (*Ich habe mich gefreut*)!', 'Use definite article for body parts (*die Hände*, not *meine Hände*)'],
      keyExamples: [
        { de: 'Beeilst du dich bitte? Der Zug fährt gleich!', en: 'Could you hurry up please? The train leaves soon!' },
        { de: 'Ich ziehe mir eine warme Jacke an.', en: 'I am putting on a warm jacket.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-16', relation: 'prerequisite', note: 'Personal pronouns in Akk & Dat' },
      { id: 'ch-35', relation: 'next', note: 'Reflexive verbs + fixed prepositions (sich freuen auf/über)' },
    ],
  },

  'ch-23': {
    orderIndex: 31,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    learningObjective: 'Apply weak, mixed, strong, and extended adjective endings accurately before any noun in all 4 cases.',
    quickRule:
      'Ask **one question**: *"Does a word in front ALREADY show the clear `der/die/das` case signal?"* **YES** → safe weak ending (**`-e`** in 5 Nom/Akk box cells, **`-en`** everywhere else). **NO** → the adjective steals the `der/die/das` ending itself (strong)!',
    intuition: [
      'Think of the **Rule of One Signal**: German wants the gender/case signal (`-er, -e, -es, -en, -em`) stated **loudly once** before the noun. It avoids repeating heavy signals twice (*d**er** gut**e** Mann*, not *der guter Mann*).',
      '**The "5-cell pan" shortcut:** After `der/die/das` (and `dieser/jeder/welcher`), draw a pan around **Nom. sg. (m/f/n) + Akk. sg. (f/n)**. Those 5 cells end in **`-e`**. All remaining **11 cells** end in **`-en`**!',
    ],
    contrastiveExamples: [
      {
        id: 'ch-23-c1',
        title: 'Weak (`der`), Mixed (`ein`), and Strong (No Article) — Masculine Nom.',
        items: [
          { spans: [{ text: 'der', role: 'article', tag: 'signal ✓' }, { text: ' gut' }, { text: 'e', role: 'ending', tag: '-e' }, { text: ' Kaffee' }], rawDe: 'der gute Kaffee', en: 'the good coffee (weak)' },
          { spans: [{ text: 'ein', role: 'article', tag: 'no signal!' }, { text: ' gut' }, { text: 'er', role: 'ending', tag: '-er' }, { text: ' Kaffee' }], rawDe: 'ein guter Kaffee', en: 'a good coffee (mixed)' },
          { spans: [{ text: 'gut', role: 'neutral', tag: 'no article!' }, { text: 'er', role: 'ending', tag: '-er' }, { text: ' Kaffee' }], rawDe: 'guter Kaffee', en: 'good coffee (strong)' },
        ],
        deltaExplanation: 'Because `ein` lacks `-r`, the adjective jumps in with **`-er`**. Because `der` already shows `-r`, the adjective relaxes to **`-e`**.',
      },
      {
        id: 'ch-23-c2',
        title: 'Predicate Adjectives Never Take Endings',
        items: [
          { spans: [{ text: 'Der Kaffee ist ' }, { text: 'gut', role: 'neutral', tag: 'NO ending' }, { text: '.' }], rawDe: 'Der Kaffee ist gut.', en: 'The coffee is good.' },
          { spans: [{ text: 'Das ist ein gut' }, { text: 'er', role: 'ending', tag: 'before noun!' }, { text: ' Kaffee.' }], rawDe: 'Das ist ein guter Kaffee.', en: 'That is a good coffee.' },
        ],
        deltaExplanation: 'After `sein/werden/bleiben`, adjectives stay **bare** (`gut`, NOT *guter*). Endings only appear **before a noun**.',
      },
    ],
    exceptions: [
      {
        id: 'ch-23-ex1',
        title: 'Stem Changes in `hoch`, `dunkel`, `teuer`, and `sauer`',
        summary: '`hoch → hohe`, `dunkel → dunkle`, `teuer → teure`.',
        details: 'When adding an ending: `hoch` drops its **`c`** (*ein **hoher** Berg*). `-el` and `-er` adjectives drop the middle `-e-` (*ein **dunkles** Zimmer*, *ein **teures** Auto*).',
      },
      {
        id: 'ch-23-ex2',
        title: 'Strong Genitiv Masc./Neut. Uses `-en`, NOT `-es`!',
        summary: '*trotz kalt**en** Wetters* (because `-s` is already on the noun!).',
        details: 'With no article in Genitiv masc./neut., the noun suffix `-s/-es` already signals Genitiv, so the adjective stays **`-en`** (*guten Mutes*, *kalten Kaffees*).',
      },
      {
        id: 'ch-23-ex3',
        title: 'Extended Adjective Phrases (B1 Participles & Modifiers)',
        summary: '*der **gestern gekaufte** Computer* · *die **lachenden** Kinder*.',
        details: 'In B1 texts, Partizip I (`-end`) and Partizip II (`gekauft-`) sit right before the noun and take normal adjective endings matching the noun\'s article and case.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Predicate adjectives (`ist gut`) take **ZERO ending**.',
        'After `der/dieser/jeder`: **5 pan cells = `-e`**, all other **11 cells = `-en`**.',
        'After `ein/kein/mein` (Nom. m./n., Akk. n.): adjective takes **`-er` / `-es`**.',
        'No article (strong): adjective copies `der`-endings (`-er/-e/-es/-en/-em`).',
      ],
      patterns: ['`der alte Mann` · `ein alter Mann` · `alter Wein`', '`mit dem alten Mann` · `mit altem Wein`'],
      exceptions: ['`hoch → hoher/hohe/hohes` (drops `c`)', '`dunkel/teuer → dunkle/teure`', 'Strong Gen. m./n. uses **`-en`** (*kalten Wassers*)'],
      keyExamples: [
        { de: 'Ich trinke morgens gern starken Kaffee.', en: 'In the morning I like drinking strong coffee.' },
        { de: 'Das ist die Adresse eines alten Freundes.', en: 'That is the address of an old friend.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-17', relation: 'prerequisite', note: 'Master article declension grid' },
      { id: 'ch-24', relation: 'related', note: 'Comparative adjectives before nouns' },
      { id: 'ch-25', relation: 'related', note: 'Genitiv adjective endings' },
    ],
  },

  'ch-24': {
    orderIndex: 27,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Compare people and things accurately with comparatives (`-er + als`), equality (`so ... wie`), and superlatives (`am ...-(e)sten` / `der ...-ste`).',
    quickRule:
      'Add **`-er`** for comparatives and pair with **`als`** (*größer **als***). Use **`(genau)so ... wie`** for equality (*so groß **wie***). Use **`am ...-(e)sten`** after `sein`/verbs, and **`der/die/das ...-ste`** before a noun.',
    intuition: [
      'Short single-syllable adjectives containing **`a, o, u`** usually gain an umlaut (`alt → älter`, `groß → größer`, `jung → jünger`, `kurz → kürzer`, `kalt → kälter`, `warm → wärmer`).',
      '**Vietnamese & English contrast:** Never mix `als` and `wie` (a common error even among native kids!). Always pair **difference → `als`**, **equality → `wie`**.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-24-c1',
        title: '`als` (Different) vs. `(genau)so ... wie` (Equal)',
        items: [
          { spans: [{ text: 'Berlin ist ' }, { text: 'größer', role: 'ending', tag: '-er' }, { text: ' ' }, { text: 'als', role: 'connector', tag: '≠' }, { text: ' München.' }], rawDe: 'Berlin ist größer als München.', en: 'Berlin is bigger than Munich.' },
          { spans: [{ text: 'Wien ist ' }, { text: 'so groß', role: 'neutral', tag: 'base' }, { text: ' ' }, { text: 'wie', role: 'connector', tag: '=' }, { text: ' Hamburg.' }], rawDe: 'Wien ist so groß wie Hamburg.', en: 'Vienna is as big as Hamburg.' },
        ],
        deltaExplanation: 'Unequal (`-er`) takes **`als`**; equal (`so ...`) keeps the base adjective and takes **`wie`**.',
      },
    ],
    exceptions: [
      {
        id: 'ch-24-ex1',
        title: 'Must-Know Irregular Forms',
        summary: '`gut → besser → am besten`, `viel → mehr → am meisten`, `gern → lieber → am liebsten`, `hoch → höher → am höchsten`, `nah → näher → am nächsten`.',
        details: 'Never say *guter* for "better" or *mehrer* for "more". With verbs, use `gern / lieber / am liebsten` (*Ich trinke **lieber** Tee als Kaffee*).',
      },
      {
        id: 'ch-24-ex2',
        title: 'Extra `-e-` in Superlatives Ending in `-t, -d, -s, -ß, -z, -sch`',
        summary: '*am kält**e**sten, am ältesten, am kürzesten, am heißesten*.',
        details: 'Without `-e-`, `kältst-` would be unpronounceable. Note the exception: **`am größten`** (NOT *größesten*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Comparative: `Adjective + -er` + **`als`** (than).',
        'Equality: **`(genau)so` + base adj + `wie`** (as ... as).',
        'Superlative: **`am ...-(e)sten`** (predicate/adverb) or **`der/die/das ...-(e)ste`** (before noun).',
      ],
      patterns: ['`schnell → schneller → am schnellsten`', '`alt → älter → am ältesten`'],
      exceptions: ['`gut / besser / am besten`', '`viel / mehr / am meisten`', '`gern / lieber / am liebsten`', '`hoch / höher / am höchsten`'],
      keyExamples: [
        { de: 'Mein Bruder liest lieber Bücher als Zeitschriften.', en: 'My brother prefers reading books to magazines.' },
        { de: 'Das ist der beste Kuchen der Welt.', en: 'That is the best cake in the world.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-23', relation: 'next', note: 'Declining comparatives before nouns (ein besseres Handy)' },
      { id: 'ch-39', relation: 'related', note: 'je ... desto (the more ... the more)' },
    ],
  },

  'ch-25': {
    orderIndex: 33,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    learningObjective: 'Express possession and use Genitiv prepositions (`wegen, während, trotz, statt`), plus choose natural spoken `von + Dativ` alternatives.',
    quickRule:
      '**Genitiv** (*Wessen?*) marks possession/relationship: **`des + -(e)s`** (m./n.), **`der`** (f./pl.). Trigger prepositions: **`wegen, während, trotz, (an)statt, innerhalb, außerhalb`**. In casual speech, Germans often replace Genitiv with **`von + Dativ`** (*das Auto von meinem Vater*).',
    intuition: [
      'Notice the **double mark** on masculine and neuter nouns: `de**s** Mann**es**`, `de**s** Auto**s**`. Feminine and plural nouns **never** get `-s` (`der Frau`, `der Kinder`).',
      '**Register awareness (B1!):** In exams, news, and formal writing, Genitiv is preferred (*wegen des Regens*). In relaxed everyday conversation, **`von + Dativ`** (for possession) and sometimes **`Dativ`** after `wegen/trotz` are very common.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-25-c1',
        title: 'Standard Written Genitiv vs. Casual Spoken `von + Dativ`',
        items: [
          { spans: [{ text: 'das Auto ' }, { text: 'des Lehrers', role: 'case', tag: 'Gen (formal)' }], rawDe: 'das Auto des Lehrers', en: "the teacher's car (written/standard)", caseTag: 'Gen' },
          { spans: [{ text: 'das Auto ' }, { text: 'von', role: 'prep', tag: 'von' }, { text: ' ' }, { text: 'dem Lehrer', role: 'indirectObject', tag: 'Dat (spoken)' }], rawDe: 'das Auto von dem Lehrer', en: "the teacher's car (everyday speech)", caseTag: 'Dat' },
        ],
        deltaExplanation: 'Both are grammatically accurate; use **Genitiv** in B1 writing and **`von + Dativ`** freely in casual speech (or with nouns lacking an article, e.g. *die Meinung von Kindern*).',
      },
    ],
    exceptions: [
      {
        id: 'ch-25-ex1',
        title: 'Proper Names Add `-s` Without an Apostrophe!',
        summary: '`Marias Buch`, `Pauls Handy` — NOT `*Maria\'s Buch*`!',
        details: 'Only if the name already ends in `-s, -ß, -x, -z` do you put an apostrophe at the end: *Max\' Fahrrad*, *Lukas\' Auto*.',
      },
      {
        id: 'ch-25-ex2',
        title: 'When `von + Dativ` Replaces Genitiv Even in Formal Writing',
        summary: 'With uninflected plurals lacking articles (*der Preis von Äpfeln*) and cities/numbers.',
        details: 'When there is no article or adjective to show Genitiv (`der`), write `von + Dativ` so the case stays clear.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Articles: **`des (+s/-es)` (m./n.) · `der` (f./pl.)**; `eines (+s/-es)` / `einer`.',
        'Adjectives after `des/der/eines/einer` ALWAYS end in **`-en`**.',
        'Prepositions: **`wegen, während, trotz, (an)statt, innerhalb, außerhalb, aufgrund`**.',
      ],
      patterns: ['`das Zimmer meines Bruders` (formal)', '`das Zimmer von meinem Bruder` (spoken)'],
      exceptions: ['No apostrophe in `Annas Haus` (`Max\' Haus` for `-s/-x/-z`)', 'N-declension masc. nouns take `-n/-en` instead of `-s` (*des Studenten*)'],
      keyExamples: [
        { de: 'Trotz des schlechten Wetters gehen wir wandern.', en: 'Despite the bad weather we go hiking.' },
        { de: 'Während der Arbeit telefoniere ich nicht.', en: 'During work I do not make phone calls.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-17', relation: 'prerequisite', note: '4-case article declension' },
      { id: 'ch-33', relation: 'related', note: 'Genitiv relative pronouns (dessen/deren)' },
      { id: 'ch-40', relation: 'related', note: 'N-declension in Genitiv (des Studenten)' },
    ],
  },

  'ch-26': {
    orderIndex: 34,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    level: 'B1',
    learningObjective: 'Express future plans, promises, and B1-level assumptions (`wohl`) with `Futur I` (`werden + Infinitiv`).',
    quickRule:
      '**`Futur I`** = conjugated **`werden` in Position 2** + **`Infinitiv` at the very end** (*Ich **werde** morgen **kommen**.*). Remember: for fixed plans with a time word, Germans usually just use **Präsens** (*Ich komme morgen*) — save `Futur I` for **promises, predictions, and assumptions (`wohl`)**!',
    intuition: [
      'Recognize the **three distinct jobs of `werden`** so you never mix them up: (1) **`werden` alone** = to become (*Es wird kalt*), (2) **`werden + Infinitiv`** = `Futur I` (*Es wird regnen*), (3) **`werden + Partizip II`** = **Passive** (*Das Haus wird gebaut*, Ch-36).',
      '**B1 Superpower:** Adding **`wohl`** turns `Futur I` into a smart present-tense guess: *Er **wird wohl** krank sein.* (= "He is probably sick.")',
    ],
    contrastiveExamples: [
      {
        id: 'ch-26-c1',
        title: 'Three Uses of `werden`',
        items: [
          { spans: [{ text: 'Es ' }, { text: 'wird', role: 'verb', tag: 'become' }, { text: ' kalt.' }], rawDe: 'Es wird kalt.', en: 'It is getting cold.' },
          { spans: [{ text: 'Es ' }, { text: 'wird', role: 'verb', tag: 'Futur I' }, { text: ' bald ' }, { text: 'regnen', role: 'ending', tag: 'INF' }, { text: '.' }], rawDe: 'Es wird bald regnen.', en: 'It will rain soon.' },
          { spans: [{ text: 'Das Haus ' }, { text: 'wird', role: 'verb', tag: 'Passive' }, { text: ' gerade ' }, { text: 'gebaut', role: 'ending', tag: 'P.II' }, { text: '.' }], rawDe: 'Das Haus wird gerade gebaut.', en: 'The house is being built right now.' },
        ],
        deltaExplanation: 'Look at the **end of the sentence**: adjective = become, **Infinitiv** = Futur I, **Partizip II** = Passive!',
      },
    ],
    exceptions: [
      {
        id: 'ch-26-ex1',
        title: 'Present-Tense Assumption With `Futur I + wohl`',
        summary: '`Futur I` doesn\'t always refer to the future!',
        details: '*Wo ist Paul? — Er **wird wohl** noch im Stau stehen.* ("He\'s probably still stuck in traffic right now.")',
      },
      {
        id: 'ch-26-ex2',
        title: 'Subordinate Clause Order',
        summary: '`werden` jumps to the very end after the infinitive.',
        details: '*Ich denke, dass es morgen regnen **wird**.*',
      },
    ],
    revisionSummary: {
      coreRules: [
        '`werden`: `werde, wirst, wird, werden, werdet, werden`.',
        '`Futur I` = **`werden` (Pos. 2)** + **`Infinitiv` (End)**.',
        'Use `Präsens + time word` for concrete plans; `Futur I` for predictions, promises & assumptions (`wohl`).',
      ],
      patterns: ['Prediction: `Morgen wird es schneien.`', 'Assumption: `Sie wird wohl müde sein.`'],
      exceptions: ['`du wirst` (drops `d`), `er/sie/es wird` (no `-t`)', '`werden + P.II` = Passive, NOT Futur I'],
      keyExamples: [
        { de: 'Ich werde dir sofort Bescheid sagen.', en: 'I will let you know right away. (promise)' },
        { de: 'Das wird sicher ein tolles Konzert sein.', en: 'That will surely be a great concert.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-11', relation: 'prerequisite', note: 'Satzklammer with infinitive at end' },
      { id: 'ch-36', relation: 'next', note: 'Passive voice (werden + Partizip II)' },
    ],
  },

  'ch-27': {
    orderIndex: 35,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    learningObjective: 'Connect clauses cleanly with `zu + Infinitiv`, `um ... zu`, `ohne ... zu`, and `(an)statt ... zu` — and know when to switch to `dass`/`damit`.',
    quickRule:
      'Put **`zu` right before the final infinitive** (*Ich versuche, pünktlich **zu kommen***). In **separable verbs**, wedge `-zu-` inside (**`aufzustehen`**). Use **`um ... zu`** ("in order to") when **both clauses share the same subject** — switch to **`damit`** when subjects differ!',
    intuition: [
      'A `zu`-infinitive replaces a clunky `dass`-clause whenever the subject is already obvious: *Ich hoffe, **dass ich** dich bald sehe* → *Ich hoffe, dich bald **zu sehen**.*',
      '**Zero-`zu` club:** NEVER put `zu` after **modal verbs** (`können, müssen...`), **`werden`**, **`gehen/fahren`**, **`sehen/hören`**, or **`lassen`** (*Ich gehe einkaufen*, NOT *zu einkaufen*).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-27-c1',
        title: '`um ... zu` (Same Subject) vs. `damit` (Different Subjects)',
        items: [
          { spans: [{ text: 'Ich lerne Deutsch, ' }, { text: 'um', role: 'connector', tag: 'same subj.' }, { text: ' in Berlin ' }, { text: 'zu arbeiten', role: 'ending', tag: 'zu+INF' }, { text: '.' }], rawDe: 'Ich lerne Deutsch, um in Berlin zu arbeiten.', en: 'I learn German in order to work in Berlin.' },
          { spans: [{ text: 'Ich spreche langsam, ' }, { text: 'damit', role: 'connector', tag: 'diff. subj.' }, { text: ' du mich ' }, { text: 'verstehst', role: 'verb', tag: 'conj. END' }, { text: '.' }], rawDe: 'Ich spreche langsam, damit du mich verstehst.', en: 'I speak slowly so that you understand me.' },
        ],
        deltaExplanation: 'Same subject (*ich → ich*) uses **`um ... zu`** + infinitive. Different subjects (*ich → du*) require **`damit`** + conjugated verb at the end!',
      },
    ],
    exceptions: [
      {
        id: 'ch-27-ex1',
        title: 'Comma Rules & Three Paired Infinitives',
        summary: 'Always use a comma before `um ... zu`, `ohne ... zu`, `(an)statt ... zu`.',
        details: '*ohne zu fragen* (without asking), *statt zu warten* (instead of waiting), *um zu lernen* (in order to learn). For simple `zu + Infinitiv` phrases with extra objects, writing the comma is strongly recommended and standard in exams.',
      },
      {
        id: 'ch-27-ex2',
        title: 'Two Verbs at the End (`zu` Goes Before the LAST Auxiliary)',
        summary: '*Ich hoffe, dir helfen **zu können**.* · *Es ist schön, dich gesehen **zu haben**.*',
        details: 'When combining with a modal verb or Perfekt infinitive, `zu` sits between the main verb and the helper.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Simple verbs: `zu kommen`. Separable verbs: **`aufzustehen`** (one word!).',
        'Purpose: **`um ... zu`** (same subject) vs. **`damit`** (different subjects).',
        'Also: **`ohne ... zu`** (without doing), **`(an)statt ... zu`** (instead of doing).',
      ],
      patterns: ['`Ich habe keine Zeit, das Buch zu lesen.`', '`Er ging weg, ohne etwas zu sagen.`'],
      exceptions: ['NO `zu` after modals, `werden`, `lassen`, `gehen/fahren`, `sehen/hören`'],
      keyExamples: [
        { de: 'Es ist wichtig, jeden Tag früh aufzustehen.', en: 'It is important to get up early every day.' },
        { de: 'Statt zu lernen, schaut er einen Film.', en: 'Instead of studying, he is watching a film.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-12', relation: 'prerequisite', note: 'Separable verbs (aufzustehen)' },
      { id: 'ch-21', relation: 'prerequisite', note: 'dass-clauses' },
      { id: 'ch-36', relation: 'next', note: 'Passive voice (B1)' },
    ],
  },
};
