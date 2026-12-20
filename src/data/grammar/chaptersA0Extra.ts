import type { GrammarChapter } from '../../types/grammar';

export const CHAPTERS_A0_EXTRA: GrammarChapter[] = [
  // ===================== CH-28: ALPHABET & PRONUNCIATION =====================
  {
    id: 'ch-28',
    orderIndex: 1,
    stage: 1,
    stageSubtitle: 'Stage 1 · A0 Foundations',
    level: 'A0',
    readingMinutes: 5,
    title: 'Alphabet, Special Characters & Pronunciation',
    germanTitle: 'Alphabet, Umlaute & Aussprache',
    summary:
      'Master German spelling-to-sound rules, umlauts (`ä, ö, ü`), `ß`, diphthongs (`ei` vs. `ie`), and key consonants (`ch, sch, sp, st, v, w, z`).',
    learningObjective:
      'Pronounce unfamiliar German words reliably and type or spell special characters (`ä, ö, ü, ß`) accurately.',
    quickRule:
      'German spelling is **remarkably consistent**: pronounce **every** vowel you see. Remember **`ie` = long "ee"** (*Wien*), **`ei` = "eye"** (*Wein*), **`w` = English "v"**, **`v` = "f"**, **`z` = "ts"**, and **`s` before a vowel = "z"**.',
    intuition: [
      'Unlike English, German rarely has silent letters. Once you learn ~10 sound pairs (`ei/ie`, `eu/äu`, `ch`, `sch`, `sp/st`, `s/ß`), you can read almost any German text aloud accurately on the first try.',
      '**Vietnamese contrast:** German **`ö`** resembles Vietnamese *ơ* with rounded lips, and **`ü`** is rounded *i/u* (say "ee" and purse your lips tight!). Final **`b, d, g`** devoice to crisp `p, t, k` (*Tag → "tahk"*, *Hund → "hunt"*), which is very similar to final unreleased stops in Vietnamese.',
    ],
    formulaBox: {
      title: 'High-Frequency Sound Decoding Pairs',
      tokens: [
        { label: 'ie = /iː/', role: 'subject', subLabel: 'Wien (long ee)' },
        { label: 'ei = /aɪ/', role: 'verb', subLabel: 'Wein (eye)' },
        { label: 'eu / äu = /ɔʏ/', role: 'object', subLabel: 'heute (oy)' },
        { label: 'z = /ts/', role: 'prep', subLabel: 'Zeit (ts)' },
        { label: 'sp / st = /ʃp, ʃt/', role: 'ending', subLabel: 'Sport (shp/sht)' },
      ],
      exampleDe: 'Zwei schöne Bücher liegen heute auf dem Tisch.',
      exampleEn: 'Two nice books are lying on the table today.',
    },
    sections: [
      {
        id: 'ch-28-s1',
        heading: 'Umlauts (`ä, ö, ü`) & Eszett (`ß`)',
        paragraphs: [
          'The three umlauts change the **meaning** of words (*schon* = already vs. *schön* = beautiful; *zahlen* = pay vs. *zählen* = count). Never treat dots as optional!',
          'If your keyboard lacks umlauts, write **`ae, oe, ue`** (and **`ss`** for `ß`). Use **`ß`** after **long vowels or diphthongs** (*Straße, heiß, groß, Fuß*); use **`ss`** after **short vowels** (*Wasser, dass, essen, müssen*).',
        ],
        examples: [
          { de: 'Die Straße ist groß, aber das Wasser ist kalt.', en: 'Long vowel → Straße, groß; short vowel → Wasser.' },
          { de: 'Wir zahlen schon für das schöne Zimmer.', en: 'zahlen (pay) · schon (already) · schön (beautiful).' },
        ],
      },
      {
        id: 'ch-28-s2',
        heading: 'Two Sounds of `ch` (ich-Laut vs. ach-Laut)',
        paragraphs: [
          '`ch` sounds soft and hissing (**ich-Laut**, like English *h* in *hue*) after **`e, i, ä, ö, ü, ei, eu`** or consonants (*ich, Milch, Bücher, Mädchen*).',
          '`ch` sounds throaty at the back of the mouth (**ach-Laut**, like Scottish *loch*) after **`a, o, u, au`** (*Buch, machen, Woche, auch*).',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-28-t1',
        title: 'Essential Vowel & Consonant Decoding Guide',
        subtitle: 'Tap 🔊 to hear clear German pronunciation.',
        headers: ['Letters', 'Sound Cue', 'Example', 'Fallback Typing'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['ä / ö / ü', 'eh / rounded o / rounded ee', 'Mädchen · schön · Tür', 'ae / oe / ue'], maskIndices: [1], speakText: 'Mädchen, schön, Tür' },
          { cells: ['ß (Eszett)', 'sharp "s" after long vowel', 'Straße · groß · weiß', 'ss'], maskIndices: [1], speakText: 'Straße, groß, weiß' },
          { cells: ['ie vs. ei', 'long "ee" vs. "eye"', 'Wien (ee) · Wein (eye)', '—'], maskIndices: [1], speakText: 'Wien, Wein' },
          { cells: ['eu / äu', '"oy" (as in boy)', 'heute · Häuser', '—'], maskIndices: [1], speakText: 'heute, Häuser' },
          { cells: ['w / v', '"v" / usually "f"', 'Wasser · Vater', '—'], maskIndices: [1], speakText: 'Wasser, Vater' },
          { cells: ['z / j', '"ts" / English "y"', 'Zug · Jahr', '—'], maskIndices: [1], speakText: 'Zug, Jahr' },
          { cells: ['sp- / st-', '"shp-" / "sht-" at word start', 'Sport · Straße', '—'], maskIndices: [1], speakText: 'Sport, Straße' },
          { cells: ['sch', 'English "sh"', 'Schule · Fisch', '—'], maskIndices: [1], speakText: 'Schule, Fisch' },
        ],
      },
      {
        id: 'ch-28-t2',
        title: 'Vowel Length Rules (Long vs. Short)',
        subtitle: 'Hearing length helps you spell `ss` vs. `ß` and double consonants correctly.',
        headers: ['Pattern', 'Vowel Length', 'Example'],
        caseFilterable: false,
        hideable: false,
        advanced: true,
        rows: [
          { cells: ['Double vowel (`aa, ee, oo`)', 'Long', 'Boot · Kaffee · Haar'], speakText: 'Boot, Kaffee, Haar' },
          { cells: ['Vowel + silent `h`', 'Long', 'fahren · wohnen · Uhr'], speakText: 'fahren, wohnen, Uhr' },
          { cells: ['Vowel + double consonant', 'Short', 'kommen · Wasser · Bett'], speakText: 'kommen, Wasser, Bett' },
          { cells: ['Final `-b, -d, -g`', 'Devoiced (`/p, t, k/`)', 'ab · Hund · Tag'], speakText: 'ab, Hund, Tag' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-28-c1',
        title: '`ie` vs. `ei` Changes the Word Completely',
        items: [
          { spans: [{ text: 'Ich trinke gern ' }, { text: 'Wein', role: 'object', tag: 'ei = /aɪ/' }, { text: '.' }], rawDe: 'Ich trinke gern Wein.', en: 'I like drinking wine.' },
          { spans: [{ text: 'Ich wohne in ' }, { text: 'Wien', role: 'timePlace', tag: 'ie = /iː/' }, { text: '.' }], rawDe: 'Ich wohne in Wien.', en: 'I live in Vienna.' },
        ],
        deltaExplanation: 'Look at the **second letter** of the pair: `e**i**` = "eye", `i**e**` = "ee"!',
      },
      {
        id: 'ch-28-c2',
        title: 'Umlaut Meaning Pairs (`schon` vs. `schön`)',
        items: [
          { spans: [{ text: 'Er ist ' }, { text: 'schon', role: 'neutral', tag: 'o' }, { text: ' hier.' }], rawDe: 'Er ist schon hier.', en: 'He is already here.' },
          { spans: [{ text: 'Das Wetter ist ' }, { text: 'schön', role: 'ending', tag: 'ö' }, { text: '.' }], rawDe: 'Das Wetter ist schön.', en: 'The weather is nice.' },
        ],
        deltaExplanation: 'Dropping umlauts can turn a compliment into a confusing sentence.',
      },
    ],
    achtungTips: [
      {
        id: 'ch-28-a1',
        title: 'Mixing Up `ie` and `ei`',
        wrong: 'Pronouncing `Wien` like "wine" or spelling `mein` as `*mien*`',
        right: 'Say the **second vowel name** in English: `ie` → "E" (`Wien`), `ei` → "I" (`Wein`).',
        explanation: 'This quick memory trick prevents 90% of `ie/ei` spelling and reading errors.',
        ruleTag: 'Diphthongs',
        learnerFocus: 'EN',
      },
      {
        id: 'ch-28-a2',
        title: 'English-Style `w` and `z`',
        wrong: 'Saying `Wasser` with English /w/ or `Zug` with buzz /z/',
        right: '`Wasser` = **"Vasser"** · `Zug` = **"Tsook"** · `Sommer` = **"Zommer"**.',
        explanation: 'In German, `w` is always `/v/`, `z` is always `/ts/`, and initial `s` before a vowel is `/z/`.',
        ruleTag: 'Consonants',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-28-a3',
        title: 'Switzerland Uses `ss` Instead of `ß`',
        wrong: 'Thinking `Strasse` is always wrong everywhere',
        right: 'Germany & Austria write **`Straße`** (`ß` after long vowel); Switzerland writes **`Strasse`**.',
        explanation: 'In standard German exams (Goethe/telc/ÖSD), follow `ß` after long vowels/diphthongs and `ss` after short vowels.',
        ruleTag: 'Orthography',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-28-ex1',
        title: 'Loanwords Keep `v = /v/` and `ch = /k/`',
        summary: '`Vase, Villa, Klavier` use /v/; `Chaos, Charakter, Chor` use /k/.',
        details: 'Native German words pronounce `v` as /f/ (`Vater, Vogel, vier, viel`). Foreign loanwords keep /v/ (`Vase, Verb, Klavier`). Initial `ch-` in Greek loanwords is /k/ (`Chor`) or /ʃ/ in French ones (`Chef, Chance`).',
      },
      {
        id: 'ch-28-ex2',
        title: 'Final `-ig` Sounds Like `ich`',
        summary: '`zwanzig` → "zwanzich", `richtig` → "richtich".',
        details: 'In standard Northern/Central German speech, `-ig` at the end of a word softens to the `ich-Laut` (unless followed by `-e/-er`, as in *richtige*).',
      },
    ],
    revisionSummary: {
      coreRules: [
        '`ie` = long "ee" (*Wien*); `ei` = "eye" (*Wein*); `eu/äu` = "oy" (*heute*).',
        '`w` = /v/, `v` = /f/ (native), `z` = /ts/, `j` = /y/, `sp/st` = /ʃp, ʃt/.',
        '`ß` after long vowels/diphthongs (*Straße*); `ss` after short vowels (*Wasser*).',
      ],
      patterns: ['`ch` after `a,o,u,au` → ach-Laut (*Buch*)', '`ch` after `e,i,ä,ö,ü` → ich-Laut (*ich*)'],
      exceptions: ['Loanwords: `Vase` (/v/), `Chef` (/ʃ/), `Chor` (/k/)', 'Final `-ig` sounds like `-ich` (*richtig*)'],
      keyExamples: [
        { de: 'Die Straße heißt Beethovenstraße.', en: 'The street is called Beethovenstraße.' },
        { de: 'Mein Bruder spielt sehr gern Klavier.', en: 'My brother likes playing the piano very much.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-01', relation: 'next', note: 'Personal pronouns' },
      { id: 'ch-29', relation: 'related', note: 'Numbers, dates & clock time' },
      { id: 'ch-30', relation: 'related', note: 'Umlauts in plural nouns' },
    ],
    quickPractice: [
      {
        id: 'ch-28-qp1',
        type: 'mcq',
        prompt: 'Which word contains the English **"ee"** sound (`/iː/`)?',
        options: ['Wien', 'Wein', 'zwei', 'klein'],
        answer: 'Wien',
        explanation: '`ie` is pronounced like a long "ee" (`Wien` = Vienna). `ei` sounds like "eye".',
      },
      {
        id: 'ch-28-qp2',
        type: 'mcq',
        prompt: 'Why is `Straße` spelled with `ß` while `Wasser` uses `ss`?',
        options: [
          'Long vowel/diphthong takes ß; short vowel takes ss',
          'Capitalized nouns always take ß',
          'Words with a take ß',
          'There is no rule',
        ],
        answer: 'Long vowel/diphthong takes ß; short vowel takes ss',
        explanation: 'Long `a` in *Straße* takes `ß`; short `a` in *Wasser* takes `ss`.',
      },
      {
        id: 'ch-28-qp3',
        type: 'cloze',
        prompt: 'Write the ASCII keyboard fallback for the German word `schön` (beautiful):',
        sentenceBefore: 'schön =',
        answer: 'schoen',
        acceptedAnswers: ['schoen'],
        hint: 'replace ö with ...',
        explanation: '`ä → ae`, `ö → oe`, `ü → ue` (`schön → schoen`).',
      },
      {
        id: 'ch-28-qp4',
        type: 'mcq',
        prompt: 'How is `z` pronounced in `Zeit` and `Zug`?',
        options: ['Like "ts" in cats', 'Like "z" in zoo', 'Like "s" in sun', 'Like "sh" in ship'],
        answer: 'Like "ts" in cats',
        explanation: 'German `z` is always crisp `/ts/`.',
      },
    ],
    masteryTest: [
      {
        id: 'ch-28-m1', type: 'mcq', subtopic: 'diphthongs', difficulty: 1, ruleName: 'ie vs. ei',
        prompt: 'Which word sounds like **"eye"** in the middle?',
        options: ['Wein', 'Wien', 'vier', 'Tier'], answer: 'Wein',
        explanation: '`ei` always sounds like English "eye" (`Wein`, `zwei`, `mein`).',
        distractorReasons: {
          Wien: '`ie` sounds like long "ee", not "eye".',
          vier: '`ie` sounds like long "ee" ("feer").',
          Tier: '`ie` sounds like long "ee" ("teer").',
        },
        mistakeType: 'Spelling', itemLabel: 'ch-28 · ei = /aɪ/',
      },
      {
        id: 'ch-28-m2', type: 'mcq', subtopic: 'consonants', difficulty: 1, ruleName: 'w pronunciation',
        prompt: 'How is the first letter of `Wasser` pronounced?',
        options: ['Like English "v"', 'Like English "w"', 'Like English "f"', 'Silent'], answer: 'Like English "v"',
        explanation: 'German `w` is always pronounced `/v/` (*Wasser* ≈ "Vasser").',
        mistakeType: 'Meaning', itemLabel: 'ch-28 · w = /v/',
      },
      {
        id: 'ch-28-m3', type: 'mcq', subtopic: 'umlauts', difficulty: 1, ruleName: 'Umlaut meaning',
        prompt: 'What is the difference between `schon` and `schön`?',
        options: ['schon = already, schön = beautiful', 'schon = beautiful, schön = already', 'Same meaning', 'schön is plural'],
        answer: 'schon = already, schön = beautiful',
        explanation: 'Umlauts change meaning: `schon` (already) vs. `schön` (beautiful/nice).',
        mistakeType: 'Meaning', itemLabel: 'ch-28 · schon vs. schön',
      },
      {
        id: 'ch-28-m4', type: 'mcq', subtopic: 'eszett', difficulty: 1, ruleName: 'ß vs. ss',
        prompt: 'Choose the standard German spelling (after a short vowel):',
        options: ['dass', 'daß', 'daz', 'daass'], answer: 'dass',
        explanation: 'After the 1996 spelling reform, `dass` has a short `a`, so it takes **`ss`**.',
        mistakeType: 'Spelling', itemLabel: 'ch-28 · dass vs. Straße',
      },
      {
        id: 'ch-28-m5', type: 'mcq', subtopic: 'consonants', difficulty: 1, ruleName: 'sp/st onset',
        prompt: 'How do you pronounce the start of `Straße` and `Sport`?',
        options: ['sht- and shp-', 'st- and sp- (like English)', 'z- and s-', 'sk- and sf-'], answer: 'sht- and shp-',
        explanation: 'At the start of a word or stem, `st-` → `/ʃt/` and `sp-` → `/ʃp/`.',
        mistakeType: 'Meaning', itemLabel: 'ch-28 · st-/sp- → sht-/shp-',
      },
      {
        id: 'ch-28-m6', type: 'mcq', subtopic: 'ch-sound', difficulty: 2, ruleName: 'ich-Laut vs. ach-Laut',
        prompt: 'Which word uses the back-of-throat **ach-Laut**?',
        options: ['Buch', 'ich', 'Milch', 'Bücher'], answer: 'Buch',
        explanation: '`ch` uses the throaty ach-Laut after `a, o, u, au` (`Buch, auch, machen`).',
        mistakeType: 'Meaning', itemLabel: 'ch-28 · ach-Laut after u',
      },
      {
        id: 'ch-28-m7', type: 'cloze', subtopic: 'umlauts', difficulty: 1, ruleName: 'ASCII fallback',
        prompt: 'Type the standard keyboard fallback (no dots) for `Büro` (office):',
        sentenceBefore: 'Büro =', answer: 'Buero', acceptedAnswers: ['buero', 'Buero'], hint: 'ü → ue',
        explanation: 'Replace `ü` with `ue`: `Büro` → `Buero`.',
        mistakeType: 'Spelling', itemLabel: 'ch-28 · ü → ue',
      },
      {
        id: 'ch-28-m8', type: 'mcq', subtopic: 'diphthongs', difficulty: 2, ruleName: 'eu/äu sound',
        prompt: 'Which pair of letters sounds like **"oy"** in *boy*?',
        options: ['eu and äu', 'ei and ai', 'ie and ih', 'au and oh'], answer: 'eu and äu',
        explanation: '`eu` (*heute*) and `äu` (*Häuser*) both pronounce `/ɔʏ/` ("oy").',
        mistakeType: 'Spelling', itemLabel: 'ch-28 · eu/äu = oy',
      },
      {
        id: 'ch-28-m9', type: 'mcq', subtopic: 'consonants', difficulty: 2, ruleName: 'v pronunciation',
        prompt: 'In which word is **`v`** pronounced like English **`/v/`** (loanword)?',
        options: ['Vase', 'Vater', 'Vogel', 'vier'], answer: 'Vase',
        explanation: 'Native German words (`Vater, Vogel, vier`) use `/f/`; loanwords like `Vase` use `/v/`.',
        mistakeType: 'Meaning', itemLabel: 'ch-28 · v loanword exception',
      },
      {
        id: 'ch-28-m10', type: 'reasoning', subtopic: 'eszett', difficulty: 3, ruleName: 'ß rule',
        prompt: 'Why is `groß` spelled with `ß` while `müssen` is spelled with `ss`?',
        options: [
          'The o in groß is long; the ü in müssen is short',
          'groß is an adjective and müssen is a verb',
          'ß only appears at the end of words',
          'ü can never sit before ß',
        ],
        answer: 'The o in groß is long; the ü in müssen is short',
        explanation: 'Vowel length governs `ß` vs `ss` — even in the middle of words (`Straße`, `grüßen` take `ß` because the vowel is long!).',
        mistakeType: 'Spelling', itemLabel: 'ch-28 · vowel length & ß',
      },
    ],
  },

  // ===================== CH-29: NUMBERS, DATES & CLOCK TIME =====================
  {
    id: 'ch-29',
    orderIndex: 4,
    stage: 1,
    stageSubtitle: 'Stage 1 · A0 Foundations',
    level: 'A0',
    readingMinutes: 5,
    title: 'Numbers, Dates & Clock Time',
    germanTitle: 'Zahlen, Datum & Uhrzeit',
    summary:
      'Count from 0 to 1,000, read two-digit numbers back-to-front (`einundzwanzig`), write German dates (`am 3. Mai`), and tell official vs. casual clock time (`halb acht`).',
    learningObjective:
      'Say and understand German numbers, birthdays/dates, and both official (24-hour) and casual (12-hour) clock times.',
    quickRule:
      'Numbers **21–99 read ones BEFORE tens** with `und` (*24 = vierundzwanzig*). Dates take **ordinal endings** (`am ersten / dritten / zwanzigsten`). In casual time, **`halb acht` = 7:30** ("half *toward* eight"!), NOT 8:30!',
    intuition: [
      'The #1 surprise for learners is **`halb + NEXT hour`**: think of a clock filling up toward the next hour. `halb acht` = halfway to 8:00 = **7:30**. `halb eins` = **12:30**.',
      '**Vietnamese contrast:** Vietnamese reads 24 left-to-right (*hai mươi tư*) and dates as *ngày 3 tháng 5*. German flips 24 to *four-and-twenty* (`vierundzwanzig`), and writes dates **`day.month.year`** with dots (`03.05.2026`).',
    ],
    formulaBox: {
      title: 'Two Ways to Tell Time (Official vs. Casual)',
      tokens: [
        { label: 'Official (24h)', role: 'subject', subLabel: '14:30 = vierzehn Uhr dreißig' },
        { label: '|', role: 'neutral' },
        { label: 'Casual (12h)', role: 'verb', subLabel: '14:30 = halb drei' },
        { label: '|', role: 'neutral' },
        { label: 'Preposition', role: 'prep', subLabel: 'um 14:30 Uhr' },
      ],
      exampleDe: 'Der Termin ist am 15. Mai um halb drei.',
      exampleEn: 'The appointment is on May 15th at 2:30 PM.',
    },
    sections: [
      {
        id: 'ch-29-s1',
        heading: 'Numbers 0–100+ (Key Quirks)',
        paragraphs: [
          'Numbers 0–12 are unique (`null, eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn, elf, zwölf`). Watch **`sechzehn` / `sechzig`** (drops `s`) and **`siebzehn` / `siebzig`** (drops `en`) and **`dreißig`** (takes `ß`, NOT `z`!).',
          'For 21–99, **`eins` drops `-s`** before `und`: **`einundzwanzig`** (NOT *einsundzwanzig*). All numbers below 1,000,000 are written as **one single word**!',
        ],
      },
      {
        id: 'ch-29-s2',
        heading: 'Dates & Ordinal Numbers',
        paragraphs: [
          'Add **`-te`** for 1–19 and **`-ste`** for 20+. After **`am`** (on a date) add **`-n`**: `am 1. Mai` (*am ers**ten** Mai*), `am 3. Juni` (*am drit**ten** Juni*), `am 20. August` (*am zwanzigs**ten** August*).',
          'Years 1100–1999 are read in **hundreds** (*1995 = neunzehnhundertfünfundneunzig*); years 2000+ are read in **thousands** (*2026 = zweitausendsechsundzwanzig*).',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-29-t1',
        title: 'Official (24h) vs. Casual (12h) Clock Time',
        subtitle: 'Use official time for trains/flights; casual time with friends.',
        headers: ['Clock', 'Official (24h)', 'Casual (12h)'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['08:00', 'acht Uhr', 'acht (Uhr)'], maskIndices: [2], speakText: 'Es ist acht Uhr.' },
          { cells: ['08:15', 'acht Uhr fünfzehn', 'Viertel nach acht'], maskIndices: [2], speakText: 'Es ist Viertel nach acht.' },
          { cells: ['08:30', 'acht Uhr dreißig', 'halb neun'], maskIndices: [2], speakText: 'Es ist halb neun.' },
          { cells: ['08:45', 'acht Uhr fünfundvierzig', 'Viertel vor neun'], maskIndices: [2], speakText: 'Es ist Viertel vor neun.' },
          { cells: ['14:20', 'vierzehn Uhr zwanzig', 'zwanzig nach zwei'], maskIndices: [1, 2], speakText: 'Es ist vierzehn Uhr zwanzig.' },
          { cells: ['19:55', 'neunzehn Uhr fünfundfünfzig', 'fünf vor acht'], maskIndices: [2], speakText: 'Es ist fünf vor acht.' },
        ],
      },
      {
        id: 'ch-29-t2',
        title: 'Irregular Ordinal Numbers (`am + -n`)',
        headers: ['Number', 'Base Ordinal', 'With `am` (Date)'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['1.', 'erste', 'am ersten'], maskIndices: [2], speakText: 'am ersten Mai' },
          { cells: ['3.', 'dritte', 'am dritten'], maskIndices: [2], speakText: 'am dritten Oktober' },
          { cells: ['7.', 'siebte', 'am siebten'], maskIndices: [2], speakText: 'am siebten April' },
          { cells: ['8.', 'achte', 'am achten'], maskIndices: [2], speakText: 'am achten Juni' },
          { cells: ['20.', 'zwanzigste', 'am zwanzigsten'], maskIndices: [2], speakText: 'am zwanzigsten Juli' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-29-c1',
        title: 'The `halb` Trap: Always Points to the NEXT Hour!',
        items: [
          { spans: [{ text: '07:30 → ' }, { text: 'halb acht', role: 'timePlace', tag: 'half TO 8' }], rawDe: 'Es ist halb acht.', en: 'It is 7:30 (halfway toward 8:00).' },
          { spans: [{ text: '08:30 → ' }, { text: 'halb neun', role: 'timePlace', tag: 'half TO 9' }], rawDe: 'Es ist halb neun.', en: 'It is 8:30 (halfway toward 9:00).' },
        ],
        deltaExplanation: 'If you hear `halb X`, subtract **30 minutes** from X: `halb zehn` = 9:30.',
      },
      {
        id: 'ch-29-c2',
        title: '`am` (Day/Date) vs. `um` (Clock Time) vs. `im` (Month/Year/Season)',
        items: [
          { spans: [{ text: 'am', role: 'prep', tag: 'date/day' }, { text: ' 12. Mai · ' }, { text: 'um', role: 'prep', tag: 'clock' }, { text: ' 18 Uhr · ' }, { text: 'im', role: 'prep', tag: 'month' }, { text: ' Mai' }], rawDe: 'Wir treffen uns am 12. Mai um 18 Uhr.', en: 'We meet on May 12th at 6 PM.' },
        ],
        deltaExplanation: '`am` for days/dates, `um` for clock hours, `im` for months & seasons.',
      },
    ],
    achtungTips: [
      {
        id: 'ch-29-a1',
        title: '`halb neun` = 8:30, NOT 9:30!',
        wrong: 'Meeting at 9:30 when someone says `halb neun`',
        right: '`halb neun` = **8:30** · `halb zehn` = **9:30**.',
        explanation: 'German thinks "halfway **to** nine". Missing this makes you one full hour late!',
        ruleTag: 'Clock Time',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-29-a2',
        title: 'Do NOT Write `in 2026`!',
        wrong: 'Ich fahre *in 2026* nach Deutschland.',
        right: 'Ich fahre **2026** (or **im Jahr 2026**) nach Deutschland.',
        explanation: 'German never uses bare `in` directly before a year number. Either omit the preposition or say `im Jahr`.',
        ruleTag: 'Years',
        learnerFocus: 'EN',
      },
      {
        id: 'ch-29-a3',
        title: 'Spelling `dreißig`, `sechzehn`, `siebzehn`',
        wrong: '*dreizig, sechszehn, siebenzehn, einsundzwanzig*',
        right: '**`dreißig`**, **`sechzehn`**, **`siebzehn`**, **`einundzwanzig`**.',
        explanation: 'Watch the three tiny stem drops and `ß` in 30.',
        ruleTag: 'Spelling',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-29-ex1',
        title: 'Regional Time: `dreiviertel` vs. `Viertel vor`',
        summary: 'Eastern/Southern Germany says `dreiviertel acht` = **7:45**.',
        details: 'Just like `halb acht` (halfway to 8), `dreiviertel acht` means 3/4 of the way to 8 (7:45), and `viertel acht` means 7:15. `Viertel nach sieben` and `Viertel vor acht` are understood everywhere!',
      },
    ],
    revisionSummary: {
      coreRules: [
        '21–99 read **ones + `und` + tens** (`einundzwanzig`).',
        'Casual time: **`halb X` = (X − 1):30** (`halb acht = 7:30`).',
        'Prepositions: **`am`** (day/date), **`um`** (clock time), **`im`** (month/season).',
      ],
      patterns: ['`am 1. / 3. / 7. / 8. / 20.` → `ersten / dritten / siebten / achten / zwanzigsten`', 'Bare year (`2026`) or `im Jahr 2026`'],
      exceptions: ['`dreißig` (with `ß`), `sechzehn`, `siebzehn`', 'Never say `*in 2026*`'],
      keyExamples: [
        { de: 'Mein Geburtstag ist am dritten Oktober.', en: 'My birthday is on October 3rd.' },
        { de: 'Der Zug fährt um Viertel vor neun ab.', en: 'The train departs at 8:45.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-28', relation: 'prerequisite', note: 'Pronunciation & ß spelling' },
      { id: 'ch-31', relation: 'next', note: 'Time expressions & temporal prepositions' },
    ],
    quickPractice: [
      {
        id: 'ch-29-qp1', type: 'mcq', prompt: 'What time is **`halb zehn`**?',
        options: ['9:30', '10:30', '9:15', '10:15'], answer: '9:30',
        explanation: '`halb` counts toward the **next** hour: halfway to 10 = **9:30**.',
      },
      {
        id: 'ch-29-qp2', type: 'cloze', prompt: 'Write the number **34** in German as one word:',
        sentenceBefore: '34 =', answer: 'vierunddreißig', acceptedAnswers: ['vierunddreissig', 'vierunddreißig'],
        hint: 'four-and-thirty', explanation: 'Ones first + `und` + tens: `vier` + `und` + `dreißig`.',
      },
      {
        id: 'ch-29-qp3', type: 'mcq', prompt: 'Which preposition introduces a clock time?',
        options: ['um', 'am', 'im', 'in'], answer: 'um',
        explanation: 'Always use **`um`** for clock times (*um acht Uhr*).',
      },
      {
        id: 'ch-29-qp4', type: 'word-order', prompt: 'Arrange: "The film starts at 8:30."',
        words: ['an.', 'fängt', 'halb', 'Der', 'um', 'Film', 'neun'],
        correctOrder: ['Der', 'Film', 'fängt', 'um', 'halb', 'neun', 'an.'],
        explanation: '`Der Film` (Pos. 1) + `fängt` (V2) + `um halb neun` + separable `an.`.',
      },
    ],
    masteryTest: [
      { id: 'ch-29-m1', type: 'mcq', subtopic: 'clock-time', difficulty: 1, ruleName: 'halb + next hour', prompt: 'What time is **`halb eins`**?', options: ['12:30', '1:30', '1:15', '12:45'], answer: '12:30', explanation: 'Halfway toward 1:00 = **12:30**.', mistakeType: 'Meaning', itemLabel: 'ch-29 · halb eins = 12:30' },
      { id: 'ch-29-m2', type: 'mcq', subtopic: 'numbers', difficulty: 1, ruleName: 'Two-digit order', prompt: 'How do you write **47** in German?', options: ['siebenundvierzig', 'vierzigundsieben', 'siebenzigundvier', 'vierundsiebzig'], answer: 'siebenundvierzig', explanation: 'Read ones before tens: 7 (`sieben`) + `und` + 40 (`vierzig`).', mistakeType: 'Spelling', itemLabel: 'ch-29 · 47 = siebenundvierzig' },
      { id: 'ch-29-m3', type: 'mcq', subtopic: 'numbers', difficulty: 1, ruleName: 'Irregular tens', prompt: 'Choose the correct spelling of **30**:', options: ['dreißig', 'dreizig', 'dreibig', 'dreisig'], answer: 'dreißig', explanation: '30 is the only ten spelled with **`-ßig`** instead of `-zig`.', mistakeType: 'Spelling', itemLabel: 'ch-29 · dreißig' },
      { id: 'ch-29-m4', type: 'mcq', subtopic: 'dates', difficulty: 1, ruleName: 'Ordinal with am', prompt: 'Complete: "Wir fliegen am ___ Mai." (3rd)', options: ['dritten', 'drei', 'dritte', 'dreite'], answer: 'dritten', explanation: 'After `am`, ordinal 3 is irregular **`dritten`**.', mistakeType: 'Spelling', itemLabel: 'ch-29 · am dritten Mai' },
      { id: 'ch-29-m5', type: 'mcq', subtopic: 'clock-time', difficulty: 1, ruleName: 'Viertel nach/vor', prompt: 'What is **10:45** in casual German?', options: ['Viertel vor elf', 'Viertel nach zehn', 'Viertel vor zehn', 'halb elf'], answer: 'Viertel vor elf', explanation: '15 minutes before 11:00 = **`Viertel vor elf`**.', mistakeType: 'Meaning', itemLabel: 'ch-29 · Viertel vor elf' },
      { id: 'ch-29-m6', type: 'mcq', subtopic: 'dates', difficulty: 2, ruleName: 'Years (no in)', prompt: 'Which sentence expresses "in 2025" naturally?', options: ['2025 fahre ich nach Wien.', 'In 2025 fahre ich nach Wien.', 'Am 2025 fahre ich nach Wien.', 'Um 2025 fahre ich nach Wien.'], answer: '2025 fahre ich nach Wien.', explanation: 'Never put bare `in` before a year — state the year alone or use `im Jahr 2025`.', mistakeType: 'Grammar', itemLabel: 'ch-29 · year without in' },
      { id: 'ch-29-m7', type: 'cloze', subtopic: 'numbers', difficulty: 1, ruleName: 'eins drops -s', prompt: 'Write **21** in German:', sentenceBefore: '21 =', answer: 'einundzwanzig', acceptedAnswers: ['einundzwanzig'], hint: 'ein- not eins-', explanation: '`eins` drops `-s` before `und`: **`einundzwanzig`**.', mistakeType: 'Spelling', itemLabel: 'ch-29 · einundzwanzig' },
      { id: 'ch-29-m8', type: 'mcq', subtopic: 'dates', difficulty: 2, ruleName: 'Ordinal 1st', prompt: 'How do you read `am 1. Januar` aloud?', options: ['am ersten Januar', 'am eins Januar', 'am einten Januar', 'im ersten Januar'], answer: 'am ersten Januar', explanation: '1st is irregular (`erste`); after `am` it takes `-n`: **`am ersten Januar`**.', mistakeType: 'Spelling', itemLabel: 'ch-29 · am ersten Januar' },
      { id: 'ch-29-m9', type: 'mcq', subtopic: 'numbers', difficulty: 2, ruleName: '16 & 17 drops', prompt: 'Which spelling is correct for **16** and **17**?', options: ['sechzehn · siebzehn', 'sechszehn · siebenzehn', 'sechzehn · siebenzehn', 'sechszehn · siebzehn'], answer: 'sechzehn · siebzehn', explanation: 'Both shorten their stems: `sech-zehn` and `sieb-zehn` (also `sechzig`, `siebzig`).', mistakeType: 'Spelling', itemLabel: 'ch-29 · sechzehn/siebzehn' },
      { id: 'ch-29-m10', type: 'word-order', subtopic: 'clock-time', difficulty: 2, ruleName: 'Time with V2', prompt: 'Arrange: "At 9 o\'clock the course starts."', words: ['fängt', 'der', 'an.', 'Kurs', 'Uhr', 'Um', 'neun'], correctOrder: ['Um', 'neun', 'Uhr', 'fängt', 'der', 'Kurs', 'an.'], answer: 'Um neun Uhr fängt der Kurs an.', explanation: '`Um neun Uhr` (Pos. 1) forces inversion: `fängt` (V2) + `der Kurs` + `an.`.', mistakeType: 'Satzbau', itemLabel: 'ch-29 · Um neun Uhr fängt...' },
    ],
  },
];
