/**
 * What KIND of meaning a German gloss is: the closed classes of the bridge
 * language, for `lib/domain/questions/standard.ts`.
 *
 * Here, with the packs, because it is language data: words of the bridge
 * language, which no file outside the packs writes (`leak.test.ts`).
 *
 * WHY. «Was heisst "mir" da?» was offered with «nirgends», «nicht» and
 * «übermorgen» beside «wir» (owner's phone, 2026-12-03): a place, a negation
 * and a day beside the one pronoun, so the pronoun won by elimination. A
 * wrong option has to be the same kind of meaning as the right one. Nouns are
 * told by their capital and verbs by their infinitive; what is left over is
 * the short constant stuff, and that is this table. Only the German, which
 * every reader of the course already knows: nothing here is a Zurich form.
 *
 * The first matching sense decides («gerade, sofort» is time), and a gloss
 * that matches nothing is `other` (an adjective or an adverb of manner).
 */
export const WORD_CLASSES: Readonly<Record<string, readonly string[]>> = {
  pronoun: [
    "ich", "du", "er", "sie", "es", "wir", "ihr", "mich", "mir", "dich", "dir", "uns", "euch", "ihn", "ihm", "ihnen",
    "man",
  ],
  // Someone, something, all: not a person of the verb, so not a pronoun's confusion.
  indefinite: ["jemand", "etwas", "alle", "alles", "beide"],
  relative: ["der", "die", "das"],
  negation: ["nicht", "nicht mehr", "nie", "niemals", "kein", "keine", "nichts", "niemand"],
  time: [
    "heute", "morgen", "gestern", "übermorgen", "vorgestern", "später", "früher", "jetzt", "gerade", "sofort", "schon",
    "noch", "bald", "dann", "zuerst", "manchmal", "ab und zu", "normalerweise", "immer", "oft", "selten",
  ],
  place: [
    "hier", "dort", "da", "nirgends", "überall", "zu hause", "oben", "unten", "hinten", "vorne", "draussen", "drinnen",
    "hinauf", "hinunter", "hinein", "hinaus", "herum", "hinüber", "zurück", "weg",
  ],
  amount: ["ein bisschen", "ein wenig", "etwa", "viel", "genug", "fast", "sehr", "ziemlich", "so", "so ein", "zusammen"],
  particle: [
    "doch", "eben", "genau", "wohl", "halt", "ja", "nicht wahr", "auch", "einfach", "ohnehin", "trotzdem", "sowieso",
    "jedenfalls", "wenigstens", "bestimmt", "vielleicht", "sonst",
  ],
  conjunction: ["ob", "weil", "wenn", "dass", "als", "und", "oder", "aber"],
  question: ["warum", "wann", "wo", "wie", "was", "wer", "welche", "welcher", "welches"],
  preposition: ["durch", "ohne", "wegen", "zwischen", "mit", "für", "zu", "bei", "von", "nach", "vor"],
};

/**
 * The verb endings of a German infinitive, for a gloss that names an act
 * («gehen», «zuhören», «sich ärgern»).
 */
export const INFINITIVE = /^(?:sich\s+)?[a-zäöü]+(?:en|ern|eln|n)$/u;
