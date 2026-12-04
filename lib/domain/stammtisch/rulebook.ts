/**
 * THE RULEBOOK: every decision the Stammtisch makes that somebody might want
 * to make differently, as data.
 *
 * WHY IT IS DATA. What happens to a message that is not Zurich German, what a
 * reader gets in place of an insult, when Heidi sits down, how much a learned
 * situation buys: none of these has a right answer anybody knows yet. They
 * are bets, and the only way to find out is to change one and read the
 * numbers (`metrics.ts`). So no rule is an `if` in a route. The code reads
 * this object (`decide.ts`, `service.ts`, `unlock.ts`), the owner edits it on
 * a screen (`/manage/stammtisch`), and the screen is DRAWN FROM `RULE_FIELDS`
 * below, so it cannot offer a rule the code does not read.
 *
 * TO ADD A RULE: a default in `DEFAULT_RULEBOOK`, one line in `RULE_FIELDS`,
 * its two labels in the operator's words, and the place that reads it. The
 * editor, the parser, the stored row and the tests pick it up from the field.
 *
 * TO SWAP A WHOLE POLICY (another matcher, another screener): the pipeline's
 * steps are functions handed to `service.ts` (`Deps`), not imports inside it.
 *
 * Pure. A stored rulebook is read through `parseRulebook`, which keeps every
 * value it understands and takes the default for the rest, so a rule added
 * later, or a row written by an older build, never breaks a table.
 */

export type Rulebook = {
  dialect: {
    /**
     * What happens to a message that is not Zurich German, while its sender
     * has Heidi's help on.
     *   suggest   Heidi shows it in Zurich German first; the sender sends that, edits it, or sends their own
     *   auto      it goes out in Heidi's Zurich German at once
     *   nudge     it goes out as written, and the sender is told
     *   cooldown  it is refused; after `missesBeforeCooldown` in a row the sender waits `cooldownSeconds`
     */
    whenNot: "suggest" | "auto" | "nudge" | "cooldown";
    missesBeforeCooldown: number;
    cooldownSeconds: number;
  };
  safety: {
    /** Kept for the owner's rulebook. A filtered reader is shown a neutral placeholder either way (never words in the sender's place); the stored line is not shown. */
    onFlag: "replace" | "drop";
    /** Flagged messages at one table before their sender is moved away from the others. 0: never. */
    splitAfter: number;
    /** Flagged messages within a week before the sender is kept out for `suspendHours`. 0: never. */
    suspendAfter: number;
    suspendHours: number;
    /** When Heidi could not check a message: keep it back and say so, or let it through. */
    whenUnchecked: "hold" | "deliver";
    /** Whether two adults may both switch the filters off. */
    allowUnfiltered: boolean;
    /** Whether a message between two people without filters is still checked for threats and hate. */
    screenUnfiltered: boolean;
    /** Links, addresses and phone numbers in a message: taken out, or left. */
    contacts: "strip" | "allow";
  };
  tables: {
    /** Seats at a group table. A pair is two. */
    groupSeats: number;
    /** Seconds somebody waits alone before Heidi sits down. 0: she never does. */
    heidiAfterSeconds: number;
    /** Minutes after the last move before a table and its messages are deleted. */
    idleMinutes: number;
  };
  unlock: {
    /** Situations anybody may talk about before they have learned one. */
    starterScenes: number;
    /** Situations somebody must be able to follow before they may set a topic of their own; before a group table. */
    ownTopicAt: number;
    groupAt: number;
    /** Messages a day: the base, what each situation learned adds, and the ceiling. */
    messagesBase: number;
    messagesPerScene: number;
    messagesMax: number;
    /** Heidi Plus and Max multiply the day's messages by this. */
    paidFactor: number;
  };
  game: {
    /** Lines in Zurich German the table needs together. */
    goal: number;
    pointsOwn: number;
    pointsHelped: number;
    goalBonus: number;
  };
};

export const DEFAULT_RULEBOOK: Rulebook = {
  dialect: { whenNot: "suggest", missesBeforeCooldown: 3, cooldownSeconds: 60 },
  safety: {
    onFlag: "replace",
    splitAfter: 2,
    suspendAfter: 4,
    suspendHours: 24,
    whenUnchecked: "hold",
    allowUnfiltered: true,
    screenUnfiltered: true,
    contacts: "strip",
  },
  tables: { groupSeats: 4, heidiAfterSeconds: 20, idleMinutes: 120 },
  unlock: { starterScenes: 3, ownTopicAt: 1, groupAt: 2, messagesBase: 60, messagesPerScene: 20, messagesMax: 300, paidFactor: 3 },
  game: { goal: 20, pointsOwn: 3, pointsHelped: 1, goalBonus: 10 },
};

export type RuleGroup = keyof Rulebook;
export const RULE_GROUPS: readonly RuleGroup[] = ["dialect", "safety", "tables", "unlock", "game"];

/** One editable rule: where it lives, and what a valid value is. */
export type RuleField =
  | { path: string; kind: "choice"; options: readonly string[] }
  | { path: string; kind: "number"; min: number; max: number; step: number }
  | { path: string; kind: "switch" };

/** Every rule, in the order the editor shows them. The path's first part is its group. */
export const RULE_FIELDS: readonly RuleField[] = [
  { path: "dialect.whenNot", kind: "choice", options: ["suggest", "auto", "nudge", "cooldown"] },
  { path: "dialect.missesBeforeCooldown", kind: "number", min: 1, max: 10, step: 1 },
  { path: "dialect.cooldownSeconds", kind: "number", min: 10, max: 600, step: 10 },

  { path: "safety.onFlag", kind: "choice", options: ["replace", "drop"] },
  { path: "safety.splitAfter", kind: "number", min: 0, max: 10, step: 1 },
  { path: "safety.suspendAfter", kind: "number", min: 0, max: 20, step: 1 },
  { path: "safety.suspendHours", kind: "number", min: 1, max: 720, step: 1 },
  { path: "safety.whenUnchecked", kind: "choice", options: ["hold", "deliver"] },
  { path: "safety.allowUnfiltered", kind: "switch" },
  { path: "safety.screenUnfiltered", kind: "switch" },
  { path: "safety.contacts", kind: "choice", options: ["strip", "allow"] },

  { path: "tables.groupSeats", kind: "number", min: 3, max: 6, step: 1 },
  { path: "tables.heidiAfterSeconds", kind: "number", min: 0, max: 300, step: 5 },
  { path: "tables.idleMinutes", kind: "number", min: 10, max: 720, step: 10 },

  { path: "unlock.starterScenes", kind: "number", min: 1, max: 20, step: 1 },
  { path: "unlock.ownTopicAt", kind: "number", min: 0, max: 20, step: 1 },
  { path: "unlock.groupAt", kind: "number", min: 0, max: 20, step: 1 },
  { path: "unlock.messagesBase", kind: "number", min: 10, max: 1000, step: 10 },
  { path: "unlock.messagesPerScene", kind: "number", min: 0, max: 200, step: 5 },
  { path: "unlock.messagesMax", kind: "number", min: 10, max: 5000, step: 10 },
  { path: "unlock.paidFactor", kind: "number", min: 1, max: 10, step: 1 },

  { path: "game.goal", kind: "number", min: 4, max: 200, step: 1 },
  { path: "game.pointsOwn", kind: "number", min: 0, max: 20, step: 1 },
  { path: "game.pointsHelped", kind: "number", min: 0, max: 20, step: 1 },
  { path: "game.goalBonus", kind: "number", min: 0, max: 100, step: 1 },
];

export type RuleValue = string | number | boolean;

function split(path: string): [string, string] {
  const [group, key] = path.split(".");
  return [group ?? "", key ?? ""];
}

/** A rule's value in a rulebook. */
export function ruleAt(book: Rulebook, path: string): RuleValue {
  const [group, key] = split(path);
  return (book as unknown as Record<string, Record<string, RuleValue>>)[group]![key]!;
}

/** The value if it is one the field allows, else null. A number is rounded onto the field's steps. */
export function validRule(field: RuleField, value: unknown): RuleValue | null {
  switch (field.kind) {
    case "choice":
      return typeof value === "string" && field.options.includes(value) ? value : null;
    case "switch":
      return typeof value === "boolean" ? value : null;
    case "number": {
      if (typeof value !== "number" || !Number.isFinite(value)) return null;
      const stepped = Math.round(value / field.step) * field.step;
      return stepped >= field.min && stepped <= field.max ? stepped : null;
    }
  }
}

function copy(book: Rulebook): Rulebook {
  return {
    dialect: { ...book.dialect },
    safety: { ...book.safety },
    tables: { ...book.tables },
    unlock: { ...book.unlock },
    game: { ...book.game },
  };
}

/** The rulebook with one rule changed, or null when the path or the value is not one a field allows. */
export function withRule(book: Rulebook, path: string, value: unknown): Rulebook | null {
  const field = RULE_FIELDS.find((f) => f.path === path);
  const valid = field ? validRule(field, value) : null;
  if (!field || valid === null) return null;
  const out = copy(book);
  const [group, key] = split(path);
  (out as unknown as Record<string, Record<string, RuleValue>>)[group]![key] = valid;
  return out;
}

/**
 * A stored rulebook, read: every value a field allows is kept, everything
 * else is the default. Never throws, whatever the row holds.
 */
export function parseRulebook(raw: unknown): Rulebook {
  let book = copy(DEFAULT_RULEBOOK);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return book;
  for (const field of RULE_FIELDS) {
    const [group, key] = split(field.path);
    const part = (raw as Record<string, unknown>)[group];
    if (!part || typeof part !== "object" || Array.isArray(part)) continue;
    book = withRule(book, field.path, (part as Record<string, unknown>)[key]) ?? book;
  }
  return book;
}

/** The rules that differ from the defaults, as `path → value`: what the editor marks as changed. */
export function changedRules(book: Rulebook): Record<string, RuleValue> {
  const out: Record<string, RuleValue> = {};
  for (const field of RULE_FIELDS) {
    const value = ruleAt(book, field.path);
    if (value !== ruleAt(DEFAULT_RULEBOOK, field.path)) out[field.path] = value;
  }
  return out;
}
