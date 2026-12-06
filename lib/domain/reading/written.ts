import { doubtCorrection, doubtOf, purified, type Doubt } from "../chat/doubt.ts";
import { extractJson } from "../chat/parse.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { sentenceLevel, yardstickOf, type Level } from "../vocabulary/distance.ts";
import { minutesFor, wordCount, type ReadingSentence, type ReadingText } from "./text.ts";

/**
 * A short text Heidi writes on request: about an interest, or retelling the
 * news of the day. Practice plan §6, 2026-12-01.
 *
 * ONLY ON A PRESS. Nothing here runs on a timer: the route that calls it
 * answers a button, and spends from the same daily allowance as the chat.
 *
 * THE SAME GATE AS THE CHAT. Every sentence, and the title, is put right where
 * no judgement is needed (`purified`) and then asked what is still wrong
 * (`doubtOf`). A doubtful text gets ONE second try, told by name what to change
 * (`doubtCorrection`), exactly as a chat line does. Still doubtful: it is not
 * shown. A text that the reader is told was checked must have passed.
 *
 * NEVER CALLED REVIEWED. The text carries origin `machine` and `reviewed:
 * false`, and the page labels it «von Heidi geschrieben, nicht von Menschen
 * gelesen». The gate vouches for words and spellings; only a speaker could
 * vouch for the text.
 *
 * THE NEWS IS RETOLD, NOT COPIED. The feed's headline and link are shown as
 * they are, so the reader can go to the report; the teaser is only the
 * model's input, and the text is written new, in a few plain sentences.
 *
 * Pure: the model is a function handed in (`Ask`), so the tests run it with
 * an answer written in the test.
 */

/** Sentences a text has: fewer is not a text, more is not short. */
export const MIN_SENTENCES = 5;
export const MAX_SENTENCES = 8;

/** One news item, as the feed gives it. */
export type NewsItem = { headline: string; link: string; teaser: string };

/**
 * The reader's own language, when it is not the bridge: every sentence then
 * also carries its meaning in it (`ReadingSentence.meanings`), so a reader
 * without German is never shown German. `tag` is the locale, `name` its
 * English name for the prompt.
 */
export type Reader = { tag: string; name: string };

/** What the learner asked for. */
export type WrittenAsk = (
  | { kind: "interest"; topic: string; words: readonly string[]; level: Level }
  | { kind: "news"; item: NewsItem; level: Level }
  /** A story of the day from an outlet's headline and teaser, told in Heidi's own words for the daily batch (`ingest.ts`). */
  | { kind: "story"; item: NewsItem; level: Level }
) & {
  /** One reader on a request; for a cached retelling every reader language at once. */
  readers?: readonly Reader[];
};

/** One model call: the messages in, the raw answer out. */
export type Ask = (messages: { role: "system" | "user" | "assistant"; content: string }[]) => Promise<string>;

/**
 * A question the model wrote with a story (`kind: "story"`), in the variety:
 * the right answer first, as the shelf's authored questions are; where it
 * stands is decided when it is shown. Asked in the same call as the story, so
 * questions cost no second request.
 */
export type StoryQuestion = { q: string; options: string[] };
export const STORY_QUESTIONS = { min: 3, max: 5, options: 4 } as const;

export type Written =
  | { ok: true; text: ReadingText; tries: 1 | 2; questions?: StoryQuestion[] }
  | { ok: false; reason: "gate" | "unreadable"; tries: 1 | 2; doubt?: Doubt[] };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (all, name: string) => ENTITIES[name.toLowerCase()] ?? all);
}

function field(item: string, tag: string): string {
  const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? decode(match[1]!).trim() : "";
}

/**
 * The first item of an RSS feed that has a headline and a web link. The
 * description is decoded twice (it is escaped HTML) and stripped of its tags,
 * so a picture in it is dropped; at most 600 characters are kept, which is
 * what a retelling of five sentences needs.
 */
export function firstItem(xml: string): NewsItem | null {
  for (const match of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const item = match[1]!;
    const headline = field(item, "title").replace(/\s+/g, " ");
    const link = field(item, "link");
    if (!headline || !/^https:\/\//.test(link)) continue;
    const teaser = decode(field(item, "description"))
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 600);
    return { headline: headline.slice(0, 200), link, teaser };
  }
  return null;
}

const LEVEL_WORDS: Record<Level, string> = {
  1: "Very short sentences (at most eight words), the most everyday words, present tense.",
  2: "Short sentences (at most twelve words), everyday words.",
  3: "Ordinary sentences (at most sixteen words) of everyday speech.",
};

function meaningsAsked(readers: readonly Reader[] | undefined): string {
  if (!readers?.length) return "";
  if (readers.length === 1) return `Also give each sentence's meaning in ${readers[0]!.name} as "meaning".`;
  return `Also give each sentence's meaning in ${readers.map((r) => `${r.name} ("${r.tag}")`).join(", ")} as "meanings", by those codes.`;
}

function meaningsShape(readers: readonly Reader[] | undefined): string {
  if (!readers?.length) return "";
  if (readers.length === 1) return ',"meaning":"…"';
  return `,"meanings":{${readers.map((r) => `"${r.tag}":"…"`).join(",")}}`;
}

/** The request, in the pack's own terms: no language is named but the pack's. */
export function writtenPrompt(pack: VarietyPack, ask: WrittenAsk): { system: string; user: string } {
  const roof = pack.bridges.find((b) => b.relation === "roof") ?? pack.bridges[0]!;
  const system = [
    `You write short reading texts in ${pack.name} for a learner who knows ${roof.name}.`,
    `Write ${MIN_SENTENCES} to ${MAX_SENTENCES} sentences that read as one small text, each sentence on its own,`,
    `each with its meaning in ${roof.name}.`,
    LEVEL_WORDS[ask.level],
    `Write ${pack.name} as it is spoken in daily life and written in chat messages: one spelling, no ${roof.name} words`,
    "where the dialect has its own. Plain words are better than rare ones.",
    "Invent no facts about real people, places or events beyond what you are given.",
    meaningsAsked(ask.readers),
    ask.kind === "story"
      ? `Then write ${STORY_QUESTIONS.min} to ${STORY_QUESTIONS.max} questions about what happens in your text, in ${pack.name}, each with ${STORY_QUESTIONS.options} short answers: the right one first, then three that sound close but are wrong.`
      : "",
    `Answer as JSON and nothing else: {"title":"${ask.kind === "story" ? "a playful title" : "a title"} of at most five words, in ${pack.name}","sentences":[{"target":"…","bridge":"…"${meaningsShape(ask.readers)}}]${ask.kind === "story" ? ',"questions":[{"q":"…","options":["right","wrong","wrong","wrong"]}]' : ""}}`,
  ]
    .filter(Boolean)
    .join("\n");
  const user =
    ask.kind === "interest"
      ? [
          `Topic: ${ask.topic}.`,
          "Write about an ordinary day of somebody who lives where this is spoken and cares about this topic.",
          ask.words.length ? `Use some of these words where they fit, as written: ${ask.words.join(", ")}.` : "",
        ]
          .filter(Boolean)
          .join("\n")
      : ask.kind === "story"
        ? [
            "Tell this story in your own words, lively and a little playful, as you would to a friend. Do not copy its sentences. Keep to the facts given; add none.",
            `Headline: ${ask.item.headline}`,
            ask.item.teaser ? `Teaser: ${ask.item.teaser}` : "",
          ]
            .filter(Boolean)
            .join("\n")
        : [
            "Retell this news report in your own simple sentences. Keep to what it says; add nothing.",
            `Headline: ${ask.item.headline}`,
            ask.item.teaser ? `Summary: ${ask.item.teaser}` : "",
          ]
            .filter(Boolean)
            .join("\n");
  return { system, user };
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** The model's answer as a title and sentences, or null when it is not a text. */
export function readWritten(raw: string, readers: readonly Reader[] = []): { title: string; sentences: ReadingSentence[]; questions?: StoryQuestion[] } | null {
  let parsed: unknown;
  try {
    parsed = extractJson(raw);
  } catch {
    return null;
  }
  const v = (parsed ?? {}) as { title?: unknown; sentences?: unknown; questions?: unknown };
  if (!Array.isArray(v.sentences)) return null;
  const sentences = v.sentences
    .map((s) => ({
      target: str((s as ReadingSentence)?.target, 240),
      bridge: str((s as ReadingSentence)?.bridge, 240),
      meanings: meaningsOf(s, readers),
    }))
    .filter((s) => s.target)
    .slice(0, MAX_SENTENCES)
    .map(({ target, bridge, meanings }): ReadingSentence => ({
      target,
      ...(bridge ? { bridge } : {}),
      ...(Object.keys(meanings).length ? { meanings } : {}),
    }));
  if (sentences.length < MIN_SENTENCES) return null;
  const questions = storyQuestions(v.questions);
  return { title: str(v.title, 80), sentences, ...(questions.length ? { questions } : {}) };
}

/** The questions that are whole: a question and four different answers. */
function storyQuestions(value: unknown): StoryQuestion[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((x) => {
      const v = (x ?? {}) as { q?: unknown; options?: unknown };
      const options = Array.isArray(v.options) ? v.options.map((o) => str(o, 120)).filter(Boolean) : [];
      return { q: str(v.q, 200), options: options.slice(0, STORY_QUESTIONS.options) };
    })
    .filter((x) => x.q && x.options.length === STORY_QUESTIONS.options && new Set(x.options.map((o) => o.toLocaleLowerCase())).size === STORY_QUESTIONS.options)
    .slice(0, STORY_QUESTIONS.max);
}

/**
 * The story's questions through the same gate as its lines: each put right
 * where it can be, and a question with any line still in doubt dropped. Too
 * few left: none (the reading screen then makes its own from the words). No
 * second request for them.
 */
export function gatedQuestions(questions: readonly StoryQuestion[] | undefined, pack: VarietyPack, published: readonly string[]): StoryQuestion[] {
  const kept = (questions ?? [])
    .map((x) => ({ q: purified(x.q, pack, published), options: x.options.map((o) => purified(o, pack, published)) }))
    .filter((x) => [x.q, ...x.options].every((line) => !doubtOf(line, pack, published).doubtful))
    .filter((x) => new Set(x.options.map((o) => o.toLocaleLowerCase())).size === STORY_QUESTIONS.options);
  return kept.length >= STORY_QUESTIONS.min ? kept : [];
}

/** The meanings a sentence was given in the languages asked for: `meaning` for one reader, `meanings` by tag for several. */
function meaningsOf(sentence: unknown, readers: readonly Reader[]): Record<string, string> {
  const v = (sentence ?? {}) as { meaning?: unknown; meanings?: unknown };
  const by = v.meanings && typeof v.meanings === "object" ? (v.meanings as Record<string, unknown>) : {};
  const out: Record<string, string> = {};
  for (const reader of readers) {
    const line = str(by[reader.tag] ?? (readers.length === 1 ? v.meaning : undefined), 240);
    if (line) out[reader.tag] = line;
  }
  return out;
}

/** Every line put right where it can be, and what is still in doubt. */
export function gated(
  draft: { title: string; sentences: ReadingSentence[] },
  pack: VarietyPack,
  published: readonly string[],
): { title: string; sentences: ReadingSentence[]; doubts: Doubt[] } {
  const title = draft.title ? purified(draft.title, pack, published) : "";
  const sentences = draft.sentences.map((s) => ({ ...s, target: purified(s.target, pack, published) }));
  const doubts = [...(title ? [title] : []), ...sentences.map((s) => s.target)].map((line) => doubtOf(line, pack, published)).filter((d) => d.doubtful);
  return { title, sentences, doubts };
}

/** All doubts of a text as one, for the correction that names them. */
function merged(doubts: readonly Doubt[]): Doubt {
  return { problems: doubts.flatMap((d) => d.problems), unseen: [...new Set(doubts.flatMap((d) => d.unseen))], doubtful: true };
}

function textOf(id: string, draft: { title: string; sentences: ReadingSentence[] }, pack: VarietyPack): ReadingText {
  const by = yardstickOf(pack);
  const levels = draft.sentences.filter((s) => s.bridge).map((s) => sentenceLevel(s.target, s.bridge!, by));
  const level = (levels.length ? Math.min(3, Math.max(1, Math.round(levels.reduce((a, b) => a + b, 0 as number) / levels.length))) : 3) as Level;
  const words = wordCount(draft.sentences);
  return {
    id,
    ...(draft.title ? { title: draft.title } : {}),
    sentences: draft.sentences,
    paragraphs: [],
    origin: { kind: "machine" },
    reviewed: false,
    level,
    words,
    minutes: minutesFor(words),
  };
}

/**
 * Ask, gate, and ask once more if the gate still doubts. The second request
 * is the first conversation plus the correction, as in the chat.
 */
export async function writeText(opts: { ask: WrittenAsk; model: Ask; pack: VarietyPack; published: readonly string[]; id: string }): Promise<Written> {
  const { system, user } = writtenPrompt(opts.pack, opts.ask);
  const messages: Parameters<Ask>[0] = [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
  let last: Doubt[] | undefined;
  for (const tries of [1, 2] as const) {
    const raw = await opts.model(messages);
    const draft = readWritten(raw, opts.ask.readers);
    if (!draft) {
      if (tries === 2) return { ok: false, reason: last ? "gate" : "unreadable", tries, ...(last ? { doubt: last } : {}) };
      messages.push({ role: "assistant", content: raw }, { role: "user", content: `That was not the JSON asked for, with ${MIN_SENTENCES} to ${MAX_SENTENCES} sentences. Write it again.` });
      continue;
    }
    const checked = gated(draft, opts.pack, opts.published);
    if (checked.doubts.length === 0) {
      const questions = opts.ask.kind === "story" ? gatedQuestions(draft.questions, opts.pack, opts.published) : [];
      return { ok: true, text: textOf(opts.id, checked, opts.pack), tries, ...(questions.length ? { questions } : {}) };
    }
    last = checked.doubts;
    if (tries === 2) break;
    messages.push({ role: "assistant", content: raw }, { role: "user", content: doubtCorrection(merged(checked.doubts), opts.pack.name) });
  }
  return { ok: false, reason: "gate", tries: 2, ...(last ? { doubt: last } : {}) };
}

/** The usage_counts key for one outcome, on the owner's visitor path (`go:`): `go:written:<kind>:<passed|refused>`. */
export function writtenKey(kind: WrittenAsk["kind"], ok: boolean): string {
  return `go:written:${kind}:${ok ? "passed" : "refused"}`;
}
