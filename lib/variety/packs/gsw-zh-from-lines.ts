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
 * LEFT OUT ON PURPOSE: words written exactly as in the bridge language («und»,
 * «bitte», «Zimmer»), names, articles and clitics (the grammar topics teach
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
  f("guet", "gut"),
  f("Ihne", "Ihnen"),
  f("vo", "von"),
  f("nei", "nein"),
  f("sit", "seit"),
  f("mini", "meine"),
  f("kei", "kein"),
  f("wider", "wieder"),
  f("debii", "dabei"),
  f("drüü", "drei"),
  f("schnäll", "schnell"),
  f("nöi", "neu"),
  f("sälber", "selbst"),
  f("emal", "einmal"),
  f("churz", "kurz"),
  f("bim", "beim"),
  f("meh", "mehr"),
  f("nöchscht", "nächste"),
  f("eme", "einem"),
  f("früener", "früher"),
  f("hei", "nach Hause"),
  f("dra", "an der Reihe"),
  f("lang", "lange"),
  f("zäh", "zehn"),
  f("halbi", "halb"),
  f("parat", "bereit"),
  f("verbi", "vorbei"),
  f("äne", "drüben"),
  f("nume", "nur"),
  f("erscht", "erst"),
  f("füf", "fünf"),
  f("zwänzg", "zwanzig"),
  f("chalt", "kalt"),
  f("schwirig", "schwierig"),
  f("chrank", "krank"),
  n("Dokter", "Arzt"),
  n("Charte", "Karte"),
  n("Namittag", "Nachmittag"),
  n("Uuswiis", "Ausweis"),
  n("Monet", "Monat"),
  n("Momänt", "Moment"),
  n("Kindsgi", "Kindergarten"),
  n("Rugge", "Rücken"),
  n("Franke", "Franken"),
  n("Täg", "Tage"),
  n("Adrässe", "Adresse"),
  n("Heizig", "Heizung"),
  n("Verwaltig", "Verwaltung"),
  n("Schue", "Schuhe"),
  n("Fänschter", "Fenster"),
  n("Mueter", "Mutter"),
  n("Chäller", "Keller"),
  n("Ufzgi", "Hausaufgaben"),
  n("Besserig", "Besserung"),
  n("Sitzig", "Sitzung"),
  n("Nummere", "Nummer"),
  n("Garte", "Garten"),
  n("Fuess", "Fuss"),
  n("Nüss", "Nüsse"),
  v("gömmer", "gehen wir"),
  v("aaluege", "anschauen"),
  v("usfülle", "ausfüllen"),
  v("underschriibe", "unterschreiben"),
  v("überneh", "übernehmen"),
  v("abhole", "abholen"),
];
