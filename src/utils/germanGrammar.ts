import type { VerbConjugation, VocabItem } from '../db/database';

export type DetailedPos =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'pronoun'
  | 'conjunction'
  | 'article'
  | 'particle'
  | 'phrase';

const SEPARABLE_PREFIXES = [
  'zurück', 'zusammen', 'weiter', 'fern', 'fest', 'fort', 'nach', 'teil',
  'auf', 'aus', 'bei', 'ein', 'her', 'hin', 'los', 'mit', 'vor', 'weg', 'ab', 'an', 'um', 'zu',
];

const INSEPARABLE_PREFIXES = ['be', 'emp', 'ent', 'er', 'ge', 'miss', 'ver', 'zer'];

const IRREGULAR_VERB_TO_LEMMA: Record<string, string> = {
  // sein, haben, werden (incl. Konjunktiv II & passive)
  bin: 'sein', bist: 'sein', ist: 'sein', sind: 'sein', seid: 'sein', war: 'sein', warst: 'sein', waren: 'sein', wart: 'sein', gewesen: 'sein', sei: 'sein',
  wäre: 'sein', wärst: 'sein', wären: 'sein', wärt: 'sein',
  habe: 'haben', hast: 'haben', hat: 'haben', habt: 'haben', hatte: 'haben', hattest: 'haben', hatten: 'haben', hattet: 'haben', gehabt: 'haben',
  hätte: 'haben', hättest: 'haben', hätten: 'haben', hättet: 'haben',
  werde: 'werden', wirst: 'werden', wird: 'werden', werdet: 'werden', wurde: 'werden', wurdest: 'werden', wurden: 'werden', geworden: 'werden', worden: 'werden',
  würde: 'werden', würdest: 'werden', würden: 'werden', würdet: 'werden',
  // modals (incl. Konjunktiv II)
  kann: 'können', kannst: 'können', könnt: 'können', konnte: 'können', konntest: 'können', konnten: 'können', gekonnt: 'können',
  könnte: 'können', könntest: 'können', könnten: 'können', könntet: 'können',
  muss: 'müssen', musst: 'müssen', müsst: 'müssen', musste: 'müssen', musstest: 'müssen', mussten: 'müssen', gemusst: 'müssen',
  müsste: 'müssen', müsstest: 'müssen', müssten: 'müssen', müsstet: 'müssen',
  will: 'wollen', willst: 'wollen', wollt: 'wollen', wollte: 'wollen', wolltest: 'wollen', wollten: 'wollen', gewollt: 'wollen',
  darf: 'dürfen', darfst: 'dürfen', dürft: 'dürfen', durfte: 'dürfen', durftest: 'dürfen', durften: 'dürfen', gedurft: 'dürfen',
  dürfte: 'dürfen', dürftest: 'dürfen', dürften: 'dürfen', dürftet: 'dürfen',
  soll: 'sollen', sollst: 'sollen', sollt: 'sollen', sollte: 'sollen', solltest: 'sollen', sollten: 'sollen', gesollt: 'sollen',
  mag: 'mögen', magst: 'mögen', mögt: 'mögen', möchte: 'mögen', möchtest: 'mögen', möchten: 'mögen', möchtet: 'mögen', mochte: 'mögen', gemocht: 'mögen',
  // high-frequency strong/irregular verbs
  gehe: 'gehen', gehst: 'gehen', geht: 'gehen', ging: 'gehen', gingst: 'gehen', gingen: 'gehen', gegangen: 'gehen',
  fahre: 'fahren', fährst: 'fahren', fährt: 'fahren', fuhr: 'fahren', fuhrst: 'fahren', fuhren: 'fahren', gefahren: 'fahren',
  schließe: 'schließen', schließt: 'schließen', schloss: 'schließen', schlossen: 'schließen', geschlossen: 'schließen',
  komme: 'kommen', kommst: 'kommen', kommt: 'kommen', kam: 'kommen', kamst: 'kommen', kamen: 'kommen', gekommen: 'kommen',
  gibt: 'geben', gibst: 'geben', gab: 'geben', gabst: 'geben', gaben: 'geben', gegeben: 'geben', gib: 'geben',
  nimmt: 'nehmen', nimmst: 'nehmen', nahm: 'nehmen', nahmst: 'nehmen', nahmen: 'nehmen', genommen: 'nehmen', nimm: 'nehmen',
  liest: 'lesen', las: 'lesen', lasen: 'lesen', gelesen: 'lesen', lies: 'lesen',
  läuft: 'laufen', läufst: 'laufen', lief: 'laufen', liefen: 'laufen', gelaufen: 'laufen',
  trägt: 'tragen', trägst: 'tragen', trug: 'tragen', trugen: 'tragen', getragen: 'tragen',
  spricht: 'sprechen', sprichst: 'sprechen', sprach: 'sprechen', sprachen: 'sprechen', gesprochen: 'sprechen', sprich: 'sprechen',
  sieht: 'sehen', siehst: 'sehen', sah: 'sehen', sahen: 'sehen', gesehen: 'sehen', sieh: 'sehen',
  schrieb: 'schreiben', schrieben: 'schreiben', geschrieben: 'schreiben',
  trank: 'trinken', tranken: 'trinken', getrunken: 'trinken',
  steht: 'stehen', stand: 'stehen', standen: 'stehen', gestanden: 'stehen',
  liegt: 'liegen', lag: 'liegen', lagen: 'liegen', gelegen: 'liegen',
  bleibt: 'bleiben', blieb: 'bleiben', blieben: 'bleiben', geblieben: 'bleiben',
  fliegt: 'fliegen', flog: 'fliegen', flogen: 'fliegen', geflogen: 'fliegen',
  schläft: 'schlafen', schläfst: 'schlafen', schlief: 'schlafen', schliefen: 'schlafen', geschlafen: 'schlafen',
  hilft: 'helfen', hilfst: 'helfen', half: 'helfen', halfen: 'helfen', geholfen: 'helfen', hilf: 'helfen',
  isst: 'essen', aß: 'essen', aßen: 'essen', gegessen: 'essen', iss: 'essen',
  vergisst: 'vergessen', vergaß: 'vergessen', vergaßen: 'vergessen',
  denkt: 'denken', dachte: 'denken', dachten: 'denken', gedacht: 'denken',
  bringt: 'bringen', brachte: 'bringen', brachten: 'bringen', gebracht: 'bringen',
  weiß: 'wissen', weißt: 'wissen', wusste: 'wissen', wussten: 'wissen', gewusst: 'wissen',
  zieht: 'ziehen', zog: 'ziehen', zogen: 'ziehen', gezogen: 'ziehen',
  findet: 'finden', fand: 'finden', fanden: 'finden', gefunden: 'finden',
  beginnt: 'beginnen', begann: 'beginnen', begannen: 'beginnen', begonnen: 'beginnen',
  gewinnt: 'gewinnen', gewann: 'gewinnen', gewannen: 'gewinnen', gewonnen: 'gewinnen',
  verliert: 'verlieren', verlor: 'verlieren', verloren: 'verlieren',
  sitzt: 'sitzen', saß: 'sitzen', saßen: 'sitzen', gesessen: 'sitzen',
  bittet: 'bitten', bat: 'bitten', baten: 'bitten', gebeten: 'bitten',
  schneidet: 'schneiden', schnitt: 'schneiden', schnitten: 'schneiden', geschnitten: 'schneiden',
  scheint: 'scheinen', schien: 'scheinen', schienen: 'scheinen', geschienen: 'scheinen',
  leiht: 'leihen', lieh: 'leihen', liehen: 'leihen', geliehen: 'leihen',
  steigt: 'steigen', stieg: 'steigen', stiegen: 'steigen', gestiegen: 'steigen',
  fällt: 'fallen', fällst: 'fallen', fiel: 'fallen', fielen: 'fallen', gefallen: 'fallen',
  wäscht: 'waschen', wäschst: 'waschen', wusch: 'waschen', wuschen: 'waschen', gewaschen: 'waschen',
  hält: 'halten', hältst: 'halten', hielt: 'halten', hielten: 'halten', gehalten: 'halten',
  lässt: 'lassen', ließ: 'lassen', ließen: 'lassen', gelassen: 'lassen',
  ruft: 'rufen', rief: 'rufen', riefen: 'rufen', gerufen: 'rufen',
  tut: 'tun', tust: 'tun', tue: 'tun', tat: 'tun', taten: 'tun', getan: 'tun',
  kennt: 'kennen', kannte: 'kennen', kannten: 'kennen', gekannt: 'kennen',
  rennt: 'rennen', rannte: 'rennen', rannten: 'rennen', gerannt: 'rennen',
  brennt: 'brennen', brannte: 'brennen', brannten: 'brennen', gebrannt: 'brennen',
  riecht: 'riechen', roch: 'riechen', rochen: 'riechen', gerochen: 'riechen',
  lügt: 'lügen', log: 'lügen', logen: 'lügen', gelogen: 'lügen',
  springt: 'springen', sprang: 'springen', sprangen: 'springen', gesprungen: 'springen',
  stirbt: 'sterben', stirbst: 'sterben', starb: 'sterben', starben: 'sterben', gestorben: 'sterben',
  bricht: 'brechen', brach: 'brechen', gebrochen: 'brechen',
  trifft: 'treffen', triffst: 'treffen', traf: 'treffen', trafen: 'treffen', getroffen: 'treffen',
  schwimmt: 'schwimmen', schwamm: 'schwimmen', schwammen: 'schwimmen', geschwommen: 'schwimmen',
  singt: 'singen', sang: 'singen', sangen: 'singen', gesungen: 'singen',
  hängt: 'hängen', hing: 'hängen', hingen: 'hängen', gehangen: 'hängen',
  brät: 'braten', briet: 'braten', gebraten: 'braten',
  empfiehlt: 'empfehlen', empfahl: 'empfehlen', empfohlen: 'empfehlen',
  entscheidet: 'entscheiden', entschied: 'entscheiden', entschieden: 'entscheiden',
  erkennt: 'erkennen', erkannte: 'erkennen', erkannt: 'erkennen',
  beweist: 'beweisen', bewies: 'beweisen', bewiesen: 'beweisen',
  misst: 'messen', maß: 'messen', gemessen: 'messen',
  gelingt: 'gelingen', gelang: 'gelingen', gelungen: 'gelingen',
  erschrickt: 'erschrecken', erschrak: 'erschrecken', erschrocken: 'erschrecken',
  vergleicht: 'vergleichen', verglich: 'vergleichen', verglichen: 'vergleichen',
  erfährt: 'erfahren', erfuhr: 'erfahren', erfahren: 'erfahren',
  bekommt: 'bekommen', bekam: 'bekommen', bekommen: 'bekommen',
  besteht: 'bestehen', bestand: 'bestehen', bestanden: 'bestehen',
  übernimmt: 'übernehmen', übernahm: 'übernehmen', übernommen: 'übernehmen',
  überweist: 'überweisen', überwies: 'überweisen', überwiesen: 'überweisen',
  verschiebt: 'verschieben', verschob: 'verschieben', verschoben: 'verschieben',
  widerspricht: 'widersprechen', widersprach: 'widersprechen', widersprochen: 'widersprechen',
  beschreibt: 'beschreiben', beschrieb: 'beschreiben', beschrieben: 'beschreiben',
  bäckt: 'backen', backt: 'backen', buk: 'backen', gebacken: 'backen',
  gefällt: 'gefallen', gefiel: 'gefallen',
  gäbe: 'geben', gäbest: 'geben', gäben: 'geben',
  käme: 'kommen', kämest: 'kommen', kämen: 'kommen',
  ginge: 'gehen', gingest: 'gehen',
  bräuchte: 'brauchen', bräuchtest: 'brauchen', bräuchten: 'brauchen',
  wüsste: 'wissen', wüsstest: 'wissen', wüssten: 'wissen',
  ließe: 'lassen', fände: 'finden', nähme: 'nehmen', bliebe: 'bleiben',
};

const IRREGULAR_ADJ_TO_LEMMA: Record<string, string> = {
  besser: 'gut', bessere: 'gut', besseren: 'gut', besserer: 'gut', besseres: 'gut', besserem: 'gut',
  beste: 'gut', besten: 'gut', bester: 'gut', bestes: 'gut', bestem: 'gut',
  mehr: 'viel', meiste: 'viel', meisten: 'viel', meister: 'viel',
  höher: 'hoch', höhere: 'hoch', höheren: 'hoch', höherer: 'hoch', höheres: 'hoch',
  höchste: 'hoch', höchsten: 'hoch', höchster: 'hoch',
  näher: 'nah', nähere: 'nah', näheren: 'nah', nächste: 'nah', nächsten: 'nah',
  lieber: 'gern', liebste: 'gern', liebsten: 'gern',
  größer: 'groß', größere: 'groß', größeren: 'groß', größerem: 'groß',
  größte: 'groß', größten: 'groß', größter: 'groß',
  älter: 'alt', ältere: 'alt', älteren: 'alt', älteste: 'alt', ältesten: 'alt',
  jünger: 'jung', jüngere: 'jung', jüngeren: 'jung', jüngste: 'jung', jüngsten: 'jung',
  kälter: 'kalt', kältere: 'kalt', kälteren: 'kalt', kälteste: 'kalt', kältesten: 'kalt',
  wärmer: 'warm', wärmere: 'warm', wärmeren: 'warm', wärmste: 'warm', wärmsten: 'warm',
  länger: 'lang', längere: 'lang', längeren: 'lang', längste: 'lang', längsten: 'lang',
  kürzer: 'kurz', kürzere: 'kurz', kürzeren: 'kurz', kürzeste: 'kurz', kürzesten: 'kurz',
  stärker: 'stark', stärkere: 'stark', stärkeren: 'stark', stärkste: 'stark', stärksten: 'stark',
  schwächer: 'schwach', schwächere: 'schwach', schwächeren: 'schwach', schwächste: 'schwach', schwächsten: 'schwach',
  klüger: 'klug', klügere: 'klug', klügeren: 'klug', klügste: 'klug', klügsten: 'klug',
  härter: 'hart', härtere: 'hart', härteren: 'hart', härteste: 'hart', härtesten: 'hart',
  schärfer: 'scharf', schärfere: 'scharf', schärferen: 'scharf', schärfste: 'scharf', schärfsten: 'scharf',
};

const IRREGULAR_ADJ_FORMS: Record<string, { comp: string; sup: string }> = {
  gut: { comp: 'besser', sup: 'am besten' },
  viel: { comp: 'mehr', sup: 'am meisten' },
  hoch: { comp: 'höher', sup: 'am höchsten' },
  nah: { comp: 'näher', sup: 'am nächsten' },
  gern: { comp: 'lieber', sup: 'am liebsten' },
  groß: { comp: 'größer', sup: 'am größten' },
  alt: { comp: 'älter', sup: 'am ältesten' },
  jung: { comp: 'jünger', sup: 'am jüngsten' },
  kalt: { comp: 'kälter', sup: 'am kältesten' },
  warm: { comp: 'wärmer', sup: 'am wärmsten' },
  lang: { comp: 'länger', sup: 'am längsten' },
  kurz: { comp: 'kürzer', sup: 'am kürzesten' },
  stark: { comp: 'stärker', sup: 'am stärksten' },
  schwach: { comp: 'schwächer', sup: 'am schwächsten' },
  klug: { comp: 'klüger', sup: 'am klügsten' },
  hart: { comp: 'härter', sup: 'am härtesten' },
  scharf: { comp: 'schärfer', sup: 'am schärfsten' },
  arm: { comp: 'ärmer', sup: 'am ärmsten' },
  dunkel: { comp: 'dunkler', sup: 'am dunkelsten' },
  teuer: { comp: 'teurer', sup: 'am teuersten' },
};

const PREPOSITION_CASES: Record<string, string> = {
  für: 'Akkusativ',
  durch: 'Akkusativ',
  gegen: 'Akkusativ',
  ohne: 'Akkusativ',
  um: 'Akkusativ',
  bis: 'Akkusativ',
  entlang: 'Akkusativ',
  aus: 'Dativ',
  außer: 'Dativ',
  bei: 'Dativ',
  mit: 'Dativ',
  nach: 'Dativ',
  seit: 'Dativ',
  von: 'Dativ',
  zu: 'Dativ',
  gegenüber: 'Dativ',
  an: 'Wechselpräposition (Akk. / Dat.)',
  auf: 'Wechselpräposition (Akk. / Dat.)',
  hinter: 'Wechselpräposition (Akk. / Dat.)',
  in: 'Wechselpräposition (Akk. / Dat.)',
  neben: 'Wechselpräposition (Akk. / Dat.)',
  über: 'Wechselpräposition (Akk. / Dat.)',
  unter: 'Wechselpräposition (Akk. / Dat.)',
  vor: 'Wechselpräposition (Akk. / Dat.)',
  zwischen: 'Wechselpräposition (Akk. / Dat.)',
  wegen: 'Genitiv',
  während: 'Genitiv',
  trotz: 'Genitiv',
  statt: 'Genitiv',
  anstatt: 'Genitiv',
  innerhalb: 'Genitiv',
  außerhalb: 'Genitiv',
  aufgrund: 'Genitiv',
};

const PRONOUN_SET = new Set([
  'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'Sie',
  'mich', 'dich', 'ihn', 'uns', 'euch', 'mir', 'dir', 'ihm', 'ihnen',
  'mein', 'dein', 'sein', 'unser', 'euer', 'man', 'jemand', 'niemand',
]);

const CONJUNCTION_SET = new Set([
  'und', 'oder', 'aber', 'denn', 'sondern', 'weil', 'dass', 'wenn', 'als',
  'obwohl', 'ob', 'während', 'bevor', 'nachdem', 'damit', 'indem', 'sobald',
  'entweder ... oder', 'weder ... noch', 'sowohl ... als auch', 'je ... desto',
]);

const ARTICLE_SET = new Set([
  'der', 'die', 'das', 'den', 'dem', 'des',
  'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
  'kein', 'keine', 'keinen', 'keinem', 'keiner', 'keines',
]);

const ADVERB_SET = new Set([
  'heute', 'gestern', 'morgen', 'übermorgen', 'vorgestern', 'jetzt', 'sofort',
  'bald', 'immer', 'oft', 'manchmal', 'nie', 'schon', 'noch', 'sehr', 'auch',
  'nur', 'hier', 'dort', 'oben', 'unten', 'links', 'rechts', 'geradeaus',
  'vielleicht', 'gerne', 'gern', 'leider', 'zuerst', 'dann', 'danach', 'warum',
  'deshalb', 'trotzdem', 'außerdem', 'eigentlich', 'endlich', 'ziemlich',
  'ungefähr', 'mindestens', 'höchstens', 'überall', 'nirgendwo', 'draußen',
  'drinnen', 'vorher', 'nachher', 'neulich', 'übrigens', 'sicherlich',
  'tatsächlich', 'nämlich', 'ebenfalls', 'dadurch', 'dennoch', 'allerdings',
  'inzwischen', 'stattdessen', 'zurzeit', 'insgesamt',
]);

const PARTICLE_SET = new Set([
  'mal', 'doch', 'halt', 'eben', 'ja', 'nein', 'wohl', 'bloß', 'denn', 'etwa',
]);

function stripPunctuation(raw: string): string {
  return raw
    .normalize('NFC')
    .trim()
    .replace(/^[„"'«»(\[{.,;:!?–—]+|[„"'«»)\]}.,;:!?–—]+$/g, '')
    .trim();
}

function unumlautVariants(stem: string): string[] {
  const out: string[] = [];
  if (stem.includes('äu')) out.push(stem.replace(/äu/g, 'au'));
  if (stem.includes('ä')) out.push(stem.replace(/ä/g, 'a'));
  if (stem.includes('ö')) out.push(stem.replace(/ö/g, 'o'));
  if (stem.includes('ü')) out.push(stem.replace(/ü/g, 'u'));
  return out;
}

function capitalize(word: string): string {
  return word ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}

/**
 * Produces prioritized lemma candidates for any German surface form,
 * handling capitalization, punctuation, irregular verbs, separable prefixes,
 * verb conjugations, noun plurals/umlauts, and adjective declensions/comparatives.
 */
export function extractLemmaCandidates(surfaceWord: string, sentence?: string): string[] {
  const clean = stripPunctuation(surfaceWord);
  if (!clean) return [];

  const lower = clean.toLowerCase();
  const candidates: string[] = [];
  const seen = new Set<string>();
  const add = (value: string | undefined) => {
    const v = (value ?? '').normalize('NFC').trim();
    if (!v || v.length < 2) return;
    const key = v.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      candidates.push(v);
    }
  };

  // 1. Exact cleaned form (and capitalized for nouns)
  add(clean);
  add(lower);

  // 2. Direct irregular verb & adjective lookups
  if (IRREGULAR_VERB_TO_LEMMA[lower]) add(IRREGULAR_VERB_TO_LEMMA[lower]);
  if (IRREGULAR_ADJ_TO_LEMMA[lower]) add(IRREGULAR_ADJ_TO_LEMMA[lower]);

  // 3. Reconstruct separable verbs using trailing prefix in the sentence
  if (sentence) {
    const tokens = sentence
      .split(/\s+/)
      .map((t) => stripPunctuation(t).toLowerCase())
      .filter(Boolean);
    const trailing = tokens.slice(-2);
    for (const pfx of SEPARABLE_PREFIXES) {
      if (trailing.includes(pfx) && pfx !== lower) {
        for (const base of [lower, IRREGULAR_VERB_TO_LEMMA[lower]].filter(Boolean) as string[]) {
          add(`${pfx}${base}`);
          if (base.endsWith('e')) add(`${pfx}${base}n`);
          if (base.endsWith('t') || base.endsWith('st')) {
            const stem = base.replace(/(st|t)$/, '');
            if (stem.length >= 2) add(`${pfx}${stem}en`);
          }
        }
      }
    }
  }

  // 4. Partizip II (`ge-...-t`, `ge-...-en`, and separable `pfx-ge-...-t/en`)
  if (lower.startsWith('ge') && lower.length > 4) {
    const withoutGe = lower.slice(2);
    if (withoutGe.endsWith('en')) add(withoutGe);
    if (withoutGe.endsWith('et')) add(`${withoutGe.slice(0, -2)}en`);
    if (withoutGe.endsWith('t')) add(`${withoutGe.slice(0, -1)}en`);
  }
  const sepGeMatch = lower.match(/^([a-zäöüß]{2,8})ge([a-zäöüß]+?)(et|t|en)$/);
  if (sepGeMatch && SEPARABLE_PREFIXES.includes(sepGeMatch[1])) {
    const [, pfx, stem, end] = sepGeMatch;
    if (end === 'en') add(`${pfx}${stem}en`);
    else add(`${pfx}${stem}en`);
  }

  // 5. Regular verb & adjective endings (`-e`, `-en`, `-er`, `-es`, `-em`, `-st`, `-t`, `-te`, `-ten`, `-tet`, `-test`)
  const suffixes = ['test', 'ten', 'tet', 'ste', 'sten', 'ster', 'stes', 'end', 'en', 'er', 'es', 'em', 'st', 'te', 'e', 't', 'n', 's'];
  for (const sfx of suffixes) {
    if (lower.endsWith(sfx) && lower.length - sfx.length >= 2) {
      const stem = lower.slice(0, -sfx.length);
      add(stem);
      add(capitalize(stem));
      add(`${stem}en`);
      add(`${stem}n`);
      for (const un of unumlautVariants(stem)) {
        add(un);
        add(capitalize(un));
        add(`${un}en`);
      }
    }
  }

  // 6. Noun plural with `-er` / `-e` / `-en` / `-n` / `-s` / umlaut restoration (e.g., Häuser -> Haus)
  if (clean[0] === clean[0].toUpperCase() && lower.length >= 4) {
    for (const un of unumlautVariants(lower)) {
      add(capitalize(un));
    }
  }

  return candidates;
}

export interface NounGrammarDetails {
  article: 'der' | 'die' | 'das' | 'none';
  genderLabel: string;
  singular: string;
  plural: string;
  note?: string;
}

export interface VerbGrammarDetails {
  infinitive: string;
  isIrregular: boolean;
  prefixType: 'separable' | 'inseparable' | 'none';
  isReflexive: boolean;
  praesens3: string;
  praeteritum: string;
  partizipII: string;
  auxiliary: 'haben' | 'sein' | 'haben/sein';
  requiredCase?: string;
  conjugation: VerbConjugation;
}

export interface AdjectiveGrammarDetails {
  positive: string;
  komparativ: string;
  superlativ: string;
  isIrregular: boolean;
}

export interface DerivedGrammarDetails {
  detailedPos: DetailedPos;
  posLabel: string;
  essentialSummary: string;
  noun?: NounGrammarDetails;
  verb?: VerbGrammarDetails;
  adjective?: AdjectiveGrammarDetails;
  requiredCase?: string;
  note?: string;
}

const POS_DISPLAY: Record<DetailedPos, string> = {
  noun: 'Noun',
  verb: 'Verb',
  adjective: 'Adjective',
  adverb: 'Adverb',
  preposition: 'Preposition',
  pronoun: 'Pronoun',
  conjunction: 'Conjunction',
  article: 'Article',
  particle: 'Particle',
  phrase: 'Expression',
};

export function inferDetailedPos(item: VocabItem): DetailedPos {
  if (item.detailedPos) return item.detailedPos;
  if (item.partOfSpeech === 'noun') return 'noun';
  if (item.partOfSpeech === 'verb') return 'verb';
  if (item.partOfSpeech === 'adjective') return 'adjective';

  const g = item.german.trim();
  const gl = g.toLowerCase();
  if (PREPOSITION_CASES[gl]) return 'preposition';
  if (PRONOUN_SET.has(g) || PRONOUN_SET.has(gl)) return 'pronoun';
  if (CONJUNCTION_SET.has(gl)) return 'conjunction';
  if (ARTICLE_SET.has(gl)) return 'article';
  if (ADVERB_SET.has(gl)) return 'adverb';
  if (PARTICLE_SET.has(gl)) return 'particle';
  return 'phrase';
}

function buildVerbConjugation(
  infinitiveRaw: string,
  praesens3: string,
  praeteritum: string,
  partizipII: string,
  auxiliary: 'haben' | 'sein' | 'haben/sein',
): VerbConjugation {
  const isReflexive = /^sich\s+/i.test(infinitiveRaw);
  const cleanInf = infinitiveRaw.replace(/^sich\s+/i, '').trim();
  const lower = cleanInf.toLowerCase();

  // Common irregular full tables
  const special: Record<string, Pick<VerbConjugation, 'ich' | 'du' | 'erSieEs' | 'wir' | 'ihr' | 'sieSie'>> = {
    sein: { ich: 'bin', du: 'bist', erSieEs: 'ist', wir: 'sind', ihr: 'seid', sieSie: 'sind' },
    haben: { ich: 'habe', du: 'hast', erSieEs: 'hat', wir: 'haben', ihr: 'habt', sieSie: 'haben' },
    werden: { ich: 'werde', du: 'wirst', erSieEs: 'wird', wir: 'werden', ihr: 'werdet', sieSie: 'werden' },
    können: { ich: 'kann', du: 'kannst', erSieEs: 'kann', wir: 'können', ihr: 'könnt', sieSie: 'können' },
    müssen: { ich: 'muss', du: 'musst', erSieEs: 'muss', wir: 'müssen', ihr: 'müsst', sieSie: 'müssen' },
    wollen: { ich: 'will', du: 'willst', erSieEs: 'will', wir: 'wollen', ihr: 'wollt', sieSie: 'wollen' },
    dürfen: { ich: 'darf', du: 'darfst', erSieEs: 'darf', wir: 'dürfen', ihr: 'dürft', sieSie: 'dürfen' },
    sollen: { ich: 'soll', du: 'sollst', erSieEs: 'soll', wir: 'sollen', ihr: 'sollt', sieSie: 'sollen' },
    mögen: { ich: 'mag', du: 'magst', erSieEs: 'mag', wir: 'mögen', ihr: 'mögt', sieSie: 'mögen' },
    wissen: { ich: 'weiß', du: 'weißt', erSieEs: 'weiß', wir: 'wissen', ihr: 'wisst', sieSie: 'wissen' },
    tun: { ich: 'tue', du: 'tust', erSieEs: 'tut', wir: 'tun', ihr: 'tut', sieSie: 'tun' },
  };
  if (special[lower]) {
    return { ...special[lower], praeteritum, perfekt: `${auxiliary === 'sein' ? 'ist' : 'hat'} ${partizipII}`, auxiliary };
  }

  // Detect separable prefix from praesens3 (e.g. "fährt ab")
  const p3Parts = praesens3.replace(/\s+sich$/i, '').trim().split(/\s+/);
  const sepPrefix = p3Parts.length === 2 && SEPARABLE_PREFIXES.includes(p3Parts[1].toLowerCase()) ? p3Parts[1] : '';
  const baseInf = sepPrefix && lower.startsWith(sepPrefix) ? cleanInf.slice(sepPrefix.length) : cleanInf;
  const stem = baseInf.endsWith('en')
    ? baseInf.slice(0, -2)
    : baseInf.endsWith('n')
      ? baseInf.slice(0, -1)
      : baseInf;

  const needsE = /[dt]$/.test(stem) || (/[mn]$/.test(stem) && !/[lrmnh]$/.test(stem.slice(-2, -1)));
  const sibilant = /(s|ß|z|x)$/.test(stem);

  const p3Base = p3Parts[0] || `${stem}${needsE ? 'et' : 't'}`;
  const duBase = p3Base !== `${stem}${needsE ? 'et' : 't'}`
    ? p3Base.replace(/t$/, sibilant ? 't' : 'st')
    : `${stem}${needsE ? 'est' : sibilant ? 't' : 'st'}`;

  const withSep = (form: string, pronRefl?: string) => {
    const refl = isReflexive && pronRefl ? ` ${pronRefl}` : '';
    return sepPrefix ? `${form}${refl} ${sepPrefix}` : `${form}${refl}`;
  };

  return {
    ich: withSep(`${stem}e`, 'mich'),
    du: withSep(duBase, 'dich'),
    erSieEs: withSep(p3Base, 'sich'),
    wir: withSep(baseInf, 'uns'),
    ihr: withSep(`${stem}${needsE ? 'et' : 't'}`, 'euch'),
    sieSie: withSep(baseInf, 'sich'),
    praeteritum,
    perfekt: `${auxiliary === 'sein' ? 'ist' : 'hat'} ${partizipII}`,
    auxiliary,
  };
}

export function deriveGrammarDetails(item: VocabItem): DerivedGrammarDetails {
  const detailedPos = inferDetailedPos(item);
  const posLabel = POS_DISPLAY[detailedPos];
  const note = item.grammarNote?.trim() || undefined;
  const lower = item.german.trim().toLowerCase();

  if (detailedPos === 'noun') {
    const genderLabel =
      item.article === 'der'
        ? 'Masculine'
        : item.article === 'die'
          ? 'Feminine'
          : item.article === 'das'
            ? 'Neuter'
            : '—';
    const singular = item.article !== 'none' ? `${item.article} ${item.german}` : item.german;
    const plural = item.plural && item.plural !== '—' ? item.plural : 'no plural / uncountable';
    const essentialSummary =
      item.plural && item.plural !== '—' ? `Pl. ${item.plural}` : genderLabel;
    return {
      detailedPos,
      posLabel,
      essentialSummary,
      note,
      noun: { article: item.article, genderLabel, singular, plural, note },
    };
  }

  if (detailedPos === 'verb') {
    const parts = (item.verbForms ?? '')
      .split(/\s*·\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    const praesens3 = parts[0] || '';
    const praeteritum = parts[1] || '';
    const perfektRaw = parts[2] || '';
    const auxMatch = perfektRaw.match(/^(hat\/ist|ist\/hat|ist|hat)\s+(.+)$/i);
    const auxiliary: 'haben' | 'sein' | 'haben/sein' = auxMatch
      ? auxMatch[1].includes('/')
        ? 'haben/sein'
        : auxMatch[1].toLowerCase() === 'ist'
          ? 'sein'
          : 'haben'
      : note?.toLowerCase().includes('takes sein')
        ? 'sein'
        : 'haben';
    const partizipII = auxMatch ? auxMatch[2] : perfektRaw;
    const isReflexive = /^sich\s+/i.test(item.german) || Boolean(note?.toLowerCase().includes('reflexive'));
    const prefixType: 'separable' | 'inseparable' | 'none' =
      note?.toLowerCase().includes('separable') && !note?.toLowerCase().includes('inseparable')
        ? 'separable'
        : note?.toLowerCase().includes('inseparable') || INSEPARABLE_PREFIXES.some((p) => lower.startsWith(p) && lower.length > p.length + 3)
          ? 'inseparable'
          : SEPARABLE_PREFIXES.some((p) => praesens3.toLowerCase().endsWith(` ${p}`))
            ? 'separable'
            : 'none';
    const isIrregular =
      Object.values(IRREGULAR_VERB_TO_LEMMA).includes(lower) ||
      Boolean(praeteritum && !praeteritum.replace(/\s+[a-zäöü]+$/, '').endsWith('te'));
    const caseMatch = item.requiredCase ?? note?.match(/\b(Akkusativ|Dativ|Genitiv)(?:\s*\+\s*Akkusativ|\s*\/\s*Dativ)?/i)?.[0];
    const conjugation =
      item.conjugation ??
      buildVerbConjugation(item.german, praesens3, praeteritum, partizipII, auxiliary);

    const essentialSummary = [praesens3, praeteritum, perfektRaw].filter(Boolean).join(' · ') || 'Verb';
    return {
      detailedPos,
      posLabel,
      essentialSummary,
      requiredCase: caseMatch,
      note,
      verb: {
        infinitive: item.german,
        isIrregular,
        prefixType,
        isReflexive,
        praesens3,
        praeteritum,
        partizipII,
        auxiliary,
        requiredCase: caseMatch,
        conjugation,
      },
    };
  }

  if (detailedPos === 'adjective') {
    const rawParts = (item.adjectiveForms ?? '')
      .split(/\s*·\s*/)
      .map((s) => s.trim())
      .filter((s) => s && s !== '—');
    const irr = IRREGULAR_ADJ_FORMS[lower];
    const komparativ = rawParts[0] ?? irr?.comp ?? '';
    const superlativ = rawParts[1] ?? irr?.sup ?? '';
    const isIrregular = Boolean(irr);
    const essentialSummary =
      komparativ && superlativ ? `${komparativ} · ${superlativ}` : 'Adjective';
    return {
      detailedPos,
      posLabel,
      essentialSummary,
      note,
      adjective: {
        positive: item.german,
        komparativ,
        superlativ,
        isIrregular,
      },
    };
  }

  const requiredCase = item.requiredCase ?? PREPOSITION_CASES[lower];
  return {
    detailedPos,
    posLabel,
    essentialSummary: requiredCase ?? posLabel,
    requiredCase,
    note,
  };
}
