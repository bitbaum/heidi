/**
 * The German words a near miss is made from (`lib/domain/situations/near-miss.ts`).
 *
 * Here, with the packs, because it is language data: words of the bridge
 * language, which no file outside the packs writes (`leak.test.ts`).
 */
export const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

/**
 * WHAT IS NOT HERE, AND WHY. All 235 near misses these tables made from the
 * pack were read on 2026-11-28, and about a third were broken German or gave
 * themselves away. The kinds that caused it are gone, not patched:
 *
 *   kein → ein          «Ein Problem, das kann passieren», «einen Hunger»
 *   heute/morgen/gestern  the tense gives it away: «Das Kind hat morgen geweint»
 *   früher/später        «früher» is also "formerly"
 *   einmal              mostly a particle: «Schauen Sie zweimal»
 *   immer/nie, vor/nach, mehr/weniger   break in fixed phrases
 *
 * A near miss has to read as a sentence somebody could have said. A table
 * that cannot promise that for a word leaves the word out.
 */

/** Number words: swapped only in a sentence that has exactly one of them («zwei bis drei» stays). */
export const NUMBERS: readonly (readonly [string, string])[] = [
  ["zwei", "drei"], ["vier", "fünf"], ["sechs", "sieben"], ["acht", "neun"], ["zehn", "zwölf"],
];

/** Pairs exchanged whole word for whole word, same class and same form. */
export const PAIRS: readonly (readonly [string, string])[] = [
  ["links", "rechts"], ["oben", "unten"], ["offen", "geschlossen"], ["billig", "teuer"], ["warm", "kalt"],
];

/**
 * Swaps that are only safe with a guard, written as a pattern and what the
 * match becomes. `$e` is the adjective ending the match carried, kept as it
 * was («den blauen» becomes «den roten»).
 */
export const GUARDED: readonly (readonly [string, string])[] = [
  // "no longer" becomes "still"; "not yet" becomes "already".
  ["nicht mehr", "noch"],
  ["noch nicht", "schon"],
  // The negation out — but not the tag «nicht wahr», not after «noch», «überhaupt», «gar», not before «mehr».
  ["(?<!(?:noch|überhaupt|gar) )nicht(?! (?:wahr|mehr))", ""],
  // «nichts» becomes «etwas», not after «fast».
  ["(?<!fast )nichts", "etwas"],
  // «schon» as "already": only right before the last word («schon gegessen.»,
  // «schon wach.»), never the particle («Das kommt schon», «schon eine Woche»).
  ["schon(?= (?!gut|recht|zweimal|dreimal|einmal|noch)[\\p{L}]+[.?!]?$)", "noch nicht"],
  ["zweimal", "dreimal"], ["dreimal", "zweimal"],
  ["Nachmittag", "Vormittag"], ["Vormittag", "Nachmittag"],
  // «gut» only where it is plainly about quality: before a participle, or
  // inflected and not a greeting. Never the interjection («Gut, dann …»).
  ["gut(?= ge[\\p{L}]+)", "schlecht"],
  ["(?<!schon )gut(e|en|er|es|em)(?! (?:Morgen|Tag|Abend|Appetit|Nacht|Besserung))", "schlecht$e"],
  ["heiss(e|en|er|es|em)?", "kalt$e"], ["kalt(e|en|er|es|em)?", "heiss$e"],
  ["blau(e|en|er|es|em)?", "rot$e"], ["rot(e|en|er|es|em)?", "blau$e"],
  ["zu viel", "zu wenig"], ["zu wenig", "zu viel"],
];
