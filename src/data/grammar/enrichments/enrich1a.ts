import type { EnrichmentMap } from './enrichTypes';

export const STAGE_1A_ENRICHMENTS: EnrichmentMap = {
  'ch-01': {
    orderIndex: 2,
    stage: 1,
    stageSubtitle: 'Stage 1 · A0 Foundations',
    learningObjective: 'Choose the right German subject pronoun for people, formal address, and gendered objects.',
    quickRule:
      'German has three words for "you": **du** (1 friend), **ihr** (2+ friends), and capitalized **Sie** (polite/formal for 1 or more). For objects, replace `der` with **er**, `die` with **sie**, and `das` with **es**.',
    intuition: [
      'English uses one "you" for everyone and "it" for every object. German tracks **social distance** (`du/ihr` vs. `Sie`) and **grammatical gender** (`der/die/das` → `er/sie/es`).',
      '**Vietnamese contrast:** Vietnamese selects pronouns by age and kinship (*anh, chị, em, cô, bạn*), whereas German uses just two registers: informal (`du`/`ihr`) and formal (`Sie`). Every object also keeps its noun gender instead of using a single neutral word like *nó*.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-01-c1',
        title: 'Formal vs. Informal "You"',
        items: [
          {
            spans: [{ text: 'Kommst', role: 'verb', tag: 'V1' }, { text: ' ' }, { text: 'du', role: 'subject', tag: '1 friend' }, { text: ' mit?' }],
            rawDe: 'Kommst du mit?',
            en: 'Are you coming along? (1 friend)',
            vi: 'Bạn đi cùng không? (thân mật)',
          },
          {
            spans: [{ text: 'Kommt', role: 'verb', tag: 'V1' }, { text: ' ' }, { text: 'ihr', role: 'subject', tag: '2+ friends' }, { text: ' mit?' }],
            rawDe: 'Kommt ihr mit?',
            en: 'Are you all coming along? (group of friends)',
            vi: 'Các bạn đi cùng không? (nhóm bạn)',
          },
          {
            spans: [{ text: 'Kommen', role: 'verb', tag: 'V1' }, { text: ' ' }, { text: 'Sie', role: 'subject', tag: 'formal' }, { text: ' mit?' }],
            rawDe: 'Kommen Sie mit?',
            en: 'Are you coming along? (polite, 1 or more)',
            vi: 'Anh/Chị/Ông/Bà đi cùng không? (lịch sự)',
          },
        ],
        deltaExplanation: 'The pronoun changes AND the verb ending updates to match: `du → -st`, `ihr → -t`, `Sie → -en`.',
      },
      {
        id: 'ch-01-c2',
        title: 'Objects Match Grammatical Gender',
        items: [
          {
            spans: [{ text: 'Der Tisch', role: 'article', tag: 'masc.' }, { text: ' ist neu. ' }, { text: 'Er', role: 'subject', tag: 'er' }, { text: ' ist groß.' }],
            rawDe: 'Der Tisch ist neu. Er ist groß.',
            en: 'The table is new. It is big.',
            vi: 'Cái bàn mới. Nó lớn.',
          },
          {
            spans: [{ text: 'Die Lampe', role: 'article', tag: 'fem.' }, { text: ' ist neu. ' }, { text: 'Sie', role: 'subject', tag: 'sie' }, { text: ' ist hell.' }],
            rawDe: 'Die Lampe ist neu. Sie ist hell.',
            en: 'The lamp is new. It is bright.',
            vi: 'Cái đèn mới. Nó sáng.',
          },
        ],
        deltaExplanation: 'Never use `es` for every object: `der` → `er`, `die` → `sie`, `das` → `es`.',
      },
    ],
    exceptions: [
      {
        id: 'ch-01-ex1',
        title: 'Mixed Groups & `man` (generic "one/people")',
        summary: 'Use `man` for general statements ("people say / you can").',
        details: 'When talking about people in general (like English "you/one" or Vietnamese *người ta*), German uses the indefinite pronoun **`man`** with the 3rd-person singular verb (`er/sie/es` form): *Hier spricht man Deutsch.*',
        examples: [
          { de: 'Hier darf man nicht rauchen.', en: 'You are not allowed to smoke here.' },
          { de: 'In Deutschland trinkt man viel Kaffee.', en: 'People drink a lot of coffee in Germany.' },
        ],
      },
      {
        id: 'ch-01-ex2',
        title: 'Natural Gender vs. `das Mädchen`',
        summary: 'Diminutives ending in `-chen` or `-lein` are neuter (`das → es`).',
        details: 'Grammatically `das Mädchen` takes `es` (*Es liest ein Buch*). In everyday speech, Germans often switch to `sie` in the following sentence when referring clearly to a person.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Informal singular: `du`; informal plural: `ihr`; formal (1+): `Sie` (always capitalized).',
        'Objects keep grammatical gender: `der → er`, `die → sie`, `das → es`, plural → `sie`.',
        '`ich` is lowercase mid-sentence.',
      ],
      patterns: ['`sie` + `-t` verb = she', '`sie` + `-en` verb = they', '`Sie` (cap.) + `-en` verb = formal you'],
      exceptions: ['Generic "one/people" = `man` + 3rd sg. verb', '`das Mädchen` is neuter (`es`) grammatically'],
      keyExamples: [
        { de: 'Wo wohnt ihr? — Wir wohnen in Bonn.', en: 'Where do you all live? — We live in Bonn.' },
        { de: 'Der Kaffee ist heiß. Er schmeckt gut.', en: 'The coffee is hot. It tastes good.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-28', relation: 'prerequisite', note: 'Alphabet & pronunciation' },
      { id: 'ch-02', relation: 'next', note: 'Conjugating sein & haben' },
      { id: 'ch-06', relation: 'related', note: 'Gender & articles (der/die/das)' },
      { id: 'ch-16', relation: 'related', note: 'Pronouns in Akkusativ & Dativ' },
    ],
  },

  'ch-02': {
    orderIndex: 3,
    stage: 1,
    stageSubtitle: 'Stage 1 · A0 Foundations',
    learningObjective: 'Conjugate `sein` and `haben` fluently in the present tense and use common idiomatic pairings.',
    quickRule:
      '**sein** (*to be*) and **haben** (*to have*) are fully irregular and appear in almost every German conversation — plus later as the helping verbs for past tense (`Perfekt`). Memorize all 6 forms cold.',
    intuition: [
      'Think of `sein` as **identity, location, and state** (*Ich bin Anna. Wir sind müde.*) and `haben` as **possession, age-feelings, and physical sensations** (*Ich habe Hunger. Er hat Zeit.*).',
      '**Vietnamese contrast:** Vietnamese omits *là* ("to be") before adjectives (*Tôi mệt* = I tired). German **never** drops `sein` — you must always say *Ich **bin** müde.* For hunger, thirst, and fear, German says *haben* (like Vietnamese *có cảm giác*), NOT *sein*.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-02-c1',
        title: '`sein` for Identity/Adjective vs. `haben` for Nouns/Sensations',
        items: [
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'bin', role: 'verb', tag: 'sein' }, { text: ' hungrig.' }],
            rawDe: 'Ich bin hungrig.',
            en: 'I am hungry. (adjective)',
            vi: 'Tôi đói. (tính từ — dùng sein)',
          },
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'habe', role: 'verb', tag: 'haben' }, { text: ' ' }, { text: 'Hunger', role: 'object', tag: 'noun' }, { text: '.' }],
            rawDe: 'Ich habe Hunger.',
            en: 'I have hunger / I am hungry. (noun)',
            vi: 'Tôi có cơn đói / Tôi đói. (danh từ — dùng haben)',
          },
        ],
        deltaExplanation: 'Adjectives pair with `sein` (`hungrig`, `durstig`, `müde`). Noun sensations pair with `haben` (`Hunger`, `Durst`, `Angst`, `Zeit`, `Recht`).',
      },
      {
        id: 'ch-02-c2',
        title: 'Spelling Trap: `ihr seid` vs. `seit`',
        items: [
          {
            spans: [{ text: 'Ihr', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'seid', role: 'verb', tag: 'verb (-d)' }, { text: ' pünktlich.' }],
            rawDe: 'Ihr seid pünktlich.',
            en: 'You all are on time.',
          },
          {
            spans: [{ text: 'Ich lerne ' }, { text: 'seit', role: 'prep', tag: 'prep (-t)' }, { text: ' Montag.' }],
            rawDe: 'Ich lerne seit Montag.',
            en: 'I have been learning since Monday.',
          },
        ],
        deltaExplanation: 'Same pronunciation, different spelling: verb `ihr seid` ends in **`-d`** (remember *sin**d** → sei**d***); preposition `seit` (since/for) ends in **`-t`** (remember ***t**ime*).',
      },
    ],
    exceptions: [
      {
        id: 'ch-02-ex1',
        title: 'Professions, Nationalities & Roles Drop `ein/eine`',
        summary: 'Say *Ich bin Arzt*, NOT *Ich bin ein Arzt*.',
        details: 'After `sein` and `werden`, omit the indefinite article for jobs, nationalities, and roles unless an adjective modifies the noun (*Ich bin **ein guter** Arzt.*).',
        examples: [
          { de: 'Sie ist Lehrerin.', en: 'She is a teacher.' },
          { de: 'Er ist ein guter Lehrer.', en: 'He is a good teacher.' },
        ],
      },
      {
        id: 'ch-02-ex2',
        title: 'Age Uses `sein`, Never `haben`',
        summary: '*Ich bin 25 Jahre alt.*',
        details: 'Unlike French/Spanish (*have* years), German expresses age strictly with `sein`: *Wie alt bist du? — Ich bin zwanzig.*',
      },
    ],
    revisionSummary: {
      coreRules: [
        '`sein`: bin, bist, ist, sind, seid, sind.',
        '`haben`: habe, hast, hat, haben, habt, haben.',
        'Never omit `sein` before adjectives, professions, or locations.',
      ],
      patterns: ['`sein` + adjective / job / age / location', '`haben` + Hunger / Durst / Angst / Zeit / Recht'],
      exceptions: ['`ihr seid` (-d) vs. `seit` (-t, since)', 'No `ein/eine` with unmodified professions after `sein`'],
      keyExamples: [
        { de: 'Wir haben heute keine Zeit.', en: 'We have no time today.' },
        { de: 'Bist du Student? — Ja, ich bin Student in Wien.', en: 'Are you a student? — Yes, I am a student in Vienna.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-01', relation: 'prerequisite', note: 'Personal pronouns' },
      { id: 'ch-03', relation: 'next', note: 'Regular & stem-changing verbs' },
      { id: 'ch-18', relation: 'related', note: 'sein & haben as Perfekt auxiliaries' },
      { id: 'ch-19', relation: 'related', note: 'war & hatte in Präteritum' },
    ],
  },

  'ch-03': {
    orderIndex: 7,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Conjugate regular, `-t/-d` stem, and vowel-changing German verbs accurately in the present tense.',
    quickRule:
      'Remove `-en` from the infinitive and add **`-e, -st, -t, -en, -t, -en`**. Strong verbs with vowel changes (`a → ä`, `e → i`, `e → ie`) shift **ONLY** in `du` and `er/sie/es` — never in `ich`, `wir`, `ihr`, or `sie/Sie`.',
    intuition: [
      'German has **one** present tense for both simple ("I work") and continuous ("I am working"). Context or words like `gerade` ("right now") express ongoing action.',
      '**Vietnamese contrast:** Vietnamese verbs never change form (*tôi ăn, bạn ăn, anh ấy ăn*). German verbs always fuse the subject marker onto the end, and certain high-frequency verbs also bend the middle vowel for `du` and `er/sie/es`.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-03-c1',
        title: 'Stem Change Affects `du` & `er/sie/es` Only',
        items: [
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'fahre', role: 'verb', tag: 'a (unchanged)' }, { text: ' nach Berlin.' }],
            rawDe: 'Ich fahre nach Berlin.',
            en: 'I am traveling to Berlin.',
          },
          {
            spans: [{ text: 'Er', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'fährt', role: 'verb', tag: 'a → ä' }, { text: ' nach Berlin.' }],
            rawDe: 'Er fährt nach Berlin.',
            en: 'He is traveling to Berlin.',
          },
          {
            spans: [{ text: 'Ihr', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'fahrt', role: 'verb', tag: 'a (no umlaut!)' }, { text: ' nach Berlin.' }],
            rawDe: 'Ihr fahrt nach Berlin.',
            en: 'You all are traveling to Berlin.',
          },
        ],
        deltaExplanation: 'Think of the **boot/L-shape**: only `du` and `er/sie/es` mutate (`fährst`, `fährt`). `ihr` stays regular (`fahrt`).',
      },
      {
        id: 'ch-03-c2',
        title: 'Sibilant Stems (`-s, -ß, -z, -x`) Drop Duplicate `-s-`',
        items: [
          {
            spans: [{ text: 'Du', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'heißt', role: 'verb', tag: 'heiß + t' }, { text: ' Anna.' }],
            rawDe: 'Du heißt Anna.',
            en: 'Your name is Anna.',
          },
          {
            spans: [{ text: 'Du', role: 'subject', tag: 'SUBJ' }, { text: ' ' }, { text: 'liest', role: 'verb', tag: 'e → ie + t' }, { text: ' ein Buch.' }],
            rawDe: 'Du liest ein Buch.',
            en: 'You are reading a book.',
          },
        ],
        deltaExplanation: 'Because the stem already ends in `ß/s/z`, the `du` form only adds **`-t`**, making `du` and `er/sie/es` look identical (`heißt`, `tanzt`, `liest`).',
      },
    ],
    exceptions: [
      {
        id: 'ch-03-ex1',
        title: 'Verbs Ending in `-eln` / `-ern`',
        summary: 'Drop only `-n` in the plural (`wir sammeln`, `wir wandern`).',
        details: 'For `ich`, `-eln` verbs usually drop the internal `e` (*ich sammle*, *ich klingle*). All plural forms match the infinitive (`wir/sie/Sie wandern`).',
      },
      {
        id: 'ch-03-ex2',
        title: 'Double-Irregular `nehmen` & `wissen`',
        summary: '`nehmen` changes both vowel AND consonant (`nimmst, nimmt`).',
        details: '`nehmen` → `ich nehme, du nimmst, er nimmt, ihr nehmt`. `wissen` (to know a fact) acts like a modal: `ich weiß, du weißt, er weiß, wir wissen`.',
      },
      {
        id: 'ch-03-ex3',
        title: 'No `-e-` Buffer When a `-t/-d` Stem Also Changes Vowel',
        summary: '`er hält` (from `halten`), `er lädt ein` (from `einladen`).',
        details: 'Regular `arbeiten` inserts `-e-` (`er arbeitet`). Vowel-changing `halten` and `raten` do **not**: `du hältst, er hält`, `er rät`.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Regular endings: `-e, -st, -t, -en, -t, -en` (`mach-`).',
        '`-t/-d` stems add cushion `-e-`: `du arbeitest`, `er wartet`.',
        'Vowel shifts (`a→ä, e→i, e→ie, au→äu`) happen ONLY in `du` and `er/sie/es`.',
      ],
      patterns: ['`fahren → fährst / fährt`', '`sprechen → sprichst / spricht`', '`lesen → liest / liest`', '`laufen → läufst / läuft`'],
      exceptions: ['`nehmen → nimmst / nimmt`', '`wissen → ich/er weiß`', '`halten → er hält` (no extra -e-)'],
      keyExamples: [
        { de: 'Ich lerne gerade Deutsch.', en: 'I am learning German right now.' },
        { de: 'Spricht dein Vater Englisch?', en: 'Does your father speak English?' },
      ],
    },
    relatedChapters: [
      { id: 'ch-02', relation: 'prerequisite', note: 'sein & haben' },
      { id: 'ch-04', relation: 'next', note: 'Placing the conjugated verb in V2' },
      { id: 'ch-12', relation: 'related', note: 'Separable & inseparable verbs' },
    ],
  },

  'ch-04': {
    orderIndex: 8,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Build declarative German sentences with the conjugated verb locked in Position 2 and proper Middle-Field order.',
    quickRule:
      'In every main statement, the **conjugated verb occupies Position 2 (V2)** — the second grammatical *slot*, not always the second word. If time or place starts Position 1, the subject moves right after the verb (**inversion**).',
    intuition: [
      'Imagine Position 2 as a **bolted steel post**. You can slide *one* element into Position 1 (subject, time, place, or object) for emphasis, but the verb **never** moves off slot 2.',
      '**English & Vietnamese contrast:** English lets you say "*Today* **I go** home" (verb in slot 3!). Vietnamese does the same (*Hôm nay tôi đi*). German rejects that order and flips to **`Heute gehe ich nach Hause.`** — NO comma after `Heute`!',
    ],
    contrastiveExamples: [
      {
        id: 'ch-04-c1',
        title: 'Normal Order vs. Inverted Order',
        items: [
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'Pos 1 · SUBJ' }, { text: ' ' }, { text: 'fahre', role: 'verb', tag: 'Pos 2 · V2' }, { text: ' ' }, { text: 'morgen', role: 'timePlace', tag: 'TIME' }, { text: ' nach Wien.' }],
            rawDe: 'Ich fahre morgen nach Wien.',
            en: 'I am traveling to Vienna tomorrow.',
          },
          {
            spans: [{ text: 'Morgen', role: 'timePlace', tag: 'Pos 1 · TIME' }, { text: ' ' }, { text: 'fahre', role: 'verb', tag: 'Pos 2 · V2' }, { text: ' ' }, { text: 'ich', role: 'subject', tag: 'SUBJ' }, { text: ' nach Wien.' }],
            rawDe: 'Morgen fahre ich nach Wien.',
            en: 'Tomorrow I am traveling to Vienna.',
          },
        ],
        deltaExplanation: 'Moving `Morgen` to Position 1 forces the subject `ich` to jump behind `fahre` so the verb stays in Position 2.',
      },
      {
        id: 'ch-04-c2',
        title: 'One Grammatical Slot ≠ One Word',
        items: [
          {
            spans: [{ text: 'Am Montagmorgen', role: 'timePlace', tag: 'Pos 1 (2 words = 1 slot)' }, { text: ' ' }, { text: 'trinke', role: 'verb', tag: 'Pos 2 · V2' }, { text: ' ' }, { text: 'ich', role: 'subject', tag: 'SUBJ' }, { text: ' Kaffee.' }],
            rawDe: 'Am Montagmorgen trinke ich Kaffee.',
            en: 'On Monday morning I drink coffee.',
          },
        ],
        deltaExplanation: 'A whole phrase (`Am Montagmorgen`, `Mein bester Freund`) counts as **1 slot** in Position 1.',
      },
    ],
    exceptions: [
      {
        id: 'ch-04-ex1',
        title: 'Position 0 Conjunctions Do Not Trigger Inversion',
        summary: '`und, aber, oder, denn, sondern` sit outside the V2 count.',
        details: 'After these five coordinating conjunctions, restart counting slots from 1: *Es regnet, **denn** (0) **ich** (1) **habe** (2) keinen Schirm.* (See Ch-20.)',
      },
      {
        id: 'ch-04-ex2',
        title: 'Yes/No Questions & Commands Use V1',
        summary: 'Verb moves to Position 1 for questions and imperatives.',
        details: 'Closed questions (*Kommst du?*) and imperatives (*Komm bitte!*) deliberately break V2 and place the verb first.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Conjugated verb is ALWAYS in **Position 2** (slot 2) in statements.',
        'Starting with Time/Place/Object forces **Subject–Verb inversion**.',
        'Middle field default order: **Time → Manner → Place (`TeKaMoLo`)**.',
      ],
      patterns: ['`SUBJ` + `V2` + `TIME` + `MANNER` + `PLACE`', '`TIME/PLACE` + `V2` + `SUBJ` + rest'],
      exceptions: ['No comma after fronted adverbs (`Heute gehe ich...`)', 'Coordinating `ADUSO` conjunctions occupy Position 0'],
      keyExamples: [
        { de: 'Heute Abend gehe ich mit Freunden ins Kino.', en: 'Tonight I am going to the cinema with friends.' },
        { de: 'Nach dem Kurs fährt er mit dem Bus nach Hause.', en: 'After the course he takes the bus home.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-03', relation: 'prerequisite', note: 'Present-tense verb forms' },
      { id: 'ch-05', relation: 'next', note: 'W-questions & Yes/No questions' },
      { id: 'ch-20', relation: 'related', note: 'Position 0 conjunctions' },
      { id: 'ch-21', relation: 'related', note: 'Verb-final subordinate clauses' },
    ],
  },

  'ch-05': {
    orderIndex: 9,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Form open W-questions and closed Yes/No questions and answer negative questions correctly with `doch`.',
    quickRule:
      '**W-questions** put the W-word in Position 1 and the verb in **Position 2**. **Yes/No questions** put the conjugated verb straight in **Position 1**. Use **doch** to contradict a negative question!',
    intuition: [
      'German needs **no dummy "do/does"** like English (*Do you speak German?* → *Sprichst du Deutsch?*). Simply move the main verb to Position 1.',
      '**Vietnamese contrast:** Vietnamese adds *không?* at the end (*Bạn đi không?*) and answers *có/không*. German rearranges the verb to the front and has a **three-way answer system**: `ja` (yes), `nein` (no), and **`doch`** (yes, contradicting a negative assumption!).',
    ],
    contrastiveExamples: [
      {
        id: 'ch-05-c1',
        title: 'W-Question (V2) vs. Yes/No Question (V1)',
        items: [
          {
            spans: [{ text: 'Wann', role: 'connector', tag: 'W-word' }, { text: ' ' }, { text: 'kommst', role: 'verb', tag: 'V2' }, { text: ' ' }, { text: 'du', role: 'subject', tag: 'SUBJ' }, { text: '?' }],
            rawDe: 'Wann kommst du?',
            en: 'When are you coming?',
          },
          {
            spans: [{ text: 'Kommst', role: 'verb', tag: 'V1' }, { text: ' ' }, { text: 'du', role: 'subject', tag: 'SUBJ' }, { text: ' heute?' }],
            rawDe: 'Kommst du heute?',
            en: 'Are you coming today?',
          },
        ],
        deltaExplanation: 'Drop the W-word and the verb immediately slides into Position 1. Never add "do/tun".',
      },
      {
        id: 'ch-05-c2',
        title: '`Wo?` (Location) vs. `Wohin?` (Destination) vs. `Woher?` (Origin)',
        items: [
          { spans: [{ text: 'Wo', role: 'connector', tag: 'static' }, { text: ' wohnst du?' }], rawDe: 'Wo wohnst du?', en: 'Where do you live?' },
          { spans: [{ text: 'Wohin', role: 'connector', tag: '→ to' }, { text: ' fährst du?' }], rawDe: 'Wohin fährst du?', en: 'Where are you going (to)?' },
          { spans: [{ text: 'Woher', role: 'connector', tag: '← from' }, { text: ' kommst du?' }], rawDe: 'Woher kommst du?', en: 'Where do you come from?' },
        ],
        deltaExplanation: 'English collapses all three into "where". German always distinguishes static (`Wo`), direction (`Wohin`), and origin (`Woher`).',
      },
    ],
    exceptions: [
      {
        id: 'ch-05-ex1',
        title: 'Negative Questions & `doch`',
        summary: 'Use `doch` when disagreeing with `nicht` or `kein`.',
        details: 'Question: *Hast du **keine** Zeit?* → If you **DO** have time, answer **`Doch`**, *ich habe Zeit!* Answering `ja` sounds confusing or unnatural.',
        examples: [
          { de: 'Kommst du nicht mit? — Doch, ich komme gern!', en: "Aren't you coming? — Yes I am, gladly!" },
          { de: 'Kommst du nicht mit? — Nein, leider nicht.', en: "Aren't you coming? — No, unfortunately not." },
        ],
      },
      {
        id: 'ch-05-ex2',
        title: 'Case-Sensitive "Who": `Wer / Wen / Wem / Wessen`',
        summary: '`Wer` declines like the masculine article `der`.',
        details: '`Wer` (Nom. subject), `Wen` (Akk. direct object), `Wem` (Dat. indirect object), `Wessen` (Gen. whose).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'W-question: `W-word` + `Verb (V2)` + `Subject` + ... ?',
        'Yes/No question: `Verb (V1)` + `Subject` + ... ?',
        'Never translate English "do/does" into questions.',
      ],
      patterns: ['`Wo?` (at) · `Wohin?` (to) · `Woher?` (from)', 'Negative Q? → **`Doch!`** (actually yes) vs. `Nein` (no)'],
      exceptions: ['`Wer/Wen/Wem/Wessen` changes by case', '`Wie viel Uhr?` vs `Um wie viel Uhr?` (at what time?)'],
      keyExamples: [
        { de: 'Woher kommen Sie? — Ich komme aus Vietnam.', en: 'Where are you from? — I am from Vietnam.' },
        { de: 'Trinkst du keinen Kaffee? — Doch, sehr gern!', en: "Don't you drink coffee? — Yes, I love to!" },
      ],
    },
    relatedChapters: [
      { id: 'ch-04', relation: 'prerequisite', note: 'V2 word order' },
      { id: 'ch-10', relation: 'related', note: 'Negation with nicht & kein' },
      { id: 'ch-34', relation: 'next', note: 'Indirect questions (ob, W-words)' },
    ],
  },

  'ch-06': {
    orderIndex: 5,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Pair German nouns with the correct grammatical gender (`der/die/das`) and choose definite vs. indefinite articles.',
    quickRule:
      'Every German noun is permanently **masculine (`der`)**, **feminine (`die`)**, or **neuter (`das`)** — and ALL nouns are capitalized. Always learn each noun together with its article and plural.',
    intuition: [
      'Grammatical gender is a **word category**, not biological sex: *der Löffel* (spoon), *die Gabel* (fork), *das Messer* (knife). Endings like **`-ung, -heit, -keit, -schaft, -tät`** guarantee `die` nearly 100% of the time!',
      '**Vietnamese contrast:** Vietnamese uses classifiers (*cái, con, chiếc*) instead of articles and never capitalizes common nouns. In German, **articles are mandatory** before singular countable nouns and always carry case signals.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-06-c1',
        title: 'Suffix Clues Predict Gender Reliably',
        items: [
          { spans: [{ text: 'der', role: 'article', tag: 'masc.' }, { text: ' Lehrer / ' }, { text: 'der', role: 'article', tag: 'masc.' }, { text: ' Frühling' }], rawDe: 'der Lehrer / der Frühling', en: 'the teacher / spring (-er, -ling)' },
          { spans: [{ text: 'die', role: 'article', tag: 'fem.' }, { text: ' Wohnung / ' }, { text: 'die', role: 'article', tag: 'fem.' }, { text: ' Freiheit' }], rawDe: 'die Wohnung / die Freiheit', en: 'the apartment / freedom (-ung, -heit)' },
          { spans: [{ text: 'das', role: 'article', tag: 'neut.' }, { text: ' Brötchen / ' }, { text: 'das', role: 'article', tag: 'neut.' }, { text: ' Studium' }], rawDe: 'das Brötchen / das Studium', en: 'the bread roll / studies (-chen, -um)' },
        ],
        deltaExplanation: 'In compound nouns, the **LAST noun** always determines the gender: *die* Musik + *der* Lehrer → **`der` Musiklehrer**.',
      },
    ],
    exceptions: [
      {
        id: 'ch-06-ex1',
        title: 'Definite vs. Indefinite (First Mention vs. Known)',
        summary: 'Use `ein/eine` for new, unspecified things and `der/die/das` for specific/known things.',
        details: 'Plural nouns have **no indefinite article** (*Ich kaufe Äpfel*, not *eine Äpfel*). Definite plural is always **`die`** regardless of singular gender.',
      },
      {
        id: 'ch-06-ex2',
        title: 'Famous Suffix Exceptions to Memorize',
        summary: '`der Käse`, `der Name`, `der Fehler`, `das Zimmer`, `das Fenster`.',
        details: 'Not every `-e` noun is feminine (`der Name, der Junge, der Käse, das Auge, das Ende`) and not every `-er` noun is masculine (`die Mutter, die Schwester, das Messer, das Wasser`). Always verify with the article!',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Always memorize: **article + Noun + plural** (*der Tisch, die Tische*).',
        'Capitalize **100% of German nouns**.',
        'Compound noun gender = gender of the **final word**.',
      ],
      patterns: [
        'Usually `der`: `-ling, -ig, -ismus, -or`, days, months, seasons.',
        'Almost always `die`: `-ung, -heit, -keit, -schaft, -tät, -tion, -ik`.',
        'Almost always `das`: `-chen, -lein, -ment, -um, -ma`, verb-nouns (*das Essen*).',
      ],
      exceptions: ['Plural has no `ein/eine` (zero article)', '`das Auge, das Ende, der Käse` defy the `-e = die` trend'],
      keyExamples: [
        { de: 'Das ist ein Zimmer. Das Zimmer ist groß.', en: 'This is a room. The room is big.' },
        { de: 'Die Haustür ist offen.', en: 'The front door is open. (die Tür decides!)' },
      ],
    },
    relatedChapters: [
      { id: 'ch-01', relation: 'prerequisite', note: 'Pronouns matching der/die/das' },
      { id: 'ch-30', relation: 'next', note: 'Noun plural formation' },
      { id: 'ch-07', relation: 'related', note: 'Nominativ (subject case)' },
      { id: 'ch-08', relation: 'related', note: 'Akkusativ (direct object)' },
    ],
  },

  'ch-07': {
    orderIndex: 10,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Identify every Nominativ slot in a sentence — including both sides of `sein`, `werden`, and `bleiben`.',
    quickRule:
      '**Nominativ** is the dictionary/subject case answering ***Wer oder was?*** (Who or what?). It marks the **subject** AND any noun renamed by **sein, werden, bleiben, or heißen**.',
    intuition: [
      'Most learners expect everything after a verb to change to Akkusativ. Linking verbs (`sein`, `werden`, `bleiben`) act like an **equals sign (`=`)**, so both sides stay **Nominativ** (*Er **=** ein guter Arzt*).',
      '**Vietnamese contrast:** Vietnamese nouns and demonstratives never inflect for subject vs. object. Training yourself to ask *"Who is doing the verb?"* unlocks German case logic immediately.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-07-c1',
        title: 'Equals-Sign Verbs (`sein`) vs. Action Verbs',
        items: [
          {
            spans: [{ text: 'Das', role: 'subject', tag: 'Nom' }, { text: ' ist ' }, { text: 'ein netter Hund', role: 'subject', tag: 'Nom (=)' }, { text: '.' }],
            rawDe: 'Das ist ein netter Hund.',
            en: 'That is a nice dog.',
          },
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'Nom' }, { text: ' sehe ' }, { text: 'einen netten Hund', role: 'object', tag: 'Akk' }, { text: '.' }],
            rawDe: 'Ich sehe einen netten Hund.',
            en: 'I see a nice dog.',
          },
        ],
        deltaExplanation: '`sein` keeps masculine `ein` in **Nominativ**. Action verb `sehen` shifts it to **`einen`** (**Akkusativ**).',
      },
    ],
    exceptions: [
      {
        id: 'ch-07-ex1',
        title: 'Subject Can Stand AFTER the Verb!',
        summary: 'Position 1 ≠ always the subject.',
        details: 'In *Heute besucht **der Chef** uns*, `Heute` occupies Position 1, yet **`der Chef`** is still the Nominativ subject (the one doing the visiting!). Ask *Wer besucht?* → *der Chef*.',
      },
      {
        id: 'ch-07-ex2',
        title: 'Impersonal `es` & `Es gibt` Take Akkusativ!',
        summary: 'Careful: **`es gibt`** takes **Akkusativ**, NOT Nominativ!',
        details: 'Unlike `Das ist ein Stuhl` (Nom.), **`Es gibt einen Stuhl`** puts the noun in **Akkusativ** because `es` is already the subject.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Nominativ asks **Wer oder was?** (Who/what does the verb?).',
        'Dictionary forms: **`der / die / das / die`** and **`ein / eine / ein / —`**.',
        '`sein, werden, bleiben, heißen` take **Nominativ** on both sides.',
      ],
      patterns: ['`Subject (Nom)` + `V2` + ...', '`Subject (Nom)` + `sein / werden / bleiben` + `Noun (Nom)`'],
      exceptions: ['`es gibt` + **Akkusativ** (not Nominativ!)', 'Inverted sentences place the subject in Position 3'],
      keyExamples: [
        { de: 'Mein Bruder bleibt ein guter Freund.', en: 'My brother remains a good friend.' },
        { de: 'Morgen kommt der neue Kollege.', en: 'Tomorrow the new colleague is coming.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-06', relation: 'prerequisite', note: 'Gender & articles' },
      { id: 'ch-08', relation: 'next', note: 'Akkusativ (direct object)' },
      { id: 'ch-15', relation: 'related', note: 'Dativ (indirect object)' },
    ],
  },

  'ch-08': {
    orderIndex: 11,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Apply Akkusativ accurately to direct objects and Akkusativ prepositions (`durch, für, gegen, ohne, um`).',
    quickRule:
      'In **Akkusativ** (*Wen oder was?*), **ONLY masculine singular changes**: `der → **den**`, `ein → **einen**`, `kein → **keinen**`, `mein → **meinen**`. Feminine, neuter, and plural stay identical to Nominativ!',
    intuition: [
      'Most German verbs — `haben, kaufen, essen, trinken, sehen, finden, suchen, brauchen, lesen, treffen, besuchen` — take an **Akkusativ direct object** (the thing/person acted upon).',
      '**English & Vietnamese contrast:** Neither English (*the dog* = subject or object) nor Vietnamese (*con chó*) changes the article/noun for direct objects. In German, **that single masculine `-n` (`den/einen/keinen`)** is the #1 case clue in everyday speech — it lets Germans even move the object to Position 1 (*Den Hund sehe ich*) without losing meaning!',
    ],
    contrastiveExamples: [
      {
        id: 'ch-08-c1',
        title: 'Nominativ Subject vs. Akkusativ Object (Masculine Shift)',
        items: [
          {
            spans: [{ text: 'Der Mann', role: 'subject', tag: 'Nom' }, { text: ' trinkt ' }, { text: 'einen Kaffee', role: 'object', tag: 'Akk (-en)' }, { text: '.' }],
            rawDe: 'Der Mann trinkt einen Kaffee.',
            en: 'The man drinks a coffee.',
            caseTag: 'Akk',
          },
          {
            spans: [{ text: 'Ich', role: 'subject', tag: 'Nom' }, { text: ' kenne ' }, { text: 'den Mann', role: 'object', tag: 'Akk (-en)' }, { text: '.' }],
            rawDe: 'Ich kenne den Mann.',
            en: 'I know the man.',
            caseTag: 'Akk',
          },
        ],
        deltaExplanation: 'Only masculine singular (`der/ein → den/einen`) flips! Feminine (`die`), neuter (`das`), and plural (`die`) stay unchanged.',
      },
      {
        id: 'ch-08-c2',
        title: '`es gibt` Always Triggers Akkusativ',
        items: [
          {
            spans: [{ text: 'Hier ist ' }, { text: 'ein Park', role: 'subject', tag: 'Nom' }, { text: '.' }],
            rawDe: 'Hier ist ein Park.',
            en: 'Here is a park.',
          },
          {
            spans: [{ text: 'Hier gibt es ' }, { text: 'einen Park', role: 'object', tag: 'Akk' }, { text: '.' }],
            rawDe: 'Hier gibt es einen Park.',
            en: 'There is a park here.',
          },
        ],
        deltaExplanation: '`sein` keeps `ein Park` (Nom.), while `es gibt` pushes `Park` into Akkusativ (`einen Park`).',
      },
    ],
    exceptions: [
      {
        id: 'ch-08-ex1',
        title: 'Masculine N-Declension Nouns Add `-n/-en`',
        summary: '`den Studenten`, `den Kunden`, `den Kollegen`, `den Herrn`.',
        details: 'A small group of weak masculine nouns (mostly living beings ending in `-e`, `-ent`, `-ant`, `-ist`) add `-n` or `-en` in Akkusativ, Dativ, and Genitiv. (Covered fully in Ch-40.)',
      },
      {
        id: 'ch-08-ex2',
        title: 'Akkusativ Prepositions (`FUDGO` + `bis`, `entlang`)',
        summary: '`für, um, durch, gegen, ohne` ALWAYS take Akkusativ.',
        details: '`entlang` ("along") typically stands *after* the noun with Akkusativ: *Wir gehen **den Fluss entlang**.*',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Akkusativ marks the **direct object** (*Wen oder was?*) and follows `es gibt`.',
        'Golden A1 shortcut: **ONLY masculine changes** (`der→den`, `ein→einen`, `kein→keinen`, `mein→meinen`).',
        'Always Akkusativ prepositions: **`für, um, durch, gegen, ohne`** (`FUDGO`).',
      ],
      patterns: ['`Subject (Nom)` + `Transitive Verb` + `Object (Akk)`', '`es gibt` + `Akkusativ`'],
      exceptions: ['Weak masculine nouns add `-n/-en`: *den Studenten, den Kollegen*', '`sein / werden / bleiben` stay Nominativ'],
      keyExamples: [
        { de: 'Ich kaufe einen Apfel und eine Banane.', en: 'I buy an apple and a banana.' },
        { de: 'Das Geschenk ist für meinen Vater.', en: 'The gift is for my father.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-07', relation: 'prerequisite', note: 'Nominativ (subject)' },
      { id: 'ch-09', relation: 'next', note: 'Possessive determiners in Nom & Akk' },
      { id: 'ch-15', relation: 'related', note: 'Dativ case' },
      { id: 'ch-32', relation: 'related', note: 'Akkusativ vs. Dativ contrast' },
    ],
  },

  'ch-09': {
    orderIndex: 12,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    learningObjective: 'Choose the right possessive stem (`mein, dein, sein, ihr, unser, euer, Ihr`) and match its case/gender ending to the noun.',
    quickRule:
      'Every possessive article is **2 steps**: (1) pick the **owner** (`mein, dein, sein, ihr, unser, euer, ihr/Ihr`), then (2) add the **`ein`-ending** matching the **owned noun** (`-` masc./neut. Nom., `-e` fem./pl., **`-en`** masc. Akk.).',
    intuition: [
      'Learners often confuse **`sein`** (his/its) and **`ihr`** (her/their). Think: the **stem** looks *backward* to the **owner**; the **ending** looks *forward* to the **noun** (*Anna liebt **ihr**en **Bruder*** — `ihr` = Anna, `-en` = masculine Akk. *Bruder*).',
      '**Vietnamese contrast:** Vietnamese puts the possessor *after* the noun (*sách của tôi*). German puts the possessive determiner *before* the noun and bends its ending to match that noun’s gender and case.',
    ],
    contrastiveExamples: [
      {
        id: 'ch-09-c1',
        title: 'Stem = Owner · Ending = Owned Noun',
        items: [
          {
            spans: [{ text: 'Paul sucht ' }, { text: 'sein', role: 'subject', tag: 'owner: Paul' }, { text: 'e', role: 'ending', tag: 'fem.' }, { text: ' Tasche.' }],
            rawDe: 'Paul sucht seine Tasche.',
            en: 'Paul is looking for his bag.',
          },
          {
            spans: [{ text: 'Anna sucht ' }, { text: 'ihr', role: 'subject', tag: 'owner: Anna' }, { text: 'en', role: 'ending', tag: 'masc. Akk' }, { text: ' Schlüssel.' }],
            rawDe: 'Anna sucht ihren Schlüssel.',
            en: 'Anna is looking for her key.',
          },
        ],
        deltaExplanation: 'Notice *Paul* takes `sein-` even though *Tasche* is feminine (`seine`), and *Anna* takes `ihr-` even though *Schlüssel* is masculine Akk. (`ihren`).',
      },
    ],
    exceptions: [
      {
        id: 'ch-09-ex1',
        title: '`euer` Drops the Middle `-e-` When Adding an Ending!',
        summary: '`euer Hund` → **`eure`** Katze, **`euren`** Hund, **`eurem`** Freund.',
        details: 'Whenever an ending is added to `euer`, drop the internal `-e-` before `r` (*eur-e, eur-en, eur-em, eur-er*). No ending? Keep `euer` (*euer Auto*).',
      },
      {
        id: 'ch-09-ex2',
        title: 'Optional Drop in `unser`',
        summary: '`unsere` is standard (never required to shrink).',
        details: 'Unlike `euer` (where dropping `-e-` is mandatory), `unser` keeps its `e` in standard German: *unsere Schule, unseren Lehrer*.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Two-step rule: **Stem = Owner**, **Ending = Owned Noun** (gender + case).',
        'Endings copy `ein/kein`: Nom. (`— / -e / — / -e`), Akk. (`-en / -e / — / -e`).',
        'Capitalized **`Ihr-`** = formal "your".',
      ],
      patterns: ['`ich → mein`, `du → dein`, `er/es → sein`, `sie (she/they) → ihr`, `wir → unser`, `ihr → euer`, `Sie → Ihr`'],
      exceptions: ['`euer` + ending drops `-e-`: *eure, euren, eurem*'],
      keyExamples: [
        { de: 'Wo ist euer Lehrer? — Wir sehen unseren Lehrer dort.', en: 'Where is your teacher? — We see our teacher over there.' },
        { de: 'Ich besuche meine Eltern am Wochenende.', en: 'I am visiting my parents on the weekend.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-01', relation: 'prerequisite', note: 'Personal pronouns' },
      { id: 'ch-08', relation: 'prerequisite', note: 'Akkusativ endings' },
      { id: 'ch-17', relation: 'next', note: 'Full 4-case determiner declension' },
    ],
  },
};
