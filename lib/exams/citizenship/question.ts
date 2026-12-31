import type { OrgLocale } from "../../config/sectors.ts";

/**
 * ONE THING TO KNOW ABOUT SWITZERLAND, as a question with one right answer.
 *
 * Several cantons test it before naturalisation, most of them in writing. The
 * questions here are OUR OWN, not a canton's: each is made from one fact with
 * the official page it was read on, and says so under the answer. A canton's
 * own list, where it publishes one, is linked (`cantons.ts`).
 *
 * Written in every language of the site, because a test is taken in the
 * language of the place while the reader may need their own beside it.
 */
export const TOPICS = ["state", "democracy", "rights", "history", "geography", "everyday"] as const;
export type Topic = (typeof TOPICS)[number];

export type Text = Readonly<Record<OrgLocale, string>>;

export type Question = {
  /** Stable: a reader's progress is kept under it. */
  id: string;
  topic: Topic;
  ask: Text;
  /** The right answer, as short as the wrong ones. */
  right: Text;
  /** Three that are wrong beyond doubt, and the same kind of thing. */
  wrong: readonly [Text, Text, Text];
  /** Shown after the answer: the fact in one sentence. */
  why: Text;
  source: { name: string; url: string };
};
