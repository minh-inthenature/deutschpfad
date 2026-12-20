import type { GrammarChapter } from '../../types/grammar';

export const CHAPTERS_A2_EXTRA_2: GrammarChapter[] = [
  // ===================== CH-34: SUBORDINATE CLAUSES II (als, wenn, ob, INDIRECT Qs) =====================
  {
    id: 'ch-34',
    orderIndex: 29,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    level: 'A2',
    readingMinutes: 6,
    title: 'Subordinate Clauses II: als, wenn, ob & Indirect Questions',
    germanTitle: 'Nebensätze II: als / wenn / ob & indirekte Fragen',
    summary:
      'Contrast **one-time past `als`** with **present/repeated `wenn`**, and turn direct questions into polite **indirect questions** with **`ob`** and W-words.',
    learningObjective:
      'Choose accurately between `als` and `wenn`, and embed yes/no or W-questions inside polite indirect statements with verb-final order.',
    quickRule:
      '**`als`** = **one single event in the past** (*Als ich Kind war...*). **`wenn`** = **present, future, conditional "if", OR repeated past** (*Immer wenn ich ihn sah...*). Use **`ob`** ("whether/if") for indirect yes/no questions — NEVER `wenn`!',
    intuition: [
      'English uses **"if"** for *both* conditions (*If it rains*) and indirect questions (*I don\'t know if he comes*) — and **"when"** for *both* single past and repeated events! German splits them cleanly into **three** words: **`als`** (1× past), **`wenn`** (if / anytime / repeated), and **`ob`** (whether = embedded yes/no question).',
    ],
    formulaBox: {
      title: 'Choosing `als`, `wenn`, or `ob`',
      tokens: [
        { label: 'als (1× PAST)', role: 'verb', subLabel: 'Als ich 18 war...' },
        { label: 'wenn (if / N×)', role: 'object', subLabel: 'Immer wenn...' },
        { label: 'ob (whether?)', role: 'connector', subLabel: 'Ich weiß nicht, ob...' },
        { label: 'Verb → END', role: 'clause', subLabel: 'All 3 are Nebensätze!' },
      ],
      exampleDe: 'Ich weiß nicht, ob sie kommt, wenn es regnet.',
      exampleEn: 'I do not know whether she is coming if it rains.',
    },
    sections: [
      {
        id: 'ch-34-s1',
        heading: 'Forming Indirect Questions (`Indirekte Fragen`)',
        paragraphs: [
          'Soften blunt questions with phrases like *Können Sie mir sagen, ...?* / *Ich möchte wissen, ...* / *Ich habe keine Ahnung, ...*:',
        ],
        bullets: [
          '**From a W-question:** Keep the **W-word** (`wann, wo, wie, warum`) and push the **conjugated verb to the end**: *Wo wohnt er?* → *Weißt du, **wo** er **wohnt**?*',
          '**From a Yes/No question:** Insert **`ob`** ("whether") and push the **conjugated verb to the end**: *Kommt er morgen?* → *Ich frage mich, **ob** er morgen **kommt**.*',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-34-t1',
        title: '`als` vs. `wenn` vs. `ob` Decision Matrix',
        headers: ['Word', 'When to Use', 'Example'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['als', '1× completed event in the past', 'Als ich nach Berlin zog, war ich 20.'], maskIndices: [0], speakText: 'Als ich nach Berlin zog, war ich zwanzig.' },
          { cells: ['wenn', 'Present/future "when/if" OR repeated past (`immer wenn`)', 'Immer wenn ich Zeit habe, lese ich.'], maskIndices: [0], speakText: 'Immer wenn ich Zeit habe, lese ich.' },
          { cells: ['ob', 'Indirect yes/no question ("whether")', 'Ich weiß nicht, ob der Zug pünktlich ist.'], maskIndices: [0], speakText: 'Ich weiß nicht, ob der Zug pünktlich ist.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-34-c1',
        title: 'Direct Question vs. Polite Indirect Question',
        items: [
          { spans: [{ text: 'Fährt', role: 'verb', tag: 'V1' }, { text: ' der Bus um 8 Uhr ab?' }], rawDe: 'Fährt der Bus um 8 Uhr ab?', en: 'Does the bus leave at 8 o\'clock?' },
          { spans: [{ text: 'Können Sie mir sagen, ' }, { text: 'ob', role: 'connector', tag: 'whether' }, { text: ' der Bus um 8 Uhr ' }, { text: 'abfährt', role: 'verb', tag: 'rejoined END' }, { text: '?' }], rawDe: 'Können Sie mir sagen, ob der Bus um 8 Uhr abfährt?', en: 'Can you tell me whether the bus leaves at 8 o\'clock?' },
        ],
        deltaExplanation: 'Notice the separable prefix **`ab-`** rejoins `fährt` at the very end (`abfährt`)! Also, the `?` stays if the *main* clause is a question (*Können Sie...?*), or becomes `.` if it is a statement (*Ich weiß nicht, ob...*).',
      },
    ],
    achtungTips: [
      {
        id: 'ch-34-a1',
        title: 'NEVER Translate "I don\'t know if..." With `wenn`!',
        wrong: '*Ich weiß nicht, **wenn** er kommt.*',
        right: 'Ich weiß nicht, **`ob`** er kommt.',
        explanation: 'Whenever English "if" can be swapped with **"whether"**, German strictly demands **`ob`**.',
        ruleTag: 'ob vs. wenn',
        learnerFocus: 'EN',
      },
      {
        id: 'ch-34-a2',
        title: 'Repeated Past Takes `wenn`, NOT `als`!',
        wrong: '*Immer **als** ich ihn besuchte, kochte er.*',
        right: '**Immer `wenn`** ich ihn besuchte, kochte er.',
        explanation: 'If you see **`immer` / `jedes Mal`** ("whenever"), it happened multiple times → always **`wenn`**!',
        ruleTag: 'als vs. wenn',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-34-ex1',
        title: '`als` for Long Single Periods (Childhood, Year Abroad)',
        summary: '`Als ich ein Kind war...`, `Als ich in Berlin wohnte...`.',
        details: 'Even though childhood lasts years, it is viewed as **one single continuous period** in the past — so it uses **`als`**, not `wenn`.',
      },
    ],
    revisionSummary: {
      coreRules: [
        '**`als`** = 1× past event or single past life period (*Als ich 10 war*).',
        '**`wenn`** = present/future ("when/if") OR repeated past (*immer wenn*).',
        '**`ob`** = indirect yes/no question ("whether"), never `wenn`!',
        'Indirect W-questions: `Main, W-word + Subject + ... + Verb.`',
      ],
      patterns: ['`Weißt du, ob er heute arbeitet?`', '`Können Sie mir sagen, wie viel das kostet?`'],
      exceptions: ['Punctuation follows the **main** clause (`?` vs `.`)', 'Separable verbs rejoin at the end (*abfährt*)'],
      keyExamples: [
        { de: 'Als wir in Wien ankamen, regnete es stark.', en: 'When we arrived in Vienna, it was raining hard.' },
        { de: 'Ich frage mich, wann der Film beginnt.', en: 'I wonder when the movie starts.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-21', relation: 'prerequisite', note: 'Subordinate clauses I (weil, dass, wenn, obwohl)' },
      { id: 'ch-05', relation: 'prerequisite', note: 'Direct W- & Yes/No questions' },
      { id: 'ch-38', relation: 'next', note: 'nachdem & bevor with Plusquamperfekt' },
    ],
    quickPractice: [
      { id: 'ch-34-qp1', type: 'mcq', prompt: 'Complete: "___ ich ein Kind war, hatten wir einen Hund."', options: ['Als', 'Wenn', 'Ob', 'Wann'], answer: 'Als', explanation: 'Childhood is one single past period → **`Als`**.' },
      { id: 'ch-34-qp2', type: 'mcq', prompt: 'Complete: "Ich weiß nicht, ___ er morgen Zeit hat."', options: ['ob', 'wenn', 'als', 'dass'], answer: 'ob', explanation: 'Indirect yes/no question ("whether") → **`ob`**.' },
      { id: 'ch-34-qp3', type: 'word-order', prompt: 'Arrange: "Do you know where Anna lives?"', words: ['wohnt?', 'du,', 'wo', 'Anna', 'Weißt'], correctOrder: ['Weißt', 'du,', 'wo', 'Anna', 'wohnt?'], explanation: 'Main clause + comma + `wo` + `Anna` + `wohnt?`.' },
      { id: 'ch-34-qp4', type: 'mcq', prompt: 'Complete: "Immer ___ ich Kaffee trinke, fühle ich mich wach."', options: ['wenn', 'als', 'ob', 'wann'], answer: 'wenn', explanation: 'Repeated event (`Immer...`) → **`wenn`**.' },
    ],
    masteryTest: [
      { id: 'ch-34-m1', type: 'mcq', subtopic: 'als-wenn', difficulty: 1, ruleName: 'als = 1x past', prompt: 'Complete: "___ wir letztes Jahr in Berlin waren, war es kalt."', options: ['Als', 'Wenn', 'Ob', 'Wann'], answer: 'Als', explanation: 'One single past trip → **`Als`**.', mistakeType: 'Grammar', itemLabel: 'ch-34 · Als (1x past)' },
      { id: 'ch-34-m2', type: 'mcq', subtopic: 'ob-vs-wenn', difficulty: 1, ruleName: 'ob = whether', prompt: 'Complete: "Können Sie mir sagen, ___ der Zug pünktlich kommt?"', options: ['ob', 'wenn', 'als', 'dass'], answer: 'ob', explanation: 'Embedded yes/no question ("whether") → **`ob`**.', mistakeType: 'Grammar', itemLabel: 'ch-34 · ob (whether)' },
      { id: 'ch-34-m3', type: 'mcq', subtopic: 'als-wenn', difficulty: 1, ruleName: 'immer wenn = repeated', prompt: 'Complete: "Früher, immer ___ es schneite, bauten wir einen Schneemann."', options: ['wenn', 'als', 'ob', 'wann'], answer: 'wenn', explanation: 'Repeated past (`immer` = whenever) requires **`wenn`**, NOT `als`.', mistakeType: 'Grammar', itemLabel: 'ch-34 · immer wenn' },
      { id: 'ch-34-m4', type: 'transformation', subtopic: 'indirect-w', difficulty: 2, ruleName: 'Indirect W-question', instruction: 'Turn into an indirect question starting with "Weißt du,"', sourceSentence: 'Wann fängt das Konzert an?', prompt: 'Rewrite politely: „Weißt du, ...“ (`Wann fängt das Konzert an?`)', answer: 'Weißt du, wann das Konzert anfängt?', acceptedAnswers: ['Weißt du, wann das Konzert anfängt'], explanation: 'Keep `wann`, move subject before verb, and rejoin separable **`anfängt`** at the end!', mistakeType: 'Satzbau', itemLabel: 'ch-34 · wann das Konzert anfängt' },
      { id: 'ch-34-m5', type: 'mcq', subtopic: 'wann-vs-wenn', difficulty: 2, ruleName: 'wann (question) vs. wenn', prompt: 'Complete: "Sag mir bitte, ___ wir uns treffen!"', options: ['wann', 'wenn', 'als', 'ob'], answer: 'wann', explanation: 'Indirect question asking for a **time** keeps **`wann`**!', mistakeType: 'Meaning', itemLabel: 'ch-34 · indirect wann' },
      { id: 'ch-34-m6', type: 'mcq', subtopic: 'als-wenn', difficulty: 2, ruleName: 'Verb, Verb fronting', prompt: 'Complete: "Als ich nach Hause kam, ___ das Telefon."', options: ['klingelte', 'es klingelte', 'klingelt', 'das Telefon klingelte'], answer: 'klingelte', explanation: 'Fronted `Als`-clause fills Slot 1, so the main verb **`klingelte`** sits right after the comma!', mistakeType: 'Satzbau', itemLabel: 'ch-34 · Verb, Verb after als' },
      { id: 'ch-34-m7', type: 'cloze', subtopic: 'ob-vs-wenn', difficulty: 1, ruleName: 'ob insertion', prompt: 'Insert the connector meaning "whether":', sentenceBefore: 'Ich bin nicht sicher,', sentenceAfter: 'das Geschäft noch offen ist.', answer: 'ob', acceptedAnswers: ['ob'], hint: 'not wenn!', explanation: 'Use **`ob`** for embedded yes/no uncertainty.', mistakeType: 'Grammar', itemLabel: 'ch-34 · ob clause' },
      { id: 'ch-34-m8', type: 'word-order', subtopic: 'indirect-ob', difficulty: 2, ruleName: 'Indirect ob order', prompt: 'Arrange: "I ask myself whether he understood it."', words: ['hat.', 'ob', 'Ich', 'er', 'verstanden', 'mich,', 'es', 'frage'], correctOrder: ['Ich', 'frage', 'mich,', 'ob', 'er', 'es', 'verstanden', 'hat.'], answer: 'Ich frage mich, ob er es verstanden hat.', explanation: 'Conjugated **`hat.`** stands dead last after `verstanden`.', mistakeType: 'Satzbau', itemLabel: 'ch-34 · ob er es verstanden hat' },
      { id: 'ch-34-m9', type: 'error-correction', subtopic: 'ob-vs-wenn', difficulty: 2, ruleName: 'Fix wenn → ob', instruction: 'Correct the conjunction:', sourceSentence: 'Ich möchte wissen, wenn du Zeit hast.', prompt: 'Fix: „Ich möchte wissen, wenn du Zeit hast.“', answer: 'Ich möchte wissen, ob du Zeit hast.', acceptedAnswers: ['Ich möchte wissen, ob du Zeit hast'], explanation: 'Replace `wenn` with **`ob`** inside an indirect yes/no question.', mistakeType: 'Grammar', itemLabel: 'ch-34 · wenn → ob fix' },
      { id: 'ch-34-m10', type: 'reasoning', subtopic: 'punctuation', difficulty: 3, ruleName: 'Main clause punctuation', prompt: 'Why does „Ich weiß nicht, ob er kommt.“ end with a period instead of a question mark?', options: [
        'Because the main clause (Ich weiß nicht) is a statement',
        'Because ob clauses can never take a question mark',
        'Because kommt is at the end',
        'Because it uses present tense',
      ], answer: 'Because the main clause (Ich weiß nicht) is a statement', explanation: 'End punctuation always matches the **main clause**: *Ich weiß nicht, ob er kommt**.*** vs. *Weißt du, ob er kommt**?***', mistakeType: 'Spelling', itemLabel: 'ch-34 · indirect punctuation' },
    ],
  },

  // ===================== CH-35: VERBS WITH FIXED PREPOSITIONS & PRONOMINAL ADVERBS =====================
  {
    id: 'ch-35',
    orderIndex: 30,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    level: 'A2',
    readingMinutes: 7,
    title: 'Verbs with Fixed Prepositions & Pronominal Adverbs',
    germanTitle: 'Verben mit Präpositionen & da-/wo-Wörter',
    summary:
      'Master essential verb + preposition pairings (`warten auf, denken an, träumen von, sprechen über`) and form **`da(r)-`** / **`wo(r)-`** pronominal adverbs (`damit, darauf, worüber`).',
    learningObjective:
      'Pair common German verbs with their required preposition + case, and distinguish **things (`da-/wo-`)** from **people (`prep + pronoun/wem/wen`)**.',
    quickRule:
      'Always learn verb + preposition + case as **one unit** (*warten auf + Akk.*). When referring to a **THING or IDEA**, fuse **`da(r)-` + prep** (*darauf*) and ask with **`wo(r)-` + prep** (*Worauf?*). For a **PERSON**, keep **`prep + pronoun`** (*auf ihn* / *Auf wen?*).',
    intuition: [
      'Why does German insert **`-r-`** in `da**r**auf`, `da**r**über`, `wo**r**an`? Purely for smooth pronunciation when the preposition starts with a **vowel** (`an, auf, in, über, um, unter`). Before consonants, just write `damit, davon, dafür, wofür`.',
      '**Big meaning shift:** *sich freuen **auf*** (+ Akk) = look forward to (**future**!). *sich freuen **über*** (+ Akk) = be happy about (**present/past**!).',
    ],
    formulaBox: {
      title: 'People vs. Things With Prepositional Verbs',
      tokens: [
        { label: 'PERSON → prep + pronoun', role: 'object', subLabel: 'auf ihn / Auf wen?' },
        { label: '|', role: 'neutral' },
        { label: 'THING → da(r) + prep', role: 'prep', subLabel: 'darauf / Worauf?' },
        { label: '|', role: 'neutral' },
        { label: 'Vowel rule: + -r-', role: 'ending', subLabel: 'an, auf, über, um' },
      ],
      exampleDe: 'Worauf wartest du? — Auf den Bus! Ich warte schon lange darauf.',
      exampleEn: 'What are you waiting for? — For the bus! I have been waiting for it a long time.',
    },
    sections: [
      {
        id: 'ch-35-s1',
        heading: 'Also Used as Bridges to `dass`- and `zu`-Clauses!',
        paragraphs: [
          'In A2/B1 German, **`da(r)-`** words act as **placeholders** pointing forward to a whole `dass`- or `zu`-clause: *Ich freue mich **darauf**, dass du kommst.* · *Ich danke dir **dafür**, mir zu helfen.*',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-35-t1',
        title: 'Must-Know Verb + Preposition Pairs (A2–B1)',
        subtitle: 'Toggle Hide Endings to drill the preposition and case.',
        headers: ['Verb + Prep.', 'Case', 'Meaning', 'da-/wo- Word'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['warten auf', 'Akk.', 'to wait for', 'darauf / worauf'], maskIndices: [0, 3], speakText: 'Ich warte auf den Zug.' },
          { cells: ['sich freuen auf', 'Akk.', 'look forward to (future)', 'darauf / worauf'], maskIndices: [0, 3], speakText: 'Ich freue mich auf den Urlaub.' },
          { cells: ['sich freuen über', 'Akk.', 'be happy about (now/past)', 'darüber / worüber'], maskIndices: [0, 3], speakText: 'Ich freue mich über das Geschenk.' },
          { cells: ['denken an', 'Akk.', 'to think of/about', 'daran / woran'], maskIndices: [0, 3], speakText: 'Ich denke oft an dich.' },
          { cells: ['sich interessieren für', 'Akk.', 'be interested in', 'dafür / wofür'], maskIndices: [0, 3], speakText: 'Er interessiert sich für Musik.' },
          { cells: ['sprechen über', 'Akk.', 'to talk about (topic)', 'darüber / worüber'], maskIndices: [0, 3], speakText: 'Wir sprechen über den Film.' },
          { cells: ['sprechen mit', 'Dat.', 'to speak with (person)', '— (mit wem?)'], maskIndices: [0], speakText: 'Ich spreche mit dem Lehrer.' },
          { cells: ['träumen von', 'Dat.', 'to dream of', 'davon / wovon'], maskIndices: [0, 3], speakText: 'Sie träumt von einer Reise.' },
          { cells: ['angst haben vor', 'Dat.', 'be afraid of', 'davor / wovor'], maskIndices: [0, 3], speakText: 'Er hat Angst vor Spinnen.' },
          { cells: ['danken für', 'Akk.', 'to thank for', 'dafür / wofür'], maskIndices: [0, 3], speakText: 'Ich danke dir für deine Hilfe.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-35-c1',
        title: '`sich freuen auf` (Future) vs. `sich freuen über` (Present/Past)',
        items: [
          { spans: [{ text: 'Ich freue mich ' }, { text: 'auf', role: 'prep', tag: 'future!' }, { text: ' den Urlaub.' }], rawDe: 'Ich freue mich auf den Urlaub.', en: 'I am looking forward to the vacation (upcoming).' },
          { spans: [{ text: 'Ich freue mich ' }, { text: 'über', role: 'prep', tag: 'received!' }, { text: ' das Geschenk.' }], rawDe: 'Ich freue mich über das Geschenk.', en: 'I am happy about the gift (already got it).' },
        ],
        deltaExplanation: 'Both take **Akkusativ**. Pick **`auf`** for anticipation of the future; **`über`** for joy about something happening now or already happened.',
      },
      {
        id: 'ch-35-c2',
        title: 'Person (`auf ihn`) vs. Thing (`darauf`)',
        items: [
          { spans: [{ text: 'Wartest du auf Paul? — Ja, ich warte ' }, { text: 'auf ihn', role: 'object', tag: 'person' }, { text: '.' }], rawDe: 'Wartest du auf Paul? — Ja, ich warte auf ihn.', en: 'Are you waiting for Paul? — Yes, for him.' },
          { spans: [{ text: 'Wartest du auf den Bus? — Ja, ich warte ' }, { text: 'darauf', role: 'prep', tag: 'thing' }, { text: '.' }], rawDe: 'Wartest du auf den Bus? — Ja, ich warte darauf.', en: 'Are you waiting for the bus? — Yes, for it.' },
        ],
        deltaExplanation: 'Never say `*ich warte auf es*` for a thing — always fuse into **`darauf`**! And never say `*ich warte darauf*` for a person!',
      },
    ],
    achtungTips: [
      {
        id: 'ch-35-a1',
        title: 'Never Use `da-` / `wo-` For People!',
        wrong: '*Worauf wartest du? — Auf meine Mutter.* / *Ich denke daran (an Anna).*',
        right: '**`Auf wen`** wartest du? — Auf meine Mutter. · Ich denke **`an sie`**.',
        explanation: '`da(r)-` and `wo(r)-` work **exclusively for things, situations, and clauses** — never humans!',
        ruleTag: 'People vs. Things',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-35-a2',
        title: 'Do NOT Translate English Prepositions Literally!',
        wrong: '*Ich warte **für** dich.* / *Er interessiert sich **in** Sport.*',
        right: 'Ich warte **`auf`** dich. · Er interessiert sich **`für`** Sport.',
        explanation: 'German prepositions follow the **German verb** — memorize the pair as one chunk.',
        ruleTag: 'Fixed Preps',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-35-ex1',
        title: 'Some Prepositions Do NOT Form `da-` Compounds Easily',
        summary: '`ohne, seit, während, trotz` rarely use `da-`/`wo-`.',
        details: 'Say *ohne es* (not *daohne*). Common `da-` forms are `dafür, dagegen, damit, danach, daran, darauf, daraus, dabei, dadurch, davon, davor, dazu, darüber, darunter`.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Learn `verb + preposition + case` together (`warten auf + Akk`, `träumen von + Dat`).',
        'Things/ideas: **`da(r)-` + prep** (`darauf, damit`); questions: **`wo(r)-` + prep** (`worauf, womit`).',
        'People: **`prep + pronoun`** (`auf ihn, mit ihr`) and **`prep + wen/wem`** (`Auf wen?`).',
      ],
      patterns: ['`sich freuen auf` (future) vs. `sich freuen über` (now/past)', '`da-` placeholder before `dass`: *Ich warte darauf, dass...*'],
      exceptions: ['Insert **`-r-`** before vowels: `da-r-an, da-r-auf, da-r-über, wo-r-an`'],
      keyExamples: [
        { de: 'Wofür interessierst du dich? — Für Geschichte.', en: 'What are you interested in? — History.' },
        { de: 'Ich freue mich schon sehr darauf, dich wiederzusehen.', en: 'I am already really looking forward to seeing you again.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-14', relation: 'prerequisite', note: 'Prepositions & cases' },
      { id: 'ch-22', relation: 'prerequisite', note: 'Reflexive verbs' },
      { id: 'ch-27', relation: 'related', note: 'da- placeholders before zu-infinitives' },
    ],
    quickPractice: [
      { id: 'ch-35-qp1', type: 'mcq', prompt: 'Complete: "Wir freuen uns schon ___ unseren Urlaub im Sommer."', options: ['auf', 'über', 'für', 'an'], answer: 'auf', explanation: 'Anticipating a **future** event → `sich freuen` **`auf`** (+ Akk.).' },
      { id: 'ch-35-qp2', type: 'mcq', prompt: 'Ask about a **thing**: "___ wartest du? — Auf den Zug."', options: ['Worauf', 'Auf wen', 'Wofür', 'Womit'], answer: 'Worauf', explanation: '`der Zug` is a thing + vowel-initial `auf` → **`Worauf`**!' },
      { id: 'ch-35-qp3', type: 'cloze', prompt: 'Form the `da-` word for `für + das` (a thing):', sentenceBefore: 'Er interessiert sich sehr', sentenceAfter: '.', answer: 'dafür', acceptedAnswers: ['dafür', 'dafuer'], hint: 'da + für', explanation: '`für` starts with a consonant, so no `-r-`: **`dafür`**.' },
      { id: 'ch-35-qp4', type: 'mcq', prompt: 'Replace `meine Freundin` in "Ich denke oft an meine Freundin."', options: ['an sie', 'daran', 'auf sie', 'darüber'], answer: 'an sie', explanation: 'For a **person**, keep `prep + pronoun`: **`an sie`**.' },
    ],
    masteryTest: [
      { id: 'ch-35-m1', type: 'mcq', subtopic: 'fixed-prep', difficulty: 1, ruleName: 'warten auf', prompt: 'Complete: "Ich warte schon 20 Minuten ___ den Bus."', options: ['auf', 'für', 'über', 'an'], answer: 'auf', explanation: '`warten` ALWAYS takes **`auf`** + Akkusativ (never `für`).', mistakeType: 'Grammar', itemLabel: 'ch-35 · warten auf' },
      { id: 'ch-35-m2', type: 'mcq', subtopic: 'freuen-auf-ueber', difficulty: 1, ruleName: 'sich freuen über', prompt: 'Complete: "Danke! Ich freue mich sehr ___ die Blumen."', options: ['über', 'auf', 'von', 'mit'], answer: 'über', explanation: 'Already received present joy → **`sich freuen über`**.', mistakeType: 'Meaning', itemLabel: 'ch-35 · freuen über' },
      { id: 'ch-35-m3', type: 'mcq', subtopic: 'da-wo-thing', difficulty: 1, ruleName: 'wo- + r + vowel', prompt: 'Ask: "What are you talking about?" (`sprechen über`)', options: ['Worüber sprecht ihr?', 'Über wen sprecht ihr?', 'Woüber sprecht ihr?', 'Wovon sprecht ihr?'], answer: 'Worüber sprecht ihr?', explanation: '`über` starts with vowel `ü` → insert `-r-`: **`Worüber`**.', mistakeType: 'Spelling', itemLabel: 'ch-35 · Worüber' },
      { id: 'ch-35-m4', type: 'mcq', subtopic: 'people-vs-things', difficulty: 2, ruleName: 'Person = prep + pronoun', prompt: 'Answer for a person: "Denkst du oft an deinen Bruder?"', options: ['Ja, ich denke oft an ihn.', 'Ja, ich denke oft daran.', 'Ja, ich denke oft auf ihn.', 'Ja, ich denke oft ihm.'], answer: 'Ja, ich denke oft an ihn.', explanation: 'For a person (`deinen Bruder`), use **`an ihn`**, NEVER `daran`.', mistakeType: 'Case', itemLabel: 'ch-35 · an ihn (person)' },
      { id: 'ch-35-m5', type: 'cloze', subtopic: 'da-wo-thing', difficulty: 2, ruleName: 'da + r + auf', prompt: 'Write the pronominal adverb for `auf + das` (a thing):', sentenceBefore: 'Wir warten schon lange', answer: 'darauf', acceptedAnswers: ['darauf'], hint: 'da + r + auf', explanation: 'Vowel-initial `auf` adds `-r-`: **`darauf`**.', mistakeType: 'Spelling', itemLabel: 'ch-35 · darauf' },
      { id: 'ch-35-m6', type: 'mcq', subtopic: 'fixed-prep', difficulty: 2, ruleName: 'träumen von + Dat', prompt: 'Complete: "Er träumt ___ einer langen Reise."', options: ['von', 'über', 'auf', 'an'], answer: 'von', explanation: '`träumen` takes **`von` + Dativ** (`einer langen Reise`).', mistakeType: 'Grammar', itemLabel: 'ch-35 · träumen von' },
      { id: 'ch-35-m7', type: 'mcq', subtopic: 'fixed-prep', difficulty: 2, ruleName: 'Angst haben vor + Dat', prompt: 'Complete: "Viele Kinder haben Angst ___ großen Hunden."', options: ['vor', 'von', 'über', 'gegen'], answer: 'vor', explanation: '`Angst haben` always pairs with **`vor` + Dativ**.', mistakeType: 'Grammar', itemLabel: 'ch-35 · Angst vor' },
      { id: 'ch-35-m8', type: 'mcq', subtopic: 'da-placeholder', difficulty: 3, ruleName: 'da- before dass', prompt: 'Complete: "Ich bin ___ überzeugt, dass wir die Prüfung bestehen."', options: ['davon', 'daran', 'damit', 'dafür'], answer: 'davon', explanation: '`überzeugt sein von` + `dass`-clause uses the placeholder **`davon`**.', mistakeType: 'Grammar', itemLabel: 'ch-35 · davon überzeugt, dass' },
      { id: 'ch-35-m9', type: 'error-correction', subtopic: 'fixed-prep', difficulty: 2, ruleName: 'Fix interessieren für', instruction: 'Fix the preposition:', sourceSentence: 'Sie interessiert sich in deutsche Kunst.', prompt: 'Correct: „Sie interessiert sich in deutsche Kunst.“', answer: 'Sie interessiert sich für deutsche Kunst.', acceptedAnswers: ['Sie interessiert sich für deutsche Kunst'], explanation: '`sich interessieren` takes **`für` + Akkusativ**, not `in`.', mistakeType: 'Grammar', itemLabel: 'ch-35 · interessieren für' },
      { id: 'ch-35-m10', type: 'mcq', subtopic: 'people-vs-things', difficulty: 2, ruleName: 'Mit wem?', prompt: 'Ask: "Who are you talking with?"', options: ['Mit wem sprichst du?', 'Womit sprichst du?', 'Mit wen sprichst du?', 'Wobei sprichst du?'], answer: 'Mit wem sprichst du?', explanation: '`mit` requires **Dativ**; for a person ask **`Mit wem?`** (`Womit?` means "with what tool?").', mistakeType: 'Case', itemLabel: 'ch-35 · Mit wem?' },
    ],
  },
];
