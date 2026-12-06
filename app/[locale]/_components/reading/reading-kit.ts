import { getDictionary, type Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { meaningsIn } from "@/lib/domain/reading/gloss";
import { placed, questionsFor } from "@/lib/domain/reading/questions";
import { MEANING_ITEMS, SHELF, WORD_MEANINGS } from "@/lib/domain/reading/shelf";
import type { ReadingText } from "@/lib/domain/reading/text";
import { RUN_SCENES } from "@/lib/domain/situations/scenes";
import { DISPLAY } from "@/lib/variety/display";
import { FIELDS } from "@/lib/domain/interests/fields";
import { interestsOfText } from "@/lib/domain/reading/feed";
import type { Interest } from "@/lib/listening/interests";

/**
 * What the reading pages hand the browser: a text as it is shown, with its
 * words resolved in this reader's language. Assembled on the server, so the
 * packs, the gate and the six other dictionaries never travel.
 */
export type ShelfRow = {
  id: string;
  title: string;
  /** The language of the title, when it is the variety's own. */
  lang?: string;
  origin: string;
  facts: string;
  scene?: string;
};

type Authored = Dictionary["reading"]["texts"];

function titleOf(text: ReadingText, dict: Dictionary): { title: string; lang?: string } {
  if (text.title) return { title: text.title, lang: DISPLAY.tag };
  const scenes: Record<string, { title: string } | undefined> = dict.situations.scenes;
  return { title: scenes[text.scene ?? ""]?.title ?? text.id };
}

function originOf(text: ReadingText, t: Dictionary["reading"]): string {
  if (text.origin.kind === "source") return fill(t.origin.source, { work: text.origin.source.work });
  return t.origin[text.origin.kind];
}

export function shelfRows(locale: Locale): ShelfRow[] {
  const dict = getDictionary(locale);
  return SHELF.map((text) => ({
    id: text.id,
    ...titleOf(text, dict),
    origin: originOf(text, dict.reading),
    facts: fill(dict.reading.facts, { words: String(text.words), minutes: String(text.minutes) }),
    ...(text.scene ? { scene: text.scene } : {}),
  }));
}

/** A shelf row with what the feed orders it by: its level and the interests its words belong to. */
export type FeedRow = ShelfRow & { level: 1 | 2 | 3; interests: Interest[] };

export function feedRows(locale: Locale): FeedRow[] {
  const rows = shelfRows(locale);
  return SHELF.map((text, i) => ({ ...rows[i]!, level: text.level, interests: interestsOfText(text.sentences, FIELDS) }));
}

export type ShownQuestion = {
  id: string;
  /** The small line above: what is asked. */
  ask: string;
  /** A question written for this text, shown large because it IS the question. */
  authored: boolean;
  said?: string;
  focus?: string;
  options: readonly string[];
  /** Whether the options are meanings in the bridge language (`<Meaning>`). */
  meanings: boolean;
  answer: number;
  item?: PracticeItem;
  /** A word to keep for review when this question was missed. */
  keep?: { target: string; bridge: string; context: string };
};

export type ShownText = ShelfRow & {
  /** `meaning`: the line in the reader's own language, for a text Heidi wrote (shown as it is, never through `<Meaning>`). */
  sentences: readonly { target: string; bridge?: string; meaning?: string; mine: boolean }[];
  paragraphs: readonly number[];
  /** An exchange between two people, set line by line. */
  exchange: boolean;
  words: number;
  /** Where it comes from, as the lines the page prints under it. */
  provenance: { line: string; note?: string; links: readonly { label: string; href: string }[] };
  /** Lowercased word → its meaning in the bridge language, for the words the vocabulary knows. */
  meanings: Readonly<Record<string, string>>;
  questions: readonly ShownQuestion[];
};

function provenanceOf(text: ReadingText, title: string, t: Dictionary["reading"]): ShownText["provenance"] {
  const p = t.provenance;
  if (text.origin.kind === "source") {
    const s = text.origin.source;
    return {
      line: fill(p.source, { page: s.page, work: s.work, revision: String(s.revision) }),
      note: text.origin.whole ? p.verbatim : p.excerpt,
      links: [
        { label: `${s.work}: ${s.page}`, href: s.url },
        { label: p.authors, href: s.authors },
        { label: fill(p.licence, { licence: s.licence }), href: s.licenceUrl },
      ],
    };
  }
  if (text.origin.kind === "situation") return { line: fill(p.situation, { title }), links: [] };
  return { line: t.origin.machine, links: [] };
}

function questionsOf(text: ReadingText, dict: Dictionary): ShownQuestion[] {
  const t = dict.reading;
  const authored: Authored[keyof Authored]["questions"] | undefined = (t.texts as Record<string, Authored[keyof Authored] | undefined>)[text.id]?.questions;
  const scenes: Record<string, { title: string } | undefined> = dict.situations.scenes;
  return questionsFor(text, { scenes: RUN_SCENES, meanings: MEANING_ITEMS, authored: () => authored?.length ?? 0 }).flatMap((q): ShownQuestion[] => {
    if (q.kind === "authored") {
      const written = authored?.[Number(q.options[0])];
      if (!written) return [];
      // The dictionaries write the right answer first; where it stands is decided here.
      const options = placed(written.options, q.id, (o) => o);
      return [{ id: q.id, ask: written.q, authored: true, options, meanings: false, answer: options.indexOf(written.options[0]!) }];
    }
    if (q.kind === "where") {
      return [{ id: q.id, ask: t.ask.where, authored: false, options: q.options.map((id) => scenes[id]?.title ?? id), meanings: false, answer: q.answer }];
    }
    return [{ id: q.id, ask: t.ask[q.kind], authored: false, said: q.said, focus: q.focus, options: q.options, meanings: true, answer: q.answer, item: q.item }];
  });
}

export function shownText(text: ReadingText, locale: Locale): ShownText {
  const dict = getDictionary(locale);
  const row = shelfRows(locale).find((r) => r.id === text.id)!;
  return {
    ...row,
    sentences: text.sentences.map((s) => ({ target: s.target, ...(s.bridge ? { bridge: s.bridge } : {}), mine: s.speaker === "learner" })),
    paragraphs: text.paragraphs,
    exchange: text.origin.kind === "situation",
    words: text.words,
    provenance: provenanceOf(text, row.title, dict.reading),
    meanings: meaningsIn(text.sentences, WORD_MEANINGS),
    questions: questionsOf(text, dict),
  };
}
