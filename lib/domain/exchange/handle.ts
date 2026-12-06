/**
 * A HANDLE THAT PASSES FOR US: «Heidi», «Support», «Admin», «Moderator» and
 * their lookalikes are not available to anybody, because a message from one
 * reads as a message from the product. Only close lookalikes are refused:
 * the names themselves, alone or strung together («Heidi Support»,
 * «admin_team»), however they are disguised. «Steamboat» and «Stafford» are
 * people.
 *
 * Disguises read through: capitals, accents, digits and signs for letters
 * (0 1 3 4 5 7 @ $ !), Cyrillic and Greek letters that look Latin, a
 * lower-case L for an I, «rn» for «m», «vv» for «w», and anything between the
 * letters (spaces, dots, underscores, hyphens).
 *
 * Pure.
 */
export const RESERVED_HANDLES = ["heidi", "bitbaum", "admin", "administrator", "support", "moderator", "mod", "owner", "staff", "team", "official", "offiziell", "service", "help"] as const;

/** The names nobody may carry; the rest of RESERVED_HANDLES only counts next to one of these. */
const NAMES = new Set(["heidi", "bitbaum", "admin", "administrator", "support", "moderator", "owner", "staff", "team"]);

const LOOKALIKE: Record<string, string> = {
  "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i", "|": "i",
  // Cyrillic
  а: "a", в: "b", е: "e", к: "k", м: "m", н: "h", о: "o", р: "p", с: "c", т: "t", у: "y", х: "x", і: "i", ј: "j", ѕ: "s", ԁ: "d", һ: "h",
  // Greek
  α: "a", β: "b", ε: "e", η: "n", ι: "i", κ: "k", μ: "m", ν: "v", ο: "o", ρ: "p", τ: "t", υ: "u", χ: "x",
};

/** Capitals whose lower-case form looks like a different letter: Greek Η is an H, η an n. */
const CAPITAL: Record<string, string> = { Η: "h", Ν: "n", Ρ: "p", Υ: "y", Χ: "x", Β: "b" };

/** What a handle looks like at a glance: one lower-case Latin skeleton per word. */
function skeleton(word: string): string {
  return Array.from(word.normalize("NFKD"))
    .map((ch) => CAPITAL[ch] ?? ch.toLowerCase())
    .map((ch) => LOOKALIKE[ch] ?? ch)
    .join("")
    .replace(/[^a-z]/g, "")
    .replace(/l/g, "i")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

const RESERVED = new Map(RESERVED_HANDLES.map((name) => [skeleton(name), name]));

/** Whether `rest` is nothing but reserved words run together; `named` once one of them is a NAME. */
function onlyReserved(rest: string, named: boolean): boolean {
  if (rest === "") return named;
  for (const [form, name] of RESERVED) {
    if (rest.startsWith(form) && onlyReserved(rest.slice(form.length), named || NAMES.has(name))) return true;
  }
  return false;
}

export function impersonates(handle: string): boolean {
  // Word by word («Heidi M.» has the name in it), then the whole handle run together («h e i d i»).
  const words = handle.split(/[\s._\-·•]+/u).map(skeleton).filter(Boolean);
  if (words.some((w) => NAMES.has(RESERVED.get(w) ?? ""))) return true;
  return onlyReserved(words.join(""), false);
}
