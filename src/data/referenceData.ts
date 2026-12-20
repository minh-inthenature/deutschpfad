import type { GrammarChapterId } from '../types/grammar';

export interface IrregularVerbEntry {
  infinitive: string;
  meaning: string;
  praesens: string;
  praeteritum: string;
  perfekt: string;
  konjunktiv2?: string;
}

export const IRREGULAR_VERBS: IrregularVerbEntry[] = [
  { infinitive: 'sein', meaning: 'to be', praesens: 'ist', praeteritum: 'war', perfekt: 'ist gewesen', konjunktiv2: 'wäre' },
  { infinitive: 'haben', meaning: 'to have', praesens: 'hat', praeteritum: 'hatte', perfekt: 'hat gehabt', konjunktiv2: 'hätte' },
  { infinitive: 'werden', meaning: 'to become', praesens: 'wird', praeteritum: 'wurde', perfekt: 'ist geworden', konjunktiv2: 'würde' },
  { infinitive: 'gehen', meaning: 'to go', praesens: 'geht', praeteritum: 'ging', perfekt: 'ist gegangen', konjunktiv2: 'ginge' },
  { infinitive: 'kommen', meaning: 'to come', praesens: 'kommt', praeteritum: 'kam', perfekt: 'ist gekommen', konjunktiv2: 'käme' },
  { infinitive: 'fahren', meaning: 'to drive / travel', praesens: 'fährt', praeteritum: 'fuhr', perfekt: 'ist gefahren', konjunktiv2: 'führe' },
  { infinitive: 'sehen', meaning: 'to see', praesens: 'sieht', praeteritum: 'sah', perfekt: 'hat gesehen', konjunktiv2: 'sähe' },
  { infinitive: 'geben', meaning: 'to give', praesens: 'gibt', praeteritum: 'gab', perfekt: 'hat gegeben', konjunktiv2: 'gäbe' },
  { infinitive: 'nehmen', meaning: 'to take', praesens: 'nimmt', praeteritum: 'nahm', perfekt: 'hat genommen', konjunktiv2: 'nähme' },
  { infinitive: 'sprechen', meaning: 'to speak', praesens: 'spricht', praeteritum: 'sprach', perfekt: 'hat gesprochen', konjunktiv2: 'spräche' },
  { infinitive: 'lesen', meaning: 'to read', praesens: 'liest', praeteritum: 'las', perfekt: 'hat gelesen', konjunktiv2: 'läse' },
  { infinitive: 'schreiben', meaning: 'to write', praesens: 'schreibt', praeteritum: 'schrieb', perfekt: 'hat geschrieben' },
  { infinitive: 'essen', meaning: 'to eat', praesens: 'isst', praeteritum: 'aß', perfekt: 'hat gegessen' },
  { infinitive: 'trinken', meaning: 'to drink', praesens: 'trinkt', praeteritum: 'trank', perfekt: 'hat getrunken' },
  { infinitive: 'schlafen', meaning: 'to sleep', praesens: 'schläft', praeteritum: 'schlief', perfekt: 'hat geschlafen' },
  { infinitive: 'laufen', meaning: 'to run / walk', praesens: 'läuft', praeteritum: 'lief', perfekt: 'ist gelaufen' },
  { infinitive: 'fliegen', meaning: 'to fly', praesens: 'fliegt', praeteritum: 'flog', perfekt: 'ist geflogen' },
  { infinitive: 'bleiben', meaning: 'to stay', praesens: 'bleibt', praeteritum: 'blieb', perfekt: 'ist geblieben', konjunktiv2: 'bliebe' },
  { infinitive: 'stehen', meaning: 'to stand', praesens: 'steht', praeteritum: 'stand', perfekt: 'hat gestanden' },
  { infinitive: 'liegen', meaning: 'to lie (position)', praesens: 'liegt', praeteritum: 'lag', perfekt: 'hat gelegen' },
  { infinitive: 'sitzen', meaning: 'to sit', praesens: 'sitzt', praeteritum: 'saß', perfekt: 'hat gesessen' },
  { infinitive: 'finden', meaning: 'to find', praesens: 'findet', praeteritum: 'fand', perfekt: 'hat gefunden', konjunktiv2: 'fände' },
  { infinitive: 'helfen', meaning: 'to help (+ Dat.)', praesens: 'hilft', praeteritum: 'half', perfekt: 'hat geholfen' },
  { infinitive: 'treffen', meaning: 'to meet', praesens: 'trifft', praeteritum: 'traf', perfekt: 'hat getroffen' },
  { infinitive: 'tragen', meaning: 'to carry / wear', praesens: 'trägt', praeteritum: 'trug', perfekt: 'hat getragen' },
  { infinitive: 'bringen', meaning: 'to bring', praesens: 'bringt', praeteritum: 'brachte', perfekt: 'hat gebracht', konjunktiv2: 'brächte' },
  { infinitive: 'denken', meaning: 'to think', praesens: 'denkt', praeteritum: 'dachte', perfekt: 'hat gedacht', konjunktiv2: 'dächte' },
  { infinitive: 'wissen', meaning: 'to know (fact)', praesens: 'weiß', praeteritum: 'wusste', perfekt: 'hat gewusst', konjunktiv2: 'wüsste' },
  { infinitive: 'kennen', meaning: 'to know (person/place)', praesens: 'kennt', praeteritum: 'kannte', perfekt: 'hat gekannt' },
  { infinitive: 'nennen', meaning: 'to name / call', praesens: 'nennt', praeteritum: 'nannte', perfekt: 'hat genannt' },
  { infinitive: 'rennen', meaning: 'to run fast', praesens: 'rennt', praeteritum: 'rannte', perfekt: 'ist gerannt' },
  { infinitive: 'beginnen', meaning: 'to begin', praesens: 'beginnt', praeteritum: 'begann', perfekt: 'hat begonnen' },
  { infinitive: 'gewinnen', meaning: 'to win', praesens: 'gewinnt', praeteritum: 'gewann', perfekt: 'hat gewonnen' },
  { infinitive: 'verlieren', meaning: 'to lose', praesens: 'verliert', praeteritum: 'verlor', perfekt: 'hat verloren' },
  { infinitive: 'vergessen', meaning: 'to forget', praesens: 'vergisst', praeteritum: 'vergaß', perfekt: 'hat vergessen' },
  { infinitive: 'verstehen', meaning: 'to understand', praesens: 'versteht', praeteritum: 'verstand', perfekt: 'hat verstanden' },
  { infinitive: 'bekommen', meaning: 'to receive / get', praesens: 'bekommt', praeteritum: 'bekam', perfekt: 'hat bekommen' },
  { infinitive: 'empfehlen', meaning: 'to recommend', praesens: 'empfiehlt', praeteritum: 'empfahl', perfekt: 'hat empfohlen' },
  { infinitive: 'entscheiden', meaning: 'to decide', praesens: 'entscheidet', praeteritum: 'entschied', perfekt: 'hat entschieden' },
  { infinitive: 'vermeiden', meaning: 'to avoid', praesens: 'vermeidet', praeteritum: 'vermied', perfekt: 'hat vermieden' },
  { infinitive: 'vergleichen', meaning: 'to compare', praesens: 'vergleicht', praeteritum: 'verglich', perfekt: 'hat verglichen' },
  { infinitive: 'vorschlagen', meaning: 'to suggest', praesens: 'schlägt vor', praeteritum: 'schlug vor', perfekt: 'hat vorgeschlagen' },
  { infinitive: 'einladen', meaning: 'to invite', praesens: 'lädt ein', praeteritum: 'lud ein', perfekt: 'hat eingeladen' },
  { infinitive: 'anfangen', meaning: 'to start', praesens: 'fängt an', praeteritum: 'fing an', perfekt: 'hat angefangen' },
  { infinitive: 'aufstehen', meaning: 'to get up', praesens: 'steht auf', praeteritum: 'stand auf', perfekt: 'ist aufgestanden' },
  { infinitive: 'mitnehmen', meaning: 'to take along', praesens: 'nimmt mit', praeteritum: 'nahm mit', perfekt: 'hat mitgenommen' },
  { infinitive: 'anrufen', meaning: 'to call (phone)', praesens: 'ruft an', praeteritum: 'rief an', perfekt: 'hat angerufen' },
  { infinitive: 'fernsehen', meaning: 'to watch TV', praesens: 'sieht fern', praeteritum: 'sah fern', perfekt: 'hat ferngesehen' },
  { infinitive: 'ziehen', meaning: 'to pull / move', praesens: 'zieht', praeteritum: 'zog', perfekt: 'hat/ist gezogen' },
  { infinitive: 'schließen', meaning: 'to close', praesens: 'schließt', praeteritum: 'schloss', perfekt: 'hat geschlossen' },
  { infinitive: 'bieten', meaning: 'to offer', praesens: 'bietet', praeteritum: 'bot', perfekt: 'hat geboten' },
  { infinitive: 'bitten', meaning: 'to ask / request', praesens: 'bittet', praeteritum: 'bat', perfekt: 'hat gebeten' },
  { infinitive: 'lassen', meaning: 'to let / leave', praesens: 'lässt', praeteritum: 'ließ', perfekt: 'hat gelassen', konjunktiv2: 'ließe' },
  { infinitive: 'halten', meaning: 'to hold / stop', praesens: 'hält', praeteritum: 'hielt', perfekt: 'hat gehalten' },
  { infinitive: 'fallen', meaning: 'to fall', praesens: 'fällt', praeteritum: 'fiel', perfekt: 'ist gefallen' },
  { infinitive: 'wachsen', meaning: 'to grow', praesens: 'wächst', praeteritum: 'wuchs', perfekt: 'ist gewachsen' },
  { infinitive: 'waschen', meaning: 'to wash', praesens: 'wäscht', praeteritum: 'wusch', perfekt: 'hat gewaschen' },
  { infinitive: 'schwimmen', meaning: 'to swim', praesens: 'schwimmt', praeteritum: 'schwamm', perfekt: 'ist geschwommen' },
  { infinitive: 'singen', meaning: 'to sing', praesens: 'singt', praeteritum: 'sang', perfekt: 'hat gesungen' },
  { infinitive: 'sterben', meaning: 'to die', praesens: 'stirbt', praeteritum: 'starb', perfekt: 'ist gestorben' },
  { infinitive: 'brechen', meaning: 'to break', praesens: 'bricht', praeteritum: 'brach', perfekt: 'hat gebrochen' },
  { infinitive: 'einschlafen', meaning: 'to fall asleep', praesens: 'schläft ein', praeteritum: 'schlief ein', perfekt: 'ist eingeschlafen' },
  { infinitive: 'aufwachen', meaning: 'to wake up', praesens: 'wacht auf', praeteritum: 'wachte auf', perfekt: 'ist aufgewacht' },
  { infinitive: 'gefallen', meaning: 'to please (+ Dat.)', praesens: 'gefällt', praeteritum: 'gefiel', perfekt: 'hat gefallen' },
  { infinitive: 'gelingen', meaning: 'to succeed (+ Dat.)', praesens: 'gelingt', praeteritum: 'gelang', perfekt: 'ist gelungen' },
  { infinitive: 'leihen', meaning: 'to lend / borrow', praesens: 'leiht', praeteritum: 'lieh', perfekt: 'hat geliehen' },
  { infinitive: 'lügen', meaning: 'to lie (untruth)', praesens: 'lügt', praeteritum: 'log', perfekt: 'hat gelogen' },
  { infinitive: 'riechen', meaning: 'to smell', praesens: 'riecht', praeteritum: 'roch', perfekt: 'hat gerochen' },
  { infinitive: 'rufen', meaning: 'to call / shout', praesens: 'ruft', praeteritum: 'rief', perfekt: 'hat gerufen' },
  { infinitive: 'scheinen', meaning: 'to shine / seem', praesens: 'scheint', praeteritum: 'schien', perfekt: 'hat geschienen' },
  { infinitive: 'schneiden', meaning: 'to cut', praesens: 'schneidet', praeteritum: 'schnitt', perfekt: 'hat geschnitten' },
  { infinitive: 'springen', meaning: 'to jump', praesens: 'springt', praeteritum: 'sprang', perfekt: 'ist gesprungen' },
  { infinitive: 'steigen', meaning: 'to rise / climb', praesens: 'steigt', praeteritum: 'stieg', perfekt: 'ist gestiegen' },
  { infinitive: 'tun', meaning: 'to do', praesens: 'tut', praeteritum: 'tat', perfekt: 'hat getan', konjunktiv2: 'täte' },
  { infinitive: 'werfen', meaning: 'to throw', praesens: 'wirft', praeteritum: 'warf', perfekt: 'hat geworfen' },
];

export const CASE_OVERVIEW: {
  caseTag: 'Nom' | 'Akk' | 'Dat' | 'Gen';
  name: string;
  question: string;
  role: string;
  chapterId: GrammarChapterId;
}[] = [
  { caseTag: 'Nom', name: 'Nominativ', question: 'Wer oder was?', role: 'Subject & after sein/werden/bleiben', chapterId: 'ch-07' },
  { caseTag: 'Akk', name: 'Akkusativ', question: 'Wen oder was?', role: 'Direct object, es gibt, FUDGO preps', chapterId: 'ch-08' },
  { caseTag: 'Dat', name: 'Dativ', question: 'Wem?', role: 'Indirect object, helfen/danken/gefallen, Dat. preps', chapterId: 'ch-15' },
  { caseTag: 'Gen', name: 'Genitiv', question: 'Wessen?', role: 'Possession & wegen/trotz/während/statt', chapterId: 'ch-25' },
];

export const PRONOUN_REFERENCE_ROWS = [
  { person: '1st sg.', nom: 'ich', akk: 'mich', dat: 'mir', poss: 'mein-', refl: 'mich / mir' },
  { person: '2nd sg.', nom: 'du', akk: 'dich', dat: 'dir', poss: 'dein-', refl: 'dich / dir' },
  { person: '3rd m.', nom: 'er', akk: 'ihn', dat: 'ihm', poss: 'sein-', refl: 'sich' },
  { person: '3rd f.', nom: 'sie', akk: 'sie', dat: 'ihr', poss: 'ihr-', refl: 'sich' },
  { person: '3rd n.', nom: 'es', akk: 'es', dat: 'ihm', poss: 'sein-', refl: 'sich' },
  { person: '1st pl.', nom: 'wir', akk: 'uns', dat: 'uns', poss: 'unser-', refl: 'uns' },
  { person: '2nd pl.', nom: 'ihr', akk: 'euch', dat: 'euch', poss: 'euer-/eur-', refl: 'euch' },
  { person: '3rd pl.', nom: 'sie', akk: 'sie', dat: 'ihnen', poss: 'ihr-', refl: 'sich' },
  { person: 'Formal', nom: 'Sie', akk: 'Sie', dat: 'Ihnen', poss: 'Ihr-', refl: 'sich' },
];

export const RELATIVE_PRONOUN_ROWS = [
  { caseTag: 'Nom' as const, m: 'der', f: 'die', n: 'das', pl: 'die' },
  { caseTag: 'Akk' as const, m: 'den', f: 'die', n: 'das', pl: 'die' },
  { caseTag: 'Dat' as const, m: 'dem', f: 'der', n: 'dem', pl: 'denen' },
  { caseTag: 'Gen' as const, m: 'dessen', f: 'deren', n: 'dessen', pl: 'deren' },
];

export const IRREGULAR_COMPARATIVES_REF = [
  { base: 'gut', comp: 'besser', sup: 'am besten', en: 'good' },
  { base: 'viel', comp: 'mehr', sup: 'am meisten', en: 'much / many' },
  { base: 'gern', comp: 'lieber', sup: 'am liebsten', en: 'gladly / prefer' },
  { base: 'hoch', comp: 'höher', sup: 'am höchsten', en: 'high / tall' },
  { base: 'nah', comp: 'näher', sup: 'am nächsten', en: 'near / close' },
  { base: 'groß', comp: 'größer', sup: 'am größten', en: 'big / tall' },
  { base: 'alt', comp: 'älter', sup: 'am ältesten', en: 'old' },
  { base: 'dunkel', comp: 'dunkler', sup: 'am dunkelsten', en: 'dark' },
  { base: 'teuer', comp: 'teurer', sup: 'am teuersten', en: 'expensive' },
];

export const MODAL_VERBS_REF = [
  { inf: 'können', ichEr: 'kann', praet: 'konnte', k2: 'könnte', en: 'can / be able' },
  { inf: 'müssen', ichEr: 'muss', praet: 'musste', k2: 'müsste', en: 'must / have to' },
  { inf: 'wollen', ichEr: 'will', praet: 'wollte', k2: 'wollte', en: 'want to' },
  { inf: 'dürfen', ichEr: 'darf', praet: 'durfte', k2: 'dürfte', en: 'may / be allowed' },
  { inf: 'sollen', ichEr: 'soll', praet: 'sollte', k2: 'sollte', en: 'should / supposed to' },
  { inf: 'mögen', ichEr: 'mag', praet: 'mochte', k2: 'möchte', en: 'like / would like' },
];

export const PREFIX_GROUPS_REF = [
  {
    title: 'Separable (Stressed — splits in V2, wedges -ge- & -zu-)',
    items: 'ab-, an-, auf-, aus-, bei-, ein-, fern-, los-, mit-, nach-, vor-, weg-, zu-, zurück-, zusammen-',
    ex: 'aufstehen → stehe auf · aufgestanden · aufzustehen',
  },
  {
    title: 'Inseparable (Unstressed — NEVER splits, NO ge-)',
    items: 'be-, emp-, ent-, er-, ge-, miss-, ver-, zer-',
    ex: 'verstehen → verstehe · verstanden · zu verstehen',
  },
  {
    title: 'Dual-Way (Depends on stress!)',
    items: 'durch-, über-, um-, unter-, wieder-',
    ex: 'überSETzen (translate, insep.) vs. ÜBERsetzen (ferry across, sep.)',
  },
];

export const DATIVE_VERBS_REF = [
  { de: 'helfen', en: 'to help', ex: 'Ich helfe dem Mann.' },
  { de: 'danken', en: 'to thank', ex: 'Ich danke Ihnen herzlich.' },
  { de: 'gefallen', en: 'to please / like', ex: 'Der Film gefällt mir.' },
  { de: 'gehören', en: 'to belong to', ex: 'Das Buch gehört ihr.' },
  { de: 'schmecken', en: 'to taste good to', ex: 'Die Pizza schmeckt uns.' },
  { de: 'passen', en: 'to fit (size)', ex: 'Der Mantel passt dir.' },
  { de: 'stehen', en: 'to suit (look)', ex: 'Blau steht dir gut.' },
  { de: 'antworten', en: 'to answer', ex: 'Er antwortet dem Lehrer.' },
  { de: 'glauben', en: 'to believe', ex: 'Ich glaube dir.' },
  { de: 'gratulieren', en: 'to congratulate', ex: 'Wir gratulieren ihm.' },
  { de: 'folgen', en: 'to follow', ex: 'Folgen Sie dem Auto.' },
  { de: 'vertrauen', en: 'to trust', ex: 'Ich vertraue meinem Freund.' },
  { de: 'fehlen', en: 'to be missing to', ex: 'Du fehlst mir.' },
  { de: 'wehtun', en: 'to hurt', ex: 'Mein Rücken tut mir weh.' },
];

export const REFLEXIVE_VERBS_REF = [
  { de: 'sich freuen auf / über', case: 'Akk.', en: 'look forward to / be happy about' },
  { de: 'sich interessieren für', case: 'Akk.', en: 'be interested in' },
  { de: 'sich erinnern an', case: 'Akk.', en: 'remember' },
  { de: 'sich beeilen', case: 'Akk.', en: 'hurry up' },
  { de: 'sich ausruhen / erholen', case: 'Akk.', en: 'rest / relax' },
  { de: 'sich treffen mit', case: 'Akk.', en: 'meet up with' },
  { de: 'sich ärgern über', case: 'Akk.', en: 'get annoyed about' },
  { de: 'sich waschen (die Hände)', case: 'Akk. / Dat.', en: 'wash (one’s hands)' },
  { de: 'sich putzen (die Zähne)', case: 'Dat.', en: 'brush one’s teeth' },
  { de: 'sich merken (etwas)', case: 'Dat.', en: 'memorize / note' },
  { de: 'sich vorstellen (etwas)', case: 'Dat.', en: 'imagine (vs. Akk. introduce oneself)' },
];

export const VERB_PREPOSITION_REF = [
  { verb: 'warten auf', case: 'Akk.', da: 'darauf / worauf', en: 'wait for' },
  { verb: 'denken an', case: 'Akk.', da: 'daran / woran', en: 'think of' },
  { verb: 'sich freuen auf', case: 'Akk.', da: 'darauf / worauf', en: 'look forward to (future)' },
  { verb: 'sich freuen über', case: 'Akk.', da: 'darüber / worüber', en: 'be happy about (now/past)' },
  { verb: 'sprechen über', case: 'Akk.', da: 'darüber / worüber', en: 'talk about (topic)' },
  { verb: 'sprechen mit', case: 'Dat.', da: 'mit wem?', en: 'speak with (person)' },
  { verb: 'sich interessieren für', case: 'Akk.', da: 'dafür / wofür', en: 'be interested in' },
  { verb: 'danken für', case: 'Akk.', da: 'dafür / wofür', en: 'thank for' },
  { verb: 'bitten um', case: 'Akk.', da: 'darum / worum', en: 'ask for / request' },
  { verb: 'sich kümmern um', case: 'Akk.', da: 'darum / worum', en: 'take care of' },
  { verb: 'sich bewerben um', case: 'Akk.', da: 'darum / worum', en: 'apply for (job)' },
  { verb: 'sich ärgern über', case: 'Akk.', da: 'darüber / worüber', en: 'be annoyed about' },
  { verb: 'träumen von', case: 'Dat.', da: 'davon / wovon', en: 'dream of' },
  { verb: 'fragen nach', case: 'Dat.', da: 'danach / wonach', en: 'ask about / inquire' },
  { verb: 'Angst haben vor', case: 'Dat.', da: 'davor / wovor', en: 'be afraid of' },
  { verb: 'teilnehmen an', case: 'Dat.', da: 'daran / woran', en: 'participate in' },
  { verb: 'gehören zu', case: 'Dat.', da: 'dazu / wozu', en: 'belong to (group)' },
  { verb: 'verabredet sein mit', case: 'Dat.', da: 'mit wem?', en: 'have plans with' },
];

export const TENSE_STRUCTURES_REF: {
  name: string;
  formula: string;
  ex: string;
  chapterId: GrammarChapterId;
}[] = [
  { name: 'Präsens', formula: 'Verb stem + -e/-st/-t/-en/-t/-en', ex: 'Ich lerne heute Deutsch.', chapterId: 'ch-03' },
  { name: 'Perfekt', formula: 'haben/sein (V2) + ... + Partizip II', ex: 'Ich habe gut geschlafen.', chapterId: 'ch-18' },
  { name: 'Präteritum', formula: 'war/hatte/konnte · -te · strong stem', ex: 'Wir waren in Wien.', chapterId: 'ch-19' },
  { name: 'Plusquamperfekt', formula: 'hatte/war (V2) + ... + Partizip II', ex: 'Der Zug war schon abgefahren.', chapterId: 'ch-38' },
  { name: 'Futur I', formula: 'werden (V2) + ... + Infinitiv', ex: 'Morgen wird es regnen.', chapterId: 'ch-26' },
  { name: 'Vorgangspassiv', formula: 'werden/wurde + Partizip II', ex: 'Das Haus wird gebaut.', chapterId: 'ch-36' },
  { name: 'Perfekt Passiv', formula: 'sein + Partizip II + worden', ex: 'Es ist repariert worden.', chapterId: 'ch-36' },
  { name: 'Zustandspassiv', formula: 'sein + Partizip II', ex: 'Die Tür ist geschlossen.', chapterId: 'ch-36' },
  { name: 'Konjunktiv II', formula: 'wäre / hätte / könnte / würde + Inf.', ex: 'Ich hätte gern einen Tee.', chapterId: 'ch-37' },
];

export const PREPOSITION_GROUPS = [
  {
    title: 'Accusative Prepositions (Always Akkusativ)',
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    mnemonic: 'FUDGO — für, um, durch, gegen, ohne (+ bis, entlang)',
    chapterId: 'ch-08' as GrammarChapterId,
    items: [
      { de: 'durch', en: 'through', ex: 'Wir gehen durch den Park.' },
      { de: 'für', en: 'for', ex: 'Das Geschenk ist für meinen Vater.' },
      { de: 'gegen', en: 'against / around (time)', ex: 'Wir kommen gegen acht Uhr.' },
      { de: 'ohne', en: 'without', ex: 'Ich trinke Kaffee ohne Zucker.' },
      { de: 'um', en: 'around / at (clock time)', ex: 'Der Zug fährt um 9 Uhr ab.' },
      { de: 'bis / entlang', en: 'until / along (after noun)', ex: 'Wir gehen den Fluss entlang.' },
    ],
  },
  {
    title: 'Dative Prepositions (Always Dativ)',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    mnemonic: 'aus, außer, bei, mit, nach, seit, von, zu (+ gegenüber)',
    chapterId: 'ch-15' as GrammarChapterId,
    items: [
      { de: 'aus', en: 'from / out of', ex: 'Sie kommt aus der Schweiz.' },
      { de: 'außer', en: 'except / besides', ex: 'Alle sind da außer meinem Bruder.' },
      { de: 'bei', en: 'at / near / with', ex: 'Ich wohne noch bei meinen Eltern.' },
      { de: 'mit', en: 'with / by (transport)', ex: 'Er fährt mit dem Fahrrad.' },
      { de: 'nach', en: 'after / to (cities/countries)', ex: 'Nach dem Kurs gehen wir essen.' },
      { de: 'seit', en: 'since / for (still ongoing)', ex: 'Ich lerne seit einem Jahr Deutsch.' },
      { de: 'von', en: 'from / of / by', ex: 'Das Buch ist von einem bekannten Autor.' },
      { de: 'zu', en: 'to (people/places)', ex: 'Ich gehe heute zum Arzt.' },
    ],
  },
  {
    title: 'Two-Way Prepositions (Wechselpräpositionen)',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    mnemonic: 'Wo? (static) → Dativ  |  Wohin? (direction) → Akkusativ',
    chapterId: 'ch-14' as GrammarChapterId,
    items: [
      { de: 'an', en: 'at / on (vertical)', ex: 'Das Bild hängt an der Wand (Dat.).' },
      { de: 'auf', en: 'on top of (horizontal)', ex: 'Ich lege das Buch auf den Tisch (Akk.).' },
      { de: 'in', en: 'in / into', ex: 'Wir sind im Kino (Dat.) / gehen ins Kino (Akk.).' },
      { de: 'über', en: 'over / above / about', ex: 'Die Lampe hängt über dem Tisch (Dat.).' },
      { de: 'unter', en: 'under / below', ex: 'Die Katze schläft unter dem Bett (Dat.).' },
      { de: 'vor / hinter', en: 'in front of / behind', ex: 'Das Auto parkt vor dem Haus (Dat.).' },
      { de: 'neben / zwischen', en: 'next to / between', ex: 'Setz dich neben mich (Akk.)!' },
    ],
  },
  {
    title: 'Genitive Prepositions (B1)',
    badge: 'bg-purple-50 text-purple-800 border-purple-200',
    mnemonic: 'wegen, während, trotz, (an)statt, innerhalb, außerhalb, aufgrund',
    chapterId: 'ch-25' as GrammarChapterId,
    items: [
      { de: 'wegen', en: 'because of', ex: 'Wegen des Regens bleiben wir drinnen.' },
      { de: 'während', en: 'during', ex: 'Während der Prüfung ist es still.' },
      { de: 'trotz', en: 'despite', ex: 'Trotz des Staus kam sie pünktlich.' },
      { de: '(an)statt', en: 'instead of', ex: 'Statt eines Autos fährt er Zug.' },
      { de: 'innerhalb / außerhalb', en: 'inside / outside (time/space)', ex: 'Innerhalb einer Woche.' },
    ],
  },
];

export const CONTRACTIONS_REF = [
  { short: 'im', full: 'in dem', case: 'Dat. m./n.' },
  { short: 'ins', full: 'in das', case: 'Akk. n.' },
  { short: 'am', full: 'an dem', case: 'Dat. m./n.' },
  { short: 'ans', full: 'an das', case: 'Akk. n.' },
  { short: 'zum', full: 'zu dem', case: 'Dat. m./n.' },
  { short: 'zur', full: 'zu der', case: 'Dat. f.' },
  { short: 'beim', full: 'bei dem', case: 'Dat. m./n.' },
  { short: 'vom', full: 'von dem', case: 'Dat. m./n.' },
];

export const WORD_ORDER_PATTERNS_REF: {
  name: string;
  pattern: string;
  ex: string;
  chapterId: GrammarChapterId;
}[] = [
  { name: 'V2 Statement', pattern: 'Slot 1 + Verb (V2) + Middle + End', ex: 'Heute gehe ich früh schlafen.', chapterId: 'ch-04' },
  { name: 'Yes/No & Imperative', pattern: 'Verb (V1) + Subject + Rest', ex: 'Kommst du morgen mit?', chapterId: 'ch-05' },
  { name: 'TeKaMoLo', pattern: 'Time → Cause → Manner → Place', ex: 'Morgen fahre ich wegen der Arbeit mit dem Zug nach Köln.', chapterId: 'ch-40' },
  { name: 'Double Objects', pattern: '2 Nouns: Dat→Akk · Pron+Noun: Pron→Noun · 2 Pron: Akk→Dat', ex: 'Ich gebe es ihm.', chapterId: 'ch-32' },
  { name: 'Nebensatz (Verb-Final)', pattern: 'Main, Connector + Subj + ... + Verb', ex: '..., weil ich heute lernen muss.', chapterId: 'ch-21' },
  { name: 'Fronted Nebensatz', pattern: 'Nebensatz (Slot 1), Verb (V2) + Subj...', ex: 'Weil es regnet, bleibe ich hier.', chapterId: 'ch-21' },
];

export const CONNECTOR_GROUPS = [
  {
    title: 'Position 0 (Standard V2 — No Inversion)',
    rule: 'Connector + Subject + Verb (Pos. 2)',
    badge: 'bg-stone-100 text-slate-800 border-stone-300',
    chapterId: 'ch-20' as GrammarChapterId,
    items: [
      { de: 'und / oder', en: 'and / or', ex: 'Ich koche und du deckst den Tisch.' },
      { de: 'aber / sondern', en: 'but / rather (after nicht/kein)', ex: 'Nicht alt, sondern neu.' },
      { de: 'denn', en: 'because (main clause)', ex: 'Ich bleibe hier, denn es regnet.' },
    ],
  },
  {
    title: 'Position 1 Adverbs (V2 Inversion!)',
    rule: 'Connector (Pos. 1) + Verb (Pos. 2) + Subject',
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    chapterId: 'ch-39' as GrammarChapterId,
    items: [
      { de: 'deshalb / deswegen / daher', en: 'therefore', ex: 'Es regnet, deshalb nehme ich den Bus.' },
      { de: 'trotzdem / dennoch', en: 'nevertheless', ex: 'Es ist kalt, trotzdem gehen wir spazieren.' },
      { de: 'dann / danach / vorher', en: 'then / afterwards / before', ex: 'Erst esse ich, dann lerne ich Deutsch.' },
      { de: 'außerdem / sonst / allerdings', en: 'besides / otherwise / however', ex: 'Beeil dich, sonst verpassen wir den Zug.' },
    ],
  },
  {
    title: 'Verb-Final Subordinators (Nebensatz)',
    rule: 'Comma + Connector + Subject + ... + Conjugated Verb at End',
    badge: 'bg-red-50 text-red-800 border-red-200',
    chapterId: 'ch-21' as GrammarChapterId,
    items: [
      { de: 'weil / da', en: 'because / since', ex: 'Ich lerne Deutsch, weil ich in Berlin arbeite.' },
      { de: 'dass / ob', en: 'that / whether', ex: 'Ich weiß nicht, ob er morgen kommt.' },
      { de: 'wenn / als', en: 'when / if (als = 1x past)', ex: 'Als ich ein Kind war, wohnten wir auf dem Land.' },
      { de: 'obwohl', en: 'although', ex: 'Obwohl es regnet, fahren wir Fahrrad.' },
      { de: 'bevor / nachdem / während / sobald', en: 'before / after / while / as soon as', ex: 'Ruf mich an, bevor du losfährst.' },
      { de: 'damit / sodass / indem / falls', en: 'so that / with result / by doing / in case', ex: 'Man lernt, indem man spricht.' },
    ],
  },
  {
    title: 'Paired Conjunctions (B1)',
    rule: 'Link two balanced ideas (watch je ... desto!)',
    badge: 'bg-purple-50 text-purple-800 border-purple-200',
    chapterId: 'ch-39' as GrammarChapterId,
    items: [
      { de: 'entweder ... oder', en: 'either ... or', ex: 'Entweder heute oder morgen.' },
      { de: 'weder ... noch', en: 'neither ... nor (no nicht!)', ex: 'Weder Kaffee noch Tee.' },
      { de: 'sowohl ... als auch', en: 'both ... and', ex: 'Sowohl Deutsch als auch Englisch.' },
      { de: 'nicht nur ... sondern auch', en: 'not only ... but also', ex: 'Nicht nur klug, sondern auch nett.' },
      { de: 'zwar ... aber', en: 'admittedly ... but', ex: 'Zwar klein, aber sehr hell.' },
      { de: 'je ... desto / umso', en: 'the more ... the more', ex: 'Je mehr ich übe, desto besser spreche ich.' },
    ],
  },
];

export const COMMON_EXCEPTIONS_REF: { title: string; rule: string; chapterId: GrammarChapterId }[] = [
  { title: 'in der Nacht', rule: 'Takes in der, NOT *am Nacht* (unlike am Morgen/Abend).', chapterId: 'ch-31' },
  { title: 'sein, bleiben, passieren', rule: 'Always take sein in Perfekt & Plusquamperfekt.', chapterId: 'ch-18' },
  { title: 'Passiv Perfekt = worden', rule: 'Drops ge- (never *geworden* in passive!).', chapterId: 'ch-36' },
  { title: 'sollte & wollte', rule: 'No umlaut in Konjunktiv II (unlike könnte, müsste, dürfte).', chapterId: 'ch-37' },
  { title: 'es gibt + Akkusativ', rule: 'Never Nominativ: Es gibt einen Park.', chapterId: 'ch-08' },
  { title: 'am größten / höher / näher', rule: 'No extra -e- in am größten; hoch drops c in höher.', chapterId: 'ch-24' },
  { title: 'nicht müssen vs. nicht dürfen', rule: 'nicht müssen = optional; nicht dürfen = forbidden.', chapterId: 'ch-11' },
  { title: 'No apostrophe in Annas Buch', rule: 'Only after -s/-ß/-x/-z: Max’ Fahrrad.', chapterId: 'ch-25' },
  { title: 'N-Declension', rule: 'den Studenten, dem Kollegen, des Herrn (not der Käse!).', chapterId: 'ch-40' },
  { title: 'zwei Euro / drei Kilo', rule: 'Units stay singular after numbers (except fem. -e: drei Tassen).', chapterId: 'ch-30' },
];
