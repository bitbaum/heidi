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

/**
 * Pairs exchanged whole word for whole word, same class and same form.
 *
 * Added 2026-12-03, after «what is meant?» was measured to have two near
 * misses for 12 of 680 heard lines: nouns only where both have the same
 * gender and number (der Kaffee, der Tee; die Minuten, die Stunden), so the
 * article in front of them still fits. Every near miss these tables make
 * from the pack was read again that day; what read as a joke («Ist das Bier
 * gut so?» at the hairdresser) or broke a case («mit Nüsse») is not here.
 */
export const PAIRS: readonly (readonly [string, string])[] = [
  ["links", "rechts"], ["oben", "unten"], ["offen", "geschlossen"], ["billig", "teuer"], ["warm", "kalt"],
  ["hinten", "vorne"], ["drinnen", "draussen"], ["laut", "leise"], ["voll", "leer"],
  ["Kaffee", "Tee"], ["Zug", "Bus"], ["Minuten", "Stunden"], ["Minute", "Stunde"],
  ["Tochter", "Schwester"], ["Sohn", "Bruder"], ["Mutter", "Grossmutter"], ["Vater", "Grossvater"],
];

/**
 * Swaps that are only safe with a guard, written as a pattern and what the
 * match becomes. `$e` is the adjective ending the match carried, kept as it
 * was («den blauen» becomes «den roten»). A third element `cased` matches the
 * pattern as written, case and all («Morgen» the noun, not «morgen»).
 */
export const GUARDED: readonly (readonly [string, string] | readonly [string, string, "cased"])[] = [
  // "no longer" becomes "still"; "not yet" becomes "already".
  ["nicht mehr", "noch"],
  ["noch nicht", "schon"],
  // The negation out — but not the tag «nicht wahr», not after «noch», «überhaupt», «gar», not before «mehr» or «dass».
  ["(?<!(?:noch|überhaupt|gar) )nicht(?! (?:wahr|mehr|dass))", ""],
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
  // Added 2026-12-03, with the pairs above.
  //
  // The modal verbs: same person, same place in the sentence, a different
  // meaning. «Darf ich …?» is not «Muss ich …?», and the Zurich line says
  // which («Törf», «Mues»).
  ["kann", "muss"], ["muss", "kann"], ["darf", "muss"], ["soll", "muss"], ["will", "muss"],
  ["kannst", "musst"], ["musst", "kannst"], ["darfst", "musst"], ["sollst", "musst"], ["willst", "musst"],
  ["können", "müssen"], ["müssen", "können"], ["dürfen", "müssen"], ["sollen", "müssen"], ["wollen", "müssen"],
  ["könnte", "müsste"], ["müsste", "könnte"], ["könnten", "müssten"], ["müssten", "könnten"],
  // Who: «Frau» before a name becomes «Herr» only where the name is said
  // plainly — at the start, after a greeting or «ist», «bin» — because after
  // a preposition or as an object it would have to be «Herrn»; and never
  // where a later word points back to her. «er»/«sie» are not swapped: «er»
  // is as often the foot or the chair as a person.
  ["(?<=^|, |Tag |Morgen |Abend |ist |bin )Frau(?= \\p{Lu}\\p{Ll}+(?![^.!?]*(?<![\\p{L}])(?:sie|ihr|ihre|ihren|ihrem|ihrer|die)(?![\\p{L}])))", "Herr", "cased"],
  // When: «Morgen» the time of day (after «Guten», «am», «heute», «gestern»)
  // becomes «Abend» and back. Never «Morgen» alone at the start, which is
  // "tomorrow".
  ["(?<=(?:Guten|am|Am|heute|gestern) )Morgen", "Abend", "cased"],
  ["(?<=(?:Guten|am|Am|heute|gestern|schönen) )Abend", "Morgen", "cased"],
  // Not «hier» to «dort» (2026-12-16): Zurich «da» is either, so a claim or
  // a meaning that only moved the place was right as often as wrong (eight
  // «Stimmt das?» marked «dort» false on a line that says «da»).
  // When, as a question: «Wann …?» becomes «Wo …?», never after «seit», «bis»,
  // «ab». Not the other way: «Wo wohnen Sie?» as «Wann wohnen Sie?» is not German.
  ["(?<!(?:seit|bis|ab) )wann(?=[^.!]*\\?$)", "wo"],
  // How often: «oft» and «selten», never «wie oft».
  ["(?<!wie )oft", "selten"], ["selten", "oft"],
  // Which floor, which one: ordinals with their ending.
  ["erst(e|en|er|es|em)", "zweit$e"], ["zweit(e|en|er|es|em)", "dritt$e"], ["dritt(e|en|er|es|em)", "viert$e"],
  // How: colours, size, speed, with their ending. Not «weiss» (also "knows"),
  // and not «kleiner», which is as often "smaller" and has no «grosser».
  ["grün(e|en|er|es|em)?", "gelb$e"], ["gelb(e|en|er|es|em)?", "grün$e"],
  ["klein(e|en|es|em)?", "gross$e"], ["gross(e|en|es|em)?", "klein$e"],
  ["schnell(e|en|er|es|em)?", "langsam$e"], ["langsam(e|en|er|es|em)?", "schnell$e"],
  // «früh» plain or inflected, never «heute früh», «morgen früh» or «früher».
  ["(?<!(?:heute|morgen) )früh(e|en|es|em)?(?!er)", "spät$e"],
  // «mit»/«ohne» only before a word whose case does not show («mit Milch»,
  // «ohne Alkohol»): the two take different cases, so never before an
  // article or a plural («ohne Nüsse», «mit Nüssen»). Never «mit Karte oder bar».
  ["mit(?= (?:Milch|Zucker|Alkohol|Fleisch|Salz|Eis|Rahm|Kohlensäure)(?![\\p{L}]))", "ohne", "cased"],
  ["ohne(?= (?:Milch|Zucker|Alkohol|Fleisch|Salz|Eis|Rahm|Kohlensäure)(?![\\p{L}]))", "mit", "cased"],
];
