import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { LinkFailure, TurnUnanswered, setUsageSink, type Link } from "@bitbaum/ai-kit";
import { APP, askModel } from "./ask.ts";
import { turnMemory } from "./turn-memory.ts";

/**
 * THE ONE DOOR (`ask.ts`): what a call through it says, what it shares with
 * the chat, what it must not do to the chat, and that nothing asks a model
 * around it.
 */
const ENV = { GROQ_API_KEY: "test-not-a-key", AI_USAGE_DIR: "off" };
const groq = { id: "groq", baseUrl: "https://groq.invalid/v1", keyEnv: "GROQ_API_KEY", models: ["best", "next"] };
const best = { provider: groq, model: "best" } as Link;
const next = { provider: groq, model: "next" } as Link;
const QUESTION = [{ role: "user" as const, content: "hoi" }];

const answer = (text: string) => new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), { status: 200 });
const refusal = () => new Response("Rate limit reached on tokens per minute (TPM): Limit 8000, Used 7900, Requested 400. Please try again in 30s", { status: 429 });
/** A vendor that answers per model, and remembers which models were asked. */
function vendor(table: Record<string, () => Response>) {
  const asked: string[] = [];
  const fetchImpl = (async (_url: unknown, init?: { body?: unknown }) => {
    const model = (JSON.parse(String(init?.body)) as { model: string }).model;
    asked.push(model);
    return table[model]!();
  }) as typeof fetch;
  return { asked, fetchImpl };
}

beforeEach(() => turnMemory.reset());
afterEach(() => setUsageSink(null));

test("every call is written down as Heidi's, with what it was for and whether somebody waited", async () => {
  const seen: { app?: string; feature?: string; background?: boolean; outcome: string }[] = [];
  setUsageSink((event) => seen.push(event));
  const { fetchImpl } = vendor({ best: () => answer("guet") });
  const call = { chain: [best], env: ENV, messages: QUESTION, fetchImpl };
  await askModel({ ...call, feature: "coach", priority: "waiting" });
  await askModel({ ...call, feature: "retell", priority: "background" });
  assert.deepEqual(
    seen.map((e) => [e.app, e.feature, e.background ?? false, e.outcome]),
    [
      [APP, "coach", false, "served"],
      [APP, "retell", true, "served"],
    ],
  );
});

test("a model that refused a button is out for the chat too, and the next call does not ask it again", async () => {
  const { asked, fetchImpl } = vendor({ best: refusal, next: () => answer("vom nächschte") });
  const call = { feature: "coach", priority: "waiting" as const, chain: [best, next], env: ENV, messages: QUESTION, fetchImpl };
  const first = await askModel(call);
  assert.equal(first.text, "vom nächschte");
  // The chat plans on this memory (`link-health.ts`), so it knows without asking.
  assert.ok(turnMemory.cooldown.cooling().some((c) => c.link === "groq/best"));
  await askModel(call);
  assert.deepEqual(asked, ["best", "next", "next"]);
});

test("an empty answer to a short check does not take the model away from the chat", async () => {
  const { fetchImpl } = vendor({ best: () => answer(""), next: () => answer("vom nächschte") });
  const out = await askModel({ feature: "table", priority: "waiting", chain: [best, next], env: ENV, maxTokens: 40, messages: QUESTION, fetchImpl });
  assert.equal(out.text, "vom nächschte");
  assert.deepEqual(out.skipped.map((s) => [s.link.model, s.kind]), [["best", "empty"]]);
  assert.equal(turnMemory.benchedUntil(best), 0, "the chat would sit this model out for ten minutes");
});

test("a job nobody waits for steps back while every model is at its limit, and asks nobody; a person is still tried", async () => {
  const busy = (link: Link) => new LinkFailure(link, "429 try again", { status: 429, kind: "capacity", retryAfter: 60 });
  turnMemory.failed(best, busy(best));
  turnMemory.failed(next, busy(next));
  const { asked, fetchImpl } = vendor({ best: () => answer("guet"), next: () => answer("guet") });
  const call = { feature: "retell", chain: [best, next], env: ENV, messages: QUESTION, fetchImpl };

  const job = await askModel({ ...call, priority: "background" }).catch((error: unknown) => error);
  assert.ok(job instanceof TurnUnanswered);
  assert.equal(job.reason, "deferred");
  assert.deepEqual(asked, []);

  await askModel({ ...call, priority: "waiting" });
  assert.equal(asked.length, 1);
});

/**
 * NOTHING ASKS A MODEL AROUND THE DOOR. A file that imports `complete` or
 * `completeStream` says none of the three things, and one that imports
 * ai-kit's `ask` by itself chooses its own name and memory. The chat turn is
 * the one exception, and why is written in `ask.ts`.
 */
const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const TURN = "lib/domain/chat/respond.ts";
const DOOR = "lib/domain/model/ask.ts";

function sources(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return name === "node_modules" ? [] : sources(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

/** The names a source imports from ai-kit, under the names ai-kit gives them. */
function fromKit(source: string): Set<string> {
  const names = new Set<string>();
  for (const [, list] of source.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["']@bitbaum\/ai-kit["']/g)) {
    for (const part of list!.split(",")) {
      const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]!.trim();
      if (name) names.add(name);
    }
  }
  return names;
}

/**
 * A way to reach ai-kit that hides the names it takes: a namespace, a dynamic
 * import, a re-export. No source does that today, and one that did would walk
 * past the check of names.
 */
const HIDES_NAMES = /import\s*\*\s*as\s+\w+\s+from\s*["']@bitbaum\/ai-kit["']|import\(\s*["']@bitbaum\/ai-kit["']\s*\)|export\s*(?:\*|\{[^}]*\})\s*from\s*["']@bitbaum\/ai-kit["']/;

/** Every source that ships or runs by hand: the folders with code, and the files beside them. */
function everySource(): string[] {
  const beside = readdirSync(ROOT).filter((name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)).map((name) => join(ROOT, name));
  return [...["app", "content", "lib", "scripts"].flatMap((top) => sources(join(ROOT, top))), ...beside];
}

test("no file asks a model around the door: only the chat turn walks the chain itself", () => {
  const all = everySource();
  assert.ok(all.length > 1000, "the search found the sources");
  const around: string[] = [];
  for (const path of all) {
    const file = relative(ROOT, path);
    const source = readFileSync(path, "utf8");
    const names = fromKit(source);
    if (file !== TURN && (names.has("complete") || names.has("completeStream"))) around.push(`${file} asks through complete()`);
    if (file !== DOOR && names.has("ask")) around.push(`${file} imports ai-kit's ask() by itself`);
    if (HIDES_NAMES.test(source)) around.push(`${file} reaches ai-kit without naming what it takes`);
  }
  assert.deepEqual(around, []);
  // And the two that may: the door asks through ai-kit's ask(), the chat turn through complete() and completeStream().
  assert.deepEqual([...fromKit(readFileSync(join(ROOT, DOOR), "utf8"))].filter((name) => name === "ask"), ["ask"]);
  const turn = fromKit(readFileSync(join(ROOT, TURN), "utf8"));
  assert.ok(turn.has("complete") && turn.has("completeStream"));
});

test("the check knows such an import when it sees one", () => {
  for (const hidden of ['import * as kit from "@bitbaum/ai-kit";', 'const kit = await import("@bitbaum/ai-kit");', 'export { complete } from "@bitbaum/ai-kit";', 'export * from "@bitbaum/ai-kit";']) assert.match(hidden, HIDES_NAMES, hidden);
  // Another entry of the package is another thing: the chat's stream helpers, the list of vendors.
  assert.doesNotMatch('import { sseResponse } from "@bitbaum/ai-kit/sse";', HIDES_NAMES);
  assert.deepEqual([...fromKit('import { BYOK_VENDORS } from "@bitbaum/ai-kit/byok";')], []);
  assert.deepEqual([...fromKit('import { complete as kitComplete, type Link } from "@bitbaum/ai-kit";')], ["complete", "Link"]);
  assert.deepEqual([...fromKit('import {\n  freeChain,\n  completeStream,\n} from "@bitbaum/ai-kit";')], ["freeChain", "completeStream"]);
  assert.deepEqual([...fromKit('import type { QuotaReading } from "@bitbaum/ai-kit";\nimport { askModel } from "./ask.ts";')], ["QuotaReading"]);
});
