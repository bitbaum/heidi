/**
 * The German words a near miss is made from (`lib/domain/situations/near-miss.ts`).
 *
 * Here, with the packs, because it is language data: words of the bridge
 * language, which no file outside the packs writes (`leak.test.ts`).
 */
export const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

/** Pairs exchanged whole word for whole word, same class and same form. */
export const PAIRS: readonly (readonly [string, string])[] = [
  // Left out on purpose: immer/nie («schon immer»), vor/nach («nach Hause»,
  // «stelle mich vor»), mehr/weniger («nicht mehr»), schon («schon mal»).
  // Each breaks in a fixed phrase, and a broken wrong answer gives itself away.
  ["heute", "morgen"], ["gestern", "heute"], ["links", "rechts"], ["oben", "unten"],
  ["früher", "später"], ["zwei", "drei"], ["vier", "fünf"],
  ["sechs", "sieben"], ["acht", "neun"], ["zehn", "zwölf"], ["offen", "geschlossen"], ["billig", "teuer"],
  ["warm", "kalt"],
];
