import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Comprehension } from "@/lib/domain/reading/comprehension";
import type { MineText } from "@/lib/domain/reading/mine";
import { lineFor } from "@/lib/domain/reading/reader";
import type { ShownQuestion, ShownText } from "./reading-kit";

/**
 * A text Heidi wrote, as the reading screen shows it: built in the browser
 * from what the route answered (`MineText`), with this page's words. Nothing
 * here needs the packs, so it can run where the text is kept. Which line a
 * reader is shown is `lineFor`'s.
 */
export function shownQuestion(q: Comprehension, t: Dictionary["reading"]): ShownQuestion {
  return {
    id: q.id,
    ask: q.kind === "word" ? t.ask.word : t.ask.sentence,
    authored: false,
    said: q.said,
    ...(q.focus ? { focus: q.focus } : {}),
    options: q.options,
    // Word options are the vocabulary's meanings, shown in the reader's language by `<Meaning>`; sentence options already are.
    meanings: q.kind === "word",
    answer: q.answer,
    ...(q.keep ? { keep: { ...q.keep, context: q.said } } : {}),
  };
}

/** `lang`: the course's tag, for a title written in it. */
export function mineShown(text: MineText, t: Dictionary["reading"], locale: string, lang: string): ShownText {
  return {
    id: text.id,
    title: text.title ?? t.written.label,
    ...(text.title ? { lang } : {}),
    origin: t.origin.machine,
    facts: fill(t.facts, { words: String(text.words), minutes: String(text.minutes) }),
    sentences: text.sentences.map((s) => {
      const meaning = lineFor(s, locale);
      return { target: s.target, ...(meaning ? { meaning } : {}), mine: false };
    }),
    paragraphs: [],
    exchange: false,
    words: text.words,
    provenance: {
      line: text.label,
      ...(text.source ? { note: t.written.retold } : {}),
      links: text.source ? [{ label: text.source.headline, href: text.source.link }] : [],
    },
    meanings: text.meanings,
    questions: text.questions.map((q) => shownQuestion(q, t)),
  };
}
