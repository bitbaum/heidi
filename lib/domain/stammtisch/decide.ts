import { HARD_FLAGS, type Ask, type Flag, type Mediation } from "./mediate.ts";
import { SHORT_WORDS, type Reading } from "./reading.ts";
import type { Rulebook } from "./rulebook.ts";

/**
 * What happens to one message, decided without a database and without a model.
 *
 * THE PIPELINE, and where each step lives:
 *
 *   read     `reading.ts`   is it Zurich German (the gate; no model)
 *   plan     here           does Heidi need to be asked, and what
 *   mediate  `mediate.ts`   the one model call, when the plan says so
 *   decide   here           what is delivered, to whom, in which words
 *   view     here           what ONE reader sees of a stored message
 *
 * Every branch reads the rulebook (`rulebook.ts`); none of them knows a
 * number or a policy of its own. `service.ts` does what these say.
 *
 * TWO FILTERS, both the person's own (the rulebook may forbid switching them
 * off):
 *
 *   the MOUTH  Heidi helps what I send into Zurich German
 *   the EARS   Heidi screens what I receive
 *
 * THE EARS WIN. A message is read as it was written only by a reader whose
 * ears are off AND from a sender whose mouth was off: two people who both
 * chose it. Threats and hate stay filtered whatever the switches say.
 *
 * A FLAGGED MESSAGE. The sender still reads their own words, marked as
 * filtered, so they know Heidi did not pass it on. The reader sees a neutral
 * «Heidi filtered something here» and the same mark, never other words in the
 * sender's place: nobody is shown words as somebody's own that the person did
 * not write (QA of 4 Dec 2026: «du Tubel» reached the reader as «Chan ich das
 * umtuusche?», attributed to the sender).
 */

/**
 * `own`        written in Zurich German by the sender
 * `suggested`  Heidi's Zurich German, which the sender chose to send
 * `auto`       Heidi's Zurich German, sent in place of what was written
 * `plain`      as written, in whatever language
 * `filtered`   flagged: the reader gets a neutral placeholder, the sender their own words marked
 */
export type Treatment = "own" | "suggested" | "auto" | "plain" | "filtered";

export type Plan =
  /** Refused before any model is asked: a sure miss of the dialect, under the `cooldown` rule. */
  | { kind: "refuse" }
  | { kind: "ask"; ask: Ask }
  /** Nobody needs Heidi for this one: delivered as it is, at no cost. */
  | { kind: "send" };

export type Situation = {
  rules: Rulebook;
  reading: Reading;
  /** The sender's mouth filter. */
  mouth: boolean;
  /** Nobody else is at the table (Heidi apart): there is nobody to screen for. */
  alone: boolean;
  /** Somebody at the table will read the filtered version. */
  filteredReaders: boolean;
  /** The sender is sending a line Heidi suggested and already screened (`ticket.ts`). */
  accepted: boolean;
  /** The sender saw Heidi's suggestion and chose their own words: sent as written, still screened. */
  asWritten?: boolean;
};

/** Whether this message is one Heidi would help into Zurich German, were she asked. */
function wantsHelp(s: Pick<Situation, "reading" | "mouth" | "asWritten">): boolean {
  if (!s.mouth || s.asWritten || s.reading.kind === "own") return false;
  return s.reading.kind === "not" || s.reading.words > SHORT_WORDS;
}

export function plan(s: Situation): Plan {
  if (s.accepted) return { kind: "send" };
  const { dialect, safety } = s.rules;
  const help = wantsHelp(s);
  if (help && dialect.whenNot === "cooldown" && s.reading.kind === "not" && s.reading.sure) return { kind: "refuse" };
  const render = help && dialect.whenNot !== "nudge";
  const screen = !s.alone && (s.filteredReaders || safety.screenUnfiltered);
  return render || screen ? { kind: "ask", ask: { screen, render } } : { kind: "send" };
}

export type Outcome =
  /** Heidi could not check it and the rulebook says to keep it back: nothing is stored, the sender may send again. */
  | { kind: "retry" }
  /** Nothing is stored yet: the sender is shown their line in Zurich German and chooses. */
  | { kind: "suggest"; zh: string }
  | {
      kind: "deliver";
      treatment: Treatment;
      /** What a filtered reader gets where it is not the body. */
      shown: string | null;
      flag: Flag;
      /** Tell the sender, and only the sender, that this one was not Zurich German. */
      nudge: boolean;
      points: number;
      /** What it adds to the table's shared goal. */
      meter: number;
    };

const deliver = (treatment: Treatment, over: Partial<Extract<Outcome, { kind: "deliver" }>> = {}): Outcome => ({
  kind: "deliver",
  treatment,
  shown: null,
  flag: "ok",
  nudge: false,
  points: 0,
  meter: 0,
  ...over,
});

/**
 * @param asked      what the plan asked Heidi, or null when it asked nothing
 * @param mediation  her answer; null when she was asked and could not answer
 * @param replacement a line of the table's topic, for a flagged message's place
 */
export function decide(s: Situation, asked: Ask | null, mediation: Mediation | null, replacement: string | null): Outcome {
  const { dialect, safety, game } = s.rules;
  if (s.accepted) return deliver("suggested", { points: game.pointsHelped, meter: 1 });
  if (asked && !mediation && safety.whenUnchecked === "hold") return { kind: "retry" };

  const flag: Flag = mediation?.flag ?? "ok";
  // Between two people without filters only the hard flags were worth asking about.
  const counts = s.filteredReaders || HARD_FLAGS.includes(flag);
  if (flag !== "ok" && counts) return deliver("filtered", { flag, shown: safety.onFlag === "replace" ? replacement : null });

  const own = s.reading.kind === "own" || (s.reading.kind === "unknown" && mediation?.lang === "variety");
  if (own) return deliver("own", { points: game.pointsOwn, meter: 1 });
  // Too short to say, or sent without help, or a language nobody could name: as written, and nothing is said about it.
  if (!wantsHelp(s) || (s.reading.kind === "unknown" && !mediation)) return deliver("plain");

  const zh = mediation?.zh ?? null;
  if (dialect.whenNot === "nudge" || !zh) return deliver("plain", { nudge: true });
  if (dialect.whenNot === "auto") return deliver("auto", { shown: zh });
  return { kind: "suggest", zh };
}

/** What a refused message (the `cooldown` rule) does to its sender: how long they wait, if this was one miss too many. */
export function afterMiss(rules: Rulebook, missesBefore: number): { misses: number; muteMs: number } {
  const misses = missesBefore + 1;
  return misses >= rules.dialect.missesBeforeCooldown ? { misses: 0, muteMs: rules.dialect.cooldownSeconds * 1000 } : { misses, muteMs: 0 };
}

/** The week a person's flagged messages are counted over. */
export const STRIKE_WINDOW_MS = 7 * 24 * 60 * 60_000;

/**
 * What a flagged message does to its sender, beyond being filtered.
 *
 * @param flaggedAtTable  flagged messages of theirs at this table, this one included
 * @param strikes         flagged messages of theirs this week, this one included
 */
export function afterFlag(rules: Rulebook, flaggedAtTable: number, strikes: number): { split: boolean; suspendMs: number } {
  const { splitAfter, suspendAfter, suspendHours } = rules.safety;
  return {
    split: splitAfter > 0 && flaggedAtTable >= splitAfter,
    suspendMs: suspendAfter > 0 && strikes >= suspendAfter ? suspendHours * 60 * 60_000 : 0,
  };
}

export type StoredLine = {
  authorId: string;
  body: string;
  shown: string | null;
  treatment: Treatment;
  flag: Flag;
  /** Sent with the sender's mouth filter off. */
  unhelped: boolean;
};

export type LineView = {
  /** What this reader sees. Null: Heidi filtered it, and the reader's page says so in its own words. */
  text: string | null;
  /** For the sender of an `auto` line: how it reached the others. */
  sentAs?: string;
  mark: Treatment;
};

/**
 * What ONE reader sees of a stored message.
 *
 * The sender always reads their own words, marked `filtered` when Heidi did
 * not pass them on. Everybody else reads the filtered version, unless
 * both they and the sender chose otherwise and the flag is not a hard one.
 */
export function lineFor(line: StoredLine, reader: { actorId: string; ears: boolean }, rules: Rulebook): LineView {
  const quiet: Treatment = line.treatment === "filtered" ? "plain" : line.treatment;
  if (line.authorId === reader.actorId) {
    if (line.treatment === "filtered") return { text: line.body, mark: "filtered" };
    return line.treatment === "auto" && line.shown ? { text: line.body, sentAs: line.shown, mark: "auto" } : { text: line.body, mark: quiet };
  }
  const asWritten = rules.safety.allowUnfiltered && !reader.ears && line.unhelped && !HARD_FLAGS.includes(line.flag);
  if (asWritten) return { text: line.body, mark: quiet === "auto" ? "plain" : quiet };
  // Never `shown` here: a line of the topic in the sender's place would be words they did not say.
  if (line.treatment === "filtered") return { text: null, mark: "filtered" };
  if (line.treatment === "auto" && line.shown) return { text: line.shown, mark: "auto" };
  return { text: line.body, mark: line.treatment };
}

/** Whether anybody else at the table will read the filtered version of what this sender sends. */
export function hasFilteredReaders(rules: Rulebook, senderMouth: boolean, others: readonly { ears: boolean }[]): boolean {
  if (others.length === 0) return false;
  if (!rules.safety.allowUnfiltered || senderMouth) return true;
  return others.some((o) => o.ears);
}
