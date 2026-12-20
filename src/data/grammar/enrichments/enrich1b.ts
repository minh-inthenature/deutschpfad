import type { EnrichmentMap } from './enrichTypes';

export const STAGE_1B_ENRICHMENTS: EnrichmentMap = {
  'ch-10': {
    orderIndex: 13,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Negate nouns, verbs, adjectives, and whole sentences accurately using `kein` and `nicht`.',
    quickRule:
      'Use **`kein`** to negate a noun that has **`ein/eine` or no article** (including plural nouns). Use **`nicht`** to negate verbs, adjectives, adverbs, prepositional phrases, proper names, and nouns with **`der/die/das` or `mein/dein`**.',
    intuition: [
      'Think of `kein` as *"no / not a / not any"* (`k-` + `ein`). It replaces `ein` directly and follows the exact same case endings (`kein, keine, keinen, keinem, keiner`).',
      '**English & Vietnamese contrast:** English uses "do not have a..." (`don\'t` + `a`) and Vietnamese uses *không có*. German merges "not + a" into **`kein`**: *Ich habe **keine** Zeit.* (Never *nicht eine Zeit*!)',
    ],
    contrastiveExamples: [
      {
        id: 'ch-10-c1',
        title: '`kein` (No Article / `ein`) vs. `nicht` (Definite / Possessive)',
        items: [
          {
            spans: [{ text: 'Ich habe ' }, { text: 'kein', role: 'negation', tag: 'kein' }, { text: ' Auto.' }],
            rawDe: 'Ich habe kein Auto.',
            en: 'I do not have a car. (replaces ein Auto)',
            vi: 'Tôi không có xe hơi.',
          },
          {
            spans: [{ text: 'Das ist ' }, { text: 'nicht', role: 'negation', tag: 'nicht' }, { text: ' mein Auto.' }],
            rawDe: 'Das ist nicht mein Auto.',
            en: 'That is not my car. (before possessive)',
            vi: 'Đó không phải là xe của tôi.',
          },
        ],
        deltaExplanation: 'If the positive noun has `ein/eine` or zero article → use **`kein`**. If it has `der/die/das` or `mein/dein` → use **`nicht`** before it.',
      },
      {
        id: 'ch-10-c2',
        title: 'Whole-Clause `nicht` Placement',
        items: [
          {
            spans: [{ text: 'Er wohnt ' }, { text: 'nicht', role: 'negation', tag: 'before prep.' }, { text: ' in Berlin.' }],
            rawDe: 'Er wohnt nicht in Berlin.',
            en: 'He does not live in Berlin.',
          },
          {
            spans: [{ text: 'Sie kommt heute ' }, { text: 'nicht', role: 'negation', tag: 'end' }, { text: '.' }],
            rawDe: 'Sie kommt heute nicht.',
            en: 'She is not coming today.',
          },
        ],
        deltaExplanation: '`nicht` stands right **before** adjectives, adverbs, and prepositional phrases — or at the **end** (just before an infinitive / Partizip II / separable prefix).',
      },
    ],
    exceptions: [
      {
        id: 'ch-10-ex1',
        title: 'When `nicht ein` IS Valid (Contrastive Emphasis)',
        summary: 'Only when emphasizing "not *one* (single)".',
        details: 'Say *Ich habe **nicht einen** Fehler gemacht* only to stress "not even **one** single mistake". In neutral negation, always use `keinen`.',
      },
      {
        id: 'ch-10-ex2',
        title: 'Fixed Verb + Noun Idioms Often Prefer `nicht` or `kein`',
        summary: '*Ich fahre nicht Auto* vs. *Ich habe keinen Hunger*.',
        details: 'Fixed sensation nouns (`Hunger, Durst, Zeit, Lust, Angst`) ALWAYS take **`kein`**. Sports/activities fused with the verb (`Klavier spielen`, `Tennis spielen`, `Auto fahren`) take **`nicht`** before the noun (*Er spielt nicht Fußball*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        '`kein` replaces `ein / eine` and zero-article nouns (declines like `ein`).',
        '`nicht` negates verbs, adjectives, prepositional phrases, `der/die/das`, and `mein/dein`.',
        'Whole-clause `nicht` stands before the end-bracket element (prefix/infinitive/Partizip II).',
      ],
      patterns: ['`nicht` + Adj / Prep / Definite Noun', '`kein` + Noun (`kein/keine/keinen/keinem/keiner`)'],
      exceptions: ['`nicht Fußball spielen` (activity noun)', '`nicht ein` only for "not even one"'],
      keyExamples: [
        { de: 'Wir haben heute keine Hausaufgaben.', en: 'We have no homework today.' },
        { de: 'Ich rufe dich heute Abend nicht an.', en: 'I am not calling you tonight.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-06', relation: 'prerequisite', note: 'Definite vs. indefinite articles' },
      { id: 'ch-08', relation: 'prerequisite', note: 'Akkusativ endings (-en)' },
      { id: 'ch-05', relation: 'related', note: 'Answering negative questions with doch' },
      { id: 'ch-20', relation: 'related', note: 'nicht ... sondern (correction)' },
    ],
  },

  'ch-11': {
    orderIndex: 14,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Use all 6 modal verbs (`können, müssen, wollen, dürfen, sollen, mögen/möchte`) with correct singular forms and sentence bracket.',
    quickRule:
      'Put the **conjugated modal verb in Position 2** and send the **second verb in its infinitive form to the very end** (**Satzklammer**). Singular `ich` and `er/sie/es` are **always identical** with **zero `-e` or `-t` ending**!',
    intuition: [
      'Notice the **split brain (Satzklammer)**: the modal verb carries the *tense/subject* in slot 2, while the action verb waits at the end like a closing parenthesis.',
      '**English & Vietnamese contrast:** The biggest trap is **`müssen` vs. `nicht müssen` vs. `dürfen`**. In German, **`nicht müssen` = "don\'t have to"** (optional), whereas **`nicht dürfen` = "must not / forbidden"**! (*Du musst nicht gehen* = You don\'t have to go. *Du darfst nicht gehen* = You are not allowed to go.)',
    ],
    contrastiveExamples: [
      {
        id: 'ch-11-c1',
        title: '`nicht müssen` (Optional) vs. `nicht dürfen` (Forbidden)',
        items: [
          {
            spans: [{ text: 'Du', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'musst', role: 'verb', tag: 'V2' }, { text: ' heute ' }, { text: 'nicht', role: 'negation', tag: 'NEG' }, { text: ' ' }, { text: 'arbeiten', role: 'ending', tag: 'INF' }, { text: '.' }],
            rawDe: 'Du musst heute nicht arbeiten.',
            en: "You don't have to work today. (optional)",
            vi: 'Hôm nay bạn không cần phải làm việc.',
          },
          {
            spans: [{ text: 'Hier', role: 'timePlace', tag: 'PLACE' }, { text: ' ' }, { text: 'darf', role: 'verb', tag: 'V2' }, { text: ' man ' }, { text: 'nicht', role: 'negation', tag: 'NEG' }, { text: ' ' }, { text: 'parken', role: 'ending', tag: 'INF' }, { text: '.' }],
            rawDe: 'Hier darf man nicht parken.',
            en: 'You must not / may not park here. (forbidden)',
            vi: 'Ở đây không được phép đỗ xe.',
          },
        ],
        deltaExplanation: 'English "must not" translates to **`nicht dürfen`**, NOT `nicht müssen`!',
      },
    ],
    exceptions: [
      {
        id: 'ch-11-ex1',
        title: '`sollen` vs. `müssen` vs. `wollen`',
        summary: '`sollen` = someone else says/recommends; `müssen` = necessity; `wollen` = strong desire.',
        details: '*Ich **soll** mehr Wasser trinken* (the doctor told me to). *Ich **muss** lernen* (exam necessity). *Ich **will** reisen* (my own intention).',
      },
      {
        id: 'ch-11-ex2',
        title: 'Dropping the Infinitive in Obvious Contexts',
        summary: 'Motion & language verbs can be implied.',
        details: 'In everyday speech Germans say *Ich muss nach Hause* (omitting *gehen*), *Ich kann gut Deutsch* (omitting *sprechen*), or *Ich möchte einen Kaffee* (omitting *haben/trinken*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Satzklammer: `Modal (Pos. 2)` + middle field + `Infinitiv (End)` (NO `zu`!).',
        '`ich` and `er/sie/es` are identical and drop `-e`/`-t`: `kann, muss, will, darf, soll, mag`.',
        '`nicht müssen` = don\'t have to · `nicht dürfen` = forbidden!',
      ],
      patterns: ['`können` (can) · `müssen` (must) · `wollen` (want) · `dürfen` (allowed) · `sollen` (supposed to) · `möchte` (would like)'],
      exceptions: ['`möchte` comes from `mögen` Konjunktiv II: `ich/er möchte`', 'Infinitive omitted with `nach Hause`, languages, food orders'],
      keyExamples: [
        { de: 'Wir müssen morgen früh aufstehen.', en: 'We have to get up early tomorrow.' },
        { de: 'Darf ich hier sitzen? — Ja, natürlich!', en: 'May I sit here? — Yes, of course!' },
      ],
    },
    relatedChapters: [
      { id: 'ch-04', relation: 'prerequisite', note: 'V2 word order' },
      { id: 'ch-12', relation: 'related', note: 'Separable verbs stay joined at the end after modals' },
      { id: 'ch-19', relation: 'related', note: 'Modal verbs in Präteritum (konnte, musste)' },
      { id: 'ch-37', relation: 'related', note: 'Polite Konjunktiv II (könnte, möchte)' },
    ],
  },

  'ch-12': {
    orderIndex: 15,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Distinguish separable from inseparable prefixes and place the detached prefix correctly in V2, modal, and Perfekt sentences.',
    quickRule:
      '**Separable verbs** stress the **prefix** (`AUFstehen`) and kick it to the **very end** in a simple present/past main clause (*Ich **stehe** um 7 Uhr **auf**.*). **Inseparable verbs** (`be-, emp-, ent-, er-, ge-, miss-, ver-, zer-`) stress the **stem** and **never** split!',
    intuition: [
      'Your **ear** solves most verbs: if the prefix carries the heavy spoken stress (**`EIN`**kaufen, **`AN`**rufen, **`MIT`**kommen), it snaps off! If the prefix is unstressed and short (`be-`, `ver-`, `er-`), it is welded permanently to the verb.',
      '**Bonus payoff:** The same split rule controls **Partizip II** (`auf**ge**macht` vs. `besucht`) and **`zu`-infinitives** (`auf**zu**stehen` vs. `zu besuchen`).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-12-c1',
        title: 'Separable (`aufstehen`) vs. Inseparable (`verstehen`)',
        items: [
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'stehe', role: 'verb', tag: 'V2' }, { text: ' um 7 Uhr ' }, { text: 'auf', role: 'ending', tag: 'PREFIX' }, { text: '.' }],
            rawDe: 'Ich stehe um 7 Uhr auf.',
            en: 'I get up at 7 o\'clock. (separable!)',
          },
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'verstehe', role: 'verb', tag: 'V2 (glued)' }, { text: ' den Satz.' }],
            rawDe: 'Ich verstehe den Satz.',
            en: 'I understand the sentence. (inseparable!)',
          },
        ],
        deltaExplanation: 'Stressed `auf-` splits off to the end; unstressed `ver-` never splits.',
      },
      {
        id: 'ch-12-c2',
        title: 'Main Clause Splits vs. Modal / Subordinate Clause Rejoins',
        items: [
          {
            spans: [{ text: 'Er ' }, { text: 'ruft', role: 'verb', tag: 'V2' }, { text: ' mich ' }, { text: 'an', role: 'ending', tag: 'PREFIX' }, { text: '.' }],
            rawDe: 'Er ruft mich an.',
            en: 'He calls me.',
          },
          {
            spans: [{ text: 'Er muss mich ' }, { text: 'anrufen', role: 'ending', tag: 'rejoined' }, { text: '.' }],
            rawDe: 'Er muss mich anrufen.',
            en: 'He has to call me.',
          },
          {
            spans: [{ text: '..., weil er mich ' }, { text: 'anruft', role: 'clause', tag: 'rejoined at end' }, { text: '.' }],
            rawDe: '..., weil er mich anruft.',
            en: '... because he is calling me.',
          },
        ],
        deltaExplanation: 'Whenever the verb moves to the **clause end** (after a modal or inside a `weil/dass`-clause), the prefix **reattaches**!',
      },
    ],
    exceptions: [
      {
        id: 'ch-12-ex1',
        title: 'Dual-Way Prefixes (`durch-, über-, um-, unter-, wieder-`)',
        summary: 'Same spelling, different stress = different meaning!',
        details: '**`UM`**fahren (stressed = run over, separable: *Er fährt das Schild um.*) vs. um**`FAH`**ren (unstressed = drive around, inseparable: *Er umfährt die Stadt.*). **`Ü`**bersetzen (ferry across) vs. über**`SET`**zen (translate — *Ich übersetze den Text*).',
      },
      {
        id: 'ch-12-ex2',
        title: 'Stem Changes Still Apply!',
        summary: '`einladen → lädt ein`, `mitnehmen → nimmt mit`, `anfangen → fängt an`.',
        details: 'Adding a prefix never cancels the base verb\'s stem change in `du` and `er/sie/es`.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Stressed prefixes (`ab, an, auf, aus, bei, ein, fern, los, mit, nach, vor, weg, zu, zurück`) **separate** to the end in main clauses.',
        'Unstressed prefixes (**`be-, emp-, ent-, er-, ge-, miss-, ver-, zer-`**) **never separate**.',
        'After modals or in subordinate clauses (`weil`), separable verbs **rejoin** at the end.',
      ],
      patterns: ['Main clause: `Subject + Stem (V2) + ... + Prefix.`', 'Perfekt: `auf + ge + macht` vs. `be + sucht` (no `ge-`)'],
      exceptions: ['`übersetzen` (translate) is inseparable; `wiederholen` (repeat) is inseparable'],
      keyExamples: [
        { de: 'Der Zug fährt um acht Uhr ab.', en: 'The train departs at 8 o\'clock.' },
        { de: 'Wir kaufen am Samstag im Supermarkt ein.', en: 'We shop at the supermarket on Saturday.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-03', relation: 'prerequisite', note: 'Stem-changing verbs' },
      { id: 'ch-11', relation: 'prerequisite', note: 'Sentence bracket (Satzklammer)' },
      { id: 'ch-18', relation: 'next', note: 'Partizip II of separable/inseparable verbs' },
      { id: 'ch-27', relation: 'related', note: 'Separable verbs with zu (aufzustehen)' },
    ],
  },

  'ch-13': {
    orderIndex: 16,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Give polite and informal commands or suggestions in `du`, `ihr`, `Sie`, and `wir` forms.',
    quickRule:
      '**`du`**: drop `-st` and pronoun (`Mach!`). **`ihr`**: drop only pronoun (`Macht!`). **`Sie`**: keep `Sie` right after the verb (`Machen Sie!`). Add **`bitte`** to soften any command into a polite request!',
    intuition: [
      'Think of the imperative as **V1 (verb first)** with the listener removed in `du` and `ihr`. Keep `Sie` for polite requests because without `Sie` you can\'t tell it apart from an infinitive!',
      '**Vietnamese contrast:** Vietnamese uses particles (*hãy, đi, nhé, vui lòng*) without changing the verb. German changes the verb form directly based on who you are addressing (`du / ihr / Sie`) and adds **`bitte`** or **`mal`** for warmth.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-13-c1',
        title: 'Same Verb Across All 4 Imperative Forms (`kommen`)',
        items: [
          { spans: [{ text: 'Komm', role: 'verb', tag: 'du (no pronoun)' }, { text: ' bitte!' }], rawDe: 'Komm bitte!', en: 'Come, please! (1 friend)' },
          { spans: [{ text: 'Kommt', role: 'verb', tag: 'ihr (no pronoun)' }, { text: ' bitte!' }], rawDe: 'Kommt bitte!', en: 'Come, please! (2+ friends)' },
          { spans: [{ text: 'Kommen', role: 'verb', tag: 'Sie' }, { text: ' ' }, { text: 'Sie', role: 'subject', tag: 'keep!' }, { text: ' bitte!' }], rawDe: 'Kommen Sie bitte!', en: 'Please come! (formal)' },
          { spans: [{ text: 'Gehen', role: 'verb', tag: 'wir' }, { text: ' ' }, { text: 'wir', role: 'subject', tag: 'let\'s' }, { text: '!' }], rawDe: 'Gehen wir!', en: "Let's go!" },
        ],
        deltaExplanation: 'Drop the pronoun for **`du`** and **`ihr`**. Keep the pronoun for **`Sie`** and **`wir`**!',
      },
    ],
    exceptions: [
      {
        id: 'ch-13-ex1',
        title: '`e → i / ie` Keeps the Shift in `du`, While `a → ä` Drops the Umlaut!',
        summary: '`Gib!`, `Nimm!`, `Lies!`, `Iss!`, `Sprich!` — BUT `Fahr!`, `Schlaf!`, `Lauf!`',
        details: 'Strong verbs with `e → i/ie` **keep** their changed vowel in the `du`-imperative (*Hilf mir!*, *Nimm den Bus!*). Verbs with `a → ä` **drop** the umlaut (*Fahr vorsichtig!*, NOT *Fähr!*).',
      },
      {
        id: 'ch-13-ex2',
        title: 'Irregular `sein` Imperative',
        summary: '`Sei!`, `Seid!`, `Seien Sie!`',
        details: '`sein` is completely irregular in the imperative: **`Sei`** *pünktlich!* (`du`), **`Seid`** *ruhig!* (`ihr`), **`Seien Sie`** *so nett!* (`Sie`).',
      },
    ],
    revisionSummary: {
      coreRules: [
        '`du`: verb stem (no `-st`, no `du`), e.g. `Mach!`, `Trink!`, `Warte!`.',
        '`ihr`: normal `ihr` form (no `ihr`), e.g. `Macht!`, `Wartet!`.',
        '`Sie`: `Verb + Sie` (e.g. `Machen Sie!`). Separable prefix goes to the end (`Steh auf!`).',
      ],
      patterns: ['`e → i/ie` keeps change: `Gib! Lies! Nimm! Hilf!`', '`a → ä` drops umlaut: `Fahr! Schlaf! Lauf!`'],
      exceptions: ['`sein → Sei! / Seid! / Seien Sie!`', 'Stems in `-t/-d` keep `-e`: `Arbeite! Warte!`'],
      keyExamples: [
        { de: 'Sprich bitte etwas langsamer!', en: 'Please speak a bit slower! (du)' },
        { de: 'Steigen Sie hier aus!', en: 'Get off here! (formal Sie)' },
      ],
    },
    relatedChapters: [
      { id: 'ch-03', relation: 'prerequisite', note: 'Present-tense stem changes' },
      { id: 'ch-12', relation: 'related', note: 'Separable prefixes at end (Steh auf!)' },
      { id: 'ch-37', relation: 'next', note: 'Polite requests with Konjunktiv II' },
    ],
  },

  'ch-14': {
    orderIndex: 21,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Select Akkusativ, Dativ, or Two-Way prepositions (`Wechselpräpositionen`) using the `Wo?` vs. `Wohin?` rule.',
    quickRule:
      '**Fixed Akkusativ**: `für, um, durch, gegen, ohne`. **Fixed Dativ**: `aus, außer, bei, mit, nach, seit, von, zu`. **Two-way (`an, auf, hinter, in, neben, über, unter, vor, zwischen`)**: static **`Wo?` → Dativ**, motion/direction **`Wohin?` → Akkusativ**.',
    intuition: [
      'A preposition acts like a **case magnet**: its noun/pronoun MUST obey the preposition\'s case. Only the 9 two-way prepositions let you choose based on **location (`Wo?` = Dativ)** vs. **destination (`Wohin?` = Akkusativ)**.',
      '**Action-pair clue:** Position verbs (`liegen, stehen, sitzen, hängen`) are static → **Dativ**. Placement verbs (`legen, stellen, setzen, hängen`) show movement onto a target → **Akkusativ**.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-14-c1',
        title: '`Wohin?` (Akkusativ) vs. `Wo?` (Dativ)',
        items: [
          {
            spans: [{ text: 'Ich gehe ' }, { text: 'in', role: 'prep', tag: 'Wohin?' }, { text: ' ' }, { text: 'die Schule', role: 'object', tag: 'Akk' }, { text: '.' }],
            rawDe: 'Ich gehe in die Schule.',
            en: 'I am going into/to school. (direction)',
            vi: 'Tôi đi vào trường. (chuyển động → Akk)',
            caseTag: 'Akk',
          },
          {
            spans: [{ text: 'Ich bin ' }, { text: 'in', role: 'prep', tag: 'Wo?' }, { text: ' ' }, { text: 'der Schule', role: 'indirectObject', tag: 'Dat' }, { text: '.' }],
            rawDe: 'Ich bin in der Schule.',
            en: 'I am in/at school. (static location)',
            vi: 'Tôi đang ở trong trường. (vị trí tĩnh → Dat)',
            caseTag: 'Dat',
          },
        ],
        deltaExplanation: 'Same preposition `in` + same feminine noun `Schule`: motion (`gehe`) takes **`die`** (Akk.); location (`bin`) takes **`der`** (Dat.).',
      },
      {
        id: 'ch-14-c2',
        title: 'Placement (`stellen/legen`) vs. Position (`stehen/liegen`)',
        items: [
          {
            spans: [{ text: 'Ich ' }, { text: 'lege', role: 'verb', tag: 'put' }, { text: ' das Buch ' }, { text: 'auf den Tisch', role: 'object', tag: 'Akk' }, { text: '.' }],
            rawDe: 'Ich lege das Buch auf den Tisch.',
            en: 'I put (lay) the book on the table.',
          },
          {
            spans: [{ text: 'Das Buch ' }, { text: 'liegt', role: 'verb', tag: 'lies' }, { text: ' ' }, { text: 'auf dem Tisch', role: 'indirectObject', tag: 'Dat' }, { text: '.' }],
            rawDe: 'Das Buch liegt auf dem Tisch.',
            en: 'The book is lying on the table.',
          },
        ],
        deltaExplanation: 'Even with *der Tisch*: `legen` (movement to target) → `auf **den** Tisch`; `liegen` (resting location) → `auf **dem** Tisch`.',
      },
    ],
    exceptions: [
      {
        id: 'ch-14-ex1',
        title: 'Mandatory & Everyday Contractions',
        summary: '`in dem → im`, `in das → ins`, `an dem → am`, `an das → ans`, `zu dem → zum`, `zu der → zur`, `bei dem → beim`, `von dem → vom`.',
        details: 'Native Germans almost always fuse these prepositions with `dem/der/das` unless pointing emphatically at a specific object (*in **dem** Haus, nicht in diesem*).',
      },
      {
        id: 'ch-14-ex2',
        title: 'Moving *Inside* a Room Is Still `Wo?` (Dativ)!',
        summary: 'Motion **inside** a boundary ≠ crossing into a destination.',
        details: '*Die Kinder rennen **im** Garten* (running around *within* the garden = Dativ). Only crossing *into* it uses Akkusativ (*Sie rennen **in den** Garten*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Akkusativ (`FUDGO`): `für, um, durch, gegen, ohne`.',
        'Dativ: `aus, außer, bei, mit, nach, seit, von, zu`.',
        'Two-way (`an, auf, hinter, in, neben, über, unter, vor, zwischen`): **`Wo?` = Dativ**, **`Wohin?` = Akkusativ**.',
      ],
      patterns: ['`legen / stellen / setzen` + Akkusativ', '`liegen / stehen / sitzen` + Dativ'],
      exceptions: ['`im/ins, am/ans, zum/zur, beim, vom` fuse automatically', 'Activity inside one space (*im Park laufen*) = Dativ'],
      keyExamples: [
        { de: 'Das Bild hängt an der Wand.', en: 'The picture hangs on the wall. (Wo? → Dat.)' },
        { de: 'Ich hänge das Bild an die Wand.', en: 'I hang the picture on the wall. (Wohin? → Akk.)' },
      ],
    },
    relatedChapters: [
      { id: 'ch-08', relation: 'prerequisite', note: 'Akkusativ forms' },
      { id: 'ch-15', relation: 'prerequisite', note: 'Dativ forms' },
      { id: 'ch-31', relation: 'related', note: 'Temporal prepositions (am, um, im, seit)' },
      { id: 'ch-35', relation: 'next', note: 'Verbs with fixed prepositions' },
    ],
  },

  'ch-15': {
    orderIndex: 19,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Form Dativ articles and plural `-n` endings accurately and use high-frequency Dativ-only verbs.',
    quickRule:
      'In **Dativ** (*Wem?*), **every** article changes: `der/das → **dem**`, `die (fem.) → **der**`, `die (pl.) → **den + -n**` on the noun (`ein → einem/einer`, `kein → keinem/keiner/keinen`).',
    intuition: [
      'Use Dativ in **three** situations: (1) the **recipient/indirect object** (*Ich gebe **dem Kind** das Buch*), (2) after **Dativ prepositions** (`aus, bei, mit, nach, seit, von, zu`), and (3) after **Dativ-only verbs** (`helfen, danken, gefallen, gehören, schmecken, passen, antworten, glauben, vertrauen`).',
      '**Biggest trap:** In English, "I help **him**" and "I thank **you**" look like direct objects. In German, **`helfen` and `danken` ALWAYS require Dativ** (*Ich helfe **dem Mann***, *Ich danke **dir***).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-15-c1',
        title: 'Akkusativ Verb (`sehen`) vs. Dativ Verb (`helfen`)',
        items: [
          {
            spans: [{ text: 'Ich sehe ' }, { text: 'den Mann', role: 'object', tag: 'Akk' }, { text: '.' }],
            rawDe: 'Ich sehe den Mann.',
            en: 'I see the man.',
            caseTag: 'Akk',
          },
          {
            spans: [{ text: 'Ich helfe ' }, { text: 'dem Mann', role: 'indirectObject', tag: 'Dat' }, { text: '.' }],
            rawDe: 'Ich helfe dem Mann.',
            en: 'I help the man.',
            caseTag: 'Dat',
          },
        ],
        deltaExplanation: '`sehen` takes Akkusativ (`den`); `helfen` is a Dativ verb so it forces **`dem`**!',
      },
      {
        id: 'ch-15-c2',
        title: 'Remember the Extra `-n` on Dativ Plural Nouns',
        items: [
          {
            spans: [{ text: 'Die Kinder', role: 'subject', tag: 'Nom Pl' }, { text: ' spielen hier.' }],
            rawDe: 'Die Kinder spielen hier.',
            en: 'The children are playing here.',
          },
          {
            spans: [{ text: 'Ich spiele mit ' }, { text: 'den Kindern', role: 'indirectObject', tag: 'Dat Pl + n' }, { text: '.' }],
            rawDe: 'Ich spiele mit den Kindern.',
            en: 'I am playing with the children.',
            caseTag: 'Dat',
          },
        ],
        deltaExplanation: 'Dativ plural adds **`-n`** to the noun (`mit den Kinder**n**`, `mit den Freunde**n**`) unless it already ends in **`-n`** or **`-s`** (`den Frauen`, `den Autos`).',
      },
    ],
    exceptions: [
      {
        id: 'ch-15-ex1',
        title: 'When Dativ Plural Does NOT Add `-n`',
        summary: 'Nouns ending in `-n` or `-s` skip the extra `-n`.',
        details: '*mit den **Frauen*** (already `-n`), *mit den **Autos*** (ends in `-s`), *in den **Cafés*** (ends in `-s`), *bei den **Omas***.',
      },
      {
        id: 'ch-15-ex2',
        title: 'Subject-Reversing Dativ Verbs (`gefallen, schmecken, fehlen, gehören`)',
        summary: 'The **thing** is Nominativ; the **person** is Dativ!',
        details: '*Der Film gefällt **mir*** (literally "The film pleases *to me*"). *Die Schuhe gehören **ihm***. Match the verb ending to the **thing** (*Die Schuhe gehö**ren** ihm*, NOT *gehört*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Dativ articles: **`dem` (m.) · `der` (f.) · `dem` (n.) · `den + noun-n` (pl.)**.',
        'Indefinite Dativ: **`einem · einer · einem · (keinen + -n)`**.',
        'Must-know Dativ verbs: **`helfen, danken, gefallen, gehören, schmecken, passen, antworten, glauben, gratulieren, folgen, wehtun`**.',
      ],
      patterns: ['`Subject` + `helfen / danken` + `Person (Dat)`', '`Thing (Nom)` + `gefallen / schmecken / gehören` + `Person (Dat)`'],
      exceptions: ['No extra `-n` in Dat. Pl. if plural already ends in `-n` or `-s` (`mit den Autos`)', '`gefallen` conjugates to the **thing**, not the person'],
      keyExamples: [
        { de: 'Die Jacke gefällt meiner Schwester gut.', en: 'My sister really likes the jacket.' },
        { de: 'Wir danken den Lehrern für die Hilfe.', en: 'We thank the teachers for the help.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-08', relation: 'prerequisite', note: 'Akkusativ case' },
      { id: 'ch-16', relation: 'next', note: 'Personal pronouns in Akk & Dat' },
      { id: 'ch-32', relation: 'related', note: 'Akkusativ vs. Dativ & pronoun ordering' },
    ],
  },

  'ch-16': {
    orderIndex: 20,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Decline all 9 personal pronouns accurately across Nominativ, Akkusativ, and Dativ.',
    quickRule:
      'Memorize the key pairs: **`ich → mich / mir`**, **`du → dich / dir`**, **`er → ihn / ihm`**, **`sie → sie / ihr`**, **`es → es / ihm`**, **`wir → uns / uns`**, **`ihr → euch / euch`**, **`sie → sie / ihnen`**, **`Sie → Sie / Ihnen`**.',
    intuition: [
      'Notice the symmetry: **`er` and `es` share `ihm` in Dativ**; **`wir` and `ihr` never change** between Akkusativ and Dativ (`uns / uns`, `euch / euch`); and formal **`Ihnen`** stays capitalized.',
      '**Sound clue:** Singular Dativ pronouns echo the definite article endings! `de**m** → ih**m**`, `de**r** → ih**r**`, `de**n** (pl.) → ihne**n**`.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-16-c1',
        title: '`ihn` (Akk.) vs. `ihm` (Dat.)',
        items: [
          {
            spans: [{ text: 'Ich besuche ' }, { text: 'ihn', role: 'object', tag: 'Akk' }, { text: ' morgen.' }],
            rawDe: 'Ich besuche ihn morgen.',
            en: 'I am visiting him tomorrow.',
            caseTag: 'Akk',
          },
          {
            spans: [{ text: 'Ich helfe ' }, { text: 'ihm', role: 'indirectObject', tag: 'Dat' }, { text: ' morgen.' }],
            rawDe: 'Ich helfe ihm morgen.',
            en: 'I am helping him tomorrow.',
            caseTag: 'Dat',
          },
        ],
        deltaExplanation: '`besuchen` triggers Akkusativ (`ihn`); `helfen` triggers Dativ (`ihm`).',
      },
      {
        id: 'ch-16-c2',
        title: 'Pronoun `ihr` (to her) vs. `ihnen` (to them) vs. `Ihnen` (to you, formal)',
        items: [
          { spans: [{ text: 'Ich gebe ' }, { text: 'ihr', role: 'indirectObject', tag: 'Dat f.' }, { text: ' das Buch.' }], rawDe: 'Ich gebe ihr das Buch.', en: 'I give her the book.' },
          { spans: [{ text: 'Ich gebe ' }, { text: 'ihnen', role: 'indirectObject', tag: 'Dat pl.' }, { text: ' das Buch.' }], rawDe: 'Ich gebe ihnen das Buch.', en: 'I give them the book.' },
          { spans: [{ text: 'Ich gebe ' }, { text: 'Ihnen', role: 'indirectObject', tag: 'Dat formal' }, { text: ' das Buch.' }], rawDe: 'Ich gebe Ihnen das Buch.', en: 'I give you (formal) the book.' },
        ],
        deltaExplanation: 'Check case & capitalization carefully: lowercase `ihnen` = to them, capitalized `Ihnen` = to you (formal).',
      },
    ],
    exceptions: [
      {
        id: 'ch-16-ex1',
        title: '`für mich` vs. `mit mir` (Pronouns After Prepositions)',
        summary: 'Pronouns follow the preposition\'s case just like nouns.',
        details: '*Das ist für **dich*** (Akk.), *Kommst du mit **mir**?* (Dat.). Remember for **things** (not people), German often uses `da-` compounds (`dafür`, `damit`, `darauf`) — covered in Ch-35!',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Akk: `mich, dich, ihn, sie, es, uns, euch, sie, Sie`.',
        'Dat: `mir, dir, ihm, ihr, ihm, uns, euch, ihnen, Ihnen`.',
        'Echo shortcut: `der→den→dem` mirrors `er→ihn→ihm`.',
      ],
      patterns: ['`ich → mich / mir`', '`du → dich / dir`', '`er → ihn / ihm`', '`sie → sie / ihr`'],
      exceptions: ['`uns` & `euch` are identical in Akk. & Dat.', 'Use `da-` compounds for non-living things after prepositions'],
      keyExamples: [
        { de: 'Wie geht es dir? — Mir geht es gut, danke!', en: 'How are you? — I am doing well, thanks!' },
        { de: 'Ich danke Ihnen für Ihre Zeit.', en: 'I thank you (formal) for your time.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-01', relation: 'prerequisite', note: 'Nominativ pronouns' },
      { id: 'ch-15', relation: 'prerequisite', note: 'Dativ verbs & endings' },
      { id: 'ch-32', relation: 'next', note: 'Ordering two pronoun objects' },
      { id: 'ch-22', relation: 'related', note: 'Reflexive pronouns (mich/mir)' },
    ],
  },

  'ch-17': {
    orderIndex: 23,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    learningObjective: 'Read and generate the complete 4-case declension grid across `der`, `ein`, `kein/mein`, and `dieser`-words.',
    quickRule:
      'German determiners follow one master signal pattern: **`r-e-s-e` (Nom), `n-e-s-e` (Akk), `m-r-m-n` (Dat), `s-r-s-r` (Gen)**. `der`-words (`dieser, jeder, welcher`) copy `der/die/das`; `ein`-words (`ein, kein, mein`) copy `ein` (no ending in m. Nom. & n. Nom./Akk.).',
    intuition: [
      'Instead of memorizing 5 separate tables, learn **the 16-cell `der`-word signal skeleton** once (`r-e-s-e / n-e-s-e / m-r-m-n / s-r-s-r`). Almost every determiner, pronoun, and strong adjective ending in German echoes these exact letters!',
      '**Rescue cue:** Whenever `ein`-words (`ein, kein, mein`) have a **blank ending** (Masc. Nom., Neut. Nom./Akk.), remember: later an adjective will step in to carry the missing `-er` or `-es` signal (see Ch-23)!',
    ],
    contrastiveExamples: [
      {
        id: 'ch-17-c1',
        title: 'Same Case Signal Across `der`, `dieser`, and `welcher`',
        items: [
          { spans: [{ text: 'Ich kaufe ' }, { text: 'den', role: 'article', tag: '-n' }, { text: ' Mantel / ' }, { text: 'diesen', role: 'article', tag: '-n' }, { text: ' Mantel / ' }, { text: 'welchen', role: 'article', tag: '-n' }, { text: ' Mantel?' }], rawDe: 'Ich kaufe den Mantel / diesen Mantel / welchen Mantel?', en: 'I buy the coat / this coat / which coat?' },
          { spans: [{ text: 'Ich helfe ' }, { text: 'der', role: 'article', tag: '-r' }, { text: ' Frau / ' }, { text: 'dieser', role: 'article', tag: '-r' }, { text: ' Frau / ' }, { text: 'jeder', role: 'article', tag: '-r' }, { text: ' Frau.' }], rawDe: 'Ich helfe der Frau / dieser Frau / jeder Frau.', en: 'I help the woman / this woman / every woman.' },
        ],
        deltaExplanation: 'If you know `der/den/dem/des`, you automatically know **`dieser, jeder, welcher, mancher, solcher`**!',
      },
    ],
    exceptions: [
      {
        id: 'ch-17-ex1',
        title: '`dieses` vs. `des` in Genitiv',
        summary: '`dieses Mannes` (just like `des Mannes`).',
        details: 'Demonstratives ending in `-er/-e/-es` follow the exact `der`-table endings: Nom `dieser/diese/dieses`, Akk `diesen/diese/dieses`, Dat `diesem/dieser/diesem/diesen`, Gen `dieses/dieser/dieses/dieser`.',
      },
      {
        id: 'ch-17-ex2',
        title: 'Genitiv Noun Suffix `-s/-es`',
        summary: 'Masculine & neuter singular nouns add `-s` or `-es` in Genitiv.',
        details: 'One-syllable nouns and nouns ending in `-s/-ß/-z/-x` usually prefer **`-es`** (*des Tages, des Hauses, des Mannes*); longer nouns take **`-s`** (*des Lehrers, des Autos*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Master ending skeleton: Nom `r-e-s-e` · Akk `n-e-s-e` · Dat `m-r-m-n` · Gen `s-r-s-r`.',
        '`der`-words: `dieser, jeder, welcher, mancher, alle`.',
        '`ein`-words (`ein, kein, mein...`): drop `-er/-es` in Masc. Nom. & Neut. Nom./Akk.',
      ],
      patterns: ['Dativ: `dem/einem (m./n.), der/einer (f.), den/keinen (+n) (pl.)`', 'Genitiv: `des/eines (+s) (m./n.), der/einer (f./pl.)`'],
      exceptions: ['`dieses` & `welches` use `-es` where `das` uses `-as`', 'Plural has `keine/meine`, never `eine`'],
      keyExamples: [
        { de: 'Welches Buch liest du? — Dieses Buch gefällt mir.', en: 'Which book are you reading? — I like this book.' },
        { de: 'Trotz des Regens gehen wir spazieren.', en: 'Despite the rain we go for a walk.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-08', relation: 'prerequisite', note: 'Akkusativ' },
      { id: 'ch-15', relation: 'prerequisite', note: 'Dativ' },
      { id: 'ch-23', relation: 'next', note: 'Adjective declension built on this grid' },
      { id: 'ch-25', relation: 'related', note: 'Genitiv usage & alternatives' },
    ],
  },
};
