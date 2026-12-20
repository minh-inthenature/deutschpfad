import type { GrammarChapter } from '../../types/grammar';

export const CHAPTERS_B1_EXTRA_1: GrammarChapter[] = [
  // ===================== CH-33: RELATIVE CLAUSES =====================
  {
    id: 'ch-33',
    orderIndex: 32,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    level: 'B1',
    readingMinutes: 7,
    title: 'Relative Clauses Across All Cases',
    germanTitle: 'Relativsätze (Nom, Akk, Dat, Gen)',
    summary:
      'Describe nouns with precision using comma-framed relative clauses (`der, die, das, den, dem, denen, dessen, deren`) and verb-final word order.',
    learningObjective:
      'Choose the exact relative pronoun by pairing **gender/number from the noun** with **case from the relative clause**, and keep the verb at the end.',
    quickRule:
      '**Two-step formula:** (1) Take **gender & number** from the noun in the **main clause**. (2) Take **case** from the **verb/preposition inside the relative clause**. Frame the clause with **commas** and push its **conjugated verb to the end**.',
    intuition: [
      'English drops "who/that/which" constantly (*The book I read*). German **never** drops the relative pronoun and **always** puts commas on both sides.',
      '**Only 5 forms differ from `der/die/das`:** Dativ plural is **`denen`** (NOT *den*), and Genitiv is **`dessen`** (m./n.) and **`deren`** (f./pl.) — never *des/der*!',
    ],
    formulaBox: {
      title: 'Two-Step Relative Pronoun Formula',
      tokens: [
        { label: 'Noun (Main)', role: 'article', subLabel: 'gives Gender & # ' },
        { label: ', ', role: 'neutral' },
        { label: 'Rel. Pron.', role: 'case', subLabel: 'Case from Rel. Clause!' },
        { label: '... Verb', role: 'verb', subLabel: 'Verb at END!' },
        { label: ', ', role: 'neutral' },
        { label: 'rest of main.', role: 'neutral' },
      ],
      exampleDe: 'Der Mann, dem ich gestern geholfen habe, wohnt nebenan.',
      exampleEn: 'The man whom I helped yesterday lives next door.',
    },
    sections: [
      {
        id: 'ch-33-s1',
        heading: 'Prepositions Inside Relative Clauses',
        paragraphs: [
          'If the relative verb uses a fixed preposition (`warten auf, sprechen mit, wohnen in`), the **preposition sits right before the relative pronoun** (never stranded at the end like English!): *Der Freund, **mit dem** ich lerne...* (NOT *den ich lerne mit*).',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-33-t1',
        title: 'Complete Relative Pronoun Table (All 4 Cases)',
        subtitle: 'Bolded cells differ from standard `der/die/das`.',
        headers: ['Masc.', 'Fem.', 'Neut.', 'Plural'],
        caseFilterable: true,
        hideable: true,
        rows: [
          { caseTag: 'Nom', cells: ['der', 'die', 'das', 'die'], maskIndices: [0, 1, 2, 3], speakText: 'Der Mann, der hier wohnt.' },
          { caseTag: 'Akk', cells: ['den', 'die', 'das', 'die'], maskIndices: [0, 1, 2, 3], speakText: 'Der Mann, den ich kenne.' },
          { caseTag: 'Dat', cells: ['dem', 'der', 'dem', '**denen**'], maskIndices: [0, 1, 2, 3], speakText: 'Die Leute, denen ich helfe.' },
          { caseTag: 'Gen', cells: ['**dessen**', '**deren**', '**dessen**', '**deren**'], maskIndices: [0, 1, 2, 3], speakText: 'Die Frau, deren Auto neu ist.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-33-c1',
        title: 'Same Noun (`der Mann`), Different Case Inside Relative Clause',
        items: [
          { spans: [{ text: 'Der Mann, ' }, { text: 'der', role: 'subject', tag: 'Nom' }, { text: ' dort steht, ist mein Chef.' }], rawDe: 'Der Mann, der dort steht, ist mein Chef.', en: 'The man who is standing there is my boss.', caseTag: 'Nom' },
          { spans: [{ text: 'Der Mann, ' }, { text: 'den', role: 'object', tag: 'Akk' }, { text: ' ich gestern sah, ist mein Chef.' }], rawDe: 'Der Mann, den ich gestern sah, ist mein Chef.', en: 'The man whom I saw yesterday is my boss.', caseTag: 'Akk' },
          { spans: [{ text: 'Der Mann, ' }, { text: 'dem', role: 'indirectObject', tag: 'Dat' }, { text: ' ich geholfen habe, ist mein Chef.' }], rawDe: 'Der Mann, dem ich geholfen habe, ist mein Chef.', en: 'The man whom I helped is my boss.', caseTag: 'Dat' },
          { spans: [{ text: 'Der Mann, ' }, { text: 'dessen', role: 'case', tag: 'Gen' }, { text: ' Auto kaputt ist, ist mein Chef.' }], rawDe: 'Der Mann, dessen Auto kaputt ist, ist mein Chef.', en: 'The man whose car is broken is my boss.', caseTag: 'Gen' },
        ],
        deltaExplanation: 'The noun `der Mann` is ALWAYS masculine, so gender stays masculine — only its **role inside the commas** changes `der → den → dem → dessen`!',
      },
    ],
    achtungTips: [
      {
        id: 'ch-33-a1',
        title: 'Dativ Plural Is **`denen`**, NOT `*den*`!',
        wrong: '*Die Freunde, mit **den** ich fahre...*',
        right: 'Die Freunde, mit **`denen`** ich fahre...',
        explanation: 'All 4 special relative forms are worth drilling: Dat. Pl. **`denen`**, Gen. m./n. **`dessen`**, Gen. f./pl. **`deren`**.',
        ruleTag: 'Rel. Pronouns',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-33-a2',
        title: 'No Article After **`dessen` / `deren`**!',
        wrong: '*Die Frau, deren **das** Auto neu ist...*',
        right: 'Die Frau, **`deren Auto`** neu ist...',
        explanation: '`dessen/deren` already fills the article slot — drop `der/die/das` before the owned noun.',
        ruleTag: 'Gen. Relative',
        learnerFocus: 'EN',
      },
    ],
    exceptions: [
      {
        id: 'ch-33-ex1',
        title: '`wo` for Places & `was` After `alles / nichts / etwas / superlatives`',
        summary: '*Das ist alles, **was** ich weiß.* · *Die Stadt, **wo** ich wohne.*',
        details: 'After indefinite words (`alles, nichts, etwas, viel`) or superlatives (`das Beste`), use **`was`** instead of `das`. For cities/countries with no article, use **`wo`** (*Berlin, wo ich studiere*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Gender/Number from **main noun** · Case from **relative clause**.',
        'Always surround the relative clause with **commas** and put the **conjugated verb last**.',
        'Special forms: Dat. Pl. = **`denen`**, Gen. m./n. = **`dessen`**, Gen. f./pl. = **`deren`**.',
      ],
      patterns: ['`Prep` + `Rel. Pron.` + `Subj` + ... + `Verb.`', 'No article after `dessen / deren`'],
      exceptions: ['`alles/nichts/etwas/das Beste` → **`was`**', 'Cities/countries without article → **`wo`**'],
      keyExamples: [
        { de: 'Das Buch, das ich gerade lese, ist spannend.', en: 'The book (that) I am reading right now is exciting.' },
        { de: 'Das sind die Nachbarn, deren Hund laut bellt.', en: 'Those are the neighbors whose dog barks loudly.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-17', relation: 'prerequisite', note: '4-case article declension' },
      { id: 'ch-21', relation: 'prerequisite', note: 'Verb-final subordinate clauses' },
      { id: 'ch-25', relation: 'prerequisite', note: 'Genitiv case' },
    ],
    quickPractice: [
      { id: 'ch-33-qp1', type: 'mcq', prompt: 'Complete: "Das ist der Film, ___ ich gestern gesehen habe." (`der Film`)', options: ['den', 'der', 'dem', 'dessen'], answer: 'den', explanation: '`der Film` (masc.) is the direct object of `sehen` → Akk. **`den`**.' },
      { id: 'ch-33-qp2', type: 'mcq', prompt: 'Complete: "Die Kollegin, ___ ich geholfen habe, ist sehr nett." (`die Kollegin`)', options: ['der', 'die', 'dem', 'deren'], answer: 'der', explanation: '`helfen` takes Dativ; fem. Dativ = **`der`**.' },
      { id: 'ch-33-qp3', type: 'cloze', prompt: 'Fill in the Dativ plural relative pronoun:', sentenceBefore: 'Die Freunde, mit', sentenceAfter: 'ich reise, wohnen in Wien.', answer: 'denen', acceptedAnswers: ['denen'], hint: 'not den!', explanation: 'Dativ plural relative pronoun is always **`denen`**.' },
      { id: 'ch-33-qp4', type: 'mcq', prompt: 'Complete: "Das ist der Autor, ___ Buch ich liebe."', options: ['dessen', 'deren', 'dem', 'den'], answer: 'dessen', explanation: '`der Autor` is masculine singular owner → Genitiv **`dessen`**.' },
    ],
    masteryTest: [
      { id: 'ch-33-m1', type: 'mcq', subtopic: 'rel-nom-akk', difficulty: 1, ruleName: 'Akkusativ masc. rel.', prompt: 'Complete: "Der Kuchen, ___ meine Oma gebacken hat, ist lecker."', options: ['den', 'der', 'dem', 'dessen'], answer: 'den', explanation: '`der Kuchen` is masc. direct object of `backen` → **`den`**.', mistakeType: 'Case', itemLabel: 'ch-33 · den (masc. Akk)' },
      { id: 'ch-33-m2', type: 'mcq', subtopic: 'rel-dat', difficulty: 1, ruleName: 'Dativ plural denen', prompt: 'Complete: "Das sind die Kinder, ___ ich Deutsch beibringe."', options: ['denen', 'den', 'die', 'deren'], answer: 'denen', explanation: 'Plural recipient (`beibringen` + Dat.) → **`denen`**.', mistakeType: 'Case', itemLabel: 'ch-33 · denen (Dat Pl)' },
      { id: 'ch-33-m3', type: 'mcq', subtopic: 'rel-gen', difficulty: 2, ruleName: 'dessen vs. deren', prompt: 'Complete: "Die Frau, ___ Tasche hier liegt, sucht sie sicher."', options: ['deren', 'dessen', 'der', 'die'], answer: 'deren', explanation: '`die Frau` (fem. sg. possessor) → Genitiv **`deren`**.', mistakeType: 'Case', itemLabel: 'ch-33 · deren (fem. Gen)' },
      { id: 'ch-33-m4', type: 'mcq', subtopic: 'rel-prep', difficulty: 2, ruleName: 'Prep before rel. pron.', prompt: 'Complete: "Das ist der Kurs, ___ ich mich angemeldet habe." (`anmelden für`)', options: ['für den', 'den für', 'für dem', 'wofür'], answer: 'für den', explanation: '`für` (+ Akk.) precedes the masculine pronoun: **`für den`**.', mistakeType: 'Satzbau', itemLabel: 'ch-33 · für den' },
      { id: 'ch-33-m5', type: 'mcq', subtopic: 'rel-gen', difficulty: 2, ruleName: 'dessen (masc./neut.)', prompt: 'Complete: "Das Kind, ___ Fahrrad kaputt ist, weint."', options: ['dessen', 'deren', 'dem', 'das'], answer: 'dessen', explanation: '`das Kind` is neuter singular possessor → Genitiv **`dessen`**.', mistakeType: 'Case', itemLabel: 'ch-33 · dessen (neut. Gen)' },
      { id: 'ch-33-m6', type: 'cloze', subtopic: 'rel-special', difficulty: 2, ruleName: 'was after alles', prompt: 'Complete after `alles`:', sentenceBefore: 'Das ist alles,', sentenceAfter: 'ich dazu sagen kann.', answer: 'was', acceptedAnswers: ['was'], hint: 'not das!', explanation: 'After `alles, nichts, etwas, viel` use **`was`**.', mistakeType: 'Grammar', itemLabel: 'ch-33 · alles, was' },
      { id: 'ch-33-m7', type: 'transformation', subtopic: 'rel-nom-akk', difficulty: 2, ruleName: 'Combine into relative clause', instruction: 'Join into one sentence using a relative clause:', sourceSentence: 'Ich kenne die Frau. Sie arbeitet bei Siemens.', prompt: 'Combine: „Ich kenne die Frau. Sie arbeitet bei Siemens.“', answer: 'Ich kenne die Frau, die bei Siemens arbeitet.', acceptedAnswers: ['Ich kenne die Frau, die bei Siemens arbeitet'], explanation: '`die Frau` → `die` (Nom. sg. fem.), verb `arbeitet` at the end.', mistakeType: 'Satzbau', itemLabel: 'ch-33 · combine Nom relative' },
      { id: 'ch-33-m8', type: 'word-order', subtopic: 'rel-verb-final', difficulty: 2, ruleName: 'Embedded relative clause', prompt: 'Arrange: "The book that I bought is new."', words: ['Das', 'gekauft', 'neu.', 'ich', 'das', 'Buch,', 'ist', 'habe,'], correctOrder: ['Das', 'Buch,', 'das', 'ich', 'gekauft', 'habe,', 'ist', 'neu.'], answer: 'Das Buch, das ich gekauft habe, ist neu.', explanation: 'Commas frame `das ich gekauft habe`; main verb `ist` follows immediately.', mistakeType: 'Satzbau', itemLabel: 'ch-33 · embedded rel. clause' },
      { id: 'ch-33-m9', type: 'error-correction', subtopic: 'rel-dat', difficulty: 3, ruleName: 'Fix Dat. Pl. denen', instruction: 'Fix the relative pronoun:', sourceSentence: 'Die Nachbarn, mit den ich spreche, sind freundlich.', prompt: 'Correct: „Die Nachbarn, mit den ich spreche, sind freundlich.“', answer: 'Die Nachbarn, mit denen ich spreche, sind freundlich.', acceptedAnswers: ['Die Nachbarn, mit denen ich spreche, sind freundlich'], explanation: 'Dativ plural relative pronoun is **`denen`**, not `den`.', mistakeType: 'Case', itemLabel: 'ch-33 · den → denen' },
      { id: 'ch-33-m10', type: 'mcq', subtopic: 'rel-dat', difficulty: 2, ruleName: 'Fem. Dativ rel.', prompt: 'Complete: "Das ist die Stadt, in ___ ich aufgewachsen bin."', options: ['der', 'die', 'dem', 'denen'], answer: 'der', explanation: '`aufwachsen in` = static location (Dativ). Feminine `die Stadt` → **`der`**.', mistakeType: 'Case', itemLabel: 'ch-33 · in der (fem. Dat)' },
    ],
  },

  // ===================== CH-36: PASSIVE VOICE =====================
  {
    id: 'ch-36',
    orderIndex: 36,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    level: 'B1',
    readingMinutes: 7,
    title: 'Passive Voice (Passiv)',
    germanTitle: 'Vorgangspassiv & Zustandspassiv',
    summary:
      'Shift focus from *who* did an action to *what* happened using **Vorgangspassiv (`werden + Partizip II`)**, **Zustandspassiv (`sein + Partizip II`)**, and **Passiv mit Modalverb**.',
    learningObjective:
      'Transform active sentences into accurate present, past, and modal passive clauses and distinguish **action** (`werden`) from **resulting state** (`sein`).',
    quickRule:
      '**Action (Vorgangspassiv):** **`werden` + `Partizip II`** (*Das Fenster **wird** geöffnet.* = is being opened). **State (Zustandspassiv):** **`sein` + `Partizip II`** (*Das Fenster **ist** geöffnet.* = is open). **Simple Past Passive:** **`wurde` + `P.II`**. **Perfekt Passive:** **`ist` + `P.II` + `worden`** (NO `ge-`!).',
    intuition: [
      'When transforming **Active → Passive**, the **Akkusativ object** becomes the new **Nominativ subject** (*Der Koch kocht **die Suppe*** → ***Die Suppe** wird (vom Koch) gekocht*). If you want to mention the doer, add **`von + Dativ`** (person/org) or **`durch + Akkusativ`** (cause/means).',
    ],
    formulaBox: {
      title: 'Passive Voice Across Tenses',
      tokens: [
        { label: 'Präsens: wird + P.II', role: 'verb', subLabel: 'is (being) built' },
        { label: 'Präteritum: wurde + P.II', role: 'subject', subLabel: 'was built' },
        { label: 'Perfekt: ist + P.II + worden', role: 'ending', subLabel: 'has been built (no ge-!)' },
        { label: 'State: ist + P.II', role: 'object', subLabel: 'is closed (result)' },
      ],
      exampleDe: 'Das neue Krankenhaus wurde letztes Jahr gebaut.',
      exampleEn: 'The new hospital was built last year.',
    },
    sections: [
      {
        id: 'ch-36-s1',
        heading: 'Passive With Modal Verbs (`Modal + P.II + werden`)',
        paragraphs: [
          'Combine any modal verb with passive by sending **`P.II + werden`** to the end: *Die Rechnung **muss** sofort **bezahlt werden**.* · *Hier **darf** nicht **geraucht werden**.*',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-36-t1',
        title: 'All Passive Tenses (`reparieren` — das Auto)',
        headers: ['Tense / Form', 'Structure', 'Example'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['Präsens (Vorgang)', 'wird + P.II', 'Das Auto **wird repariert**.'], maskIndices: [2], speakText: 'Das Auto wird repariert.' },
          { cells: ['Präteritum', 'wurde + P.II', 'Das Auto **wurde repariert**.'], maskIndices: [2], speakText: 'Das Auto wurde repariert.' },
          { cells: ['Perfekt', 'ist + P.II + worden', 'Das Auto **ist repariert worden**.'], maskIndices: [2], speakText: 'Das Auto ist repariert worden.' },
          { cells: ['Mit Modalverb', 'Modal + P.II + werden', 'Das Auto **muss repariert werden**.'], maskIndices: [2], speakText: 'Das Auto muss repariert werden.' },
          { cells: ['Zustandspassiv', 'ist + P.II', 'Das Auto **ist repariert**.'], maskIndices: [2], speakText: 'Das Auto ist repariert.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-36-c1',
        title: 'Process (`wird` = Action) vs. State (`ist` = Result)',
        items: [
          { spans: [{ text: 'Die Tür ' }, { text: 'wird', role: 'verb', tag: 'action!' }, { text: ' um 18 Uhr ' }, { text: 'geschlossen', role: 'ending', tag: 'P.II' }, { text: '.' }], rawDe: 'Die Tür wird um 18 Uhr geschlossen.', en: 'The door is closed (locked by staff) at 6 PM.' },
          { spans: [{ text: 'Die Tür ' }, { text: 'ist', role: 'object', tag: 'state!' }, { text: ' seit 18 Uhr ' }, { text: 'geschlossen', role: 'ending', tag: 'P.II' }, { text: '.' }], rawDe: 'Die Tür ist seit 18 Uhr geschlossen.', en: 'The door has been closed since 6 PM.' },
        ],
        deltaExplanation: '**`wird`** focuses on the *act of closing*; **`ist`** describes the *resulting condition*!',
      },
    ],
    achtungTips: [
      {
        id: 'ch-36-a1',
        title: 'Perfekt Passive Uses **`worden`**, NOT `geworden`!',
        wrong: '*Der Brief ist gestern geschrieben **geworden**.*',
        right: 'Der Brief ist gestern geschrieben **`worden`**.',
        explanation: 'Use **`geworden`** only when `werden` means "to become" (*Er ist Arzt geworden*). In passive, ALWAYS drop `ge-` → **`worden`**!',
        ruleTag: 'worden vs. geworden',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-36-a2',
        title: 'Never Mix `sein` for Action Passive Like English "is repaired"!',
        wrong: '*Das Fahrrad **ist** jeden Tag repariert.*',
        right: 'Das Fahrrad **`wird`** jeden Tag repariert.',
        explanation: 'English uses "to be" for both action and state. German requires **`werden`** for ongoing/repeated actions.',
        ruleTag: 'werden vs. sein',
        learnerFocus: 'EN',
      },
    ],
    exceptions: [
      {
        id: 'ch-36-ex1',
        title: '`von` vs. `durch` + Impersonal Passive',
        summary: '`von` (+ Dat.) = agent/person; `durch` (+ Akk.) = cause/means.',
        details: '*Das Buch wurde **von** Goethe geschrieben* (person). *Die Stadt wurde **durch** ein Erdbeben zerstört* (cause). With no object (e.g. `tanzen`), German forms **impersonal passive**: *Hier wird viel getanzt!*',
      },
      {
        id: 'ch-36-ex2',
        title: 'Dativ Objects Stay Dativ in Passive!',
        summary: '*Ich helfe dem Mann* → ***Dem Mann** wird geholfen.* (NOT *Der Mann wird geholfen*!)',
        details: 'Only an **Akkusativ** object becomes Nominativ. Dativ stays Dativ, and the verb stays 3rd-person singular **`wird`**.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Vorgangspassiv: **`werden + Partizip II`** (Präsens `wird`, Präteritum `wurde`, Perfekt `ist ... worden`).',
        'Zustandspassiv: **`sein + Partizip II`** (describes resulting state).',
        'Modal passive: **`Modal (V2) + ... + Partizip II + werden`**. Agent = **`von + Dativ`**.',
      ],
      patterns: ['`Der Mechaniker repariert das Auto` → `Das Auto wird (vom Mechaniker) repariert.`'],
      exceptions: ['Perfekt passive = **`worden`** (no `ge-`!)', 'Dativ stays Dativ: *Mir wird geholfen.*'],
      keyExamples: [
        { de: 'Hier darf nicht fotografiert werden.', en: 'Taking photos is not allowed here.' },
        { de: 'Die Brücke wurde im letzten Jahr renoviert.', en: 'The bridge was renovated last year.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-26', relation: 'prerequisite', note: 'werden conjugation & Futur I contrast' },
      { id: 'ch-18', relation: 'prerequisite', note: 'Partizip II formation' },
      { id: 'ch-11', relation: 'related', note: 'Modal verbs + sentence bracket' },
    ],
    quickPractice: [
      { id: 'ch-36-qp1', type: 'mcq', prompt: 'Complete (Präsens passive): "Die Wohnung ___ gerade geputzt."', options: ['wird', 'ist', 'wurde', 'hat'], answer: 'wird', explanation: 'Ongoing action right now (`gerade`) → Vorgangspassiv **`wird`**.' },
      { id: 'ch-36-qp2', type: 'mcq', prompt: 'Complete (Perfekt passive): "Der Vertrag ist schon unterschrieben ___."', options: ['worden', 'geworden', 'werden', 'wurde'], answer: 'worden', explanation: 'In Perfekt passive, always drop `ge-`: **`worden`**!' },
      { id: 'ch-36-qp3', type: 'mcq', prompt: 'Which preposition marks the **person/agent** in passive?', options: ['von (+ Dat.)', 'durch (+ Akk.)', 'mit (+ Dat.)', 'bei (+ Dat.)'], answer: 'von (+ Dat.)', explanation: 'Persons/doers use **`von + Dativ`** (*vom Arzt*, *von mir*).' },
      { id: 'ch-36-qp4', type: 'word-order', prompt: 'Arrange: "The bill must be paid today."', words: ['werden.', 'Rechnung', 'heute', 'bezahlt', 'Die', 'muss'], correctOrder: ['Die', 'Rechnung', 'muss', 'heute', 'bezahlt', 'werden.'], explanation: 'Modal `muss` (V2) + `heute` + `bezahlt` + `werden.`.' },
    ],
    masteryTest: [
      { id: 'ch-36-m1', type: 'mcq', subtopic: 'passive-tenses', difficulty: 1, ruleName: 'Präsens Vorgangspassiv', prompt: 'Complete: "In Deutschland ___ viel Bier getrunken."', options: ['wird', 'ist', 'werden', 'hat'], answer: 'wird', explanation: '`viel Bier` (singular) + ongoing habit → **`wird getrunken`**.', mistakeType: 'Grammar', itemLabel: 'ch-36 · wird getrunken' },
      { id: 'ch-36-m2', type: 'mcq', subtopic: 'passive-tenses', difficulty: 1, ruleName: 'Präteritum Passiv', prompt: 'Complete (past): "Das Haus ___ 1990 gebaut."', options: ['wurde', 'wird', 'ist', 'hat'], answer: 'wurde', explanation: 'Past passive (standard written/spoken choice!) = **`wurde + P.II`**.', mistakeType: 'Grammar', itemLabel: 'ch-36 · wurde gebaut' },
      { id: 'ch-36-m3', type: 'mcq', subtopic: 'worden-vs-geworden', difficulty: 2, ruleName: 'worden (no ge-)', prompt: 'Complete: "Mein Handy ist gestohlen ___."', options: ['worden', 'geworden', 'werden', 'wurde'], answer: 'worden', explanation: 'Passive Perfekt uses **`worden`** (never `geworden`).', mistakeType: 'Spelling', itemLabel: 'ch-36 · gestohlen worden' },
      { id: 'ch-36-m4', type: 'mcq', subtopic: 'passive-modal', difficulty: 2, ruleName: 'Modal + P.II + werden', prompt: 'Complete: "Die Hausaufgaben müssen bis morgen ___ werden."', options: ['gemacht', 'machen', 'macht', 'zu machen'], answer: 'gemacht', explanation: 'Modal passive = `müssen + Partizip II + werden` → **`gemacht werden`**.', mistakeType: 'Grammar', itemLabel: 'ch-36 · gemacht werden' },
      { id: 'ch-36-m5', type: 'mcq', subtopic: 'vorgang-vs-zustand', difficulty: 2, ruleName: 'Zustandspassiv', prompt: 'Which sentence describes the **resulting state** ("is already open")?', options: ['Das Geschäft ist geöffnet.', 'Das Geschäft wird geöffnet.', 'Das Geschäft wurde geöffnet.', 'Das Geschäft wird öffnen.'], answer: 'Das Geschäft ist geöffnet.', explanation: '**`sein + P.II`** describes a state (Zustandspassiv); **`werden + P.II`** describes an action.', mistakeType: 'Meaning', itemLabel: 'ch-36 · ist geöffnet (state)' },
      { id: 'ch-36-m6', type: 'transformation', subtopic: 'active-to-passive', difficulty: 2, ruleName: 'Active → Passive', instruction: 'Rewrite in Vorgangspassiv (Präsens):', sourceSentence: 'Der Lehrer erklärt die Grammatik.', prompt: 'Transform into passive: „Der Lehrer erklärt die Grammatik.“', answer: 'Die Grammatik wird vom Lehrer erklärt.', acceptedAnswers: ['Die Grammatik wird von dem Lehrer erklärt.', 'Die Grammatik wird vom Lehrer erklärt', 'Die Grammatik wird erklärt.'], explanation: 'Object `die Grammatik` → Nom. subject + **`wird`** + **`vom Lehrer`** + **`erklärt`**.', mistakeType: 'Satzbau', itemLabel: 'ch-36 · Active → Passive' },
      { id: 'ch-36-m7', type: 'mcq', subtopic: 'von-vs-durch', difficulty: 2, ruleName: 'von vs. durch', prompt: 'Complete: "Der Wald wurde ___ einen Sturm zerstört." (cause)', options: ['durch', 'von', 'bei', 'mit'], answer: 'durch', explanation: 'A non-human cause/means uses **`durch + Akkusativ`** (`einen Sturm`).', mistakeType: 'Grammar', itemLabel: 'ch-36 · durch einen Sturm' },
      { id: 'ch-36-m8', type: 'mcq', subtopic: 'dative-passive', difficulty: 3, ruleName: 'Dativ stays Dativ', prompt: 'Transform into passive: "Man hilft dem Kind."', options: ['Dem Kind wird geholfen.', 'Das Kind wird geholfen.', 'Dem Kind werden geholfen.', 'Der Kind wird geholfen.'], answer: 'Dem Kind wird geholfen.', explanation: '`helfen` takes Dativ, so `dem Kind` **stays Dativ** and takes singular **`wird`**.', mistakeType: 'Case', itemLabel: 'ch-36 · Dem Kind wird geholfen' },
      { id: 'ch-36-m9', type: 'cloze', subtopic: 'passive-tenses', difficulty: 2, ruleName: 'Plural werden', prompt: 'Fill in the present passive auxiliary (plural):', sentenceBefore: 'Die E-Mails', sentenceAfter: 'jeden Morgen beantwortet.', answer: 'werden', acceptedAnswers: ['werden'], hint: 'plural of wird', explanation: '`Die E-Mails` is plural → **`werden`**.', mistakeType: 'Grammar', itemLabel: 'ch-36 · werden beantwortet' },
      { id: 'ch-36-m10', type: 'error-correction', subtopic: 'worden-vs-geworden', difficulty: 3, ruleName: 'Fix geworden → worden', instruction: 'Correct the passive participle:', sourceSentence: 'Die E-Mail ist schon gesendet geworden.', prompt: 'Fix: „Die E-Mail ist schon gesendet geworden.“', answer: 'Die E-Mail ist schon gesendet worden.', acceptedAnswers: ['Die E-Mail ist schon gesendet worden', 'Die E-Mail ist schon geschickt worden.'], explanation: 'Always use **`worden`** (no `ge-`) in Perfekt passive.', mistakeType: 'Spelling', itemLabel: 'ch-36 · geworden → worden' },
    ],
  },

  // ===================== CH-37: KONJUNKTIV II =====================
  {
    id: 'ch-37',
    orderIndex: 37,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    level: 'B1',
    readingMinutes: 7,
    title: 'Konjunktiv II: Polite & Hypothetical Expressions',
    germanTitle: 'Konjunktiv II (Höflichkeit, Wünsche & Irrealis)',
    summary:
      'Make ultra-polite requests (`Könnten Sie...?, Ich hätte gern...`), express wishes and advice (`du solltest`), and talk about unreal *if*-situations (`Wenn ich Zeit hätte, würde ich...`).',
    learningObjective:
      'Use `würde + Infinitiv` and core true Konjunktiv II forms (`wäre, hätte, könnte, müsste, dürfte, sollte`) for polite speech, advice, and hypothetical scenarios.',
    quickRule:
      'Use true Konjunktiv II directly for **`sein` (`wäre`), `haben` (`hätte`), `werden` (`würde`), and modals (`könnte, müsste, dürfte, sollte, möchte`)**. For almost every other verb, use **`würde + Infinitiv`** (*Ich **würde** gern **reisen**.*)!',
    intuition: [
      'Forming Konjunktiv II from Präteritum is easy: take the past stem, add **`-e` endings**, and put an **umlaut** on `a, o, u` (`war → wäre`, `hatte → hätte`, `konnte → könnte`, `musste → müsste`, `durfte → dürfte`). Only **`sollte`** and **`wollte`** keep **NO umlaut**!',
      '**Hypothetical `wenn`-clause:** *Wenn ich reich **wäre**, **würde** ich eine Weltreise **machen**.* (Or drop `wenn` for punchy B1 style: ***Wäre** ich reich, **würde** ich...*)',
    ],
    formulaBox: {
      title: 'Hypothetical & Polite Patterns',
      tokens: [
        { label: 'Wenn ... hätte / wäre', role: 'clause', subLabel: 'unreal condition' },
        { label: ', ', role: 'neutral' },
        { label: 'würde / könnte', role: 'verb', subLabel: 'Pos. 2 (V2!)' },
        { label: '... Infinitiv', role: 'ending', subLabel: 'clause end' },
      ],
      exampleDe: 'Wenn ich mehr Zeit hätte, würde ich jeden Tag Sport machen.',
      exampleEn: 'If I had more time, I would do sports every day.',
    },
    sections: [
      {
        id: 'ch-37-s1',
        heading: 'Three Everyday Jobs of Konjunktiv II',
        paragraphs: [
          'Konjunktiv II shows up constantly from A1 (`möchte`) through B1:',
        ],
        bullets: [
          '**Polite requests & orders:** *`Könnten` Sie bitte das Fenster schließen?* · *Ich `hätte` gern einen Cappuccino.*',
          '**Friendly advice:** *Du `solltest` mehr schlafen.* · *An deiner Stelle `würde` ich früher losfahren.*',
          '**Unreal wishes & dreams:** *Ich `wäre` jetzt gern am Meer!* · *`Hätte` ich doch mehr gelernt!*',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-37-t1',
        title: 'Core Konjunktiv II Forms (Must-Know Set)',
        headers: ['Verb', 'ich / er / sie / es', 'du', 'wir / sie / Sie'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['sein', 'wäre', 'wärst', 'wären'], maskIndices: [1, 2, 3], speakText: 'Ich wäre gern reich.' },
          { cells: ['haben', 'hätte', 'hättest', 'hätten'], maskIndices: [1, 2, 3], speakText: 'Ich hätte gern einen Kaffee.' },
          { cells: ['werden (helper)', 'würde', 'würdest', 'würden'], maskIndices: [1, 2, 3], speakText: 'Ich würde das sofort machen.' },
          { cells: ['können', 'könnte', 'könntest', 'könnten'], maskIndices: [1, 2, 3], speakText: 'Könnten Sie mir helfen?' },
          { cells: ['müssen', 'müsste', 'müsstest', 'müssten'], maskIndices: [1, 2, 3], speakText: 'Ich müsste eigentlich lernen.' },
          { cells: ['sollen (no ¨!)', 'sollte', 'solltest', 'sollten'], maskIndices: [1, 2, 3], speakText: 'Du solltest zum Arzt gehen.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-37-c1',
        title: 'Direct Request vs. Polite Konjunktiv II',
        items: [
          { spans: [{ text: 'Kannst', role: 'verb', tag: 'direct' }, { text: ' du mir helfen?' }], rawDe: 'Kannst du mir helfen?', en: 'Can you help me?' },
          { spans: [{ text: 'Könntest', role: 'verb', tag: 'polite!' }, { text: ' du mir helfen?' }], rawDe: 'Könntest du mir helfen?', en: 'Could you help me?' },
        ],
        deltaExplanation: 'Simply adding the umlaut (`kannst → könntest`, `haben → hätte`) immediately softens any request.',
      },
      {
        id: 'ch-37-c2',
        title: 'Real Condition (`wenn` + Präsens) vs. Unreal (`wenn` + K.II)',
        items: [
          { spans: [{ text: 'Wenn ich Zeit ' }, { text: 'habe', role: 'object', tag: 'real' }, { text: ', komme ich.' }], rawDe: 'Wenn ich Zeit habe, komme ich.', en: 'If I have time, I will come.' },
          { spans: [{ text: 'Wenn ich Zeit ' }, { text: 'hätte', role: 'verb', tag: 'unreal' }, { text: ', ' }, { text: 'würde', role: 'verb', tag: 'K.II' }, { text: ' ich kommen.' }], rawDe: 'Wenn ich Zeit hätte, würde ich kommen.', en: 'If I had time, I would come (but I don\'t).' },
        ],
        deltaExplanation: 'Real possibilities keep Präsens; hypothetical situations shift **both** clauses into Konjunktiv II.',
      },
    ],
    achtungTips: [
      {
        id: 'ch-37-a1',
        title: 'NEVER Put `würde` Together With `wäre`, `hätte`, or Modals!',
        wrong: '*Wenn ich Zeit **würde haben**, **würde ich sein** glücklich.*',
        right: 'Wenn ich Zeit **`hätte`**, **`wäre`** ich glücklich.',
        explanation: 'Never write `*würde sein*` or `*würde haben*` — always use crisp **`wäre`** and **`hätte`** directly!',
        ruleTag: 'Avoid würde-stacking',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-37-a2',
        title: '`sollte` and `wollte` Have NO Umlaut!',
        wrong: '*Du **sölltest** mehr schlafen.*',
        right: 'Du **`solltest`** mehr schlafen.',
        explanation: 'Only `könnte, müsste, dürfte, möchte` get umlauts. `sollte` and `wollte` stay umlaut-free (same spelling as Präteritum!).',
        ruleTag: 'Umlaut Rule',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-37-ex1',
        title: 'Konjunktiv II in the Past (Regrets!)',
        summary: '`hätte / wäre` + `Partizip II` = "would have / had".',
        details: '*Wenn ich früher gelernt **hätte**, **wäre** ich nicht durchgefallen.* ("If I had studied earlier, I wouldn\'t have failed.")',
      },
      {
        id: 'ch-37-ex2',
        title: 'Omitting `wenn` (V1 Conditional)',
        summary: '*`Hätte` ich mehr Geld, würde ich ein Haus kaufen.*',
        details: 'Dropping `wenn` pulls the verb to Position 1 — identical word order to a yes/no question!',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Use directly: **`wäre, hätte, würde, könnte, müsste, dürfte, sollte, möchte`**.',
        'All other verbs: **`würde + Infinitiv`** (*Ich würde gern kommen*).',
        'No umlaut on **`sollte`** and **`wollte`**!',
      ],
      patterns: ['`Wenn ... hätte/wäre, würde ... Infinitiv.`', 'Advice: `Du solltest...` / `An deiner Stelle würde ich...`'],
      exceptions: ['Past K.II: `hätte/wäre + Partizip II` (*Ich hätte das gewusst*)', 'Dropped `wenn`: `Hätte ich Zeit, ...`'],
      keyExamples: [
        { de: 'Könnten Sie das bitte wiederholen?', en: 'Could you please repeat that?' },
        { de: 'Wenn das Wetter besser wäre, würden wir grillen.', en: 'If the weather were better, we would barbecue.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-11', relation: 'prerequisite', note: 'Modal verbs' },
      { id: 'ch-19', relation: 'prerequisite', note: 'Präteritum stems (war→wäre, hatte→hätte)' },
      { id: 'ch-13', relation: 'related', note: 'Softening commands with Könnten Sie...?' },
    ],
    quickPractice: [
      { id: 'ch-37-qp1', type: 'mcq', prompt: 'Choose the natural polite order: "I would like a tea."', options: ['Ich hätte gern einen Tee.', 'Ich würde einen Tee haben.', 'Ich hatte gern einen Tee.', 'Ich habe gern einen Tee.'], answer: 'Ich hätte gern einen Tee.', explanation: 'For `haben`, always use true Konjunktiv II **`hätte`** (not *würde haben*).' },
      { id: 'ch-37-qp2', type: 'mcq', prompt: 'Give friendly advice: "You should drink more water."', options: ['Du solltest mehr Wasser trinken.', 'Du sölltest mehr Wasser trinken.', 'Du würdest mehr Wasser trinken.', 'Du musstest mehr Wasser trinken.'], answer: 'Du solltest mehr Wasser trinken.', explanation: '`sollen` in Konjunktiv II has **no umlaut**: **`solltest`**.' },
      { id: 'ch-37-qp3', type: 'cloze', prompt: 'Complete with Konjunktiv II of `sein`:', sentenceBefore: 'Wenn ich du', sentenceAfter: ', würde ich sofort zusagen.', answer: 'wäre', acceptedAnswers: ['wäre', 'waere'], hint: 'war → ...', explanation: '`sein` in Konjunktiv II: **`wäre`** (`Wenn ich du wäre` = If I were you).' },
      { id: 'ch-37-qp4', type: 'word-order', prompt: 'Arrange: "Could you please open the window?"', words: ['das', 'Sie', 'öffnen?', 'Fenster', 'bitte', 'Könnten'], correctOrder: ['Könnten', 'Sie', 'bitte', 'das', 'Fenster', 'öffnen?'], explanation: 'V1 `Könnten` + `Sie` + `bitte` + `das Fenster` + `öffnen?`.' },
    ],
    masteryTest: [
      { id: 'ch-37-m1', type: 'mcq', subtopic: 'k2-core', difficulty: 1, ruleName: 'wäre (sein)', prompt: 'Complete: "Ich ___ jetzt wirklich gern im Urlaub!" (`sein`)', options: ['wäre', 'würde sein', 'war', 'bin'], answer: 'wäre', explanation: 'Always use **`wäre`** directly instead of `*würde sein*`.', mistakeType: 'Grammar', itemLabel: 'ch-37 · wäre' },
      { id: 'ch-37-m2', type: 'mcq', subtopic: 'k2-core', difficulty: 1, ruleName: 'hätte (haben)', prompt: 'Complete: "Wenn ich ein Auto ___, würde ich ans Meer fahren."', options: ['hätte', 'hatte', 'habe', 'würde haben'], answer: 'hätte', explanation: 'Unreal condition with `haben` → **`hätte`**.', mistakeType: 'Grammar', itemLabel: 'ch-37 · hätte' },
      { id: 'ch-37-m3', type: 'mcq', subtopic: 'k2-polite', difficulty: 1, ruleName: 'Polite könnten', prompt: 'Which request sounds MOST polite to a stranger?', options: ['Könnten Sie mir kurz helfen?', 'Hilf mir mal!', 'Kannst du mir helfen?', 'Helfen Sie sofort!'], answer: 'Könnten Sie mir kurz helfen?', explanation: 'Konjunktiv II **`Könnten Sie...`** is the gold standard for polite requests.', mistakeType: 'Meaning', itemLabel: 'ch-37 · polite Könnten Sie' },
      { id: 'ch-37-m4', type: 'mcq', subtopic: 'k2-modals', difficulty: 2, ruleName: 'sollte (no umlaut)', prompt: 'Complete: "Du ___ nicht so spät Kaffee trinken." (advice)', options: ['solltest', 'sölltest', 'müsstest', 'dürfest'], answer: 'solltest', explanation: '`sollen` takes **NO umlaut** in Konjunktiv II: **`solltest`**.', mistakeType: 'Spelling', itemLabel: 'ch-37 · solltest (no umlaut)' },
      { id: 'ch-37-m5', type: 'conjugation', subtopic: 'k2-core', difficulty: 2, ruleName: 'würde conjugation', infinitive: 'werden (K.II)', subjectCue: 'wir', prompt: 'Type the Konjunktiv II form of `werden` for **`wir`**:', sentenceBefore: 'Wir', sentenceAfter: 'gern mitkommen.', answer: 'würden', acceptedAnswers: ['würden', 'wuerden'], hint: 'w + ü + rden', explanation: '`werden` in Konjunktiv II (`wir`) = **`würden`**.', mistakeType: 'Spelling', itemLabel: 'ch-37 · wir würden' },
      { id: 'ch-37-m6', type: 'mcq', subtopic: 'k2-wuerde', difficulty: 2, ruleName: 'würde + Infinitiv', prompt: 'Complete: "An deiner Stelle ___ ich den Job annehmen."', options: ['würde', 'werde', 'wäre', 'hätte'], answer: 'würde', explanation: '`An deiner Stelle` (in your shoes) pairs with **`würde + Infinitiv`**.', mistakeType: 'Grammar', itemLabel: 'ch-37 · An deiner Stelle würde ich' },
      { id: 'ch-37-m7', type: 'mcq', subtopic: 'k2-past', difficulty: 3, ruleName: 'Past K.II regret', prompt: 'Complete (past regret): "Wenn ich das gewusst hätte, ___ ich zu Hause geblieben."', options: ['wäre', 'hätte', 'würde', 'war'], answer: 'wäre', explanation: '`bleiben` forms Perfekt with `sein`, so past K.II uses **`wäre ... geblieben`**!', mistakeType: 'Grammar', itemLabel: 'ch-37 · wäre geblieben' },
      { id: 'ch-37-m8', type: 'error-correction', subtopic: 'k2-core', difficulty: 2, ruleName: 'Avoid würde haben', instruction: 'Replace the awkward helper phrase:', sourceSentence: 'Ich würde gern mehr Zeit haben.', prompt: 'Rewrite more naturally (1 verb): „Ich würde gern mehr Zeit haben.“', answer: 'Ich hätte gern mehr Zeit.', acceptedAnswers: ['Ich hätte gern mehr Zeit'], explanation: 'Always prefer **`hätte`** over `würde ... haben`.', mistakeType: 'Grammar', itemLabel: 'ch-37 · hätte vs. würde haben' },
      { id: 'ch-37-m9', type: 'word-order', subtopic: 'k2-hypothetical', difficulty: 2, ruleName: 'Fronted wenn K.II', prompt: 'Arrange: "If I had time, I would visit you."', words: ['ich', 'besuchen.', 'Wenn', 'hätte,', 'Zeit', 'dich', 'ich', 'würde'], correctOrder: ['Wenn', 'ich', 'Zeit', 'hätte,', 'würde', 'ich', 'dich', 'besuchen.'], answer: 'Wenn ich Zeit hätte, würde ich dich besuchen.', explanation: 'Verb-comma-verb: `..., hätte, würde ich dich besuchen.`', mistakeType: 'Satzbau', itemLabel: 'ch-37 · hätte, würde ich' },
      { id: 'ch-37-m10', type: 'mcq', subtopic: 'k2-omitted-wenn', difficulty: 3, ruleName: 'Omitted wenn (V1)', prompt: 'Which sentence equals "Wenn ich reich wäre, würde ich reisen."?', options: ['Wäre ich reich, würde ich reisen.', 'Ich wäre reich, würde ich reisen.', 'Reich wäre ich, ich würde reisen.', 'Bin ich reich, würde ich reisen.'], answer: 'Wäre ich reich, würde ich reisen.', explanation: 'Drop `wenn` and move **`Wäre`** to Position 1.', mistakeType: 'Satzbau', itemLabel: 'ch-37 · Wäre ich reich...' },
    ],
  },
];
