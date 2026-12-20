import type { GrammarChapter } from '../../types/grammar';

export const CHAPTERS_B1_EXTRA_2: GrammarChapter[] = [
  // ===================== CH-38: PLUSQUAMPERFEKT & PAST SEQUENCING =====================
  {
    id: 'ch-38',
    orderIndex: 38,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    level: 'B1',
    readingMinutes: 5,
    title: 'Plusquamperfekt & Past Clause Sequencing',
    germanTitle: 'Plusquamperfekt, nachdem & bevor',
    summary:
      'Describe the **"past before the past"** using **`hatte / war + Partizip II`**, and chain events cleanly with **`nachdem`**, **`bevor`**, and **`sobald`**.',
    learningObjective:
      'Sequence two past events accurately using `Plusquamperfekt` for the earlier action and `Präteritum`/`Perfekt` for the later action.',
    quickRule:
      '**`Plusquamperfekt`** = **`hatte` or `war` (Pos. 2)** + **`Partizip II` (End)**. It obeys the **exact same `haben/sein` rule as `Perfekt`**! After **`nachdem`** ("after"), step **one tense BACK** (*Plusquamperfekt*, then *Präteritum/Perfekt*).',
    intuition: [
      'When telling a past story, **`Plusquamperfekt`** simply puts an earlier event in the **background before** your main past event: *Als ich ankam, **war** der Zug schon **abgefahren**.* ("The train had already left.")',
    ],
    formulaBox: {
      title: 'Two-Step Timeline With `nachdem`',
      tokens: [
        { label: '1st Event: nachdem + PQP', role: 'clause', subLabel: 'hatte / war + P.II (END)' },
        { label: ', ', role: 'neutral' },
        { label: '2nd Event: Präteritum / Perfekt', role: 'verb', subLabel: 'Verb hugs comma!' },
      ],
      exampleDe: 'Nachdem ich gefrühstückt hatte, ging ich zur Arbeit.',
      exampleEn: 'After I had eaten breakfast, I went to work.',
    },
    sections: [
      {
        id: 'ch-38-s1',
        heading: 'Comparing `nachdem` ("after") vs. `bevor` ("before")',
        paragraphs: [
          '**`nachdem`** requires a **tense shift** (earlier event = one step further back: *Plusquamperfekt* → *Präteritum/Perfekt*; OR *Perfekt* → *Präsens*).',
          '**`bevor`** is easier — both clauses usually stay in the **same tense** (*Bevor ich ging, schloss ich die Tür.*).',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-38-t1',
        title: '`nachdem` Tense-Shift Pairs',
        headers: ['Time Frame', 'nachdem-Clause (Earlier)', 'Main Clause (Later)'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['Past', 'Plusquamperfekt (`hatte/war + P.II`)', 'Präteritum (`ging`) or Perfekt (`bin gegangen`)'], maskIndices: [1, 2], speakText: 'Nachdem ich gegessen hatte, ging ich spazieren.' },
          { cells: ['Present / Future', 'Perfekt (`habe/bin + P.II`)', 'Präsens (`gehe`)'], maskIndices: [1, 2], speakText: 'Nachdem ich gegessen habe, gehe ich spazieren.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-38-c1',
        title: '`nachdem` (Shift Back) vs. `bevor` (Same Tense)',
        items: [
          { spans: [{ text: 'Nachdem', role: 'connector', tag: 'earlier' }, { text: ' er gelernt ' }, { text: 'hatte', role: 'verb', tag: 'PQP' }, { text: ', machte er Pause.' }], rawDe: 'Nachdem er gelernt hatte, machte er Pause.', en: 'After he had studied, he took a break.' },
          { spans: [{ text: 'Bevor', role: 'connector', tag: 'before' }, { text: ' er Pause machte, ' }, { text: 'lernte', role: 'verb', tag: 'Prät.' }, { text: ' er.' }], rawDe: 'Bevor er Pause machte, lernte er.', en: 'Before he took a break, he studied.' },
        ],
        deltaExplanation: 'Look at the **order on the timeline**: `nachdem` marks Event #1 so it steps back into **Plusquamperfekt** (`hatte gelernt`).',
      },
    ],
    achtungTips: [
      {
        id: 'ch-38-a1',
        title: 'Do NOT Confuse **`nachdem`** (Clause) With **`danach`** (Adverb)!',
        wrong: '*Danach ich gegessen hatte...* / *Ich aß. Nachdem ging ich.*',
        right: '**`Nachdem`** ich gegessen hatte, ging ich. · Ich aß. **`Danach`** ging ich.',
        explanation: '**`nachdem`** is a subordinator (comma + verb at end). **`danach`** is a Position-1 adverb (verb in Pos. 2, inversion!).',
        ruleTag: 'nachdem vs. danach',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-38-ex1',
        title: 'Keep `sein` Verbs With **`war`**, NOT `hatte`!',
        summary: '*Als ich kam, **war** sie schon **gegangen**.* (NOT *hatte gegangen*!)',
        details: 'Any verb that uses `sein` in Perfekt (`gehen, fahren, bleiben, aufstehen, einschlafen, passieren`) uses **`war`** in Plusquamperfekt.',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Plusquamperfekt = **`hatte / war` + `Partizip II`** (same `haben/sein` split as Perfekt!).',
        '**`nachdem`** triggers a tense step-back: PQP → Präteritum/Perfekt, or Perfekt → Präsens.',
        '**`nachdem`** (verb-final clause) ≠ **`danach`** (Pos. 1 adverb, V2 inversion).',
      ],
      patterns: ['`Nachdem + Subj + P.II + hatte/war, Verb + Subj...`'],
      exceptions: ['`bevor` keeps the same tense in both clauses'],
      keyExamples: [
        { de: 'Nachdem wir angekommen waren, suchten wir das Hotel.', en: 'After we had arrived, we looked for the hotel.' },
        { de: 'Er hatte den Schlüssel vergessen.', en: 'He had forgotten the key.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-18', relation: 'prerequisite', note: 'Perfekt (haben/sein + P.II)' },
      { id: 'ch-19', relation: 'prerequisite', note: 'Präteritum (hatte/war)' },
      { id: 'ch-34', relation: 'prerequisite', note: 'als vs. wenn' },
    ],
    quickPractice: [
      { id: 'ch-38-qp1', type: 'mcq', prompt: 'Complete Plusquamperfekt: "Als wir kamen, ___ der Bus schon abgefahren."', options: ['war', 'hatte', 'ist', 'wurde'], answer: 'war', explanation: '`abfahren` takes `sein` → Plusquamperfekt **`war ... abgefahren`**.' },
      { id: 'ch-38-qp2', type: 'mcq', prompt: 'Choose `nachdem` or `danach`: "Ich duschte mich. ___ frühstückte ich."', options: ['Danach', 'Nachdem', 'Bevor', 'Als'], answer: 'Danach', explanation: 'Followed directly by verb `frühstückte` (V2 inversion) → adverb **`Danach`**.' },
      { id: 'ch-38-qp3', type: 'cloze', prompt: 'Complete Plusquamperfekt of `kaufen`:', sentenceBefore: 'Nachdem ich das Ticket gekauft', sentenceAfter: ', stieg ich ein.', answer: 'hatte', acceptedAnswers: ['hatte'], hint: 'past of habe', explanation: '`kaufen` uses `haben` → **`hatte`** at the end of the `nachdem`-clause.' },
      { id: 'ch-38-qp4', type: 'word-order', prompt: 'Arrange: "After she had arrived, she called me."', words: ['mich', 'sie', 'rief', 'angekommen', 'an.', 'war,', 'Nachdem', 'sie'], correctOrder: ['Nachdem', 'sie', 'angekommen', 'war,', 'rief', 'sie', 'mich', 'an.'], explanation: 'Verb-comma-verb: `..., war, rief sie mich an.`' },
    ],
    masteryTest: [
      { id: 'ch-38-m1', type: 'mcq', subtopic: 'pqp-aux', difficulty: 1, ruleName: 'hatte vs. war', prompt: 'Complete: "Er ___ schon eingeschlafen, als ich nach Hause kam."', options: ['war', 'hatte', 'ist', 'wurde'], answer: 'war', explanation: '`einschlafen` is a change of state (`sein`) → **`war eingeschlafen`**.', mistakeType: 'Grammar', itemLabel: 'ch-38 · war eingeschlafen' },
      { id: 'ch-38-m2', type: 'mcq', subtopic: 'nachdem-danach', difficulty: 1, ruleName: 'nachdem vs. danach', prompt: 'Complete: "___ ich den Film gesehen hatte, las ich ein Buch."', options: ['Nachdem', 'Danach', 'Dann', 'Vorher'], answer: 'Nachdem', explanation: 'Verb-final subordinate clause requires **`Nachdem`**.', mistakeType: 'Satzbau', itemLabel: 'ch-38 · Nachdem clause' },
      { id: 'ch-38-m3', type: 'mcq', subtopic: 'nachdem-tense', difficulty: 2, ruleName: 'nachdem tense shift', prompt: 'Complete: "Nachdem wir gegessen ___, gehen wir ins Café."', options: ['haben', 'hatten', 'essen', 'aßen'], answer: 'haben', explanation: 'Main clause is **Präsens** (`gehen`), so `nachdem` steps back 1 tense to **Perfekt (`haben`)**!', mistakeType: 'Grammar', itemLabel: 'ch-38 · Perfekt + Präsens' },
      { id: 'ch-38-m4', type: 'mcq', subtopic: 'nachdem-danach', difficulty: 1, ruleName: 'danach V2 inversion', prompt: 'Complete: "Er lernte zwei Stunden. ___ ging er spazieren."', options: ['Danach', 'Nachdem', 'Weil', 'Während'], answer: 'Danach', explanation: 'Position-1 adverb **`Danach`** triggers V2 inversion (`ging er`).', mistakeType: 'Satzbau', itemLabel: 'ch-38 · Danach ging er' },
      { id: 'ch-38-m5', type: 'cloze', subtopic: 'pqp-aux', difficulty: 2, ruleName: 'PQP verb-final', prompt: 'Fill in the missing auxiliary (`ich`):', sentenceBefore: 'Bevor ich umzog,', sentenceAfter: 'ich schon eine Wohnung gefunden.', answer: 'hatte', acceptedAnswers: ['hatte'], hint: 'had found', explanation: '`finden` uses `haben` → **`hatte`** (V2 because `Bevor...` is Slot 1!).', mistakeType: 'Grammar', itemLabel: 'ch-38 · hatte gefunden' },
      { id: 'ch-38-m6', type: 'mcq', subtopic: 'pqp-aux', difficulty: 2, ruleName: 'bleiben takes war', prompt: 'Complete: "Sie sagte, dass sie lange in Bonn geblieben ___."', options: ['war', 'hatte', 'ist', 'hat'], answer: 'war', explanation: '`bleiben` always uses `sein` → **`war geblieben`**.', mistakeType: 'Grammar', itemLabel: 'ch-38 · geblieben war' },
      { id: 'ch-38-m7', type: 'transformation', subtopic: 'nachdem-tense', difficulty: 3, ruleName: 'Two sentences → nachdem', instruction: 'Join with "Nachdem" (earlier event = lernen):', sourceSentence: 'Ich lernte für die Prüfung. Dann ging ich schlafen.', prompt: 'Combine with **`Nachdem`**: „Ich lernte für die Prüfung. Dann ging ich schlafen.“', answer: 'Nachdem ich für die Prüfung gelernt hatte, ging ich schlafen.', acceptedAnswers: ['Nachdem ich für die Prüfung gelernt hatte, ging ich schlafen', 'Nachdem ich für die Prüfung gelernt hatte, bin ich schlafen gegangen.'], explanation: 'Step `lernte` back to **`gelernt hatte`** and hug the comma with **`ging`**.', mistakeType: 'Satzbau', itemLabel: 'ch-38 · nachdem join' },
      { id: 'ch-38-m8', type: 'mcq', subtopic: 'bevor-vs-nachdem', difficulty: 2, ruleName: 'bevor same tense', prompt: 'Complete: "___ ich das Haus verließ, schloss ich alle Fenster."', options: ['Bevor', 'Nachdem', 'Danach', 'Seit'], answer: 'Bevor', explanation: 'Leaving happened *after* closing windows → **`Bevor`** (same tense!).', mistakeType: 'Meaning', itemLabel: 'ch-38 · Bevor meaning' },
      { id: 'ch-38-m9', type: 'error-correction', subtopic: 'pqp-aux', difficulty: 2, ruleName: 'Fix hatte → war', instruction: 'Fix the Plusquamperfekt auxiliary:', sourceSentence: 'Nachdem er nach Berlin gefahren hatte, besuchte er mich.', prompt: 'Correct: „Nachdem er nach Berlin gefahren hatte, besuchte er mich.“', answer: 'Nachdem er nach Berlin gefahren war, besuchte er mich.', acceptedAnswers: ['Nachdem er nach Berlin gefahren war, besuchte er mich'], explanation: '`fahren` (movement A→B) takes `sein`, so Plusquamperfekt uses **`war`**.', mistakeType: 'Grammar', itemLabel: 'ch-38 · gefahren war' },
      { id: 'ch-38-m10', type: 'mcq', subtopic: 'sobald', difficulty: 3, ruleName: 'sobald = as soon as', prompt: 'Complete: "Ruf mich an, ___ du in München angekommen bist!"', options: ['sobald', 'danach', 'bevor', 'trotzdem'], answer: 'sobald', explanation: '`sobald` ("as soon as") pairs Perfekt with an immediate main-clause action.', mistakeType: 'Meaning', itemLabel: 'ch-38 · sobald' },
    ],
  },

  // ===================== CH-39: PAIRED CONJUNCTIONS & DISCOURSE CONNECTORS =====================
  {
    id: 'ch-39',
    orderIndex: 39,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    level: 'B1',
    readingMinutes: 6,
    title: 'Paired Conjunctions & Discourse Connectors',
    germanTitle: 'Zweiteilige Konjunktionen & Konnektoren',
    summary:
      'Sound fluent at B1 level using **paired conjunctions** (`entweder...oder, weder...noch, sowohl...als auch, nicht nur...sondern auch, zwar...aber, je...desto`) and **Position-1 connectors** (`deshalb, trotzdem, außerdem, sonst`).',
    learningObjective:
      'Link ideas logically across sentences using paired conjunctions and distinguish **Pos. 0**, **Pos. 1 (inversion)**, and **Verb-Final** connectors.',
    quickRule:
      'Always sort every connector into its **word-order bucket**:\n- **Pos. 0 (no flip):** `und, aber, oder, denn, sondern`\n- **Pos. 1 (V2 flip!):** `deshalb, trotzdem, außerdem, dann, sonst, allerdings`\n- **Verb-Final (comma):** `weil, obwohl, während, indem, sodass, je ...`',
    intuition: [
      'The crown jewel of B1 speaking exams is **`je ... desto`** ("the more ..., the more ..."): **`je`** acts like a **subordinator** (verb goes **END**), and **`desto`** pulls the **comparative + verb** right together (**`je` + comp + ... + Verb, `desto` + comp + Verb + Subj**)!',
    ],
    formulaBox: {
      title: 'The `je ... desto` Signature Formula',
      tokens: [
        { label: 'je + Comp.', role: 'clause', subLabel: 'e.g. je mehr' },
        { label: '... Verb', role: 'verb', subLabel: 'END of clause 1!' },
        { label: ', ', role: 'neutral' },
        { label: 'desto + Comp.', role: 'ending', subLabel: 'e.g. desto besser' },
        { label: 'Verb + Subj', role: 'verb', subLabel: 'V2 inversion!' },
      ],
      exampleDe: 'Je mehr ich übe, desto besser spreche ich Deutsch.',
      exampleEn: 'The more I practice, the better I speak German.',
    },
    sections: [
      {
        id: 'ch-39-s1',
        heading: 'Comparing Cause & Concession Pairs (`weil / denn / deshalb` & `obwohl / trotzdem`)',
        paragraphs: [
          'For **B1 writing**, vary your connectors instead of repeating `weil` five times: use **`denn`** (Pos. 0), **`weil / da`** (verb-final), or **`deshalb / deswegen / daher`** (Pos. 1). Same for contrast: **`obwohl`** (verb-final) vs. **`trotzdem / dennoch`** (Pos. 1)!',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-39-t1',
        title: 'All 6 Essential Paired Conjunctions',
        headers: ['Pair', 'Meaning', 'Example'],
        caseFilterable: false,
        hideable: true,
        rows: [
          { cells: ['entweder ... oder', 'either ... or', 'Wir fahren entweder mit dem Zug oder mit dem Bus.'], maskIndices: [0], speakText: 'Entweder mit dem Zug oder mit dem Bus.' },
          { cells: ['weder ... noch', 'neither ... nor', 'Er trinkt weder Kaffee noch Tee.'], maskIndices: [0], speakText: 'Er trinkt weder Kaffee noch Tee.' },
          { cells: ['sowohl ... als auch', 'both ... and', 'Sie spricht sowohl Deutsch als auch Englisch.'], maskIndices: [0], speakText: 'Sie spricht sowohl Deutsch als auch Englisch.' },
          { cells: ['nicht nur ... sondern auch', 'not only ... but also', 'Es ist nicht nur kalt, sondern auch windig.'], maskIndices: [0], speakText: 'Es ist nicht nur kalt, sondern auch windig.' },
          { cells: ['zwar ... aber', 'admittedly ... but', 'Die Wohnung ist zwar klein, aber sie ist hell.'], maskIndices: [0], speakText: 'Die Wohnung ist zwar klein, aber hell.' },
          { cells: ['je ... desto / umso', 'the more ... the more', 'Je älter man wird, desto ruhiger wird man.'], maskIndices: [0], speakText: 'Je mehr ich lerne, desto besser wird mein Deutsch.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-39-c1',
        title: '`obwohl` (Verb-Final) vs. `trotzdem` (Pos. 1 Inversion)',
        items: [
          { spans: [{ text: 'Obwohl', role: 'connector', tag: 'Subord.' }, { text: ' es regnet, ' }, { text: 'gehen', role: 'verb', tag: 'V2' }, { text: ' wir raus.' }], rawDe: 'Obwohl es regnet, gehen wir raus.', en: 'Although it is raining, we go outside.' },
          { spans: [{ text: 'Es regnet. ' }, { text: 'Trotzdem', role: 'connector', tag: 'Pos 1!' }, { text: ' ' }, { text: 'gehen', role: 'verb', tag: 'V2' }, { text: ' wir raus.' }], rawDe: 'Es regnet. Trotzdem gehen wir raus.', en: 'It is raining. Nevertheless we go outside.' },
        ],
        deltaExplanation: 'Swap `obwohl` (attaches to the **problem**) with `trotzdem` (attaches to the **surprising result** + flips subject & verb!).',
      },
    ],
    achtungTips: [
      {
        id: 'ch-39-a1',
        title: 'Do NOT Add `nicht` With `weder ... noch`!',
        wrong: '*Ich habe **nicht** weder Zeit noch Geld.*',
        right: 'Ich habe **`weder`** Zeit **`noch`** Geld.',
        explanation: '`weder ... noch` is **already negative** — adding `nicht` or `kein` creates a double negative.',
        ruleTag: 'weder ... noch',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-39-a2',
        title: 'Invert After `deshalb` and `trotzdem`!',
        wrong: '*Es regnet, **deshalb ich nehme** den Bus.*',
        right: 'Es regnet, **`deshalb nehme ich`** den Bus.',
        explanation: '`deshalb` and `trotzdem` count as **Position 1**, pushing the subject right behind the verb!',
        ruleTag: 'Pos 1 Inversion',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-39-ex1',
        title: '`entweder` Can Stand in Pos. 0 OR Pos. 1',
        summary: 'Both `Entweder wir gehen...` AND `Entweder gehen wir...` occur in natural German.',
        details: 'Standard grammar prefers `Entweder` before the element being contrasted (`Wir essen entweder Pizza oder Pasta`), though Pos. 0 is widely accepted before two full clauses.',
      },
    ],
    revisionSummary: {
      coreRules: [
        '6 B1 pairs: `entweder...oder`, `weder...noch`, `sowohl...als auch`, `nicht nur...sondern auch`, `zwar...aber`, `je...desto`.',
        'Cause family: `denn` (0) · `weil/da` (End) · `deshalb/deswegen` (Pos. 1!).',
        'Contrast family: `aber` (0) · `obwohl` (End) · `trotzdem` (Pos. 1!).',
      ],
      patterns: ['`je + Comp + ... + Verb, desto + Comp + Verb + Subj.`'],
      exceptions: ['No `nicht/kein` with `weder ... noch`', 'Compare `indem` (by doing) vs. `sodass` (so that as a result)'],
      keyExamples: [
        { de: 'Die Prüfung war zwar schwer, aber ich habe sie bestanden.', en: 'The exam was admittedly hard, but I passed it.' },
        { de: 'Je früher wir losfahren, desto weniger Stau gibt es.', en: 'The earlier we leave, the less traffic there is.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-20', relation: 'prerequisite', note: 'Position 0 conjunctions' },
      { id: 'ch-21', relation: 'prerequisite', note: 'Subordinate clauses (weil, obwohl)' },
      { id: 'ch-24', relation: 'prerequisite', note: 'Comparatives (used in je...desto)' },
    ],
    quickPractice: [
      { id: 'ch-39-qp1', type: 'mcq', prompt: 'Complete: "___ ich mehr lese, ___ größer wird mein Wortschatz."', options: ['Je ... desto', 'Zwar ... aber', 'Weder ... noch', 'Sowohl ... als auch'], answer: 'Je ... desto', explanation: '"The more ..., the bigger ..." → **`Je ... desto`**.' },
      { id: 'ch-39-qp2', type: 'mcq', prompt: 'Choose the right word order after `trotzdem`:', options: ['Trotzdem gehe ich mit.', 'Trotzdem ich gehe mit.', 'Trotzdem mitgehe ich.', 'Trotzdem ich mitgehe.'], answer: 'Trotzdem gehe ich mit.', explanation: '`trotzdem` occupies Pos. 1 → verb **`gehe`** stays in Pos. 2!' },
      { id: 'ch-39-qp3', type: 'cloze', prompt: 'Complete the pair ("neither ... nor"):', sentenceBefore: 'Er isst weder Fleisch', sentenceAfter: 'Fisch.', answer: 'noch', acceptedAnswers: ['noch'], hint: 'weder ... ___', explanation: 'The fixed partner of `weder` is **`noch`**.' },
      { id: 'ch-39-qp4', type: 'mcq', prompt: 'Complete: "Das Hotel ist ___ teuer, ___ es liegt sehr zentral."', options: ['zwar ... aber', 'weder ... noch', 'je ... desto', 'entweder ... oder'], answer: 'zwar ... aber', explanation: 'Conceding one downside before a positive point → **`zwar ... aber`**.' },
    ],
    masteryTest: [
      { id: 'ch-39-m1', type: 'mcq', subtopic: 'paired', difficulty: 1, ruleName: 'sowohl ... als auch', prompt: 'Complete: "Sie spricht ___ Japanisch ___ Koreanisch."', options: ['sowohl ... als auch', 'weder ... oder', 'entweder ... noch', 'zwar ... desto'], answer: 'sowohl ... als auch', explanation: 'Both A and B → **`sowohl ... als auch`**.', mistakeType: 'Meaning', itemLabel: 'ch-39 · sowohl ... als auch' },
      { id: 'ch-39-m2', type: 'mcq', subtopic: 'paired', difficulty: 1, ruleName: 'weder ... noch', prompt: 'Complete: "Ich habe ___ Zeit ___ Lust auf Party."', options: ['weder ... noch', 'nicht ... weder', 'entweder ... oder', 'zwar ... aber'], answer: 'weder ... noch', explanation: 'Neither A nor B (no extra `nicht`!) → **`weder ... noch`**.', mistakeType: 'Meaning', itemLabel: 'ch-39 · weder ... noch' },
      { id: 'ch-39-m3', type: 'mcq', subtopic: 'discourse-pos1', difficulty: 2, ruleName: 'deshalb inversion', prompt: 'Complete: "Er ist krank, deshalb ___."', options: ['bleibt er zu Hause', 'er bleibt zu Hause', 'er zu Hause bleibt', 'zu Hause er bleibt'], answer: 'bleibt er zu Hause', explanation: '`deshalb` sits in Pos. 1, forcing V2 inversion: **`bleibt er zu Hause`**.', mistakeType: 'Satzbau', itemLabel: 'ch-39 · deshalb inversion' },
      { id: 'ch-39-m4', type: 'word-order', subtopic: 'je-desto', difficulty: 3, ruleName: 'je ... desto order', prompt: 'Arrange: "The longer I stay, the more I like Berlin."', words: ['ich', 'länger', 'bleibe,', 'Berlin.', 'desto', 'mag', 'Je', 'ich', 'lieber'], correctOrder: ['Je', 'länger', 'ich', 'bleibe,', 'desto', 'lieber', 'mag', 'ich', 'Berlin.'], answer: 'Je länger ich bleibe, desto lieber mag ich Berlin.', explanation: '`Je länger ich bleibe,` (verb end) + `desto lieber mag ich Berlin.` (verb immediately after comp.).', mistakeType: 'Satzbau', itemLabel: 'ch-39 · Je ... desto order' },
      { id: 'ch-39-m5', type: 'mcq', subtopic: 'paired', difficulty: 2, ruleName: 'nicht nur ... sondern auch', prompt: 'Complete: "Er ist nicht nur klug, ___ auch sehr hilfsbereit."', options: ['sondern', 'aber', 'denn', 'noch'], answer: 'sondern', explanation: 'Fixed pair: **`nicht nur ... sondern auch`**.', mistakeType: 'Grammar', itemLabel: 'ch-39 · nicht nur ... sondern auch' },
      { id: 'ch-39-m6', type: 'mcq', subtopic: 'discourse-pos1', difficulty: 2, ruleName: 'trotzdem vs. obwohl', prompt: 'Complete: "___ es kalt war, schwammen sie im See."', options: ['Obwohl', 'Trotzdem', 'Deshalb', 'Denn'], answer: 'Obwohl', explanation: 'Verb-final clause (`war` at end) requires subordinator **`Obwohl`**.', mistakeType: 'Satzbau', itemLabel: 'ch-39 · Obwohl verb-final' },
      { id: 'ch-39-m7', type: 'cloze', subtopic: 'paired', difficulty: 2, ruleName: 'entweder ... oder', prompt: 'Complete the paired conjunction ("either ... or"):', sentenceBefore: 'Entweder wir fahren heute', sentenceAfter: 'morgen früh.', answer: 'oder', acceptedAnswers: ['oder'], hint: 'entweder ... ___', explanation: '`entweder` always pairs with **`oder`**.', mistakeType: 'Meaning', itemLabel: 'ch-39 · entweder ... oder' },
      { id: 'ch-39-m8', type: 'mcq', subtopic: 'discourse-pos1', difficulty: 2, ruleName: 'sonst = otherwise', prompt: 'Complete: "Beeil dich, ___ verpassen wir den Zug!"', options: ['sonst', 'deshalb', 'außerdem', 'trotzdem'], answer: 'sonst', explanation: 'Warning/consequence ("otherwise") → **`sonst`** (Pos. 1 inversion!).', mistakeType: 'Meaning', itemLabel: 'ch-39 · sonst' },
      { id: 'ch-39-m9', type: 'error-correction', subtopic: 'discourse-pos1', difficulty: 2, ruleName: 'Fix deshalb word order', instruction: 'Fix the word order:', sourceSentence: 'Ich habe Fieber, deshalb ich bleibe im Bett.', prompt: 'Correct: „Ich habe Fieber, deshalb ich bleibe im Bett.“', answer: 'Ich habe Fieber, deshalb bleibe ich im Bett.', acceptedAnswers: ['Ich habe Fieber, deshalb bleibe ich im Bett'], explanation: '`deshalb` fills Position 1, so **`bleibe`** must come before **`ich`**.', mistakeType: 'Satzbau', itemLabel: 'ch-39 · deshalb bleibe ich' },
      { id: 'ch-39-m10', type: 'mcq', subtopic: 'b1-subord', difficulty: 3, ruleName: 'indem vs. sodass', prompt: 'Complete: "Man lernt am besten, ___ man jeden Tag spricht." (by doing)', options: ['indem', 'sodass', 'obwohl', 'während'], answer: 'indem', explanation: '**`indem`** expresses method/means ("by doing X"); `sodass` expresses a result.', mistakeType: 'Meaning', itemLabel: 'ch-39 · indem (by doing)' },
    ],
  },

  // ===================== CH-40: ADVANCED WORD ORDER, N-DECLENSION & TRANSFORMATIONS =====================
  {
    id: 'ch-40',
    orderIndex: 40,
    stage: 4,
    stageSubtitle: 'Stage 4 · B1 Independent Language Use',
    level: 'B1',
    readingMinutes: 6,
    title: 'Advanced Word Order, N-Declension & Transformations',
    germanTitle: 'Satzfeld, N-Deklination & Satzumformung',
    summary:
      'Tie together B1 syntax: **TeKaMoLo** inside complex brackets, **N-declension weak masculine nouns** (`den Studenten, dem Kollegen, des Herrn`), and transforming clauses into compact **nominal/verbal** styles.',
    learningObjective:
      'Order multi-element German clauses cleanly using TeKaMoLo, inflect weak masculine nouns accurately, and transform complex sentences between verbal and nominal styles.',
    quickRule:
      '**TeKaMoLo** orders the middle field: **T**emporal (when?) → **K**ausal (why?) → **M**odal (how?) → **L**okal (where?). **N-declension** adds **`-n / -en`** to weak masculine nouns in **every case except Nominativ singular** (*den/dem/des Student**en***)!',
    intuition: [
      'A classic B1 exam skill is **switching between a `weil/obwohl/während`-clause and a prepositional phrase**: *`weil es regnet`* ↔ *`wegen des Regens`*; *`obwohl ich müde bin`* ↔ *`trotz meiner Müdigkeit`*; *`während ich arbeite`* ↔ *`während der Arbeit`*.',
    ],
    formulaBox: {
      title: 'TeKaMoLo Middle Field Blueprint',
      tokens: [
        { label: 'Temporal', role: 'timePlace', subLabel: 'When? (heute)' },
        { label: 'Kausal', role: 'connector', subLabel: 'Why? (wegen Stau)' },
        { label: 'Modal', role: 'prep', subLabel: 'How? (mit dem Rad)' },
        { label: 'Lokal', role: 'object', subLabel: 'Where? (ins Büro)' },
      ],
      exampleDe: 'Er fährt heute wegen des Staus mit dem Rad ins Büro.',
      exampleEn: 'Today he rides by bike to the office because of the traffic jam.',
    },
    sections: [
      {
        id: 'ch-40-s1',
        heading: 'Weak Masculine Nouns (`N-Deklination`)',
        paragraphs: [
          'Only **masculine** nouns (nearly all referring to people or animals) belong to N-declension. Once they leave Nominativ singular, they take **`-n`** or **`-en`** in Akkusativ, Dativ, AND Genitiv singular (and plural):',
        ],
        bullets: [
          '**End in `-e` (masc. people/animals):** `der Junge, der Kollege, der Kunde, der Löwe, der Franzose` → `den/dem/des Jungen, Kollegen, Kunden`.',
          '**End in `-ent, -ant, -ist, -at, -oge`:** `der Student, der Praktikant, der Polizist, der Tourist, der Biologe` → `den/dem/des Studenten`.',
          '**Special irregulars:** **`der Herr → den/dem/des Herrn`**, **`der Mensch → den Menschen`**, **`der Nachbar → den Nachbarn`**, and **`der Name → des Namens`** (adds `-ns` in Genitiv!).',
        ],
      },
    ],
    tables: [
      {
        id: 'ch-40-t1',
        title: 'N-Declension Reference (`der Student`, `der Kollege`, `der Name`)',
        headers: ['Case', 'der Student', 'der Kollege', 'der Herr', 'der Name*'],
        caseFilterable: true,
        hideable: true,
        rows: [
          { caseTag: 'Nom', cells: ['der Student', 'der Kollege', 'der Herr', 'der Name'], speakText: 'Der Student lernt.' },
          { caseTag: 'Akk', cells: ['den Student**en**', 'den Kolleg**en**', 'den Herr**n**', 'den Nam**en**'], maskIndices: [0, 1, 2, 3], speakText: 'Ich kenne den Studenten.' },
          { caseTag: 'Dat', cells: ['dem Student**en**', 'dem Kolleg**en**', 'dem Herr**n**', 'dem Nam**en**'], maskIndices: [0, 1, 2, 3], speakText: 'Ich helfe dem Kollegen.' },
          { caseTag: 'Gen', cells: ['des Student**en**', 'des Kolleg**en**', 'des Herr**n**', 'des Nam**ens**'], maskIndices: [0, 1, 2, 3], speakText: 'Das Büro des Herrn.' },
        ],
      },
      {
        id: 'ch-40-t2',
        title: 'B1 Verbal ↔ Nominal Sentence Transformations',
        headers: ['Subordinate Clause (Verbal)', 'Prepositional Phrase (Nominal)'],
        caseFilterable: false,
        hideable: true,
        advanced: true,
        rows: [
          { cells: ['weil es regnet', 'wegen des Regens (Gen.)'], maskIndices: [1], speakText: 'Wegen des Regens bleiben wir hier.' },
          { cells: ['obwohl er krank ist', 'trotz seiner Krankheit (Gen.)'], maskIndices: [1], speakText: 'Trotz seiner Krankheit arbeitet er.' },
          { cells: ['während wir reisen', 'während der Reise (Gen.)'], maskIndices: [1], speakText: 'Während der Reise fotografieren wir viel.' },
          { cells: ['bevor der Film beginnt', 'vor Beginn des Films (Dat.)'], maskIndices: [1], speakText: 'Vor Beginn des Films kaufen wir Popcorn.' },
        ],
      },
    ],
    contrastiveExamples: [
      {
        id: 'ch-40-c1',
        title: 'Verbal (`obwohl`) ↔ Nominal (`trotz + Genitiv`)',
        items: [
          { spans: [{ text: 'Obwohl', role: 'connector', tag: 'clause' }, { text: ' es stark ' }, { text: 'regnet', role: 'verb', tag: 'END' }, { text: ', gehen wir spazieren.' }], rawDe: 'Obwohl es stark regnet, gehen wir spazieren.', en: 'Although it is raining heavily, we go for a walk.' },
          { spans: [{ text: 'Trotz', role: 'prep', tag: 'Gen.' }, { text: ' ' }, { text: 'des starken Regens', role: 'case', tag: 'noun!' }, { text: ', gehen wir spazieren.' }], rawDe: 'Trotz des starken Regens gehen wir spazieren.', en: 'Despite the heavy rain, we go for a walk.' },
        ],
        deltaExplanation: 'Turning a verb (`regnet`) into a noun (`des Regens`) condenses B1 writing and uses a Genitiv preposition (`trotz, wegen, während`). Note: no comma is needed after a short prepositional phrase like `Trotz des starken Regens gehen wir...`.',
      },
    ],
    achtungTips: [
      {
        id: 'ch-40-a1',
        title: 'Don\'t Forget `-n/-en` on Weak Masculine Nouns!',
        wrong: '*Ich frage den Student.* / *Ich helfe dem Kollege.*',
        right: 'Ich frage den **`Studenten`**. · Ich helfe dem **`Kollegen`**.',
        explanation: 'Add `-n/-en` in **Akkusativ, Dativ, AND Genitiv** (not just plural!).',
        ruleTag: 'N-Declension',
        learnerFocus: 'EN/VI',
      },
      {
        id: 'ch-40-a2',
        title: '`das Herz` Is the Only Neuter Mixed N-Noun!',
        wrong: '*aus dem Herz* / *des Herzens*',
        right: 'Singular: `das Herz` (Nom/Akk), `dem Herz**en**` (Dat), `des Herz**ens**` (Gen).',
        explanation: 'A rare B1 literary exception worth recognizing when reading.',
        ruleTag: 'Exception',
        learnerFocus: 'EN/VI',
      },
    ],
    exceptions: [
      {
        id: 'ch-40-ex1',
        title: 'Do NOT Apply N-Declension to `der Käse` or `der See`!',
        summary: 'Nearly all N-declension `-e` nouns are **living beings** (people/animals).',
        details: '*Ich kaufe den **Käse*** (NOT *Käsen*!). Only a tiny inanimate group (`der Name, der Buchstabe, der Gedanke, der Wille`) uses `-ns` in Genitiv (`des Namens`, `des Gedankens`).',
      },
    ],
    revisionSummary: {
      coreRules: [
        'Middle field order: **`TeKaMoLo`** (Temporal → Kausal → Modal → Lokal).',
        'N-declension: weak masc. nouns add **`-n/-en`** in Akk, Dat, Gen (`den Studenten, dem Herrn`).',
        'Verbal ↔ Nominal swaps: `weil ↔ wegen`, `obwohl ↔ trotz`, `während-clause ↔ während + Gen.`.',
      ],
      patterns: ['`der Kunde → den/dem/des Kunden`', '`der Herr → den/dem/des Herrn`', '`weil es regnet ↔ wegen des Regens`'],
      exceptions: ['`der Käse` is NOT N-declension', '`der Name → des Namens` (adds `-s` too)'],
      keyExamples: [
        { de: 'Wir danken dem Polizisten für seine Hilfe.', en: 'We thank the police officer for his help.' },
        { de: 'Wegen des schlechten Wetters bleiben wir zu Hause.', en: 'Because of the bad weather we stay at home.' },
      ],
    },
    relatedChapters: [
      { id: 'ch-04', relation: 'prerequisite', note: 'Basic V2 & TMP order' },
      { id: 'ch-25', relation: 'prerequisite', note: 'Genitiv prepositions' },
      { id: 'ch-32', relation: 'prerequisite', note: 'Pronoun ordering' },
    ],
    quickPractice: [
      { id: 'ch-40-qp1', type: 'mcq', prompt: 'Complete (N-declension): "Ich habe gestern ___ gesehen." (`der Kollege`)', options: ['den Kollegen', 'den Kollege', 'dem Kollege', 'der Kollege'], answer: 'den Kollegen', explanation: 'Weak masc. `-e` noun adds `-n` in Akkusativ: **`den Kollegen`**.' },
      { id: 'ch-40-qp2', type: 'mcq', prompt: 'Transform "weil es schneit" into a Genitiv phrase:', options: ['wegen des Schnees', 'trotz des Schnees', 'wegen dem Schnee', 'während des Schnees'], answer: 'wegen des Schnees', explanation: 'Cause (`weil`) converts to **`wegen + Genitiv`**: **`wegen des Schnees`**.' },
      { id: 'ch-40-qp3', type: 'cloze', prompt: 'Complete the N-declension form of `der Herr`:', sentenceBefore: 'Ich danke', sentenceAfter: 'für die Information.', answer: 'dem Herrn', acceptedAnswers: ['dem Herrn', 'Herrn'], hint: 'Dat. sg.', explanation: '`der Herr` takes **`-n`** in Dat. sg.: **`dem Herrn`**.' },
      { id: 'ch-40-qp4', type: 'word-order', prompt: 'Arrange using TeKaMoLo: "He drives today by car to Berlin."', words: ['fährt', 'heute', 'Berlin.', 'nach', 'Er', 'dem', 'Auto', 'mit'], correctOrder: ['Er', 'fährt', 'heute', 'mit', 'dem', 'Auto', 'nach', 'Berlin.'], explanation: 'Temporal (`heute`) → Modal (`mit dem Auto`) → Lokal (`nach Berlin.`).' },
    ],
    masteryTest: [
      { id: 'ch-40-m1', type: 'mcq', subtopic: 'n-declension', difficulty: 1, ruleName: 'N-declension Akk', prompt: 'Complete: "Kennen Sie ___ aus dem Kurs?" (`der Student`)', options: ['den Studenten', 'den Student', 'dem Studenten', 'des Studenten'], answer: 'den Studenten', explanation: 'Weak masculine `-ent` noun adds **`-en`** in Akkusativ.', mistakeType: 'Case', itemLabel: 'ch-40 · den Studenten' },
      { id: 'ch-40-m2', type: 'mcq', subtopic: 'n-declension', difficulty: 1, ruleName: 'der Herr', prompt: 'Complete: "Haben Sie ___ schon gesprochen?" (`der Herr`)', options: ['mit dem Herrn', 'mit den Herren', 'mit dem Herr', 'mit der Herr'], answer: 'mit dem Herrn', explanation: 'Singular N-declension of `der Herr` = **`dem Herrn`** (plural = `den Herren`).', mistakeType: 'Case', itemLabel: 'ch-40 · dem Herrn' },
      { id: 'ch-40-m3', type: 'mcq', subtopic: 'tekamolo', difficulty: 2, ruleName: 'TeKaMoLo order', prompt: 'Which sentence follows neutral **TeKaMoLo** order?', options: [
        'Sie fährt morgen wegen eines Meetings mit dem Zug nach Köln.',
        'Sie fährt nach Köln morgen mit dem Zug wegen eines Meetings.',
        'Sie fährt mit dem Zug nach Köln wegen eines Meetings morgen.',
        'Sie fährt wegen eines Meetings nach Köln morgen mit dem Zug.',
      ], answer: 'Sie fährt morgen wegen eines Meetings mit dem Zug nach Köln.', explanation: 'Temporal (`morgen`) → Kausal (`wegen...`) → Modal (`mit dem Zug`) → Lokal (`nach Köln`).', mistakeType: 'Satzbau', itemLabel: 'ch-40 · TeKaMoLo' },
      { id: 'ch-40-m4', type: 'transformation', subtopic: 'nominal-verbal', difficulty: 2, ruleName: 'obwohl → trotz', instruction: 'Rewrite the bold clause using **`trotz`**:', sourceSentence: 'Obwohl es regnet, gehen wir joggen.', prompt: 'Rewrite using **`trotz`** (+ Genitiv): „Obwohl es regnet, gehen wir joggen.“', answer: 'Trotz des Regens gehen wir joggen.', acceptedAnswers: ['Trotz des Regens gehen wir joggen', 'Wir gehen trotz des Regens joggen.'], explanation: '`obwohl es regnet` → **`Trotz des Regens`**, V2 verb `gehen` follows directly.', mistakeType: 'Satzbau', itemLabel: 'ch-40 · Trotz des Regens' },
      { id: 'ch-40-m5', type: 'mcq', subtopic: 'n-declension', difficulty: 2, ruleName: 'der Name (Gen. -ns)', prompt: 'Complete (Genitiv): "Ich erinnere mich an die Schreibweise ___." (`der Name`)', options: ['des Namens', 'des Namen', 'des Names', 'dem Namen'], answer: 'des Namens', explanation: '`der Name` belongs to the small `-ns` Genitiv group: **`des Namens`**.', mistakeType: 'Case', itemLabel: 'ch-40 · des Namens' },
      { id: 'ch-40-m6', type: 'mcq', subtopic: 'n-declension', difficulty: 2, ruleName: 'Non-N-declension trap', prompt: 'Complete: "Ich kaufe ___ im Supermarkt." (`der Käse`)', options: ['den Käse', 'den Käsen', 'dem Käsen', 'des Käses'], answer: 'den Käse', explanation: '`der Käse` is inanimate (not a person/animal) — do NOT add `-n`!', mistakeType: 'Case', itemLabel: 'ch-40 · den Käse (not weak)' },
      { id: 'ch-40-m7', type: 'cloze', subtopic: 'n-declension', difficulty: 2, ruleName: 'der Nachbar (Dat)', prompt: 'Fill in the weak masculine noun (`der Nachbar`, Dativ):', sentenceBefore: 'Wir helfen dem', sentenceAfter: 'beim Umzug.', answer: 'Nachbarn', acceptedAnswers: ['Nachbarn'], hint: 'Nachbar + -n', explanation: '`der Nachbar` is an N-declension noun → **`dem Nachbarn`**.', mistakeType: 'Case', itemLabel: 'ch-40 · dem Nachbarn' },
      { id: 'ch-40-m8', type: 'transformation', subtopic: 'nominal-verbal', difficulty: 3, ruleName: 'wegen → weil', instruction: 'Rewrite using **`weil`**:', sourceSentence: 'Wegen meiner Arbeit habe ich wenig Zeit.', prompt: 'Rewrite using a **`weil`**-clause: „Wegen meiner Arbeit habe ich wenig Zeit.“', answer: 'Weil ich arbeite, habe ich wenig Zeit.', acceptedAnswers: ['Weil ich viel arbeite, habe ich wenig Zeit.', 'Ich habe wenig Zeit, weil ich arbeite.', 'Weil ich arbeite, habe ich wenig Zeit'], explanation: 'Convert noun `meine Arbeit` back into verb clause **`Weil ich arbeite,`**.', mistakeType: 'Satzbau', itemLabel: 'ch-40 · wegen → weil' },
      { id: 'ch-40-m9', type: 'mcq', subtopic: 'n-declension', difficulty: 2, ruleName: 'der Polizist', prompt: 'Complete: "Die Frau fragte ___ nach dem Weg." (`der Polizist`)', options: ['den Polizisten', 'den Polizist', 'dem Polizisten', 'der Polizist'], answer: 'den Polizisten', explanation: '`fragen` takes Akkusativ; `-ist` masculine noun adds **`-en`**: **`den Polizisten`**.', mistakeType: 'Case', itemLabel: 'ch-40 · den Polizisten' },
      { id: 'ch-40-m10', type: 'reasoning', subtopic: 'nominal-verbal', difficulty: 3, ruleName: 'Case after wegen', prompt: 'Why is „wegen des Staus“ preferred over „wegen dem Stau“ in B1 writing exams?', options: [
        'Because wegen formally governs Genitiv (des + -s)',
        'Because Stau is plural',
        'Because dem is only for feminine nouns',
        'Because wegen is a verb-final conjunction',
      ], answer: 'Because wegen formally governs Genitiv (des + -s)', explanation: 'In formal/exam German, `wegen, trotz, während, (an)statt` govern **Genitiv** (`des Staus`), even though spoken German sometimes uses Dativ.', mistakeType: 'Case', itemLabel: 'ch-40 · wegen + Genitiv' },
    ],
  },
];
