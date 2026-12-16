import { sender } from "../../../lib/auth/sender.ts";
import { dbConfigured } from "../../../lib/db/index.ts";
import { schemaProblems, type SchemaProblem } from "../../../lib/db/usable.ts";
import { openRouterKeyStatus } from "../../../lib/domain/model/openrouter-key.ts";
import { turnOutcomes } from "../../../lib/domain/model/stats.ts";
import { ownerConfigured } from "../../../lib/domain/owner/gate.ts";
import { memorySnapshot } from "../../../lib/server/memory.ts";
import { bearerMatches } from "../../../lib/http/bearer.ts";

export const dynamic = "force-dynamic";

/**
 * Liveness for the box watchdog and the deploy check: process up, which build
 * — and whether this build can actually use its own database.
 *
 * The schema half is here because `lib/db/usable.ts` has always SAID it runs
 * on every deploy via this endpoint, and it did not: nothing outside the test
 * suite called it. A check that exists, is correct, and is wired to nothing
 * catches exactly as many outages as no check at all, and the failure it
 * catches is invisible by construction — migrations run as `postgres`, so a
 * new table is owned by `postgres`, the app's own role is granted nothing on
 * it, and every query against it fails with "permission denied" while the
 * process, the connection and `select 1` all stay perfectly healthy. CI cannot
 * see it either, because in CI the test user owns everything.
 *
 * **It still answers 200.** The process is alive and a restart cannot fix a
 * missing GRANT, so reporting 503 would only teach the watchdog to restart a
 * healthy process forever while the actual problem sat in the database. The
 * answer goes in the body, where an operator and a deploy log can read it.
 *
 * Computed ONCE per process. A grant changes when a migration runs, a
 * migration runs during a deploy, and a deploy starts a new process — so once
 * per process is precisely the right frequency, and the watchdog's polling
 * costs one cached value rather than a catalogue query every few seconds.
 */

type Schema =
  | { state: "ok" }
  /** No DATABASE_URL: a valid way to run Heidi, with groups and chat history off. */
  | { state: "unconfigured" }
  | { state: "unreachable" }
  | { state: "unusable"; problems: SchemaProblem[] };

let cached: Promise<Schema> | null = null;

function checkSchema(): Promise<Schema> {
  cached ??= (async (): Promise<Schema> => {
    if (!dbConfigured()) return { state: "unconfigured" };
    try {
      const problems = await schemaProblems();
      return problems.length === 0 ? { state: "ok" } : { state: "unusable", problems };
    } catch {
      // Deliberately not memoised as a permanent verdict: a database that was
      // down while the process started should be re-checked, or one blip
      // brands this build broken until the next deploy.
      cached = null;
      return { state: "unreachable" };
    }
  })();
  return cached;
}

/**
 * Whether the OpenRouter key counts as free tier — a word, never a figure.
 *
 * Measured 2026-11-26: every OpenRouter link was refused with a DAILY limit,
 * the shape of an account that never bought credit (50 free-model requests a
 * day), while the owner said the account holds $10. `/owner/models` answers
 * it in full, but only for an account the server recognises as the owner;
 * this answers the one bit needed, for anybody, with no amount and no key.
 *
 * Asked at most every ten minutes, and never allowed to slow this endpoint:
 * a watchdog reads it, so OpenRouter gets three seconds and then "unknown".
 */
type OpenRouterWord = "unset" | "free-tier" | "credit" | "unknown";
let openRouter: { at: number; word: Promise<OpenRouterWord> } | null = null;
const TEN_MINUTES = 10 * 60 * 1000;

function openRouterWord(): Promise<OpenRouterWord> {
  if (!openRouter || Date.now() - openRouter.at > TEN_MINUTES) {
    openRouter = {
      at: Date.now(),
      word: openRouterKeyStatus().then((s) =>
        s.state === "unset" ? "unset" : s.state === "ok" && s.freeTier !== null ? (s.freeTier ? "free-tier" : "credit") : "unknown",
      ),
    };
  }
  const timeout = new Promise<OpenRouterWord>((resolve) => setTimeout(() => resolve("unknown"), 3000));
  return Promise.race([openRouter.word, timeout]);
}

/**
 * WHO SEES WHAT. Anybody: `ok`, `commit` and the schema's one-word `state` —
 * what the deploy smoke (`scripts/smoke.sh`), the box's deploy check and the
 * fleet's uptime sweep read. The detail (the schema's problems, the mail
 * sender and its domains, the AI and owner words, memory) only with
 * `Authorization: Bearer $HEALTH_TOKEN`: until 2026-12-16 it went to anybody,
 * and it named the sending domains of other ventures on the same mail key.
 * Without HEALTH_TOKEN set, nobody gets the detail.
 */
export async function GET(request?: Request) {
  const schema = await checkSchema();
  const commit = process.env.COMMIT_SHA ?? "unknown";
  if (!bearerMatches(request?.headers.get("authorization"), process.env.HEALTH_TOKEN)) {
    return Response.json({ ok: true, commit, schema: { state: schema.state } }, { headers: { "cache-control": "no-store" } });
  }
  return Response.json({
    ok: true,
    commit,
    schema,
    // Which From line account mail carries and why: Heidi's own domain when
    // the mail service has verified one for this deployment's key, otherwise
    // the fleet's shared sender. See `lib/auth/sender.ts`.
    mail: await sender.report(),
    // Why answers fail, and why /owner pages 404, in two words: whether the
    // OpenRouter key is a free-tier one, and whether an owner is named
    // (OWNER_EMAILS or OWNER_ACTOR_IDS; who, never).
    // `turns`: readers answered and readers shown the error, since this
    // process started. Counts only; the chat's reliability as a number.
    ai: { openrouter: await openRouterWord(), turns: turnOutcomes() },
    owner: { configured: ownerConfigured() },
    // RSS, heap and native (`external`) memory in MB, and uptime in minutes.
    // A heap that stays flat while RSS climbs is native growth (sharp), the
    // shape of the freeze of 2026-12-05. See `lib/server/memory.ts`.
    memory: memorySnapshot(),
  }, { headers: { "cache-control": "no-store" } });
}
