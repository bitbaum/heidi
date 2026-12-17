import type { Dictionary } from "../../i18n/dictionaries/de.ts";
import { fill } from "../../i18n/fill.ts";
import { CLEAN_SESSIONS, type Mastery } from "./mastery.ts";
import { withItsArticle } from "../../variety/elision.ts";

/**
 * WHAT THE MASTERY PANEL SAYS, as text, before it is drawn.
 *
 * Kept out of the component so the words can be checked without a browser:
 * `panel.test.ts` lays the same learner out in two reader languages and checks
 * that every line comes from that reader's dictionary, and that the only other
 * language on the panel is the Zurich German of the words.
 *
 * Two languages at most, by construction: the labels are the dictionary's,
 * the words are the pack's (with their Zurich article), the grammar topics are
 * the dictionary's own titles. No Standard German gloss is added.
 */
export type PanelText = Dictionary["mastery"];

export type PanelView = {
  percent: string;
  /** 0 to 100, for the bar. */
  value: number;
  complete: string | null;
  rows: { id: "words" | "sentences" | "clean" | "accuracy" | "hardest"; text: string }[];
  topics: { id: string; title: string; state: string; holds: boolean }[];
  /**
   * `words` are the first `WEAK_SHOWN`, `all` every one: «and n more» is a
   * button that shows `all` in place and `less` folds them back (walk on
   * 9f8de40, 2026-12-05: it was plain text and the 16 were out of reach).
   */
  weak: { words: string[]; all: string[]; more: string | null; less: string; kinds: string | null } | null;
};

/** How many weak words the panel names before it says «and n more». */
export const WEAK_SHOWN = 6;

export function panelOf(m: Mastery, t: PanelText, topicTitle: (id: string) => string | undefined): PanelView {
  const rows: PanelView["rows"] = [];
  if (m.words.total > 0) rows.push({ id: "words", text: fill(t.words, { known: String(m.words.known), total: String(m.words.total) }) });
  if (m.sentences.total > 0) {
    rows.push({ id: "sentences", text: fill(t.sentences, { understood: String(m.sentences.understood), total: String(m.sentences.total) }) });
  }
  rows.push({ id: "clean", text: fill(t.clean, { n: String(m.cleanSessions), of: String(CLEAN_SESSIONS) }) });
  rows.push({
    id: "accuracy",
    text: m.accuracy ? fill(t.accuracy, { right: String(m.accuracy.right), asked: String(m.accuracy.asked) }) : t.accuracyNone,
  });
  const offered = t.tiers[m.hardestOffered];
  rows.push({
    id: "hardest",
    text: m.hardestPassed ? fill(t.hardest, { passed: t.tiers[m.hardestPassed], offered }) : fill(t.hardestNone, { offered }),
  });

  const topics = m.topics.flatMap(({ id, state }) => {
    const title = topicTitle(id);
    return title ? [{ id, title, state: t.states[state], holds: state === "holds" }] : [];
  });

  const all = m.weak.words.map((w) => (w.article ? withItsArticle(w.article, w.target) : w.target));
  const words = all.slice(0, WEAK_SHOWN);
  const rest = all.length - words.length;
  const weak =
    m.percent === 100
      ? null
      : {
          words,
          all,
          more: rest > 0 ? fill(t.more, { n: String(rest) }) : null,
          less: t.less,
          kinds: m.weak.kinds.length > 0 ? fill(t.weakKinds, { n: String(m.weak.kinds.length) }) : null,
        };

  return {
    percent: fill(t.percent, { n: String(m.percent) }),
    value: m.percent,
    complete: m.percent === 100 ? t.complete : null,
    rows,
    topics,
    weak,
  };
}

/** The weak words the panel draws: the first few, or every one once «and n more» is open. */
export function weakWordsShown(weak: NonNullable<PanelView["weak"]>, open: boolean): string[] {
  return open && weak.more ? weak.all : weak.words;
}
