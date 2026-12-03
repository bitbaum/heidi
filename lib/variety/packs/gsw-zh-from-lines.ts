import type { VocabularyEntry } from "../pack.ts";

/**
 * WORDS PROMOTED FROM THE SITUATION LINES.
 *
 * The word list had 269 headwords while the 1,113 lines of the scenes said
 * 794 more distinct words that were neither a headword nor one of its forms
 * (counted on 2026-12-03, `pnpm run inventory` for the totals). A learner met
 * «debii», «Dokter» and «sälber» in fourteen lines each and could look none
 * of them up.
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
 * claim that needs its own source, and an absent article is honest.
 */
const f = (target: string, bridge: string): VocabularyEntry => ({ target, bridge, group: "function" });
const n = (target: string, bridge: string): VocabularyEntry => ({ target, bridge, group: "everyday" });
const v = (target: string, bridge: string): VocabularyEntry => ({ target, bridge, group: "verbs" });

export const FROM_LINES: readonly VocabularyEntry[] = [
  f("mini", "meine"),
  f("debii", "dabei"),
  f("drüü", "drei"),
  f("nöi", "neu"),
  f("sälber", "selbst"),
  f("emal", "einmal"),
  f("churz", "kurz"),
  f("nöchscht", "nächste"),
  f("eme", "einem"),
  f("früener", "früher"),
  f("hei", "nach Hause"),
  f("dra", "an der Reihe"),
  f("zäh", "zehn"),
  f("parat", "bereit"),
  f("verbi", "vorbei"),
  f("äne", "drüben"),
  f("erscht", "erst"),
  f("zwänzg", "zwanzig"),
  f("chalt", "kalt"),
  f("chrank", "krank"),
  n("Dokter", "Arzt"),
  n("Charte", "Karte"),
  n("Uuswiis", "Ausweis"),
  n("Kindsgi", "Kindergarten"),
  n("Rugge", "Rücken"),
  n("Täg", "Tage"),
  n("Heizig", "Heizung"),
  n("Fänschter", "Fenster"),
  n("Ufzgi", "Hausaufgaben"),
  n("Sitzig", "Sitzung"),
  v("gömmer", "gehen wir"),
  v("aaluege", "anschauen"),
  v("überneh", "übernehmen"),
];
