import type { VocabularyEntry, WordClass } from "../pack.ts";

/**
 * WORDS PROMOTED FROM THE SITUATION LINES.
 *
 * The word list had 269 headwords while the 1,113 lines of the scenes said
 * 794 more distinct words that were neither a headword nor one of its forms
 * (counted on 2026-12-03, `pnpm run inventory` for the totals). A learner met
 * «debii» and «Dokter» in fourteen lines each and could look neither up.
 *
 * WHAT IS HERE, AND THE RULE THAT KEEPS IT HONEST. The most used of those
 * words, each with the meaning THE LINES THEMSELVES GIVE IT: a row is here
 * only if at least three lines say the word and, in at least three of them,
 * the line's own translation contains the meaning written here
 * (`lib/variety/from-lines.test.ts`). Nothing is glossed from memory; a word
 * whose lines translate it three different ways («mer»: man, mir, wir) is
 * left out rather than given one of them.
 *
 * LEFT OUT ON PURPOSE: words the bridge language gives away, which is most of
 * the frequent ones («guet», «vo», «Namittag»: `closenessOf` calls them same
 * or close, and learning them is effort spent on a word that was already
 * free), names, articles and clitics (the grammar topics teach
 * those), single verb forms of a verb that is already a headword, and the
 * clock words («zähni»), which the clock exercises ask.
 *
 * Bare pairs: no article, no forms, no example. Each of those is a further
 * claim that needs its own source, and an absent article is honest. The one
 * exception is an article a dictionary of the variety was opened for: then
 * the row names it (`na`, DHE-21).
 */
const f = (target: string, bridge: string, wordClass?: WordClass): VocabularyEntry => ({ target, bridge, group: "function", ...(wordClass ? { wordClass } : {}) });
const n = (target: string, bridge: string, wordClass?: WordClass): VocabularyEntry => ({ target, bridge, group: "everyday", ...(wordClass ? { wordClass } : {}) });
const v = (target: string, bridge: string, wordClass?: WordClass): VocabularyEntry => ({ target, bridge, group: "verbs", ...(wordClass ? { wordClass } : {}) });
/** A noun with an article, and the source that was opened for it. */
const na = (target: string, bridge: string, article: "de" | "d" | "s", source: string): VocabularyEntry => ({ target, bridge, group: "everyday", article, source });

export const FROM_LINES: readonly VocabularyEntry[] = [
  f("mini", "meine", "pronoun"),
  f("debii", "dabei", "adverb"),
  f("drüü", "drei", "number"),
  f("nöi", "neu", "adjective"),
  f("sälber", "selbst", "adverb"),
  f("emal", "einmal", "adverb"),
  f("churz", "kurz", "adjective"),
  f("nöchscht", "nächste", "adjective"),
  f("eme", "einem", "pronoun"),
  f("früener", "früher", "adverb"),
  f("dra", "an der Reihe", "adverb"),
  f("zäh", "zehn", "number"),
  f("parat", "bereit", "adjective"),
  f("verbi", "vorbei", "adverb"),
  f("äne", "drüben", "adverb"),
  f("erscht", "erst", "adverb"),
  f("zwänzg", "zwanzig", "number"),
  f("chalt", "kalt", "adjective"),
  f("chrank", "krank", "adjective"),
  na("Dokter", "Arzt", "de", "Idiotikon Bd. 12, Sp. 1285 «Tokter» (digital.idiotikon.ch/p/lem/230705): «Tokter bzw. D- … — m., Pl. unver.» (opened 2026-12-05)"),
  // No article, on purpose (QA on 9f8de40 asked for «d Charte»). The pack's own
  // lines say «e Charte», but an article here needs a cited entry for this
  // word, and the two opened on 2026-12-05 are other words: en.wiktionary
  // «Charte», Alemannic German, is a wool-carding comb (Uri); de.wiktionary
  // «Charte» is the pre-1901 spelling of «Karte».
  n("Charte", "Karte"),
  n("Uuswiis", "Ausweis"),
  n("Kindsgi", "Kindergarten"),
  na("Rugge", "Rücken", "de", "en.wiktionary «Rugge», section Alemannic German, headword gender m (opened 2026-12-05)"),
  n("Täg", "Tage"),
  n("Heizig", "Heizung"),
  na("Fänschter", "Fenster", "s", "en.wiktionary «Fänschter», section Alemannic German, headword gender n (opened 2026-12-05)"),
  n("Ufzgi", "Hausaufgaben", "noun"),
  n("Sitzig", "Sitzung"),
  v("gömmer", "gehen wir", "phrase"),
  v("aaluege", "anschauen", "verb"),
  v("überneh", "übernehmen", "verb"),
];
