import type { PracticeItem } from "./types.ts";
import type { ItemStat, Stats } from "./stats.ts";
import { subjectOf } from "./subject.ts";
import type { Way } from "../mastery/difficulty.ts";

/**
 * HEIDI PICKS HOW A QUESTION IS ANSWERED, from what the learner has shown.
 *
 * G, 2026-12-06: "what is that thing on top that says choose, build it,
 * write? I don't understand … which direction is more useful". The switch
 * asked the learner to design their own practice, on every screen, in words
 * they had to decode first. It is gone. Each word and each sentence climbs a
 * ladder instead, from its own record (`stats.ts`, one record per subject:
 * the word, or the line, whichever question asked it):
 *
 *   0  recognise    the Zurich word is shown, on its flash card or with
 *                   four meanings to choose from
 *                   (receptive: Zurich German → the learner's language)
 *   1  choose       the meaning is shown; choose the Zurich word, where the
 *                   course has a fair question for it (productive), else tiles
 *   2  tiles        build the Zurich sentence from its words and a few close
 *                   decoys (productive)
 *   3  type         write the Zurich sentence (productive)
 *
 * QUICKLY PRODUCTIVE. One right recognition moves a word to producing it.
 * Recognising a word is the easier half of knowing it, and the half that
 * comes for free from meeting it; producing it is what is remembered (the
 * production and generation effects) and what a conversation needs. So the
 * ladder spends one rung on recognition and three on production. Why, with
 * sources: `docs/method/direction.md`.
 *
 * NO RUNG IS SKIPPED. The record counts right answers, whichever question
 * earned them, and four choices in a row used to open the typed sentence with
 * the tiles never seen (QA, 2026-12-06, on «Gipfeli»: recognise, choose, type).
 * Rung 3 now also needs the sentence to have been BUILT right once
 * (`ItemStat.built`), or typed before (a learner already writing is not sent
 * back). Until then the word stays on the tiles, however many it has right.
 *
 * A MISS STEPS DOWN ONE RUNG, so a word that slipped is built from tiles
 * before it is typed again.
 *
 * ONCE KNOWN (rung 3), about 70 in 100 questions about the word are
 * productive (typed) and 30 receptive (its meaning): understanding what is
 * said around you is the product's first promise, and it decays too. The
 * split is decided by a stable hash of the word and the day, so a sitting
 * does not flip under the learner and tomorrow is not today again.
 */
export type Rung = 0 | 1 | 2 | 3;

/** Right answers needed for each rung: one to produce, two to build, four to write. */
export const RUNG_FROM = { choose: 1, tiles: 2, type: 4 } as const;

/** Out of ten questions about a known word, how many ask its meaning (receptive). */
export const RECEPTIVE_IN_TEN = 3;

export function rungOf(stat: ItemStat | undefined): Rung {
  const right = stat?.right ?? 0;
  // Typed only after it was built from tiles once (or typed before): see NO RUNG IS SKIPPED.
  const built = (stat?.built ?? 0) > 0 || (stat?.typed ?? 0) > 0;
  const base: Rung = right >= RUNG_FROM.type && built ? 3 : right >= RUNG_FROM.tiles ? 2 : right >= RUNG_FROM.choose ? 1 : 0;
  // The last answer was the wrong one: one rung down.
  const missedLast = stat?.wrong !== undefined && stat.wrong === stat.at;
  return missedLast && base > 0 ? ((base - 1) as Rung) : base;
}

const MEANING = "meaning:";
const SAY = "say:";
const WRITE = "translate:word:";
/** A word's flash cards (`kinds/card.ts`): the word shown, or its meaning shown. */
const CARDS = ["card:see:", "card:say:"] as const;

/**
 * The word a flash card is about; null for any other id.
 *
 * THE CARD IS THE FIRST RUNG, AND IT USED TO BE THE ONLY ONE (QA, live,
 * 2026-12-06: "the ladder never reaches tiles"). A word has two cards and at
 * most three other questions, so the question whose day comes is nearly
 * always a card, and the ladder looked at `meaning:`, `say:` and
 * `translate:word:` ids only: a word with two right answers came back as its
 * card, sitting after sitting, with its tiles in the pool and never seated.
 * A card is now the flash rung of the same ladder: once the word has a right
 * answer, its card gives its seat to the productive question the rung wants
 * (`withLadder`).
 */
export function cardWordOfId(id: string): string | null {
  for (const prefix of CARDS) if (id.startsWith(prefix)) return id.slice(prefix.length);
  return null;
}

/** The word an id asks about, for the three questions a word can have and its cards; null for any other id. */
export function wordOfId(id: string): string | null {
  for (const prefix of [MEANING, SAY, WRITE]) if (id.startsWith(prefix)) return id.slice(prefix.length);
  return cardWordOfId(id);
}

/** The questions a word can be asked as, by id. */
export function idsOfWord(word: string): { meaning: string; say: string; write: string } {
  return { meaning: MEANING + word, say: SAY + word, write: WRITE + word };
}

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Whether a known word is asked receptively today (about 3 days in 10, stable per word and day). */
export function receptiveToday(word: string, day: number): boolean {
  return hash(`${word}:${day}`) % 10 < RECEPTIVE_IN_TEN;
}

/** Whether a meaning question asks for the Zurich word (productive) rather than its meaning. */
function productive(item: PracticeItem | undefined): boolean {
  return item?.kind === "meaning" && item.optionsIn === "target";
}

/**
 * Which of a word's questions the ladder wants, and how it is answered.
 * `pool` holds the questions the sitting may seat; a rung whose question the
 * course does not have falls to the next one up (then down).
 */
export function wantedFor(word: string, rung: Rung, pool: ReadonlyMap<string, PracticeItem>, day: number): string | null {
  const ids = idsOfWord(word);
  const has = (id: string) => pool.has(id);
  const meaning = pool.get(ids.meaning);
  const sayId = has(ids.say) ? ids.say : productive(meaning) ? ids.meaning : null;
  const receptiveId = meaning && !productive(meaning) ? ids.meaning : null;
  const order: (string | null)[] =
    rung === 0
      ? [receptiveId, sayId, has(ids.write) ? ids.write : null]
      : rung === 1
        ? [sayId, has(ids.write) ? ids.write : null, receptiveId]
        : [rung === 3 && receptiveToday(word, day) ? receptiveId : null, has(ids.write) ? ids.write : null, sayId, receptiveId];
  return order.find((id): id is string => id !== null) ?? null;
}

/**
 * How a question is answered, by the rung of its subject. A sentence (a
 * word's or a scene's line) is built from tiles until rung 3, then typed; a
 * verb form is chosen, then built, then typed; everything else is answered
 * the one way its screen has.
 */
export function wayFor(item: PracticeItem, stats: Stats, written = false): Way {
  // `written`: the learner said «too easy» (a grammar mix, `nail.ts`): what can be written is written now,
  // whatever the record says. Everything else keeps the one way its screen has.
  const rung = written ? 3 : rungOf(stats[subjectOf(item)]);
  switch (item.kind) {
    case "translate":
      return rung >= 3 ? "type" : "tap";
    case "form":
      if (!item.drill) return "choose";
      return rung >= 3 ? "type" : rung >= 2 ? "tap" : "choose";
    case "build":
    case "gaptext":
      return "tap";
    case "cloze":
    case "card":
    case "recall":
      return "card";
    default:
      return "choose";
  }
}

/** Whether a question has a written form at all: a sentence to translate, or a verb form of a drill. */
export function writable(item: PracticeItem): boolean {
  return item.kind === "translate" || (item.kind === "form" && Boolean(item.drill));
}

/**
 * The questions from `from` on, each word's question swapped for the one its
 * rung wants (`wantedFor`), when the pool has it and it is not seated yet.
 * Questions before `from` are left as they are; nothing is added or dropped.
 *
 * A FLASH CARD stays while the word has no right answer (it is the flash
 * rung), and gives its seat only to a PRODUCTIVE question: choosing the
 * Zurich word, or the sentence (tiles, then typed). A word the course has no
 * such question for keeps its card, and so does a known word on a day its
 * meaning is asked: the card already asks that.
 */
export function withLadder(
  session: readonly PracticeItem[],
  from: number,
  stats: Stats,
  pool: ReadonlyMap<string, PracticeItem>,
  now: Date,
  resting: (item: PracticeItem) => boolean = () => false,
): PracticeItem[] {
  const day = Math.floor(now.getTime() / 86_400_000);
  const seated = new Set(session.map((item) => item.id));
  return session.map((item, index) => {
    const word = index < from ? null : wordOfId(item.id);
    if (word === null) return item;
    const rung = rungOf(stats[subjectOf(item)]);
    const card = cardWordOfId(item.id) !== null;
    if (card && rung === 0) return item;
    const want = wantedFor(word, rung, new Map([...pool, [item.id, item]]), day);
    if (!want || want === item.id || seated.has(want)) return item;
    const swap = pool.get(want);
    if (!swap) return item;
    // The planner put this word here in a form that is not resting; a form
    // that is (answered yesterday, shown last sitting) stays where it is.
    if (resting(swap)) return item;
    // A card is not traded for the word's meaning chosen from four: that is recognising it again.
    if (card && swap.kind === "meaning" && !productive(swap)) return item;
    seated.add(want);
    return swap;
  });
}

/**
 * A sitting's questions as they are seated when it starts: what the planner
 * picked (`planSession`), each word asked the way its rung wants. A CARD RUN
 * stays cards: the learner asked for cards, and twenty of them (`mode.ts`
 * `sessionSize`). The one call the sitting makes (`use-sitting.ts`), so a
 * test can sit the same sitting.
 */
export function seatedWith(
  planned: readonly PracticeItem[],
  cardRun: boolean,
  stats: Stats,
  pool: ReadonlyMap<string, PracticeItem>,
  now: Date,
  resting?: (item: PracticeItem) => boolean,
): PracticeItem[] {
  return cardRun ? [...planned] : withLadder(planned, 0, stats, pool, now, resting);
}

/**
 * For the questions a sitting may seat, the other questions of each word, from
 * the whole published pool and the productive choices (`say:`). Sent with the
 * sitting, so the ladder can swap without the page knowing every question.
 */
export function ladderItemsOf(items: readonly PracticeItem[], all: readonly PracticeItem[]): PracticeItem[] {
  const byId = new Map(all.map((item) => [item.id, item]));
  const own = new Set(items.map((item) => item.id));
  const out = new Map<string, PracticeItem>();
  for (const item of items) {
    const word = wordOfId(item.id);
    if (word === null) continue;
    for (const id of Object.values(idsOfWord(word))) {
      const found = !own.has(id) ? byId.get(id) : undefined;
      if (found) out.set(id, found);
    }
  }
  return [...out.values()];
}
