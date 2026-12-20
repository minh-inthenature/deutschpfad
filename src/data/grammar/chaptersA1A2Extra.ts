import type { GrammarChapter } from '../../types/grammar';

export const CHAPTERS_A1_A2_EXTRA: GrammarChapter[] = [
  // ===================== CH-30: PLURAL FORMATION =====================
  {
    id: 'ch-30',
    orderIndex: 6,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    level: 'A1',
    readingMinutes: 5,
    title: 'Noun Plural Formation',
    germanTitle: 'Pluralbildung',
    summary:
      'Predict and memorize German\'s 5 plural endings (`-e`, `-en/-n`, `-er`, `-s`, and `-`/no ending) plus umlaut shifts (`ä, ö, ü`) and why **every** plural uses `die`.',
    learningObjective:
      'Recognize German\'s 5 plural patterns and choose the right plural article, ending, and verb agreement.',
    quickRule:
      'German has **no single "-s" plural rule** — every plural takes the definite article **`die`** (no indefinite article!). Learn the 5 endings together with noun gender cues, and **always** memorize a new noun as `article + Noun + plural`.',
    intuition: [
      'Even though plurals feel unpredictable at first, **gender + ending** solve ~80% of nouns right away! Feminine nouns love **`-(e)n`** (`die Lampe → Lampen`, `die Wohnung → Wohnungen`). Masculine/neuter nouns ending in `-er, -el, -en` stay **unchanged** (`der Lehrer → die Lehrer`). Loanwords take **`-s`** (`das Auto → die Autos`).',
      '**Vietnamese contrast:** Vietnamese leaves the noun unchanged and adds *những / các* (*những cuốn sách*). German changes the **noun ending** (and often adds an **umlaut**), switches the article to **`die`**, and conjugates the verb to **plural** (`-en`).',
    ],
    formulaBox: {
      title: 'The 5 German Plural Endings',
      tokens: [
        { label: '-e / ¨-e', role: 'subject', subLabel: 'Tische, Äpfel/Bäume' },
        { label: '-(e)n', role: 'object', subLabel: '90% fem. (Blumen)' },
        { label: '-er / ¨-er', role: 'verb', subLabel: 'neuter (Bücher)' },
        { label: '-s', role: 'prep', subLabel: 'loanwords (Autos)' },
        { label: '— / ¨', role: 'ending', subLabel: '-el/-er/-en (Lehrer)' },
      ],
      exampleDe: 'Die Bücher liegen auf den Tischen neben den Autos.',
      exampleEn: 'The books are lying on the tables next to the cars.',
    },
    sections: [
      {
        id: 'ch-30-s1',
        heading: 'High-Accuracy Shortcuts by Ending & Gender',
        paragraphs: [
          'Instead of guessing blindly, check the **last two letters** and **gender** of the noun:',
        ],
        bullets: [
          '**`-e` nouns (mostly masc./fem.):** almost always add **`-n`** (`die Lampe → Lampen`, `der Junge → Jungen`, `der Name → Namen`).',
          '**`-ung, -heit, -keit, -schaft, -tät, -tion` (fem.):** always add **`-en`** (`die Zeitung → Zeitungen`).',
          '**`-in` (female professions):** double the `n` and add **`-nen`** (`die Ärztin → Ärztinnen`).',
          '**`-er, -el, -en, -chen, -lein` (masc./neut.):** add **nothing** (`das Zimmer → die Zimmer`, `der Apfel → die Äpfel`).',
          '**Vowels `-a, -i, -o, -u` & English/French loanwords:** add **`-s`** (`das Kino → Kinos`, `das Hotel → Hotels`).',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-30-t1',
        title: 'All 5 Plural Groups With Examples',
        subtitle: 'Toggle Hide Endings to drill plural forms.',
        headers: ['Group', 'Rule / Cue', 'Singular', 'Plural'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['-(e)n', 'Most fem. & `-e` nouns', 'die Frau / die Tasche', 'die Frauen / die Taschen'], maskIndices: [3], speakText: 'die Frauen, die Taschen' },
          { cells: ['-in → -innen', 'Female roles', 'die Studentin', 'die Studentinnen'], maskIndices: [3], speakText: 'die Studentinnen' },
          { cells: ['-e / ¨-e', 'Many masc. & 1-syll. fem.', 'der Tisch / der Baum', 'die Tische / die Bäume'], maskIndices: [3], speakText: 'die Tische, die Bäume' },
          { cells: ['-er / ¨-er', 'Many neuter (adds ¨)', 'das Kind / das Haus', 'die Kinder / die Häuser'], maskIndices: [3], speakText: 'die Kinder, die Häuser' },
          { cells: ['-s', 'Loanwords, `-a/-i/-o/-u`', 'das Auto / das Café', 'die Autos / die Cafés'], maskIndices: [3], speakText: 'die Autos, die Cafés' },
          { cells: ['— / ¨', 'Masc./neut. `-er/-el/-en/-chen`', 'der Lehrer / der Apfel', 'die Lehrer / die Äpfel'], maskIndices: [3], speakText: 'die Lehrer, die Äpfel' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-30-c1',
        title: 'Feminine Singular `die` vs. Plural `die` (Check the Verb & Ending!)',
        items: [
          { spans: [{ text: 'Die Blume', role: 'article', tag: 'sg.' }, { text: ' ' }, { text: 'ist', role: 'verb', tag: 'sg.' }, { text: ' schön.' }], rawDe: 'Die Blume ist schön.', en: 'The flower is pretty.' },
          { spans: [{ text: 'Die Blumen', role: 'article', tag: 'pl.' }, { text: ' ' }, { text: 'sind', role: 'verb', tag: 'pl.' }, { text: ' schön.' }], rawDe: 'Die Blumen sind schön.', en: 'The flowers are pretty.' },
        ],
        deltaExplanation: 'Both use `die`, so rely on the **noun ending** (`-n`) and the **verb** (`ist` vs. `sind`).',
      },
    ],
    achtungTips: [
      {
        id: 'ch-30-a1',
        title: 'No `-s` on Normal German Nouns!',
        wrong: '*die Tisches, die Kinders, die Fraus*',
        right: '**`die Tische`**, **`die Kinder`**, **`die Frauen`**.',
        explanation: 'Adding English `-s` works only on loanwords and vowel-final nouns (`Autos, Kinos, Omas`).',
        ruleTag: 'Plural',
        learnerFocus: 'EN',
      },
      {
        id: 'ch-30-a2',
        title: 'Plural Has NO Indefinite Article!',
        wrong: '*Ich kaufe eine Äpfel.*',
        right: 'Ich kaufe **Äpfel** (or *viele/keine/die Äpfel*).',
        explanation: 'You can never say `ein/eine` before a plural noun. Leave the slot empty or use `keine / viele / einige`.',
        ruleTag: 'Articles',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-30-ex1',
        title: 'Singular-Only & Plural-Only Nouns',
        summary: '`die Leute` (people), `die Eltern` (parents), `die Möbel` (furniture) are always plural.',
        details: 'Uncountable mass nouns like `das Geld, die Zeit, der Zucker, das Wasser, die Milch` are normally singular (*Das Geld ist hier*, NOT *Die Gelder*). Meanwhile *die Leute* and *die Eltern* take **plural verbs** (*Die Eltern kommen*).',
      },
      {
        id: 'ch-30-ex2',
        title: 'Units of Measurement Stay Singular After Numbers!',
        summary: '*zwei Euro, drei Kilo, fünf Glas* (NOT *Euros, Kilos*!).',
        details: 'After numbers, masculine/neuter measurement units stay singular (`drei Euro`, `zwei Liter`, `vier Meter`). Feminine units ending in `-e` still become plural (`zwei Tassen`, `drei Flaschen`, `fünf Minuten`).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'All German plurals take definite **`die`** (and zero indefinite article).',
        '5 patterns: **`-(e)n`**, **`-e / ¨-e`**, **`-er / ¨-er`**, **`-s`**, **`— / ¨`**.',
        'Always verify **verb agreement** (`ist` vs. `sind`).',
      ],
      patterns: ['`-ung/-heit/-keit/-e` → `-(e)n`', '`-in` → `-innen`', '`-er/-el/-en/-chen` → `—` or `¨`', '`-a/-i/-o/-u` → `-s`'],
      exceptions: ['`das Haus → die Häuser`, `das Buch → die Bücher`', '`drei Euro / zwei Kilo` (stay sg.) vs. `drei Flaschen` (pl.)'],
      keyExamples: [
        { de: 'Die Ärztinnen arbeiten in zwei Hotels.', en: 'The female doctors work in two hotels.' },
        { de: 'Wir haben keine Kinder, aber zwei Hunde.', en: 'We have no children, but two dogs.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-06', relation: 'prerequisite', note: 'Grammatical gender & articles' },
      { id: 'ch-15', relation: 'next', note: 'Dativ plural extra -n rule' },
    ],
    quickPractice: [
      { id: 'ch-30-qp1', type: 'mcq', prompt: 'What is the plural of **`das Buch`**?', options: ['die Bücher', 'die Buchen', 'die Buchs', 'die Büche'], answer: 'die Bücher', explanation: 'Neuter 1-syllable `Buch` takes umlaut + `-er`: **`die Bücher`**.' },
      { id: 'ch-30-qp2', type: 'mcq', prompt: 'What is the plural of **`die Lehrerin`**?', options: ['die Lehrerinnen', 'die Lehrerins', 'die Lehrerin', 'die Lehreren'], answer: 'die Lehrerinnen', explanation: 'All feminine `-in` professions double `n`: **`-innen`**.' },
      { id: 'ch-30-qp3', type: 'cloze', prompt: 'Write the plural noun (no article) of `das Auto`:', sentenceBefore: 'Auf der Straße fahren viele', answer: 'Autos', acceptedAnswers: ['Autos'], hint: 'vowel ending', explanation: 'Words ending in `-o` take **`-s`**: `Autos`.' },
      { id: 'ch-30-qp4', type: 'mcq', prompt: 'Choose the correct phrase for "two euros":', options: ['zwei Euro', 'zwei Euros', 'zwei Euren', 'zwei Euroe'], answer: 'zwei Euro', explanation: 'Masc./neut. currencies & units stay singular after numbers: **`zwei Euro`**.' },
    ],
    masteryTest: [
      { id: 'ch-30-m1', type: 'mcq', subtopic: 'plural-er', difficulty: 1, ruleName: 'Umlaut + -er', prompt: 'What is the plural of **`das Haus`**?', options: ['die Häuser', 'die Hauses', 'die Hausen', 'die Häuse'], answer: 'die Häuser', explanation: '`das Haus` shifts `au → äu` and adds `-er`: **`die Häuser`**.', mistakeType: 'Plural', itemLabel: 'ch-30 · die Häuser' },
      { id: 'ch-30-m2', type: 'mcq', subtopic: 'plural-en', difficulty: 1, ruleName: '-ung → -ungen', prompt: 'What is the plural of **`die Wohnung`**?', options: ['die Wohnungen', 'die Wohnunge', 'die Wohnungs', 'die Wöhnungen'], answer: 'die Wohnungen', explanation: 'All `-ung` nouns are feminine and take **`-en`**.', mistakeType: 'Plural', itemLabel: 'ch-30 · die Wohnungen' },
      { id: 'ch-30-m3', type: 'mcq', subtopic: 'plural-s', difficulty: 1, ruleName: 'Loanword -s', prompt: 'What is the plural of **`das Handy`**?', options: ['die Handys', 'die Handies', 'die Handyen', 'die Handyer'], answer: 'die Handys', explanation: 'German NEVER changes `-y` to `-ies`! Add bare **`-s`**: **`die Handys`**.', mistakeType: 'Plural', itemLabel: 'ch-30 · die Handys' },
      { id: 'ch-30-m4', type: 'mcq', subtopic: 'plural-zero', difficulty: 1, ruleName: '-er/-el/-en zero', prompt: 'What is the plural of **`das Zimmer`**?', options: ['die Zimmer', 'die Zimmers', 'die Zimmere', 'die Zimmern'], answer: 'die Zimmer', explanation: 'Neuter nouns ending in `-er` stay unchanged in Nom./Akk. plural.', mistakeType: 'Plural', itemLabel: 'ch-30 · die Zimmer' },
      { id: 'ch-30-m5', type: 'mcq', subtopic: 'plural-in', difficulty: 1, ruleName: '-in → -innen', prompt: 'What is the plural of **`die Studentin`**?', options: ['die Studentinnen', 'die Studentinen', 'die Studentins', 'die Studenten'], answer: 'die Studentinnen', explanation: 'Female `-in` nouns double the `n` and add `-en`: **`die Studentinnen`**.', mistakeType: 'Plural', itemLabel: 'ch-30 · die Studentinnen' },
      { id: 'ch-30-m6', type: 'mcq', subtopic: 'plural-e', difficulty: 2, ruleName: 'Umlaut + -e', prompt: 'What is the plural of **`die Hand`**?', options: ['die Hände', 'die Handen', 'die Händer', 'die Hands'], answer: 'die Hände', explanation: 'Many short feminine nouns add umlaut + `-e` (`die Hand → die Hände`, `die Stadt → die Städte`).', mistakeType: 'Plural', itemLabel: 'ch-30 · die Hände' },
      { id: 'ch-30-m7', type: 'cloze', subtopic: 'plural-zero', difficulty: 2, ruleName: 'Umlaut only', prompt: 'Type the plural noun of `der Apfel` (without `die`):', sentenceBefore: 'Ich kaufe drei rote', answer: 'Äpfel', acceptedAnswers: ['Äpfel', 'Aepfel'], hint: 'umlaut, no extra ending', explanation: '`der Apfel → die Äpfel` (adds umlaut only).', mistakeType: 'Plural', itemLabel: 'ch-30 · die Äpfel' },
      { id: 'ch-30-m8', type: 'mcq', subtopic: 'plural-units', difficulty: 2, ruleName: 'Units after numbers', prompt: 'Complete: "Das kostet fünf ___." (Euro)', options: ['Euro', 'Euros', 'Euren', 'Euroen'], answer: 'Euro', explanation: 'Currencies and units (`Euro, Kilo, Liter, Meter`) stay singular after numbers.', mistakeType: 'Plural', itemLabel: 'ch-30 · fünf Euro' },
      { id: 'ch-30-m9', type: 'mcq', subtopic: 'plural-only', difficulty: 2, ruleName: 'Always-plural verb', prompt: 'Complete: "Die Leute ___ heute sehr nett."', options: ['sind', 'ist', 'sein', 'seid'], answer: 'sind', explanation: '`die Leute` (people) is ALWAYS plural in German, so it takes **`sind`**.', mistakeType: 'Plural', itemLabel: 'ch-30 · die Leute sind' },
      { id: 'ch-30-m10', type: 'error-correction', subtopic: 'plural-article', difficulty: 2, ruleName: 'No ein with plural', instruction: 'Correct the plural sentence:', sourceSentence: 'Ich möchte eine Bananen kaufen.', prompt: 'Fix the article error in: „Ich möchte eine Bananen kaufen.“', answer: 'Ich möchte Bananen kaufen.', acceptedAnswers: ['Ich möchte Bananen kaufen'], explanation: 'Plural nouns never take `ein/eine`. Drop `eine`: **`Ich möchte Bananen kaufen.`**', mistakeType: 'Article', itemLabel: 'ch-30 · zero article plural' },
    ],
  },

  // ===================== CH-31: TIME EXPRESSIONS =====================
  {
    id: 'ch-31',
    orderIndex: 17,
    stage: 2,
    stageSubtitle: 'Stage 2 · A1 Essential Grammar',
    level: 'A1',
    readingMinutes: 5,
    title: 'Time Expressions & Temporal Prepositions',
    germanTitle: 'Zeitangaben & temporale Präpositionen',
    summary:
      'Choose the exact time preposition (`am, im, um, seit, vor, für, bis, ab, von ... bis`), use adverbs of frequency (`jeden Tag, morgens`), and place time words in **TeKaMoLo**.',
    learningObjective:
      'Describe schedules, durations, and past/future time points using accurate German temporal prepositions and adverb forms.',
    quickRule:
      '**`am`** = days, dates, parts of day (*am Montag, am Morgen*). **`im`** = months, seasons (*im Mai, im Sommer*). **`um`** = clock times (*um 8 Uhr*). **`seit`** = started in the past & **still true** (use **Präsens**!). **`vor`** = *ago* (completed in past).',
    intuition: [
      'The single most tested A1/A2 contrast is **`seit` vs. `vor`**: **`seit`** = ongoing bridge reaching NOW (*Ich lerne **seit einem Jahr** Deutsch* — still learning!). **`vor`** = finished point behind you (*Ich habe **vor einem Jahr** begonnen* — started a year ago!).',
      '**English contrast:** English says "*I **have been** studying for a year*". German skips the perfect tense and just uses **present tense + `seit`!**',
    ],
    formulaBox: {
      title: 'Temporal Preposition Pyramid (Size of Time)',
      tokens: [
        { label: 'um', role: 'prep', subLabel: 'clock (8 Uhr)' },
        { label: 'am', role: 'article', subLabel: 'day / date / part' },
        { label: 'im', role: 'timePlace', subLabel: 'month / season' },
        { label: 'seit (+Dat)', role: 'object', subLabel: 'still going!' },
        { label: 'vor (+Dat)', role: 'verb', subLabel: 'ago (finished)' },
      ],
      exampleDe: 'Ich arbeite seit zwei Monaten jeden Montag um acht Uhr.',
      exampleEn: 'I have been working every Monday at 8 o\'clock for two months.',
    },
    sections: [
      {
        id: 'ch-31-s1',
        heading: 'Adverbs of Habit (`-s` vs. `jeden`)',
        paragraphs: [
          'Add lowercase **`-s`** to a weekday or part of day to mean *"every..."* repeatedly: **`montags`** (on Mondays), **`morgens`** (in the mornings), **`abends`** (in the evenings), **`wochenends` / `am Wochenende`**.',
          'Without a preposition, **`jeden / jede / jedes`** is always **Akkusativ**: `jeden Tag` (m.), `jeden Morgen` (m.), `jede Woche` (f.), `jedes Jahr` (n.).',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-31-t1',
        title: 'Essential Time Prepositions & Cases',
        headers: ['Prep.', 'Case', 'Meaning / Use', 'Example'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['um', 'Akk.', 'exact clock time', 'um 14 Uhr / um Mitternacht'], maskIndices: [0], speakText: 'Wir starten um 14 Uhr.' },
          { cells: ['am', 'Dat.', 'day, date, weekend, part of day', 'am Freitag / am Abend'], maskIndices: [0], speakText: 'Am Freitag habe ich frei.' },
          { cells: ['im', 'Dat.', 'month, season, `Jahr`', 'im April / im Winter'], maskIndices: [0], speakText: 'Im Winter schneit es oft.' },
          { cells: ['seit', 'Dat.', 'since / for (STILL ongoing!)', 'seit einem Jahr (Präsens!)'], maskIndices: [0], speakText: 'Ich wohne seit einem Jahr hier.' },
          { cells: ['vor', 'Dat.', 'ago (past event)', 'vor zwei Tagen (Perfekt!)'], maskIndices: [0], speakText: 'Er kam vor zwei Tagen an.' },
          { cells: ['für', 'Akk.', 'for (planned duration)', 'für eine Woche'], maskIndices: [0], speakText: 'Ich fahre für eine Woche nach Wien.' },
          { cells: ['ab', 'Dat.', 'starting from (now/future)', 'ab Montag / ab sofort'], maskIndices: [0], speakText: 'Ab Montag habe ich Urlaub.' },
          { cells: ['bis', 'Akk.', 'until / by', 'bis morgen / bis 18 Uhr'], maskIndices: [0], speakText: 'Der Kurs geht bis 18 Uhr.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-31-c1',
        title: '`seit` (Ongoing → Präsens) vs. `vor` (Ago → Past) vs. `für` (Duration)',
        items: [
          { spans: [{ text: 'Ich ' }, { text: 'lerne', role: 'verb', tag: 'Präsens' }, { text: ' ' }, { text: 'seit einem Jahr', role: 'indirectObject', tag: 'Dat · ongoing' }, { text: ' Deutsch.' }], rawDe: 'Ich lerne seit einem Jahr Deutsch.', en: 'I have been learning German for a year.' },
          { spans: [{ text: 'Ich ' }, { text: 'habe', role: 'verb', tag: 'Perfekt' }, { text: ' ' }, { text: 'vor einem Jahr', role: 'indirectObject', tag: 'Dat · ago' }, { text: ' angefangen.' }], rawDe: 'Ich habe vor einem Jahr angefangen.', en: 'I started a year ago.' },
          { spans: [{ text: 'Ich ' }, { text: 'bleibe', role: 'verb', tag: 'plan' }, { text: ' ' }, { text: 'für ein Jahr', role: 'object', tag: 'Akk · duration' }, { text: ' in Köln.' }], rawDe: 'Ich bleibe für ein Jahr in Köln.', en: 'I am staying in Cologne for a year.' },
        ],
        deltaExplanation: 'English uses "for" for both `seit` and `für`! Check whether it **started in the past and continues now** (`seit` + Präsens) or measures a **block/planned duration** (`für`).',
      },
    ],
    achtungTips: [
      {
        id: 'ch-31-a1',
        title: 'Exception: **`in der Nacht`** (NOT `*am Nacht*`!)',
        wrong: '*am Nacht* · *am Herbst* · *in Montag*',
        right: '**`in der Nacht`** · **`im Herbst`** · **`am Montag`**.',
        explanation: '`der Morgen, der Mittag, der Abend` are masculine (`am`). **`die Nacht`** is feminine and always takes **`in der Nacht`**!',
        ruleTag: 'Time Preps',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-31-a2',
        title: 'Never Mix `seit` With Past Tense for Ongoing Actions!',
        wrong: '*Ich habe seit zwei Jahren in Berlin gewohnt* (if you STILL live there!)',
        right: 'Ich **wohne** **seit zwei Jahren** in Berlin. (**Präsens!**)',
        explanation: 'Ongoing states starting in the past ALWAYS use **present tense** + **`seit`**.',
        ruleTag: 'Tense + seit',
        learnerFocus: 'EN',
      },
    ],
    exceptions: [
      {
        id: 'ch-31-ex1',
        title: 'Time Phrases Without Any Preposition Are Akkusativ!',
        summary: '*jeden Tag, nächsten Monat, letztes Jahr, diesen Sommer*.',
        details: 'Definite time expressions without a preposition (`jeden Freitag`, `nächsten Montag`, `letzten Sommer`, `den ganzen Tag`) take **Akkusativ** (*nächst**en** Montag*, NOT *nächster Montag*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        '**`um`** = clock time · **`am`** = day/date/part of day · **`im`** = month/season.',
        '**`seit` (+Dat.)** = still ongoing (**Präsens!**) · **`vor` (+Dat.)** = ago (past).',
        'Bare time phrases (`jeden Tag, nächsten Monat`) take **Akkusativ**.',
      ],
      patterns: ['`von 9 Uhr bis 17 Uhr`', '`montags / morgens / abends` = every Monday / morning / evening'],
      exceptions: ['**`in der Nacht`** (NOT *am Nacht*)', 'Years take no bare `in` (`2026` or `im Jahr 2026`)'],
      keyExamples: [
        { de: 'Seit wann wohnen Sie hier? — Seit drei Monaten.', en: 'Since when have you lived here? — For three months.' },
        { de: 'Nächsten Dienstag habe ich einen Termin beim Arzt.', en: 'Next Tuesday I have an appointment at the doctor.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-29', relation: 'prerequisite', note: 'Numbers, dates & clock time' },
      { id: 'ch-14', relation: 'related', note: 'Spatial prepositions' },
      { id: 'ch-38', relation: 'related', note: 'Past clause sequencing (nachdem/bevor)' },
    ],
    quickPractice: [
      { id: 'ch-31-qp1', type: 'mcq', prompt: 'Complete: "Ich lerne ___ sechs Monaten Deutsch." (still learning!)', options: ['seit', 'vor', 'für', 'ab'], answer: 'seit', explanation: 'Ongoing duration up to now + Präsens → **`seit`** (+ Dativ).' },
      { id: 'ch-31-qp2', type: 'mcq', prompt: 'Choose the right expression for "at night":', options: ['in der Nacht', 'am Nacht', 'im Nacht', 'um Nacht'], answer: 'in der Nacht', explanation: '`die Nacht` is the famous exception: always **`in der Nacht`**.' },
      { id: 'ch-31-qp3', type: 'cloze', prompt: 'Fill in the missing preposition ("ago"): "Der Kurs hat ___ zwei Wochen begonnen."', sentenceBefore: 'Der Kurs hat', sentenceAfter: 'zwei Wochen begonnen.', answer: 'vor', acceptedAnswers: ['vor'], hint: 'past "ago"', explanation: 'Completed point in the past → **`vor`** (+ Dativ).' },
      { id: 'ch-31-qp4', type: 'word-order', prompt: 'Arrange: "On Monday mornings I always drink tea."', words: ['Tee.', 'trinke', 'ich', 'Montags', 'immer'], correctOrder: ['Montags', 'trinke', 'ich', 'immer', 'Tee.'], explanation: 'Habitual adverb `Montags` (Pos. 1) triggers V2 inversion: `trinke ich`.' },
    ],
    masteryTest: [
      { id: 'ch-31-m1', type: 'mcq', subtopic: 'am-im-um', difficulty: 1, ruleName: 'am / im / um', prompt: 'Complete: "Wir fliegen ___ Juli nach Spanien."', options: ['im', 'am', 'um', 'in'], answer: 'im', explanation: 'Months and seasons take **`im`** (`im Juli`, `im Sommer`).', mistakeType: 'Grammar', itemLabel: 'ch-31 · im + month' },
      { id: 'ch-31-m2', type: 'mcq', subtopic: 'am-im-um', difficulty: 1, ruleName: 'in der Nacht', prompt: 'Complete: "___ arbeite ich nicht gern." (At night)', options: ['In der Nacht', 'Am Nacht', 'Im Nacht', 'Um Nacht'], answer: 'In der Nacht', explanation: 'Unlike `am Morgen / am Abend`, **`in der Nacht`** is mandatory.', mistakeType: 'Grammar', itemLabel: 'ch-31 · in der Nacht' },
      { id: 'ch-31-m3', type: 'mcq', subtopic: 'seit-vor', difficulty: 1, ruleName: 'seit + Präsens', prompt: 'Complete: "Er ___ seit einem Jahr in Hamburg."', options: ['wohnt', 'hat gewohnt', 'wohnte', 'wird wohnen'], answer: 'wohnt', explanation: 'With **`seit`** for an ongoing action, German uses **Präsens** (`wohnt`).', mistakeType: 'Grammar', itemLabel: 'ch-31 · seit + Präsens' },
      { id: 'ch-31-m4', type: 'mcq', subtopic: 'seit-vor', difficulty: 1, ruleName: 'vor + Dativ (ago)', prompt: 'Complete: "Sie hat mich ___ einer Stunde angerufen."', options: ['vor', 'seit', 'ab', 'für'], answer: 'vor', explanation: 'Completed past ("an hour ago") → **`vor`** (+ Dativ `einer Stunde`).', mistakeType: 'Grammar', itemLabel: 'ch-31 · vor = ago' },
      { id: 'ch-31-m5', type: 'mcq', subtopic: 'bare-time', difficulty: 2, ruleName: 'Bare time = Akkusativ', prompt: 'Complete: "___ Montag habe ich eine Prüfung." (Next Monday)', options: ['Nächsten', 'Nächster', 'Nächstem', 'Nächste'], answer: 'Nächsten', explanation: 'Preposition-less time expressions use **Akkusativ** (`der Montag → nächsten Montag`).', mistakeType: 'Case', itemLabel: 'ch-31 · nächsten Montag' },
      { id: 'ch-31-m6', type: 'mcq', subtopic: 'duration', difficulty: 2, ruleName: 'für vs. ab vs. bis', prompt: 'Complete: "Das Geschäft ist ___ 20 Uhr geöffnet." (until)', options: ['bis', 'ab', 'seit', 'vor'], answer: 'bis', explanation: 'Endpoint in time ("until 8 PM") → **`bis`**.', mistakeType: 'Meaning', itemLabel: 'ch-31 · bis = until' },
      { id: 'ch-31-m7', type: 'cloze', subtopic: 'habit-s', difficulty: 2, ruleName: 'Habitual -s adverb', prompt: 'Write the one-word adverb for "in the mornings" (lowercase):', sentenceBefore: 'Ich jogge', sentenceAfter: 'im Park.', answer: 'morgens', acceptedAnswers: ['morgens'], hint: 'Morgen + -s', explanation: 'Adding `-s` creates a recurring habit adverb: **`morgens`**.', mistakeType: 'Spelling', itemLabel: 'ch-31 · morgens' },
      { id: 'ch-31-m8', type: 'mcq', subtopic: 'seit-vor', difficulty: 2, ruleName: 'seit + Dativ article', prompt: 'Complete: "Wir kennen uns seit ___ Jahr."', options: ['einem', 'einen', 'ein', 'einer'], answer: 'einem', explanation: '`seit` always takes **Dativ** (`das Jahr → einem Jahr`).', mistakeType: 'Case', itemLabel: 'ch-31 · seit einem Jahr' },
      { id: 'ch-31-m9', type: 'error-correction', subtopic: 'seit-vor', difficulty: 3, ruleName: 'No past with ongoing seit', instruction: 'Correct the tense:', sourceSentence: 'Ich habe seit zwei Monaten Deutsch gelernt.', prompt: 'Fix (assuming you are STILL learning!): „Ich habe seit zwei Monaten Deutsch gelernt.“', answer: 'Ich lerne seit zwei Monaten Deutsch.', acceptedAnswers: ['Ich lerne seit zwei Monaten Deutsch'], explanation: 'An action that started in the past and continues now takes **Präsens** + `seit`.', mistakeType: 'Grammar', itemLabel: 'ch-31 · seit + Präsens fix' },
      { id: 'ch-31-m10', type: 'mcq', subtopic: 'duration', difficulty: 2, ruleName: 'ab = starting from', prompt: 'Complete: "___ morgen gelten neue Öffnungszeiten." (Starting tomorrow)', options: ['Ab', 'Seit', 'Vor', 'Bis'], answer: 'Ab', explanation: 'Starting point in the future/present → **`ab`**.', mistakeType: 'Meaning', itemLabel: 'ch-31 · ab morgen' },
    ],
  },

  // ===================== CH-32: AKKUSATIV VS. DATIV & PRONOUN ORDERING =====================
  {
    id: 'ch-32',
    orderIndex: 22,
    stage: 3,
    stageSubtitle: 'Stage 3 · A2 Intermediate Foundations',
    level: 'A2',
    readingMinutes: 6,
    title: 'Akkusativ vs. Dativ & Pronoun Ordering',
    germanTitle: 'Akkusativ vs. Dativ & Wortstellung der Objekte',
    summary:
      'Put **both** objects into one sentence naturally (`geben, zeigen, schenken, schicken, erklären`) using the 3 golden ordering rules for nouns and pronouns.',
    learningObjective:
      'Assign Dativ (recipient) and Akkusativ (item) accurately in double-object sentences and order nouns and pronouns correctly.',
    quickRule:
      'Three rules handle **100% of double-object sentences**:\n1. **Two nouns:** **Dativ BEFORE Akkusativ** (*dem Mann das Buch*).\n2. **One pronoun + one noun:** **Pronoun FIRST** (*es dem Mann* / *ihm das Buch*).\n3. **Two pronouns:** **Akkusativ BEFORE Dativ** (*es ihm*).',
    intuition: [
      'Think of **given/light info coming first, new/heavy info coming last**: a tiny pronoun (`es, ihn, sie`) jumps ahead of a full noun (`dem Lehrer`), and between two nouns the **person** (`Dativ`) usually comes before the **thing** (`Akkusativ`).',
      '**English contrast:** English switches with "to" (*give the book **to** him* vs. *give **him** the book*). German uses **case endings** instead of "to" — AND flips two pronouns to **thing-before-person**: *Ich gebe **es ihm*** ("I give *it to-him*").',
    ],
    formulaBox: {
      title: 'The 3 Golden Object-Order Rules',
      tokens: [
        { label: '2 Nouns: DAT → AKK', role: 'indirectObject', subLabel: 'dem Kind · den Ball' },
        { label: '|', role: 'neutral' },
        { label: 'Pron + Noun: PRON → NOUN', role: 'subject', subLabel: 'es dem Kind / ihm den Ball' },
        { label: '|', role: 'neutral' },
        { label: '2 Pronouns: AKK → DAT', role: 'object', subLabel: 'es ihm (NOT ihm es!)' },
      ],
      exampleDe: 'Ich schenke meinem Bruder das Buch. → Ich schenke es ihm.',
      exampleEn: 'I gift my brother the book. → I gift it to him.',
    },
    sections: [
      {
        id: 'ch-32-s1',
        heading: 'Classic Double-Object Verbs (`Verben mit Dativ + Akkusativ`)',
        paragraphs: [
          'These high-frequency verbs routinely take a **Dativ person** (*Wem?*) AND an **Akkusativ thing** (*Was?*): **`geben, schenken, zeigen, schicken, kaufen, bringen, erklären, leihen, empfehlen, sagen, schreiben, erzählen`**.',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-32-t1',
        title: 'All 4 Combinations of Recipient + Item',
        headers: ['Combination', 'Order Rule', 'Example'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['Noun + Noun', 'Dativ → Akkusativ', 'Ich gebe **dem Mann** **den Schlüssel**.'], maskIndices: [2], speakText: 'Ich gebe dem Mann den Schlüssel.' },
          { cells: ['Dat. Pron. + Akk. Noun', 'Pronoun first', 'Ich gebe **ihm** **den Schlüssel**.'], maskIndices: [2], speakText: 'Ich gebe ihm den Schlüssel.' },
          { cells: ['Akk. Pron. + Dat. Noun', 'Pronoun first', 'Ich gebe **ihn** **dem Mann**.'], maskIndices: [2], speakText: 'Ich gebe ihn dem Mann.' },
          { cells: ['Pron. + Pron.', 'Akkusativ → Dativ!', 'Ich gebe **ihn** **ihm**.'], maskIndices: [2], speakText: 'Ich gebe ihn ihm.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-32-c1',
        title: 'Two Nouns Flip Order When Both Become Pronouns!',
        items: [
          { spans: [{ text: 'Sie schickt ' }, { text: 'ihrer Mutter', role: 'indirectObject', tag: 'Dat Noun' }, { text: ' ' }, { text: 'ein Foto', role: 'object', tag: 'Akk Noun' }, { text: '.' }], rawDe: 'Sie schickt ihrer Mutter ein Foto.', en: 'She sends her mother a photo.' },
          { spans: [{ text: 'Sie schickt ' }, { text: 'es', role: 'object', tag: 'Akk Pron' }, { text: ' ' }, { text: 'ihr', role: 'indirectObject', tag: 'Dat Pron' }, { text: '.' }], rawDe: 'Sie schickt es ihr.', en: 'She sends it to her.' },
        ],
        deltaExplanation: 'Two nouns: **Person → Thing**. Two pronouns: **Thing → Person** (`es ihr`)!',
      },
    ],
    achtungTips: [
      {
        id: 'ch-32-a1',
        title: 'NEVER Put Dativ First With Two Pronouns!',
        wrong: '*Ich gebe dir es.* / *Er zeigt mir ihn.*',
        right: 'Ich gebe **`es dir`**. · Er zeigt **`ihn mir`**.',
        explanation: 'With two pronouns, **Akkusativ ALWAYS goes before Dativ** (`es mir, es dir, ihn ihm, sie ihr`).',
        ruleTag: 'Pronoun Order',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-32-a2',
        title: 'Don\'t Translate English "to" With `zu` for Recipients!',
        wrong: '*Ich gebe das Buch zu meinem Freund.*',
        right: 'Ich gebe **meinem Freund** das Buch.',
        explanation: 'Use plain **Dativ** for the recipient of `geben, zeigen, schicken, erklären` — NO `zu`!',
        ruleTag: 'Dativ vs. zu',
        learnerFocus: 'EN',
      },
    ],
    exceptions: [
      {
        id: 'ch-32-ex1',
        title: 'Position in `Perfekt` and Modal Sentences',
        summary: 'Pronoun rules stay identical inside the middle field!',
        details: '*Ich habe **es ihm** gestern **gegeben**.* · *Kannst du **mir das Buch** bitte **zeigen**?* Notice `es ihm` stays glued right after the conjugated verb (or subject if inverted).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Recipient = **Dativ** (*Wem?*); Thing = **Akkusativ** (*Was?*).',
        '2 nouns: **Dat → Akk**. 1 pronoun + 1 noun: **Pron → Noun**. 2 pronouns: **Akk → Dat**.',
        'Never add `zu` before the Dativ recipient of `geben / zeigen / schicken`.',
      ],
      patterns: ['`Ich gebe dem Kind den Ball.`', '`Ich gebe ihm den Ball.`', '`Ich gebe ihn dem Kind.`', '`Ich gebe ihn ihm.`'],
      exceptions: ['Emphasis/new focus can sometimes shift two nouns, but never violates 2-pronoun `Akk → Dat`'],
      keyExamples: [
        { de: 'Kannst du es mir noch einmal erklären?', en: 'Can you explain it to me one more time?' },
        { de: 'Der Kellner bringt den Gästen das Essen.', en: 'The waiter brings the guests the food.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-08', relation: 'prerequisite', note: 'Akkusativ' },
      { id: 'ch-15', relation: 'prerequisite', note: 'Dativ' },
      { id: 'ch-16', relation: 'prerequisite', note: 'Personal pronouns in Akk & Dat' },
      { id: 'ch-40', relation: 'next', note: 'Advanced word order & focus' },
    ],
    quickPractice: [
      { id: 'ch-32-qp1', type: 'mcq', prompt: 'Choose the natural order (2 pronouns): "I show it to you."', options: ['Ich zeige es dir.', 'Ich zeige dir es.', 'Ich zeige ihm es.', 'Ich zeige es dich.'], answer: 'Ich zeige es dir.', explanation: 'Two pronouns → **Akkusativ (`es`) before Dativ (`dir`)**!' },
      { id: 'ch-32-qp2', type: 'mcq', prompt: 'Choose the neutral order (2 nouns): "He buys his friend a coffee."', options: ['Er kauft seinem Freund einen Kaffee.', 'Er kauft einen Kaffee seinem Freund.', 'Er kauft seinen Freund einem Kaffee.', 'Er kauft zu seinem Freund einen Kaffee.'], answer: 'Er kauft seinem Freund einen Kaffee.', explanation: 'Two nouns → **Dativ (`seinem Freund`) before Akkusativ (`einen Kaffee`)**.' },
      { id: 'ch-32-qp3', type: 'word-order', prompt: 'Arrange: "She sends it to him tomorrow."', words: ['ihm', 'Sie', 'morgen.', 'schickt', 'es'], correctOrder: ['Sie', 'schickt', 'es', 'ihm', 'morgen.'], explanation: '`Sie` + `schickt` + `es` (Akk) + `ihm` (Dat) + `morgen.`.' },
      { id: 'ch-32-qp4', type: 'cloze', prompt: 'Replace `der Frau` with the Dativ pronoun: "Ich gebe ___ das Buch."', sentenceBefore: 'Ich gebe', sentenceAfter: 'das Buch.', answer: 'ihr', acceptedAnswers: ['ihr'], hint: 'to her', explanation: 'Feminine Dativ pronoun = **`ihr`**.' },
    ],
    masteryTest: [
      { id: 'ch-32-m1', type: 'mcq', subtopic: 'two-pronouns', difficulty: 1, ruleName: 'Akk before Dat (2 pronouns)', prompt: 'Replace both objects in "Ich gebe `dem Mann` `das Buch`."', options: ['Ich gebe es ihm.', 'Ich gebe ihm es.', 'Ich gebe ihn ihm.', 'Ich gebe es ihn.'], answer: 'Ich gebe es ihm.', explanation: '`das Buch` = `es` (Akk), `dem Mann` = `ihm` (Dat). Two pronouns: **Akk → Dat**!', mistakeType: 'Satzbau', itemLabel: 'ch-32 · es ihm' },
      { id: 'ch-32-m2', type: 'mcq', subtopic: 'two-nouns', difficulty: 1, ruleName: 'Dat before Akk (2 nouns)', prompt: 'Which order is neutral for two nouns?', options: ['Ich zeige der Kollegin die Datei.', 'Ich zeige die Datei der Kollegin.', 'Ich zeige die Kollegin der Datei.', 'Ich zeige zu der Kollegin die Datei.'], answer: 'Ich zeige der Kollegin die Datei.', explanation: 'Two nouns put the **Dativ person first**: `der Kollegin` + `die Datei`.', mistakeType: 'Satzbau', itemLabel: 'ch-32 · Dat noun → Akk noun' },
      { id: 'ch-32-m3', type: 'mcq', subtopic: 'pron-noun', difficulty: 2, ruleName: 'Pronoun before noun', prompt: 'Replace only `die Jacke` in "Ich kaufe `meinem Sohn` `die Jacke`."', options: ['Ich kaufe sie meinem Sohn.', 'Ich kaufe meinem Sohn sie.', 'Ich kaufe ihn meinem Sohn.', 'Ich kaufe es meinem Sohn.'], answer: 'Ich kaufe sie meinem Sohn.', explanation: 'Any pronoun (`sie` for `die Jacke`) jumps **before** a full noun (`meinem Sohn`)!', mistakeType: 'Satzbau', itemLabel: 'ch-32 · sie meinem Sohn' },
      { id: 'ch-32-m4', type: 'case-id', subtopic: 'case-roles', difficulty: 1, ruleName: 'Recipient = Dativ', sourceSentence: 'Der Lehrer erklärt den Schülern die Regel.', highlightPhrase: 'den Schülern', prompt: 'What case is **`den Schülern`** in this sentence?', options: ['Dativ (indirect object)', 'Akkusativ (direct object)', 'Nominativ (subject)', 'Genitiv (possession)'], answer: 'Dativ (indirect object)', explanation: '`den Schülern` is the recipient ("to the students"), with plural `den + -n`.', mistakeType: 'Case', itemLabel: 'ch-32 · den Schülern = Dativ' },
      { id: 'ch-32-m5', type: 'mcq', subtopic: 'two-pronouns', difficulty: 2, ruleName: 'Masc. pronoun Akk → Dat', prompt: 'Replace both in "Er leiht `mir` `den Wagen`." (`der Wagen`)', options: ['Er leiht ihn mir.', 'Er leiht mir ihn.', 'Er leiht es mir.', 'Er leiht ihm mir.'], answer: 'Er leiht ihn mir.', explanation: '`der Wagen` → `ihn` (Akk), `mir` (Dat). Order: **`ihn mir`**.', mistakeType: 'Satzbau', itemLabel: 'ch-32 · ihn mir' },
      { id: 'ch-32-m6', type: 'word-order', subtopic: 'two-pronouns', difficulty: 2, ruleName: 'Question + pronoun order', prompt: 'Arrange: "Can you explain it to me?"', words: ['mir', 'du', 'erklären?', 'Kannst', 'es'], correctOrder: ['Kannst', 'du', 'es', 'mir', 'erklären?'], answer: 'Kannst du es mir erklären?', explanation: 'V1 `Kannst` + `du` + `es` (Akk) + `mir` (Dat) + `erklären?`.', mistakeType: 'Satzbau', itemLabel: 'ch-32 · Kannst du es mir erklären?' },
      { id: 'ch-32-m7', type: 'error-correction', subtopic: 'no-zu', difficulty: 2, ruleName: 'No zu for recipient', instruction: 'Remove English-style "to" and fix case:', sourceSentence: 'Ich schicke eine Mail zu meinem Chef.', prompt: 'Rewrite naturally in German: „Ich schicke eine Mail zu meinem Chef.“', answer: 'Ich schicke meinem Chef eine Mail.', acceptedAnswers: ['Ich schicke meinem Chef eine Mail', 'Ich schicke eine Mail meinem Chef.'], explanation: 'Drop `zu` and place Dativ `meinem Chef` directly before `eine Mail`.', mistakeType: 'Case', itemLabel: 'ch-32 · drop zu with schicken' },
      { id: 'ch-32-m8', type: 'mcq', subtopic: 'case-roles', difficulty: 2, ruleName: 'Dat + Akk forms', prompt: 'Complete: "Ich bringe ___ (my sister) ___ (a tea)."', options: ['meiner Schwester · einen Tee', 'meine Schwester · einem Tee', 'meiner Schwester · ein Tee', 'meinem Schwester · einen Tee'], answer: 'meiner Schwester · einen Tee', explanation: 'Fem. Dativ = `meiner Schwester`; Masc. Akkusativ = `einen Tee`.', mistakeType: 'Case', itemLabel: 'ch-32 · meiner Schwester einen Tee' },
      { id: 'ch-32-m9', type: 'transformation', subtopic: 'two-pronouns', difficulty: 3, ruleName: 'Full double pronoun swap', instruction: 'Replace both underlined nouns with pronouns:', sourceSentence: 'Wir zeigen unseren Freunden das Haus.', prompt: 'Rewrite replacing `unseren Freunden` and `das Haus` with pronouns:', answer: 'Wir zeigen es ihnen.', acceptedAnswers: ['Wir zeigen es ihnen'], explanation: '`das Haus → es` (Akk), `unseren Freunden → ihnen` (Dat). Order: **`es ihnen`**.', mistakeType: 'Satzbau', itemLabel: 'ch-32 · Wir zeigen es ihnen' },
      { id: 'ch-32-m10', type: 'reasoning', subtopic: 'two-pronouns', difficulty: 3, ruleName: 'Why Akk precedes Dat', prompt: 'Why is „Gib es mir!“ right and „*Gib mir es!“ avoided?', options: [
        'When both objects are pronouns, Akkusativ precedes Dativ',
        'Imperatives always push mir to the end',
        'es can only sit in Position 2',
        'Dativ pronouns cannot follow verbs',
      ], answer: 'When both objects are pronouns, Akkusativ precedes Dativ', explanation: 'German requires **Akkusativ → Dativ** whenever both objects are personal pronouns.', mistakeType: 'Satzbau', itemLabel: 'ch-32 · pronoun order rule' },
    ],
  },
];
