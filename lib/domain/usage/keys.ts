/**
 * What may be counted: a closed vocabulary, checked on the server.
 *
 * The counter takes a KEY from a browser, so the key is the whole attack
 * surface: anything a client could put in it would be stored and shown to
 * the owner. So a key is never free text. It is built here from parts that
 * are each checked against what the product actually has — a scene that
 * exists, a part number, a question id of the pack, one of three outcomes —
 * and anything else is refused. A refused key is not an error to anybody:
 * the answer is the same 204, and nothing is written.
 *
 * WHAT THE KEYS SAY, in full (the privacy page says the same in words):
 *
 *   run:start:<scene>:<part>      a guided run of a situation was started
 *   run:end:<scene>:<part>        …and finished
 *   sit:start:<scope>             a practice sitting was started (all / scene / topic / other)
 *   sit:end:<scope>               …and finished
 *   step:<question id>:<outcome>  a question was answered right, wrong, or skipped
 *   own:open | own:right | own:wrong   «Selber bauen» in the chat
 *   effort:write                  a turn was written rather than tapped
 *
 * Nothing in a key is about a person. Pure: no clock, no database.
 */
export type Known = {
  /** Scene ids, each with how many parts it has. */
  scenes: ReadonlyMap<string, number>;
  /** Every question id of the pack. */
  items: ReadonlySet<string>;
  /** The sector page ids (`lib/config/sectors.ts`), for `go:org:<sector>`. */
  sectors: ReadonlySet<string>;
};

/**
 * THE PATH A VISITOR TAKES, counted as steps with nothing about the visitor
 * (`go:<step>`): the home page was opened, the chat was tried, it answered,
 * the visitor asked again; an organisation page was read, a pilot asked for;
 * a team invite was opened. Totals only, like every key here — they say how
 * many got from one step to the next, which is the number a launch is judged
 * by, and nothing about who.
 *
 * The steps from the plans page to a payment are not here: they are funnel
 * steps (`metrics/funnel.ts`, `funnel_counts`), counted with the course and
 * the audience, which a key here cannot carry.
 */
export const GO = ["home:view", "home:shared", "home:try", "home:answer", "home:more", "org:hub", "org:demo", "org:pilot", "join:view", "review:open", "word:view"] as const;

export const OUTCOMES = ["right", "wrong", "skipped"] as const;
export const SCOPES = ["all", "scene", "topic", "other"] as const;
const FIXED = new Set(["own:open", "own:right", "own:wrong", "effort:write"]);

/** Longer than any real key; a body past this is not ours. */
export const MAX_KEY = 160;

export function usageKey(raw: unknown, known: Known): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_KEY) return null;
  if (FIXED.has(raw)) return raw;
  if (raw.startsWith("go:")) {
    const step = raw.slice(3);
    if ((GO as readonly string[]).includes(step)) return raw;
    return step.startsWith("org:") && known.sectors.has(step.slice(4)) ? raw : null;
  }
  const parts = raw.split(":");
  const [kind, verb] = parts;
  if (kind === "run" && (verb === "start" || verb === "end") && parts.length === 4) {
    const count = known.scenes.get(parts[2]!);
    const part = Number(parts[3]);
    return count !== undefined && Number.isInteger(part) && part >= 0 && part < Math.max(count, 1) && String(part) === parts[3] ? raw : null;
  }
  if (kind === "sit" && (verb === "start" || verb === "end") && parts.length === 3) {
    return (SCOPES as readonly string[]).includes(parts[2]!) ? raw : null;
  }
  if (kind === "step" && parts.length >= 3) {
    const outcome = parts.at(-1)!;
    const id = parts.slice(1, -1).join(":");
    return (OUTCOMES as readonly string[]).includes(outcome) && known.items.has(id) ? raw : null;
  }
  return null;
}
