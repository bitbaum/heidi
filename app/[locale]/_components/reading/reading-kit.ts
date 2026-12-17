import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { questionWhy, type Why } from "@/lib/domain/reading/why";
import { meaningsIn } from "@/lib/domain/reading/gloss";
import { placed, questionsFor } from "@/lib/domain/reading/questions";
import type { ReadingText } from "@/lib/domain/reading/text";
import type { CourseData } from "@/lib/course/data";
import { courseDictionary } from "@/lib/course/words";
import { inPack } from "@/lib/variety/scope";
import { FIELDS } from "@/lib/domain/interests/fields";
import { interestsOfText } from "@/lib/domain/reading/feed";
import type { Interest } from "@/lib/listening/interests";
import type { RetoldArticle } from "@/lib/domain/reading/article-store";
import { machineView } from "@/lib/domain/reading/machine";
import { LICENCE_NAMES, NEWS } from "@/lib/server/news";
import { minutesFor, wordCount } from "@/lib/domain/reading/text";
import { shownLines, shownQuestion } from "./mine-kit";
import { formatDate } from "@/lib/i18n/dates";
import type { Original } from "@/lib/domain/reading/core-point";

/**
 * What the reading pages hand the browser: a text as it is shown, with its
 * words resolved in this reader's language. Assembled on the server for the
 * request's course (`pageCourseData`), so the packs, the gate and the six
 * other dictionaries never travel.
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

function titleOf(text: ReadingText, dict: Dictionary, lang: string): { title: string; lang?: string } {
  if (text.title) return { title: text.title, lang };
  const scenes: Record<string, { title: string } | undefined> = dict.situations.scenes;
  return { title: scenes[text.scene ?? ""]?.title ?? text.id };
}

function originOf(text: ReadingText, t: Dictionary["reading"]): string {
  if (text.origin.kind === "source") return fill(t.origin.source, { work: text.origin.source.work });
  return t.origin[text.origin.kind];
}

const dictOf = (locale: Locale, course: CourseData) => courseDictionary(locale, course.course, course.situations);

export function shelfRows(locale: Locale, course: CourseData): ShelfRow[] {
  const dict = dictOf(locale, course);
  return course.reading.shelf.map((text) => ({
    id: text.id,
    ...titleOf(text, dict, course.display.tag),
    origin: originOf(text, dict.reading),
    facts: fill(dict.reading.facts, { words: String(text.words), minutes: String(text.minutes) }),
    ...(text.scene ? { scene: text.scene } : {}),
  }));
}

/** A shelf row with what the feed orders it by: its level and the interests its words belong to. */
export type FeedRow = ShelfRow & { level: 1 | 2 | 3; interests: Interest[] };

export function feedRows(locale: Locale, course: CourseData): FeedRow[] {
  const rows = shelfRows(locale, course);
  return course.reading.shelf.map((text, i) => ({ ...rows[i]!, level: text.level, interests: interestsOfText(text.sentences, FIELDS) }));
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
  /** What a wrong answer is told beyond «Not quite.»: the line it turned on and whose meaning each option is (`reading/why.ts`). */
  why?: Why;
};

/** The field when there is a reason to give, nothing otherwise. */
export const withWhy = (why: Why | undefined): Pick<ShownQuestion, "why"> => (why ? { why } : {});

export type ShownText = ShelfRow & {
  /** `meaning`: the line in the reader's own language, for a text Heidi wrote (shown as it is, never through `<Meaning>`). */
  sentences: readonly { target: string; bridge?: string; meaning?: string; mine: boolean }[];
  paragraphs: readonly number[];
  /** An exchange between two people, set line by line. */
  exchange: boolean;
  words: number;
  /** Where it comes from, as the lines the page prints under it. */
  provenance: { line: string; note?: string; links: readonly { label: string; href: string }[] };
  /** A retelling's original (headline, link, source): what the «core point» step sets the learner's sentence against. */
  original?: Original;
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

function questionsOf(text: ReadingText, dict: Dictionary, course: CourseData): ShownQuestion[] {
  const t = dict.reading;
  const authored: Authored[keyof Authored]["questions"] | undefined = (t.texts as Record<string, Authored[keyof Authored] | undefined>)[text.id]?.questions;
  const scenes: Record<string, { title: string } | undefined> = dict.situations.scenes;
  // In the course's own scope, as its shelf was checked (`shelfOf`): outside it a line question is judged
  // by the default course's standard, and 30 of the 49 texts of the four other courses asked other
  // questions than the ones the shelf had checked (2026-12-17).
  const questions = inPack(course.pack, () =>
    questionsFor(text, { scenes: course.runScenes, meanings: course.reading.meaningItems, fallback: course.reading.fallbackMeanings, authored: () => authored?.length ?? 0 }),
  );
  return questions.flatMap((q): ShownQuestion[] => {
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
    return [{ id: q.id, ask: t.ask[q.kind], authored: false, said: q.said, focus: q.focus, options: q.options, meanings: true, answer: q.answer, item: q.item, ...withWhy(questionWhy(text.sentences, q, course.pack.vocabulary ?? [])) }];
  });
}

export function shownText(text: ReadingText, locale: Locale, course: CourseData): ShownText {
  const dict = dictOf(locale, course);
  const row = shelfRows(locale, course).find((r) => r.id === text.id)!;
  return {
    ...row,
    sentences: text.sentences.map((s) => ({ target: s.target, ...(s.bridge ? { bridge: s.bridge } : {}), mine: s.speaker === "learner" })),
    paragraphs: text.paragraphs,
    exchange: text.origin.kind === "situation",
    words: text.words,
    provenance: provenanceOf(text, row.title, dict.reading),
    meanings: meaningsIn(text.sentences, course.reading.wordMeanings),
    questions: questionsOf(text, dict, course),
  };
}

/**
 * A retold article as the reading screen shows it: the retelling in the
 * dialect, each line's meaning in this reader's language (`lineFor`), the
 * words the vocabulary knows and three to five questions (`machineView`), and
 * under it what the licence asks for: the source, a link to the original,
 * that it was changed, and the licence with its link.
 */
export function articleShown(article: RetoldArticle, locale: Locale, course: CourseData): ShownText {
  const t = dictOf(locale, course).reading;
  const words = wordCount(article.sentences);
  const view = machineView({ id: `${article.id}-${article.level}`, sentences: article.sentences }, locale, article.interests[0]);
  const sentences = shownLines(article.sentences, locale);
  const source = NEWS.sourceOf(article.source)?.name ?? article.source;
  // The source's own date, in this reader's language; none when the feed gave none (never the day Heidi read it).
  const date = article.publishedAt ? formatDate(article.publishedAt, locale) : "";
  const published = date ? fill(t.recency.published, { date }) : "";
  return {
    id: article.id,
    title: article.retoldTitle,
    lang: course.display.tag,
    // «Nacherzählt aus SRF News · veröffentlicht am 5. Dezember 2026»: the source and its date, together.
    origin: published ? `${fill(t.article.origin, { source })} · ${published}` : fill(t.article.origin, { source }),
    facts: fill(t.facts, { words: String(words), minutes: String(minutesFor(words)) }),
    sentences,
    paragraphs: [],
    exchange: false,
    words,
    // Own words: the outlet named and linked, and no licence, because none is claimed. Licensed: the licence and its link.
    provenance:
      article.licence === "retell-own-words"
        ? { line: fill(t.article.ownWords, { source }), note: t.article.ownWordsNote, links: [{ label: `${source}: ${article.title}`, href: article.link }] }
        : {
            line: fill(t.article.retold, { source, title: article.title }),
            note: t.article.changed,
            links: [
              { label: `${source}: ${article.title}`, href: article.link },
              { label: fill(t.provenance.licence, { licence: LICENCE_NAMES[article.licence] }), href: article.licenceUrl },
            ],
          },
    original: { headline: article.title, href: article.link, source },
    meanings: view.meanings,
    // The questions written with the story, about what happens in it; without them, the ones made from its words.
    questions: article.questions.length
      ? article.questions.map((q, i): ShownQuestion => {
          const id = `${article.id}-${article.level}-q${i}`;
          const options = placed(q.options, id, (o) => o);
          return { id, ask: q.q, authored: true, options, meanings: false, answer: options.indexOf(q.options[0]!) };
        })
      : view.questions.map((q) => shownQuestion(q, t, { sentences, meanings: view.meanings })),
  };
}
