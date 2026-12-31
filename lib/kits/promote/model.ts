/**
 * PROMOTING A PRODUCT, ONE SMALL STEP AT A TIME, for somebody who has never
 * sold anything. A place (a country, a city) has its own steps; a step says
 * what to do, why, how, and brings the words to send, the pages to open and
 * what they mean in the reader's own language.
 *
 * Knows no product, no country and no language: a product passes its places
 * as data (`L`: the languages its back office is written in).
 */

/** The same words in every language of the back office. */
export type Words<L extends string> = Readonly<Record<L, string>>;

/** A text to send or say. It goes out in the language `in`; the reader sees what it means in their own. */
export type Ready<L extends string> = {
  id: string;
  in: L;
  /** Whom it is for: "A friend", "At the counter". */
  to: Words<L>;
  /** May carry {name} and {link}. */
  text: Words<L>;
  /** The page {link} opens, as a path of the product's site; {locale} is the text's language. */
  path?: string;
  /** `say` is spoken: nothing to send, so no send buttons. */
  how?: "send" | "say";
};

/** A page of the web, or of the product, that the step needs. */
export type Door<L extends string> = { label: Words<L>; url?: string; path?: string };

export type Step<L extends string> = {
  id: string;
  minutes: number;
  /** Comes back after this many days; without it, it is done once. */
  again?: number;
  title: Words<L>;
  why: Words<L>;
  how: readonly Words<L>[];
  doors?: readonly Door<L>[];
  texts?: readonly Ready<L>[];
  /** Brings the product's own ready posts. */
  posts?: boolean;
  /** Brings the sheet to print. */
  sheet?: boolean;
};

export type Rule<L extends string> = { text: Words<L>; source?: string };

export type Place<L extends string> = {
  id: string;
  name: Words<L>;
  /** Who is looked for here, in one sentence. */
  who: Words<L>;
  steps: readonly Step<L>[];
  /** What people say, and an honest answer. */
  answers: readonly { they: Words<L>; you: Words<L> }[];
  /** The language the answers are given in. */
  answersIn: L;
  rules: readonly Rule<L>[];
  /** Organisations here get written letters, so a helper sees the ones that wait. */
  letters?: boolean;
};

/** One thing somebody did, as the log keeps it. */
export type Done = { step: string; at: string; by?: string; note?: string };
