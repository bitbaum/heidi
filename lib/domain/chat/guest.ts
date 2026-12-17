import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { emitUsage, setUsageSink, type UsageEvent } from "@bitbaum/ai-kit";
import type { Run } from "../../db/run.ts";
import { sweepDue } from "../limit-counter.ts";

/**
 * THE GUEST TEASER: a visitor without an account gets a reply, then exactly
 * one more, and then the chat asks them to make a free account, which keeps
 * the conversation (`app/[locale]/_components/chat/guest-prompt.tsx`).
 *
 * WHY A COUNT PER GUEST AND NOT PER ADDRESS. The anonymous allowance used to
 * be the daily one, counted in memory per address: a hundred free questions
 * for anybody, and nothing anybody could count afterwards. The owner wants
 * sign-ups; a guest who has seen two real answers knows what Heidi is for.
 * So each browser gets an id of its own (the `heidi_guest` cookie, random,
 * nothing else in it) and its turns and tokens are kept in `guest_usage`:
 * how many guests there are, how many came back for the second answer, and
 * what their answers cost, can be read from one table.
 *
 * A cookie can be cleared, so the address keeps a backstop
 * (`guestPerAddress` in `limits.ts`), set high enough for a class or a care
 * home behind one address.
 *
 * WHAT IS STORED: the random id, two timestamps and four numbers. No text,
 * no address, no account. The id is not linked to the account made later.
 * A row that never brought an answer is deleted when its turn is given back,
 * and a row nobody has used for a year (the cookie's life) is swept.
 */

/** The cookie that names a guest's browser. HttpOnly: no script on the page needs it. */
export const GUEST_COOKIE = "heidi_guest";
/** A year: a guest who comes back in March is still the guest who used two answers in December. */
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
/** The header that tells the client how many guest answers are left after this one. */
export const GUEST_LEFT_HEADER = "x-heidi-guest-left";

/**
 * Answers a guest gets before the sign-up prompt. `HEIDI_GUEST_TURNS`
 * overrides it; 0 switches the teaser off (guests then have the daily
 * allowance, as before).
 */
export const GUEST_TURNS_DEFAULT = 2;

export function guestTurns(env: Record<string, string | undefined> = process.env): number {
  const raw = env.HEIDI_GUEST_TURNS;
  if (raw === undefined || raw.trim() === "") return GUEST_TURNS_DEFAULT;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= 1000 ? n : GUEST_TURNS_DEFAULT;
}

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The guest id in the request's cookies, or null. Anything that is not a UUID is ignored, not trusted. */
export function readGuestId(request: Request): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  for (const part of cookie.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === GUEST_COOKIE) {
      const value = rest.join("=").trim().toLowerCase();
      return ID.test(value) ? value : null;
    }
  }
  return null;
}

/** The `Set-Cookie` value for a new guest id. `Secure` only on https, so a local run can keep it. */
export function guestCookie(id: string, secure: boolean): string {
  return `${GUEST_COOKIE}=${id}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export type GuestTokens = { calls: number; input: number; output: number };

/** Where guest turns are counted. Postgres in the app; a map in a test or without a database. */
export type GuestStore = {
  /** Take one turn if fewer than `cap` were taken. Returns the turns taken after this one, or null when full. */
  take(id: string, cap: number): Promise<number | null>;
  /** Give back a turn that brought no answer; a guest left with no answer at all leaves no row. */
  refund(id: string): Promise<void>;
  /** Add what an answered turn's model calls used. */
  spend(id: string, tokens: GuestTokens): Promise<void>;
};

/**
 * ONE STATEMENT, so two requests at once cannot both take the last turn: the
 * insert makes the row on a first visit, the conditional update takes the
 * row lock, and a full row returns nothing.
 */
const TAKE = `
  insert into guest_usage (guest_id, turns) values ($1, 1)
  on conflict (guest_id) do update set turns = guest_usage.turns + 1, last_at = now()
    where guest_usage.turns < $2
  returning turns`;

/** As long as the cookie lives: after that the browser has a new id and the old row counts nobody. */
export const GUEST_KEEP_DAYS = 365;
const swept = { last: 0 };

export function postgresGuestStore(run: Run, now: () => number = Date.now): GuestStore {
  return {
    async take(id, cap) {
      if (cap <= 0) return null;
      if (sweepDue(swept, now())) void run(`delete from guest_usage where last_at < now() - make_interval(days => $1)`, [GUEST_KEEP_DAYS]).catch(() => undefined);
      const [row] = await run(TAKE, [id, cap]);
      return row ? Number(row.turns) : null;
    },
    async refund(id) {
      // The row goes when this was its only turn and nothing was ever answered on it; else one turn comes back.
      const gone = await run(`delete from guest_usage where guest_id = $1 and turns <= 1 and calls = 0 returning guest_id`, [id]);
      if (gone.length === 0) await run(`update guest_usage set turns = greatest(turns - 1, 0) where guest_id = $1`, [id]);
    },
    async spend(id, t) {
      await run(
        `update guest_usage set calls = calls + $2, input_tokens = input_tokens + $3, output_tokens = output_tokens + $4, last_at = now() where guest_id = $1`,
        [id, t.calls, t.input, t.output],
      );
    },
  };
}

/** For a test, and for a deployment without a database (counted until the process restarts). */
export function memoryGuestStore(): GuestStore & { rows: Map<string, { turns: number } & GuestTokens> } {
  const rows = new Map<string, { turns: number } & GuestTokens>();
  return {
    rows,
    async take(id, cap) {
      const row = rows.get(id) ?? { turns: 0, calls: 0, input: 0, output: 0 };
      if (row.turns >= cap) return null;
      row.turns += 1;
      rows.set(id, row);
      return row.turns;
    },
    async refund(id) {
      const row = rows.get(id);
      if (!row) return;
      row.turns = Math.max(0, row.turns - 1);
      if (row.turns === 0 && row.calls === 0) rows.delete(id);
    },
    async spend(id, t) {
      const row = rows.get(id);
      if (!row) return;
      row.calls += t.calls;
      row.input += t.input;
      row.output += t.output;
    },
  };
}

/*
 * COUNTING TOKENS WITHOUT TOUCHING THE CHAIN. `@bitbaum/ai-kit` reports every
 * finished call to one sink; the franc meter (`spend/gate.ts`) already
 * listens there. This adds a second listener the same way: it counts the
 * call into the guest turn it ran inside (an `AsyncLocalStorage` scope) and
 * passes the event on to whoever listened before. Order does not matter:
 * each sink hands the event to the one it replaced.
 */
const scope = new AsyncLocalStorage<GuestTokens>();
const INSTALLED = Symbol.for("heidi.guest.sink");
const shared = globalThis as { [INSTALLED]?: boolean };

function install() {
  if (shared[INSTALLED]) return;
  shared[INSTALLED] = true;
  const sink = (event: UsageEvent) => {
    const open = scope.getStore();
    if (open && event.outcome === "served") countInto(open, event);
    setUsageSink(previous);
    try {
      emitUsage(event);
    } finally {
      setUsageSink(sink);
    }
  };
  const previous = setUsageSink(sink);
}

function countInto(open: GuestTokens, event: Pick<UsageEvent, "inputTokens" | "outputTokens">) {
  open.calls += 1;
  open.input += typeof event.inputTokens === "number" ? event.inputTokens : 0;
  open.output += typeof event.outputTokens === "number" ? event.outputTokens : 0;
}

/** Run a guest's turn and count the tokens its model calls used. */
export async function countingTokens<T>(work: () => Promise<T>): Promise<{ result: T; tokens: GuestTokens }> {
  install();
  const tokens: GuestTokens = { calls: 0, input: 0, output: 0 };
  const result = await scope.run(tokens, work);
  return { result, tokens };
}

/** For a test: count a call into the guest turn it runs in, as the sink does. */
export function recordGuestCallForTest(event: Pick<UsageEvent, "inputTokens" | "outputTokens">): void {
  const open = scope.getStore();
  if (open) countInto(open, event);
}

export type GuestTurn =
  /** Not a guest turn at all: signed in, or their own key, or the teaser is off. */
  | { kind: "none" }
  /** No turns left: the client shows the sign-up prompt. */
  | { kind: "full" }
  | { kind: "taken"; id: string; fresh: boolean; left: number };

/**
 * Take a guest turn for this request. A request with no valid cookie is a
 * new guest and gets an id (`fresh`), which the response must set.
 * A store that cannot be reached lets the turn through: the address
 * backstop still holds, and a guest is never refused for our outage.
 *
 * `admit` is the address backstop (`guestPerAddress`). A NEW guest asks it
 * before anything is written: a script that sends no cookie used to add a
 * row per request, refused or not. A KNOWN guest asks it after their own
 * count, so somebody whose two answers are used up and who keeps pressing
 * Send does not use up the address that a class shares.
 */
export async function takeGuestTurn(
  request: Request,
  store: GuestStore,
  opts: { signedIn: boolean; ownKey: boolean; cap?: number; newId?: () => string; admit?: () => Promise<boolean> },
): Promise<GuestTurn> {
  const cap = opts.cap ?? guestTurns();
  if (opts.signedIn || opts.ownKey || cap === 0) return { kind: "none" };
  const admit = opts.admit ?? (async () => true);
  const existing = readGuestId(request);
  if (!existing && !(await admit())) return { kind: "full" };
  const id = existing ?? (opts.newId ?? randomUUID)();
  let taken: number | null;
  try {
    taken = await store.take(id, cap);
  } catch (error) {
    console.error("[heidi/guest] the guest counter could not be reached; letting the turn through", (error as Error).name);
    return { kind: "taken", id, fresh: !existing, left: 0 };
  }
  if (taken === null) return { kind: "full" };
  if (existing && !(await admit())) {
    await store.refund(id).catch(() => undefined);
    return { kind: "full" };
  }
  return { kind: "taken", id, fresh: !existing, left: Math.max(0, cap - taken) };
}

/** The refusal when a guest's answers are used up. Its own header value, so the client shows the sign-up prompt and not an error. */
export function guestLimitReached(): Response {
  return Response.json(
    { error: "Make a free account to keep asking.", limit: "guest", operator: false },
    { status: 429, headers: { "x-heidi-limit": "guest", [GUEST_LEFT_HEADER]: "0" } },
  );
}

/** Put the guest's id (when new) and what is left on a response. */
export function withGuest(response: Response, turn: GuestTurn, secure: boolean): Response {
  if (turn.kind !== "taken") return response;
  response.headers.set(GUEST_LEFT_HEADER, String(turn.left));
  if (turn.fresh) response.headers.append("set-cookie", guestCookie(turn.id, secure));
  return response;
}
