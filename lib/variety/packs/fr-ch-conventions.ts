import type { VarietyRule, WrittenConventions } from "../pack.ts";

/**
 * SWISS FRENCH, AS ROMANDIE WRITES AND SAYS IT.
 *
 * Every entry below cites where it is written down, with the entry or the
 * section, and every source was opened on 2026-12-16 while this file was
 * written. Nothing here is from memory:
 *
 * - The Federal Chancellery's «Instructions de la Chancellerie fédérale sur la
 *   présentation des textes officiels en français» (May 2016): the house rules
 *   for official French texts of the Confederation (numbers, francs, hours).
 *   They are written for official texts; a rule here says «in official
 *   texts» where the source does, and claims no more.
 * - The TLFi (Trésor de la langue française informatisé, ATILF/CNRS, read on
 *   CNRTL) and the 9th edition of the Dictionnaire de l'Académie française,
 *   both shown on CNRTL's entry pages: where a word is marked «Région.
 *   (Suisse romande)» or «En Suisse romande».
 * - Wiktionnaire (secondary: a sourced, community dictionary, not an
 *   authority), for words the TLFi does not have (natel, bancomat, cornet in
 *   the sense of a bag) and for WHERE in Romandie a form is used (huitante).
 *
 * WHAT IS NOT HERE, BECAUSE IT COULD NOT BE CHECKED (2026-12-16):
 * - «linge» for a towel: no source opened marks it as Swiss (TLFi and
 *   Wiktionnaire give the general sense, a piece of cloth). Not taught as a
 *   Swiss word; the lines say «linge» only where general French says it too.
 * - «à tout à l'heure» with a Swiss sense: Wiktionnaire gives only the
 *   general one («see you a little later»). Taught in that sense only.
 * - Quotation marks and letter formulas in Swiss French: the Chancellery's
 *   French instructions opened here do not rule on them. Left out (its rule
 *   on a title's capital in a letter's greeting is in, `fr-capital-titles`).
 * - The apostrophe in prices on shelves and receipts (1'250.–): everyday, but
 *   the only source opened is the Chancellery's, which says it is not
 *   admitted in official texts. So it is a convention for official writing,
 *   never a gate on a learner's message.
 *
 * HOW IT IS USED. As in the Swiss Standard German course
 * (`de-ch-conventions.ts`): `FR_CH_RULES` join the pack's rules, so the one
 * checker shows a France form as a tip with the Swiss one, and every line of
 * the course is held to pass even the tips; `FR_CH_WRITTEN` feeds the
 * convention questions and the writing lessons.
 */

export type FrChSourceId = "chf-instructions" | "tlfi" | "academie9" | "wiktionnaire";

export const FR_CH_SOURCES: Record<FrChSourceId, { title: string; url: string; edition: string }> = {
  "chf-instructions": {
    title: "Chancellerie fédérale: Instructions de la Chancellerie fédérale sur la présentation des textes officiels en français",
    url: "https://www.bk.admin.ch/dam/fr/sd-web/t4P98Y1Vnyz-/objekt_55266.pdf",
    edition: "Mai 2016 (read 2026-12-16)",
  },
  tlfi: {
    title: "TLFi: Trésor de la langue française informatisé (ATILF – CNRS & Université de Lorraine), on CNRTL",
    url: "https://www.cnrtl.fr/definition/",
    edition: "read 2026-12-16",
  },
  academie9: {
    title: "Dictionnaire de l'Académie française, 9e édition, as shown on CNRTL",
    url: "https://www.cnrtl.fr/definition/academie9/",
    edition: "read 2026-12-16",
  },
  wiktionnaire: {
    title: "Wiktionnaire (secondary: a community dictionary; entries tagged «Suisse»)",
    url: "https://fr.wiktionary.org/wiki/Cat%C3%A9gorie:fran%C3%A7ais_de_Suisse",
    edition: "read 2026-12-16",
  },
};

export type FrChTopic = "numbers" | "money" | "time" | "spelling" | "letters";

export type FrChConvention = {
  id: string;
  topic: FrChTopic;
  /** The rule in English, for the learner. */
  rule: string;
  right: readonly string[];
  wrong?: readonly string[];
  source: FrChSourceId;
  at: string;
  /** The source's own words, short. */
  quote: string;
};

export const FR_CH_CONVENTIONS: readonly FrChConvention[] = [
  {
    id: "fr-thousands",
    topic: "numbers",
    rule: "In official texts, numbers of more than four digits are grouped in threes with a non-breaking space: 55 000, 12 300 000. A four-digit number stays together: 1700. The apostrophe is not admitted.",
    right: ["55 000", "12 300 000", "1700"],
    wrong: ["55'000", "12'300'000"],
    source: "chf-instructions",
    at: "ch. 4, Nombres cardinaux",
    quote: "Dans les nombres comprenant plus de quatre chiffres, on place une espace insécable tous les trois chiffres en commençant par la droite. […] L'utilisation de l'apostrophe dans les nombres n'est pas admise.",
  },
  {
    id: "fr-decimal",
    topic: "numbers",
    rule: "The whole number and the decimals are separated by a comma: 4,16 millions de francs.",
    right: ["4,16 millions de francs"],
    wrong: ["4.16 millions de francs"],
    source: "chf-instructions",
    at: "ch. 4, Nombres cardinaux",
    quote: "L'unité et les décimales sont séparées par une virgule.",
  },
  {
    id: "fr-figures",
    topic: "numbers",
    rule: "Figures, not words, before a unit of measure, money or the hour, in dates and for ages: 14 heures, 10 francs, le 23 janvier 2016, les années 50.",
    right: ["14 heures", "10 francs", "le 23 janvier 2016", "les années 50"],
    wrong: ["les années cinquante"],
    source: "chf-instructions",
    at: "ch. 4, Nombres cardinaux",
    quote: "Les nombres s'écrivent en chiffres arabes lorsqu'ils sont suivis d'une unité de mesure, d'une unité de temps (pour indiquer l'heure) ou d'une unité monétaire, dans les dates, pour les âges et pour les sanctions.",
  },
  {
    id: "fr-ordinals",
    topic: "numbers",
    rule: "Ordinals: 1er (masculine), 1re (feminine), then 2e, 3e, 4e for both.",
    right: ["1er", "1re", "2e", "3e"],
    source: "chf-instructions",
    at: "ch. 4, Nombres ordinaux",
    quote: "On écrit 1er qui donne 1re au féminin ; 2e, 3e, 4e, etc., sans changement au féminin.",
  },
  {
    id: "fr-francs",
    topic: "money",
    rule: "In official texts «franc» is written out: 50 francs, not fr. 50.-. Between two figures it is shortened to «fr.»: 23 fr. 50. In a financial context the ISO code may follow the figure: 300 CHF.",
    right: ["50 francs", "23 fr. 50", "300 CHF"],
    wrong: ["fr. 50.-"],
    source: "chf-instructions",
    at: "ch. 2, Unités monétaires",
    quote: "Les termes qui désignent des unités monétaires ne s'abrègent pas. On abrège toutefois le mot « franc » en « fr. » lorsqu'il est placé entre deux chiffres.",
  },
  {
    id: "fr-hours",
    topic: "time",
    rule: "«heure» is written out (10 heures), and shortened to «h» only between two figures: 5 h 30, 12 h 30.",
    right: ["10 heures", "5 h 30", "12 h 30"],
    source: "chf-instructions",
    at: "ch. 2, Unités de temps",
    quote: "Les termes qui désignent des unités de temps (heure, minute, seconde) ne s'abrègent pas. On abrège toutefois le mot « heure » en « h » lorsqu'il est placé entre deux chiffres.",
  },
  // Added 2026-12-17 from the same instructions (ch. 2–5 and the annex), so the
  // writing path has questions beyond three: each right form is the
  // instructions' own example, each wrong one the same letters written the way
  // the rule beside it excludes.
  {
    id: "fr-unit-space",
    topic: "numbers",
    rule: "A number and the unit, sign or abbreviation after it are separated by a non-breaking space: 12 h 30, 3 %, 10 kg.",
    right: ["12 h 30", "3 %", "10 kg"],
    wrong: ["12h30", "3%", "10kg"],
    source: "chf-instructions",
    at: "ch. 5, Espaces insécables",
    quote: "On utilise des espaces insécables pour séparer les nombres des termes ou des abréviations qui les suivent ou les précèdent.",
  },
  {
    id: "fr-million",
    topic: "numbers",
    rule: "«million» and «milliard» are written out: the abbreviations «mio.» and «mia.» are not admitted in official texts.",
    right: ["33 millions", "4,16 millions de francs"],
    wrong: ["33 mio.", "4,16 mio. de francs"],
    source: "chf-instructions",
    at: "ch. 2, Million, milliard",
    quote: "Les abréviations « mio. » pour « million » et « mia. » pour « milliard » ne sont pas admises.",
  },
  {
    id: "fr-capital-accents",
    topic: "spelling",
    rule: "A capital keeps its accent (and «Ç» its cedilla): le Conseil des États. Initialisms do not: CE.",
    right: ["le Conseil des États"],
    wrong: ["le Conseil des Etats"],
    source: "chf-instructions",
    at: "ch. 3, Accents",
    quote: "Les lettres accentuées conservent l'accent si elles sont en majuscules (de même que le « ç » conserve la cédille). La règle ne s'applique pas aux sigles et acronymes.",
  },
  {
    id: "fr-capital-authorities",
    topic: "spelling",
    rule: "An authority takes a capital only under its full official name: le Conseil fédéral, but «le département concerné», «le gouvernement».",
    right: ["Le département concerné en informera les cantons.", "Le gouvernement estime qu'une nouvelle analyse est nécessaire."],
    wrong: ["Le Département concerné en informera les cantons.", "Le Gouvernement estime qu'une nouvelle analyse est nécessaire."],
    source: "chf-instructions",
    at: "ch. 3, Autorités, unités administratives et autres organismes",
    quote: "La dénomination des autorités, d'unités administratives, d'organisations et de tout autre organisme ne commence par une majuscule que lorsque l'on emploie la dénomination officielle complète de l'organisme en question.",
  },
  {
    id: "fr-capital-titles",
    topic: "letters",
    rule: "A person's title takes no capital, except where courtesy asks for one, as in the forms of address and greeting of a letter.",
    right: ["Le président de la Confédération prononcera un discours à Genève."],
    wrong: ["Le Président de la Confédération prononcera un discours à Genève."],
    source: "chf-instructions",
    at: "ch. 3, Personnes",
    quote: "Les titres de personnes ne prennent pas de majuscule, sauf dans les cas où la courtoisie ou le besoin de solennité l'exige, notamment dans les appels et les formules de salutations.",
  },
  {
    id: "fr-capital-texts",
    topic: "spelling",
    rule: "The title of an official text takes no capital, except the Constitution and international agreements under their full title: le code civil, la loi sur les forêts.",
    right: ["le code civil", "la Constitution"],
    wrong: ["le Code civil", "la constitution"],
    source: "chf-instructions",
    at: "ch. 3, Textes officiels",
    quote: "Les titres des textes officiels ne prennent pas de majuscule, à l'exception de la Constitution et des accords internationaux cités sous leur forme complète.",
  },
];

/**
 * A word of Romandie, the word used elsewhere for the same thing, and where
 * that is written down. «Elsewhere» is not «wrong»: most of these are
 * understood in Romandie, and some are said there too.
 */
export type FrChWord = {
  swiss: string;
  elsewhere: string;
  /** France forms to catch as well (a whole-word match finds only the form given). */
  elsewhereForms?: readonly string[];
  category: "numbers" | "everyday" | "home" | "work" | "administration" | "school" | "food";
  source: FrChSourceId;
  at: string;
  /** Caught as a tip in a learner's writing. Off where the other word is ALSO normal in Romandie. */
  tip: boolean;
};

export const FR_CH_WORDS: readonly FrChWord[] = [
  { swiss: "septante", elsewhere: "soixante-dix", category: "numbers", source: "tlfi", at: "septante", tip: true },
  { swiss: "nonante", elsewhere: "quatre-vingt-dix", category: "numbers", source: "academie9", at: "nonante", tip: true },
  { swiss: "panosse", elsewhere: "serpillière", elsewhereForms: ["serpillières"], category: "home", source: "tlfi", at: "panosse", tip: true },
  // Sèche-cheveux is said in Romandie too: a word to know, never a tip.
  { swiss: "foehn", elsewhere: "sèche-cheveux", category: "home", source: "tlfi", at: "foehn (Région. Suisse romande)", tip: false },
  { swiss: "galetas", elsewhere: "grenier", category: "home", source: "wiktionnaire", at: "galetas", tip: false },
  { swiss: "lavette", elsewhere: "gant de toilette", category: "home", source: "wiktionnaire", at: "lavette", tip: false },
  { swiss: "chambre à lessive", elsewhere: "buanderie", category: "home", source: "wiktionnaire", at: "chambre à lessive", tip: false },
  { swiss: "natel", elsewhere: "téléphone portable", category: "everyday", source: "wiktionnaire", at: "natel", tip: false },
  { swiss: "cornet", elsewhere: "sac en plastique", category: "everyday", source: "wiktionnaire", at: "cornet, sens 8", tip: false },
  { swiss: "bancomat", elsewhere: "distributeur de billets", category: "everyday", source: "wiktionnaire", at: "bancomat", tip: false },
  { swiss: "bonne-main", elsewhere: "pourboire", category: "everyday", source: "wiktionnaire", at: "bonne-main", tip: false },
  { swiss: "fourre", elsewhere: "chemise", category: "work", source: "wiktionnaire", at: "fourre, sens 2", tip: false },
  { swiss: "agender", elsewhere: "fixer un rendez-vous", category: "work", source: "wiktionnaire", at: "agender", tip: false },
  { swiss: "s'annoncer", elsewhere: "s'inscrire", category: "administration", source: "wiktionnaire", at: "annoncer, s'annoncer (Suisse)", tip: false },
  { swiss: "votation", elsewhere: "scrutin", category: "administration", source: "wiktionnaire", at: "votation", tip: false },
  { swiss: "maturité", elsewhere: "baccalauréat", category: "school", source: "wiktionnaire", at: "maturité", tip: false },
];

const SHORT: Record<FrChSourceId, string> = {
  "chf-instructions": "Federal Chancellery, Instructions (French)",
  tlfi: "TLFi",
  academie9: "Académie française, 9e éd.",
  wiktionnaire: "Wiktionnaire",
};
const cite = (s: FrChSourceId, at: string) => `${SHORT[s]}, ${at}`;

const SEVENTIES = ["dix", "et-onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];

/**
 * What the checker can see. Every rule is a tip (`dispreferred`): Romandie
 * understands France's French, and a France form is never an error in a
 * learner's message. The model's output is held back only at `foreign`, so
 * none of these blocks a reply; the course's own lines must pass them all.
 */
export const FR_CH_RULES: readonly VarietyRule[] = [
  {
    match: new RegExp(`(?<!\\p{L})soixante-(?:${SEVENTIES.join("|")})(?![\\p{L}-])`, "iu"),
    display: "soixante-dix, soixante-et-onze …",
    severity: "dispreferred",
    reason: `Romandie says «septante» for 70: septante, septante et un, septante-deux … (${cite("tlfi", "septante")}).`,
    origin: "France",
    suggest: "septante",
  },
  {
    match: new RegExp(`(?<!\\p{L})quatre-vingt-(?:${SEVENTIES.join("|").replace("et-onze", "onze")})(?![\\p{L}-])`, "iu"),
    display: "quatre-vingt-dix, quatre-vingt-onze …",
    severity: "dispreferred",
    reason: `Romandie says «nonante» for 90: nonante, nonante et un, nonante-deux … (${cite("academie9", "nonante")}).`,
    origin: "France",
    suggest: "nonante",
  },
  {
    // Information, never a tip: 80 is «huitante» in Vaud, Valais and Fribourg and «quatre-vingts» in the other cantons.
    match: /(?<!\p{L})quatre-vingts?(?![\p{L}-])|(?<!\p{L})quatre-vingt-(?:un|deux|trois|quatre|cinq|six|sept|huit|neuf)(?![\p{L}-])/iu,
    display: "quatre-vingt(s)",
    severity: "variant",
    reason: `Vaud, Valais and Fribourg say «huitante» for 80; Geneva, Neuchâtel and the Jura mostly «quatre-vingts». Both are Swiss (${cite("wiktionnaire", "huitante, Usage")}).`,
    suggest: "huitante",
  },
  {
    match: /(?<![\d'’])\d{1,3}(?:['’]\d{3})+(?![\d'’])/u,
    display: "55'000",
    severity: "dispreferred",
    reason: `Seen on price tags, but official texts group digits with a space: 55 000 (${cite("chf-instructions", "ch. 4")}).`,
    suggest: "55 000",
  },
  {
    match: /(?<!\p{L})petit[- ]déjeuner(?!\p{L})/iu,
    display: "petit déjeuner",
    severity: "dispreferred",
    reason: `In Romandie the morning meal is «le déjeuner»; midday is «le dîner», the evening «le souper» (${cite("tlfi", "déjeuner, dîner, souper")}).`,
    origin: "France",
    suggest: "déjeuner",
  },
  ...FR_CH_WORDS.filter((w) => w.tip).flatMap((w): VarietyRule[] =>
    [w.elsewhere, ...(w.elsewhereForms ?? [])]
      // The numbers have their own rules above, with every compound.
      .filter((form) => w.category !== "numbers" || !form.includes("-"))
      .map((form) => ({
        match: form,
        severity: "dispreferred" as const,
        reason: `Used in France. Romandie says «${w.swiss}» (${cite(w.source, w.at)}).`,
        origin: "France",
        suggest: w.swiss,
      })),
  ),
];

/** For the engine: the conventions and the words, as the pack contract's `WrittenConventions`. */
export const FR_CH_WRITTEN: WrittenConventions = {
  conventions: FR_CH_CONVENTIONS,
  words: FR_CH_WORDS.map((w) => ({ regional: w.swiss, elsewhere: w.elsewhere, category: w.category, source: w.source, at: w.at })),
  sources: FR_CH_SOURCES,
};
