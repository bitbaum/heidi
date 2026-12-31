/**
 * The words a reader types to ask for the PREVIOUS text again, differently:
 * «shd bitte», «auf Hochdeutsch», «in English», «kürzer», «förmlicher».
 *
 * WHY A WORD LIST. Seen live on 2026-12-01: after a translation into Zurich
 * German, «shd bitte» came back as «Bitte schauen» and «schweitzer
 * hochdeutsch» as «Schwiizer Hochdütsch». In Translate mode every message was
 * a text to carry across, so an instruction about the last one was translated
 * as if it were the next text. A short message made ONLY of these words is an
 * instruction (`domain/chat/follow-up.ts`); anything else is still a text.
 *
 * Lower case; each entry one word. Read by spelling, not by language: the
 * reader writes whichever comes to hand, misspelt.
 */

/** Words that carry no instruction of their own. */
export const FILLER = [
  "bitte", "pls", "plz", "please", "danke", "thanks", "auf", "in", "into", "ins", "uf", "to", "as", "als", "an",
  "übersetze", "übersetzen", "übersetz", "übersetzung", "translate", "translation", "translated", "nochmal", "nomal",
  "again", "it", "this", "that", "das", "es", "dies", "now", "jetzt", "mal", "doch", "the", "a", "version", "variante",
  "gib", "give", "mir", "me", "mach", "machs", "mache", "make", "schreib", "schreibe", "write", "sag", "say", "es",
  "can", "you", "kannst", "du", "could", "would", "bi", "isch", "en", "dans", "per", "favore", "traduci", "traduis",
  "na", "на", "пожалуйста", "переведи", "auch", "also", "too", "lieber", "rather", "instead", "stattdessen", "statt",
  "bit", "etwas", "bisschen", "more", "mehr", "e", "chli", "chlii", "of", "it's", "its", "and", "und", "so", "sorry",
  "ich", "i", "meinte", "meant", "want", "will", "möchte", "wollte", "need", "brauche",
];

/** «Swiss Standard German»: the written standard, the bridge. */
export const BRIDGE = [
  "shd", "hochdeutsch", "hochdeutsche", "schriftdeutsch", "standarddeutsch", "hochdütsch", "hochtüütsch",
  "schriftdütsch", "schrifttüütsch", "high", "standard", "written", "schrift", "hoch", "schriftsprache",
];

/** «Swiss», which turns «German» into the dialect unless a BRIDGE word is there too. */
export const SWISS = ["schweizer", "schweitzer", "schweizerisch", "swiss", "schwiizer", "schwizer", "schweiz", "ch"];

/** «German» on its own: the written standard. */
export const GERMAN = ["deutsch", "deutsche", "german", "dütsch", "tüütsch", "duetsch", "germanic"];

/** The dialect the course teaches. */
export const VARIETY = [
  "züridütsch", "züritüütsch", "züridüütsch", "zürichdeutsch", "zuerituetsch", "zueridütsch", "zueriduetsch",
  "schweizerdeutsch", "schwiizerdütsch", "schwizerdütsch", "swissgerman", "mundart", "dialekt", "dialect", "züri",
  "zürich", "zurich", "zueri",
];

/** Languages a text can be carried into besides those two, by the name the model is given. */
export const LANGUAGES: Record<string, string> = {
  english: "English", englisch: "English", anglais: "English", inglese: "English", английский: "English", "по-английски": "English", eng: "English",
  french: "French", französisch: "French", franzoesisch: "French", français: "French", francais: "French", francese: "French", французский: "French",
  italian: "Italian", italienisch: "Italian", italiano: "Italian", italien: "Italian", итальянский: "Italian",
  russian: "Russian", russisch: "Russian", russe: "Russian", russo: "Russian", русский: "Russian", "по-русски": "Russian",
  ukrainian: "Ukrainian", ukrainisch: "Ukrainian", українською: "Ukrainian", украинский: "Ukrainian",
  spanish: "Spanish", spanisch: "Spanish", español: "Spanish", espagnol: "Spanish",
  portuguese: "Portuguese", portugiesisch: "Portuguese", português: "Portuguese",
  turkish: "Turkish", türkisch: "Turkish", türkçe: "Turkish",
  arabic: "Arabic", arabisch: "Arabic",
};

/** Words for the rephrase axes (`domain/chat/moves.ts`), by axis. */
export const AXES: Record<string, string> = {
  länger: "longer", laenger: "longer", longer: "longer", ausführlicher: "longer", usführlicher: "longer", lenger: "longer",
  persönlicher: "personal", persoenlicher: "personal", personal: "personal", personlicher: "personal",
  kürzer: "shorter", kuerzer: "shorter", shorter: "shorter", short: "shorter", kurz: "shorter", chürzer: "shorter",
  formeller: "formal", förmlicher: "formal", formell: "formal", formal: "formal", förmlich: "formal", höflicher: "formal", polite: "formal", politer: "formal", offiziell: "formal",
  wärmer: "warmer", herzlicher: "warmer", freundlicher: "warmer", warmer: "warmer", friendlier: "warmer", friendly: "warmer",
  bestimmter: "firmer", firmer: "firmer", strenger: "firmer", deutlicher: "firmer", stronger: "firmer",
  lockerer: "casual", informeller: "casual", casual: "casual", informal: "casual",
  einfacher: "simpler", simpler: "simpler", simple: "simpler", easier: "simpler", leichter: "simpler",
};
