import type { VarietyPack } from "../pack.ts";
import { ENGLISH_GLOSS } from "./english-gloss.ts";
import { RM_FIELD_DECOYS, RM_SEMANTIC_FIELDS } from "./rm-semantic.ts";
import { withDrills } from "../drill-kit.ts";
import { RM_DRILLS, RM_GRAMMAR } from "./rm-grammar.ts";

/**
 * Romansh — Rumantsch Grischun, from zero. Offered since 2026-12-31.
 *
 * WHICH ROMANSH. Romansh is written in five regional idioms (Sursilvan,
 * Sutsilvan, Surmiran, Puter, Vallader) and in Rumantsch Grischun (RG), the
 * common written standard of 1982. This course teaches RG, decided
 * 2026-12-16, because RG is what an adult who moves to Graubünden meets in
 * writing from the state:
 *
 *   - the canton answers Romansh letters in RG (Ordinaziun da linguas dal
 *     chantun Grischun, OLing, BR 492.110, art. 7 al. 2: «Inoltraziuns
 *     rumantschas vegnan respundidas en rumantsch grischun»; opened
 *     2026-12-16 at https://www.gr.ch/DE/institutionen/verwaltung/ekud/dd/dfm/DokumenteFachstelle/OLing_rm.pdf);
 *   - the canton and the Confederation write their printed matter in RG
 *     (`wikipedia-rumantsch-grischun`, secondary);
 *   - the one dictionary that prints every word AND every verb paradigm is
 *     RG's (`pledari-grond`), so every word here could be looked up rather
 *     than remembered.
 *
 * WHAT THIS IS NOT. Neighbours speak an idiom, and schools teach in one:
 * the canton's list of school books for 2025/26 names books for schools with
 * Sursilvan, Sutsilvan, Surmiran, Puter or Vallader as their school language
 * and others for schools with RG (lehrmittelverzeichnis_25-26_rm.pdf on
 * gr.ch, opened 2026-12-16). So a learner who settles in one valley will
 * hear that valley's idiom; an idiom course is a second course on this
 * engine, not a change to this one. The catalogue keeps that open.
 *
 * NO WORD IN THIS FILE IS REMEMBERED. Every word was opened in the Pledari Grond on
 * 2026-12-16 and each row names the entry (`locator`); the generator that
 * wrote the rows refused any row whose German headword and Romansh form were
 * not one entry. Genders (and so the article) are the dictionary's; the
 * article forms il / la / l' are the Fribourg grammar's (`caduff-2006` §152).
 * English meanings are ours, from the German headword. Words in the
 * dictionary that could not be matched to one entry were left out.
 *
 * NOBODY WHO SPEAKS ROMANSH HAS READ IT. Shown as unreviewed until somebody
 * does (`Provenance.nativeReviewed: false` on the situations). The shared
 * conversations (`situations/scripts/rm/`) were drafted by a model; their
 * spelling is checked against the official RG dictionary
 * (`scripts/audit/spelling.ts`), their wording by nobody yet. What a
 * speaker of RG is asked to check, in this order:
 *
 *   1. the lines we composed from sourced parts (most of the shop, the way,
 *      the commune): «Vulais Vus anc insatge?», «Gea, trais mails ed in
 *      chaschiel.», «La staziun è a dretga.», «Il bus parta a las otg.»,
 *      «Jau vuless m'annunziar.», «Vossa data da naschientscha, per
 *      plaschair.» — is each what a person behind the counter says?
 *   2. register: the polite «Vus» throughout the counter scenes, «Tge avais?»
 *      (the dictionary's own form, without «Vus») at the doctor's;
 *   3. where the dictionary offers several words, whether we took the
 *      everyday one (uffant / chindel, medi / docter, star / abitar, the
 *      greeting «Allegra!» beside «Bun di!»);
 *   4. the English meanings, which are ours;
 *   5. the articles: genders are the dictionary's, l' before a vowel by rule.
 */

const PG = "pledari-grond";

export const ROMANSH: VarietyPack = {
  tag: "rm",
  name: "Romansh",
  endonym: "rumantsch grischun",
  region: "Romansh-speaking Graubünden",

  // English to explain meanings, nothing more: no grammar of it is assumed.
  bridges: [ENGLISH_GLOSS],

  learner: {
    who: "An adult who lives in, or is moving to, Romansh-speaking Graubünden and starts from no Romansh.",
    priority: ["listening", "speaking", "reading", "texting"],
    because: "The first Romansh a newcomer needs is the greeting, the shop, the bus and the municipal office: heard first, then said.",
  },

  // From zero: no sibling to correspond with.
  correspondences: [],
  grammar: withDrills(RM_GRAMMAR, RM_DRILLS),

  // Nouns carry the dictionary’s article. Topic drills teach il and la directly,
  // since the English bridge has no gender for the automatic article questions.
  articles: { target: ["il", "la", "l'"], fromBridge: {} },
  // The keys the dictionaries already label: an RG build reads them in every interface language.
  vocabularyGroups: ["greetings", "function", "everyday", "verbs"],
  vocabularySources: [PG],
  semanticFields: RM_SEMANTIC_FIELDS,
  fieldDecoys: RM_FIELD_DECOYS,
  vocabulary: [
    { target: "spert", relationOnly: true, bridge: "quickly", group: "everyday", wordClass: "adverb", level: "A1", source: PG, locator: "«schnell» → «spert» (adv.), entry 52f61552e4b0972e80929b2b" },
    // greetings
    { target: "Allegra!", bridge: "Hello! (the Swiss greeting)", group: "greetings", wordClass: "phrase", source: PG, locator: "«Grüezi!» → «Allegra!», entry 52f6154be4b0972e80921644" },
    { target: "Bun di!", bridge: "Good day! / Good morning!", group: "greetings", wordClass: "phrase", source: PG, locator: "«Guten Tag!» → «Bun di!», entry 52f6153de4b0972e8090e6de" },
    { target: "Buna saira!", bridge: "Good evening!", group: "greetings", wordClass: "phrase", source: PG, locator: "«Guten Abend!» → «Buna saira!», entry 52f61540e4b0972e80912362" },
    { target: "Buna notg!", bridge: "Good night!", group: "greetings", wordClass: "phrase", source: PG, locator: "«gute Nacht!» → «buna notg!», entry 52f61560e4b0972e809397fe" },
    { target: "A revair!", bridge: "Goodbye!", group: "greetings", wordClass: "phrase", source: PG, locator: "«Auf Wiedersehen!» → «A revair!», entry 577dfb90e4b064969b216065" },
    { target: "Chau!", bridge: "Bye!", group: "greetings", wordClass: "phrase", source: PG, locator: "«tschüss!» → «chau!», entry 52f61554e4b0972e8092badc" },
    { target: "Bainvegni!", bridge: "Welcome!", group: "greetings", wordClass: "phrase", source: PG, locator: "«willkommen!» → «bainvegni!», entry 52f6153ee4b0972e8090fe85" },
    { target: "Grazia!", bridge: "Thank you!", group: "greetings", wordClass: "phrase", source: PG, locator: "«Danke!» → «Grazia!», entry 5c3b2d2fe4b009c3eb665906" },
    { target: "Grazia fitg!", bridge: "Thank you very much!", group: "greetings", wordClass: "phrase", source: PG, locator: "«danke sehr!» → «grazia fitg!», entry 52f61549e4b0972e8091fc73" },
    { target: "per plaschair", bridge: "please", group: "greetings", wordClass: "phrase", source: PG, locator: "«bitte!» → «per plaschair», entry 52f61556e4b0972e8092eee1" },
    { target: "Perstgisai!", bridge: "Excuse me! (polite)", group: "greetings", wordClass: "phrase", source: PG, locator: "«entschuldigen Sie!» → «perstgisai!», entry 52f61554e4b0972e8092bec0" },
    { target: "Co vai?", bridge: "How are you?", group: "greetings", wordClass: "phrase", source: PG, locator: "«Wie geht es?» → «Co vai?», entry 52f6155ae4b0972e80933170" },
    { target: "i va bain", bridge: "I'm fine / it's going well", group: "greetings", wordClass: "phrase", source: PG, locator: "«es geht gut» → «i va bain», entry 52f61542e4b0972e8091606a" },
    { target: "Co avais Vus num?", bridge: "What is your name? (polite)", group: "greetings", wordClass: "phrase", source: PG, locator: "«wie heissen Sie?» → «co avais Vus num?», entry 52f61545e4b0972e80919f21" },
    // function
    { target: "gea", bridge: "yes", group: "function", wordClass: "adverb", source: PG, locator: "«ja» → «gea», entry 52f6153de4b0972e8090dcbf" },
    { target: "na", bridge: "no", group: "function", wordClass: "adverb", source: PG, locator: "«nein» → «na», entry 52f61543e4b0972e80918176" },
    { target: "jau", bridge: "I", group: "function", wordClass: "pronoun", source: PG, locator: "«ich» → «jau», entry 52f6154be4b0972e80921cd7" },
    { target: "ti", bridge: "you (one person you know well)", group: "function", wordClass: "pronoun", source: PG, locator: "«du» → «ti», entry 52f6153de4b0972e8090db3b" },
    { target: "el", bridge: "he", group: "function", wordClass: "pronoun", source: PG, locator: "«er» → «el», entry 52f6153de4b0972e8090db68" },
    { target: "ella", bridge: "she", group: "function", wordClass: "pronoun", source: PG, locator: "«sie» → «ella», entry 52f6154ee4b0972e809230a9" },
    { target: "nus", bridge: "we", group: "function", wordClass: "pronoun", source: PG, locator: "«wir» → «nus», entry 52f61550e4b0972e809259a4" },
    { target: "Vus", bridge: "you (polite)", group: "function", wordClass: "pronoun", source: PG, locator: "«Sie» → «Vus», entry 52f61549e4b0972e8091eb29" },
    { target: "tge", bridge: "what", group: "function", wordClass: "pronoun", source: PG, locator: "«was» → «tge», entry 52f61550e4b0972e80925a53" },
    { target: "danunder", bridge: "where from", group: "function", wordClass: "adverb", source: PG, locator: "«woher» → «danunder», entry 52f61545e4b0972e8091b40c" },
    { target: "oz", bridge: "today", group: "function", wordClass: "adverb", source: PG, locator: "«heute» → «oz», entry 52f6153de4b0972e8090ed79" },
    { target: "damaun", bridge: "tomorrow", group: "function", wordClass: "adverb", source: PG, locator: "«morgen» → «damaun», entry 52f61542e4b0972e80915694" },
    { target: "ier", bridge: "yesterday", group: "function", wordClass: "adverb", source: PG, locator: "«gestern» → «ier», entry 52f61552e4b0972e809295eb" },
    { target: "qua", bridge: "here", group: "function", wordClass: "adverb", source: PG, locator: "«hier» → «qua», entry 52f61564e4b0972e8093e797" },
    { target: "anc", bridge: "still, yet; else", group: "function", wordClass: "adverb", source: PG, locator: "«noch» → «anc», entry 52f61545e4b0972e80919a4f" },
    { target: "insatge", bridge: "something, anything", group: "function", wordClass: "pronoun", source: PG, locator: "«etwas» → «insatge», entry 52f61554e4b0972e8092b753" },
    { target: "e", bridge: "and", group: "function", wordClass: "conjunction", source: PG, locator: "«und» → «e», entry 52f61550e4b0972e80925ec6" },
    { target: "plaun", bridge: "slow, slowly", group: "function", wordClass: "adverb", source: PG, locator: "«langsam» → «plaun», entry 52f61545e4b0972e8091acdc" },
    { target: "dalunga", bridge: "right away", group: "function", wordClass: "adverb", source: PG, locator: "«sofort» → «dalunga», entry 52f61540e4b0972e80913077" },
    { target: "co", bridge: "how (in a question)", group: "function", wordClass: "adverb", source: PG, locator: "«wie» → «co», entry 5f5809a561a91400f08e24e1" },
    { target: "quant", bridge: "how much", group: "function", wordClass: "adverb", source: PG, locator: "«was» → «quant», entry 52f61550e4b0972e80925a55" },
    // numbers
    { target: "in", bridge: "one", group: "function", wordClass: "number", source: PG, locator: "«eins» → «in», entry 52f61547e4b0972e8091c3be" },
    { target: "dus", bridge: "two (masculine)", group: "function", wordClass: "number", source: PG, locator: "«zwei» → «dus», entry 53ba919fe4b0da2d5766deea" },
    { target: "duas", bridge: "two (feminine)", group: "function", wordClass: "number", source: PG, locator: "«zwei» → «duas», entry 58055868e4b079eee2765563" },
    { target: "trais", bridge: "three", group: "function", wordClass: "number", source: PG, locator: "«drei» → «trais», entry 52f6154be4b0972e8092152f" },
    { target: "quatter", bridge: "four", group: "function", wordClass: "number", source: PG, locator: "«vier» → «quatter», entry 52f6153de4b0972e8090ef8f" },
    { target: "tschintg", bridge: "five", group: "function", wordClass: "number", source: PG, locator: "«fünf» → «tschintg», entry 52f61549e4b0972e8091f327" },
    { target: "sis", bridge: "six", group: "function", wordClass: "number", source: PG, locator: "«sechs» → «sis», entry 52f61558e4b0972e80931009" },
    { target: "set", bridge: "seven", group: "function", wordClass: "number", source: PG, locator: "«sieben» → «set», entry 52f6155ce4b0972e80935aad" },
    { target: "otg", bridge: "eight", group: "function", wordClass: "number", source: PG, locator: "«acht» → «otg», entry 52f6155ee4b0972e80936923" },
    { target: "nov", bridge: "nine", group: "function", wordClass: "number", source: PG, locator: "«neun» → «nov», entry 52f61543e4b0972e809181ef" },
    { target: "diesch", bridge: "ten", group: "function", wordClass: "number", source: PG, locator: "«zehn» → «diesch», entry 52f6155ce4b0972e80935452" },
    { target: "indesch", bridge: "eleven", group: "function", wordClass: "number", source: PG, locator: "«elf» → «indesch», entry 52f6154be4b0972e809221d4" },
    { target: "dudesch", bridge: "twelve", group: "function", wordClass: "number", source: PG, locator: "«zwölf» → «dudesch», entry 52f61556e4b0972e8092dd06" },
    { target: "tredesch", bridge: "thirteen", group: "function", wordClass: "number", source: PG, locator: "«dreizehn» → «tredesch», entry 52f6155ee4b0972e80938af5" },
    { target: "quattordesch", bridge: "fourteen", group: "function", wordClass: "number", source: PG, locator: "«vierzehn» → «quattordesch», entry 52f6155ce4b0972e80934537" },
    { target: "quindesch", bridge: "fifteen", group: "function", wordClass: "number", source: PG, locator: "«fünfzehn» → «quindesch», entry 52f61562e4b0972e8093bd21" },
    { target: "sedesch", bridge: "sixteen", group: "function", wordClass: "number", source: PG, locator: "«sechzehn» → «sedesch», entry 52f61564e4b0972e8093f926" },
    { target: "deschset", bridge: "seventeen", group: "function", wordClass: "number", source: PG, locator: "«siebzehn» → «deschset», entry 52f61550e4b0972e80925d30" },
    { target: "deschdotg", bridge: "eighteen", group: "function", wordClass: "number", source: PG, locator: "«achtzehn» → «deschdotg», entry 52f61558e4b0972e80931ab8" },
    { target: "deschnov", bridge: "nineteen", group: "function", wordClass: "number", source: PG, locator: "«neunzehn» → «deschnov», entry 52f6155ee4b0972e80938984" },
    { target: "ventg", bridge: "twenty", group: "function", wordClass: "number", source: PG, locator: "«zwanzig» → «ventg», entry 52f61554e4b0972e8092c0ac" },
    // days
    { target: "glindesdi", bridge: "Monday", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Montag (Mo)» → «glindesdi (gli)», entry 52f61564e4b0972e8093f34c" },
    { target: "mardi", bridge: "Tuesday", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Dienstag (Di)» → «mardi (ma)», entry 52f6154ee4b0972e80925670" },
    { target: "mesemna", bridge: "Wednesday", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Mittwoch (Mi)» → «mesemna (me)», entry 52f6155ee4b0972e80937bd9" },
    { target: "gievgia", bridge: "Thursday", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Donnerstag (Do)» → «gievgia (gie)», entry 52f61562e4b0972e8093c8d2" },
    { target: "venderdi", bridge: "Friday", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Freitag (Fr)» → «venderdi (ve)», entry 52f6155ce4b0972e80936321" },
    { target: "sonda", bridge: "Saturday", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Samstag (Sa)» → «sonda (so)», entry 52f6155ae4b0972e80932b0b" },
    { target: "dumengia", bridge: "Sunday", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Sonntag (So)» → «dumengia (du)», entry 52f61540e4b0972e8091447c" },
    { target: "emna", bridge: "week", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Woche» → «emna», entry 52f61562e4b0972e8093d6c8" },
    { target: "di", bridge: "day", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Tag» → «di», entry 52f61549e4b0972e8091ea6f" },
    { target: "ura", bridge: "clock; hour", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Uhr» → «ura», entry 52f61549e4b0972e8091f220" },
    // family
    { target: "mamma", bridge: "mother", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Mutter» → «mamma», entry 52f61542e4b0972e80914729" },
    { target: "bab", bridge: "father", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Vater» → «bab», entry 52f6155ae4b0972e80931d2f" },
    { target: "uffant", bridge: "child", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Kind» → «uffant», entry 52f6154ee4b0972e8092557f" },
    { target: "figl", bridge: "son", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Sohn» → «figl», entry 52f61549e4b0972e8091eb3f" },
    { target: "figlia", bridge: "daughter", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Tochter» → «figlia», entry 52f6153de4b0972e8090f5a4" },
    { target: "frar", bridge: "brother", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Bruder» → «frar», entry 52f61550e4b0972e809268bf" },
    { target: "sora", bridge: "sister", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Schwester» → «sora», entry 52f61549e4b0972e8091edc5" },
    { target: "um", bridge: "husband", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Ehemann» → «um», entry 52f61547e4b0972e8091c9ee" },
    { target: "dunna", bridge: "wife", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Ehefrau» → «dunna», entry 52f61545e4b0972e80919d7e" },
    { target: "famiglia", bridge: "family", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Familie» → «famiglia», entry 52f61554e4b0972e8092b615" },
    { target: "tatta", bridge: "grandmother", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Grossmutter» → «tatta», entry 52f6154be4b0972e80922a2f" },
    { target: "tat", bridge: "grandfather", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Grossvater» → «tat», entry 52f6156ce4b0972e80940af0" },
    // food
    { target: "paun", bridge: "bread", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Brot» → «paun», entry 52f61556e4b0972e8092e710" },
    { target: "aua", bridge: "water", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Wasser» → «aua», entry 52f61562e4b0972e8093c31e" },
    { target: "latg", bridge: "milk", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Milch» → «latg», entry 52f6153de4b0972e8090e4a1" },
    { target: "chaschiel", bridge: "cheese", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Käse» → «chaschiel», entry 52f61560e4b0972e8093a636" },
    { target: "charn", bridge: "meat", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Fleisch» → «charn», entry 52f61547e4b0972e8091d2ce" },
    { target: "mail", bridge: "apple", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Apfel» → «mail», entry 52f6155ee4b0972e80938f3d" },
    { target: "café", bridge: "coffee", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Kaffee» → «café (pl. cafés)», entry 52f6154be4b0972e80922f70" },
    { target: "té", bridge: "tea", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Tee» → «té (pl. tés)», entry 52f61549e4b0972e8091e9db" },
    { target: "vin", bridge: "wine", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Wein» → «vin», entry 52f61564e4b0972e8094049d" },
    { target: "biera", bridge: "beer", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Bier» → «biera», entry 52f61554e4b0972e8092c0bf" },
    { target: "ov", bridge: "egg", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Ei» → «ov (pl. ovs)», entry 52f6153de4b0972e8090d820" },
    { target: "paintg", bridge: "butter", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Butter» → «paintg», entry 52f6155ae4b0972e80933f47" },
    { target: "tartuffel", bridge: "potato", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Kartoffel» → «tartuffel», entry 52f61545e4b0972e8091af45" },
    { target: "verdura", bridge: "vegetables", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Gemüse» → «verdura», entry 52f6153de4b0972e8090f7bd" },
    { target: "sal", bridge: "salt", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Salz» → «sal», entry 52f61545e4b0972e8091add3" },
    { target: "zutger", bridge: "sugar", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Zucker» → «zutger», entry 52f61556e4b0972e8092d147" },
    { target: "schuppa", bridge: "soup", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Suppe» → «schuppa», entry 52f6154ee4b0972e80925691" },
    // shop
    { target: "butia", bridge: "shop", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Laden» → «butia», entry 52f6154ee4b0972e80923326" },
    { target: "pajar en contant", bridge: "to pay cash", group: "everyday", wordClass: "phrase", source: PG, locator: "«in bar bezahlen» → «pajar en contant», entry 52f6153de4b0972e8090e333" },
    { target: "daners", bridge: "money", group: "everyday", wordClass: "noun", source: PG, locator: "«Geld» → «daners», entry 52f61562e4b0972e8093cec7" },
    { target: "quint", bridge: "bill (to pay)", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Rechnung» → «quint», entry 52f6154ee4b0972e8092323c" },
    { target: "cassa", bridge: "till, checkout", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Kasse» → «cassa», entry 52f61558e4b0972e8092f409" },
    { target: "pretsch", bridge: "price", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Preis» → «pretsch», entry 52f6153de4b0972e8090dc05" },
    { target: "char", bridge: "expensive", group: "everyday", wordClass: "adjective", source: PG, locator: "«teuer» → «char», entry 52f61554e4b0972e8092b0b7" },
    { target: "avert", bridge: "open", group: "everyday", wordClass: "adjective", source: PG, locator: "«offen» → «avert», entry 52f6153de4b0972e8090ed8c" },
    { target: "serrà", bridge: "closed", group: "everyday", wordClass: "adjective", source: PG, locator: "«geschlossen» → «serrà», entry 52f61547e4b0972e8091c90d" },
    { target: "Quant custa quai?", bridge: "How much is that?", group: "everyday", wordClass: "phrase", source: PG, locator: "«wie viel kostet das?» → «quant custa quai?», entry 52f61560e4b0972e80939533" },
    // transport
    { target: "staziun", bridge: "station", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Bahnhof» → «staziun», entry 52f61564e4b0972e8093df5b" },
    { target: "tren", bridge: "train", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Zug» → «tren», entry 52f61549e4b0972e8092087c" },
    { target: "fermada", bridge: "stop (bus, tram)", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Haltestelle» → «fermada», entry 52f6155ee4b0972e80938fd2" },
    { target: "bigliet", bridge: "ticket", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Billett» → «bigliet», entry 52f61558e4b0972e8093098c" },
    { target: "urari", bridge: "timetable", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Fahrplan» → «urari», entry 52f61558e4b0972e809304b5" },
    { target: "via", bridge: "street, road", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Strasse» → «via», entry 52f6155ae4b0972e80932eb3" },
    { target: "binari", bridge: "platform, track", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Gleis» → «binari», entry 52f6155ae4b0972e80933c1d" },
    { target: "posta", bridge: "post office; post", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Post» → «posta», entry 52f6153de4b0972e8090edea" },
    { target: "auto da posta", bridge: "PostBus", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Postauto» → «auto da posta», entry 52f61558e4b0972e8093174a" },
    { target: "a sanestra", bridge: "on the left", group: "everyday", wordClass: "adverb", source: PG, locator: "«links» → «a sanestra», entry 52f61549e4b0972e8091f142" },
    { target: "a dretga", bridge: "on the right", group: "everyday", wordClass: "adverb", source: PG, locator: "«rechts» → «a dretga», entry 52f6155ae4b0972e80933ac2" },
    { target: "Cura parta il tren?", bridge: "When does the train leave?", group: "everyday", wordClass: "phrase", source: PG, locator: "«wann fährt der Zug?» → «cura parta il tren?», entry 52f6155ae4b0972e809336be" },
    // health
    { target: "medi", bridge: "doctor (man)", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Arzt» → «medi», entry 52f61556e4b0972e8092f23b" },
    { target: "media", bridge: "doctor (woman)", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Ärztin» → «media», entry 52f61552e4b0972e809298fb" },
    { target: "apoteca", bridge: "pharmacy", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Apotheke» → «apoteca», entry 52f61540e4b0972e80914002" },
    { target: "ospital", bridge: "hospital", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Spital» → «ospital», entry 52f61540e4b0972e80912c9d" },
    { target: "malsaun", bridge: "ill, sick", group: "everyday", wordClass: "adjective", source: PG, locator: "«krank» → «malsaun», entry 52f61543e4b0972e809186a5" },
    { target: "dolur", bridge: "pain", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Schmerz» → «dolur», entry 52f6155ee4b0972e80936cef" },
    { target: "chau", bridge: "head", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Kopf» → «chau», entry 5fb2457a61a91400f08e29c8" },
    { target: "venter", bridge: "belly", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Bauch» → «venter», entry 52f61542e4b0972e80916779" },
    { target: "fevra", bridge: "fever", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Fieber» → «fevra», entry 52f6154be4b0972e80922496" },
    { target: "termin", bridge: "appointment", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Termin» → «termin», entry 52f6154be4b0972e80921868" },
    { target: "medicament", bridge: "medicine", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Medikament» → «medicament», entry 52f6155ce4b0972e80934c99" },
    { target: "cassa da malsauns", bridge: "health insurer", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Krankenkasse» → «cassa da malsauns», entry 52f61562e4b0972e8093b8c3" },
    { target: "jau hai mal il chau", bridge: "I have a headache", group: "everyday", wordClass: "phrase", source: PG, locator: "«der Kopf tut mir weh» → «jau hai mal il chau», entry 52f6154ee4b0972e809234a0" },
    { target: "Tge avais?", bridge: "What's the matter?", group: "everyday", wordClass: "phrase", source: PG, locator: "«was fehlt Ihnen?» → «tge avais?», entry 52f61542e4b0972e80915483" },
    // office
    { target: "vischnanca", bridge: "municipality", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Gemeinde» → «vischnanca», entry 52f61564e4b0972e8093ea16" },
    { target: "chanzlia communala", bridge: "municipal office", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Gemeindekanzlei» → «chanzlia communala», entry 52f61549e4b0972e8091ec83" },
    { target: "formular", bridge: "form", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Formular» → «formular», entry 52f61545e4b0972e8091a644" },
    { target: "adressa", bridge: "address", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Adresse» → «adressa», entry 52f6154ee4b0972e809254b3" },
    { target: "num", bridge: "name", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Name» → «num», entry 52f6155ce4b0972e80934270" },
    { target: "pass", bridge: "passport", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Pass» → «pass», entry 52f61564e4b0972e8093fd1f" },
    { target: "document d'identitad", bridge: "identity document", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Ausweis» → «document d'identitad», entry 5912fb34e4b079eee276620d" },
    { target: "data da naschientscha", bridge: "date of birth", group: "everyday", article: "la", wordClass: "noun", source: PG, locator: "«Geburtsdatum» → «data da naschientscha», entry 52f6153de4b0972e8090f643" },
    { target: "numer da telefon", bridge: "telephone number", group: "everyday", article: "il", wordClass: "noun", source: PG, locator: "«Telefonnummer» → «numer da telefon», entry 52f61545e4b0972e8091a468" },
    { target: "abitaziun", bridge: "flat, apartment", group: "everyday", article: "l'", wordClass: "noun", source: PG, locator: "«Wohnung» → «abitaziun», entry 52f61540e4b0972e809126dd" },
    // verbs
    { target: "cumprar", bridge: "to buy", group: "verbs", wordClass: "verb", source: PG, locator: "«kaufen» → «cumprar», entry 52f61547e4b0972e8091df6a" },
    { target: "pajar", bridge: "to pay", group: "verbs", wordClass: "verb", source: PG, locator: "«bezahlen» → «pajar», entry 52f6155ae4b0972e80933edb" },
    { target: "custar", bridge: "to cost", group: "verbs", wordClass: "verb", source: PG, locator: "«kosten» → «custar», entry 52f61545e4b0972e80919854" },
    { target: "annunziar", bridge: "to register, to report", group: "verbs", wordClass: "verb", source: PG, locator: "«anmelden» → «annunziar», entry 52f61554e4b0972e8092b165" },
    { target: "suttascriver", bridge: "to sign", group: "verbs", wordClass: "verb", source: PG, locator: "«unterschreiben» → «suttascriver», entry 52f6154be4b0972e80920def" },
    { target: "emplenir", bridge: "to fill in", group: "verbs", wordClass: "verb", source: PG, locator: "«ausfüllen» → «emplenir», entry 52f61556e4b0972e8092e8f3" },
    { target: "star", bridge: "to live (somewhere)", group: "verbs", wordClass: "verb", source: PG, locator: "«wohnen» → «star», entry 52f61560e4b0972e8093aab1" },
    { target: "esser", bridge: "to be", group: "verbs", wordClass: "verb", source: PG, locator: "«sein» → «esser», entry 52f6155ce4b0972e80934ef2" },
    // A form, not a headword: the course's lines need it, and its accent is a letter the course writes.
    { target: "è", bridge: "is (he, she, it is)", group: "verbs", wordClass: "verb", source: PG, locator: "esser, present «el/ella è», paradigm of entry 52f6155ce4b0972e80934ef2" },
    { target: "chapir", bridge: "to understand", group: "verbs", wordClass: "verb", source: PG, locator: "«verstehen» → «chapir», entry 52f6156ce4b0972e80940d15" },
    { target: "discurrer", bridge: "to speak", group: "verbs", wordClass: "verb", source: PG, locator: "«sprechen» → «discurrer», entry 52f61558e4b0972e809305fe" },
    { target: "spetgar", bridge: "to wait", group: "verbs", wordClass: "verb", source: PG, locator: "«warten» → «spetgar», entry 52f6153de4b0972e8090d992" },
    { target: "pudair", bridge: "can, to be able to", group: "verbs", wordClass: "verb", source: PG, locator: "«können» → «pudair», entry 52f6154ee4b0972e80924381" },
    { target: "repeter", bridge: "to repeat", group: "verbs", wordClass: "verb", source: PG, locator: "«wiederholen» → «repeter», entry 52f6155ce4b0972e809344e8" },
    { target: "avair", bridge: "to have", group: "verbs", wordClass: "verb", source: PG, locator: "«haben» → «avair», entry 52f6155ae4b0972e809323ec" },
    { target: "vulair", bridge: "to want", group: "verbs", wordClass: "verb", source: PG, locator: "«wollen» → «vulair», entry 52f61545e4b0972e8091abd3" },
    { target: "ir", bridge: "to go", group: "verbs", wordClass: "verb", source: PG, locator: "«gehen» → «ir», entry 52f61542e4b0972e809165fe" },
    { target: "vegnir", bridge: "to come", group: "verbs", wordClass: "verb", source: PG, locator: "«kommen» → «vegnir», entry 52f61545e4b0972e8091b82e" },
    { target: "prender", bridge: "to take", group: "verbs", wordClass: "verb", source: PG, locator: "«nehmen» → «prender», entry 52f6153ee4b0972e80910225" },
  ],

  rules: [
    {
      // RG writes its vowels a, e, i, o, u, with accents (`caduff-2006` §3);
      // ö and ü are the Engadine idioms' (Vallader «ögl», «vendü» beside RG
      // «egl», «vendi» in the comparison table of `wikipedia-rumantsch-grischun`).
      match: /[öü]/giu,
      display: "ö, ü",
      severity: "foreign",
      origin: "Vallader",
      reason: "ö and ü are letters of the Engadine idioms such as Vallader, not of Rumantsch Grischun",
      sources: ["caduff-2006", "wikipedia-rumantsch-grischun"],
    },
  ],

  orthography: {
    standardised: true,
    locale: "rm",
    convention: "Rumantsch Grischun (Lia Rumantscha, Pledari Grond)",
    note: "Rumantsch Grischun has a standard spelling, so a spelling can be wrong. The regional idioms spell differently and are not errors in their own valleys.",
    // The polite address is the 2nd person plural, written with a capital (`caduff-2006` §166, §184).
    polite: /(?<!\p{L})(?:Vus|Voss|Vossa|Vossas)(?!\p{L})/u,
    // «Vus» and «ti» for a register label, the Pledari Grond's words in `vocabulary` above.
    address: { polite: "Vus", familiar: "ti" },
  },

  speech: {
    lang: "rm-CH",
    // Only a voice that says it speaks Romansh; no common device has one, so
    // the course stays silent rather than reading Romansh with an Italian or
    // German mouth. The claim key is the one the other from-zero packs use.
    voices: [{ lang: "rm", claim: "target" }],
    vowels: "aeiouàèéìòù",
    // RG writes diphthongs as adjacent vowels: ai, au, ie, ieu (`caduff-2006` §4).
    adjacentVowelsMerge: true,
    // Nobody here has a source for Romansh hesitation sounds: none are counted.
    fillers: [],
    grammarCode: null,
    bridgeGrammarCode: null,
  },

  capabilities: {
    // No claim: nobody here has measured a recogniser on Romansh.
    recognition: { available: false, returnsSpokenVariety: false },
    tts: false,
    licensedAudio: false,
  },
};
