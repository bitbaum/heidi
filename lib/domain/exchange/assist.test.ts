import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { used } from "../usage-meter.ts";
import { dayOf } from "../stammtisch/unlock.ts";
import { assist, fixPrompt, replyPrompt, writingCap, type AssistDeps } from "./assist.ts";
import type { Complete } from "../stammtisch/mediate.ts";
import type { ToneVerdict } from "./tone.ts";

/**
 * The two writing buttons: they run only when tapped (a call to `assist`,
 * which nothing else makes), on the free chain, one unit of the daily meter
 * each, and what comes back meets the dialect gate or is dropped.
 */
describe("help writing (the AI buttons)", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  const NOW = Date.UTC(2026, 11, 6, 12);
  const calls: string[] = [];
  let answer = "Ich gang hüt go poschte.";
  const complete: Complete = async (args) => {
    calls.push(String(args.messages[0]?.content ?? ""));
    return { text: answer };
  };
  const chain = { chain: [{ provider: { paid: false } }] as unknown as AssistDeps["chain"]["chain"], env: {}, own: false };
  const deps = (cap = 2): AssistDeps => ({ run, pack: VARIETY, chain, cap, complete });

  test("a tap on «fix» sends the draft once and counts one unit", async () => {
    calls.length = 0;
    const r = await assist(deps(), "writer-1", { mode: "fix", draft: "Ich gehe heute einkaufen." }, NOW);
    assert.deepEqual(r, { ok: true, text: "Ich gang hüt go poschte.", left: 1 });
    assert.equal(calls.length, 1);
    assert.ok(calls[0]!.includes("Ich gehe heute einkaufen."));
    assert.equal(await used(run, "writer-1", "writing-assists", dayOf(NOW)), 1);
  });

  test("the cap is the cap: past it nothing is sent to a model", async () => {
    await assist(deps(), "writer-2", { mode: "fix", draft: "Hallo" }, NOW);
    await assist(deps(), "writer-2", { mode: "fix", draft: "Hallo" }, NOW);
    calls.length = 0;
    assert.deepEqual(await assist(deps(), "writer-2", { mode: "fix", draft: "Hallo" }, NOW), { ok: false, error: "spent" });
    assert.equal(calls.length, 0);
  });

  test("an answer that fails the dialect gate is dropped, and the tap is given back", async () => {
    answer = "Ich gehe heute nicht, weil ich keine Zeit habe und das Wetter schlecht ist.";
    const r = await assist(deps(), "writer-3", { mode: "fix", draft: "Ich gehe heute nicht." }, NOW);
    answer = "Ich gang hüt go poschte.";
    assert.deepEqual(r, { ok: false, error: "unchecked" });
    assert.equal(await used(run, "writer-3", "writing-assists", dayOf(NOW)), 0);
  });

  test("«suggest a reply» needs this conversation's lines, and nothing is asked without them", async () => {
    calls.length = 0;
    assert.deepEqual(await assist(deps(), "writer-4", { mode: "reply", context: [] }, NOW), { ok: false, error: "context" });
    assert.equal(calls.length, 0);
    const r = await assist(deps(), "writer-4", { mode: "reply", context: [{ mine: false, text: "Was machsch hüt?" }] }, NOW);
    assert.ok(r.ok);
    assert.ok(calls[0]!.includes("Partner: Was machsch hüt?"));
  });

  describe("what Heidi writes is read by the tone gate before it reaches the box", () => {
    const seen: string[] = [];
    const gated = (verdict: ToneVerdict | Error): AssistDeps => ({
      ...deps(5),
      tone: async (_run, _actor, text, _now, context) => {
        seen.push(`${context.conversation}:${text}`);
        if (verdict instanceof Error) throw verdict;
        return verdict;
      },
    });
    const RUDE_FIX = "Dis Dütsch isch nüt wert, hör doch uf.";

    test("«fix» of a rude draft comes back as the kind version in the variety, never the rude one", async () => {
      seen.length = 0;
      answer = RUDE_FIX;
      const r = await assist(gated({ status: "nicer", options: [{ text: "Ich gang hüt go poschte.", ticket: "" }] }), "kind-1", { mode: "fix", draft: "Dein Deutsch ist nutzlos, hör einfach auf." }, NOW);
      answer = "Ich gang hüt go poschte.";
      assert.deepEqual(r, { ok: true, text: "Ich gang hüt go poschte.", left: 4 });
      assert.equal(seen.length, 1, "the gate read what the model wrote, once");
      assert.ok(seen[0]!.startsWith("assist:"));
    });

    test("a kind version that is not the variety, a gate that holds or throws: nothing reaches the box, and the tap is given back", async () => {
      answer = RUDE_FIX;
      for (const verdict of [
        { status: "nicer", options: [{ text: "Ich gehe heute nicht, weil ich keine Zeit habe und das Wetter schlecht ist.", ticket: "" }] },
        { status: "nicer", options: [] },
        { status: "held", code: "unchecked" },
        { status: "held", code: "cap" },
        new Error("gate down"),
      ] as (ToneVerdict | Error)[]) {
        assert.deepEqual(await assist(gated(verdict), "kind-2", { mode: "fix", draft: "Dein Deutsch ist nutzlos." }, NOW), { ok: false, error: "unchecked" });
      }
      answer = "Ich gang hüt go poschte.";
      assert.equal(await used(run, "kind-2", "writing-assists", dayOf(NOW)), 0);
    });

    test("«suggest a reply» is read the same way, and a kind line passes untouched", async () => {
      seen.length = 0;
      const r = await assist(gated({ status: "ok" }), "kind-3", { mode: "reply", context: [{ mine: false, text: "Was machsch hüt?" }] }, NOW);
      assert.deepEqual(r, { ok: true, text: "Ich gang hüt go poschte.", left: 4 });
      assert.deepEqual(seen, ["assist:Ich gang hüt go poschte."]);
    });

    test("both prompts ask for a kind line, and the wiring always hands the gate over", () => {
      assert.match(fixPrompt(VARIETY, "x"), /insults, puts down or dismisses[^\n]*kind version/);
      assert.match(replyPrompt(VARIETY, [{ mine: false, text: "x" }]), /Always kind: never an insult, a put-down or a dismissal/);
      const wired = readFileSync(new URL("./wired.ts", import.meta.url), "utf8");
      assert.match(wired.slice(wired.indexOf("export function assistDeps"), wired.indexOf("export function toneRewriter")), /tone: toneGate\(signal, env\)/);
    });
  });

  test("an empty or long draft is refused before the meter", async () => {
    assert.deepEqual(await assist(deps(), "writer-5", { mode: "fix", draft: "  " }, NOW), { ok: false, error: "empty" });
    assert.deepEqual(await assist(deps(), "writer-5", { mode: "fix", draft: "x".repeat(601) }, NOW), { ok: false, error: "too-long" });
    assert.equal(await used(run, "writer-5", "writing-assists", dayOf(NOW)), 0);
  });

  test("the prompts fence the text as data and name the variety by the pack", () => {
    assert.ok(fixPrompt(VARIETY, "Hallo").includes("<<<\nHallo\n>>>"));
    assert.ok(replyPrompt(VARIETY, [{ mine: true, text: "Hoi" }]).includes("Never suggest sharing a phone number"));
    assert.equal(writingCap({}), 20);
    assert.equal(writingCap({ HEIDI_CAP_WRITING_DAILY: "5" }), 5);
  });

  test("the wiring hands in Groq's free chain only, whatever paid fallback or OpenRouter key the deployment has", async () => {
    // (No Grok and no auto-router either: `wired.test.ts`.)
    const { assistDeps } = await import("./wired.ts");
    const env = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key", HEIDI_FALLBACK_MODELS: "vendor/paid-model", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" };
    const wired = assistDeps(undefined, env);
    assert.ok(wired.chain.chain.length > 0);
    assert.ok(wired.chain.chain.every((link) => !link.provider.paid));
    assert.ok(wired.chain.chain.every((link) => link.provider.id === "groq"));
  });

  describe("through the real wiring: both buttons reach Groq or nobody", () => {
    const KEYS = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key" };
    /** Every address asked while `work` runs; each call fails, as a provider that is down would. */
    async function asked(work: () => Promise<void>): Promise<string[]> {
      const real = globalThis.fetch;
      const urls: string[] = [];
      globalThis.fetch = (async (input: Parameters<typeof fetch>[0]) => {
        urls.push(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
        throw new TypeError("no network in a test");
      }) as typeof fetch;
      try {
        await work();
      } finally {
        globalThis.fetch = real;
      }
      return urls;
    }
    const ASKS = [
      { mode: "fix", draft: "Ich gehe heute einkaufen." },
      { mode: "reply", context: [{ mine: false, text: "Hoi, wie gaats?" }] },
    ] as const;

    test("Groq failing: every request went to api.groq.com, the answer is the ordinary «unchecked», the tap is given back", async () => {
      const { assistDeps } = await import("./wired.ts");
      for (const [i, ask] of ASKS.entries()) {
        const who = `groq-down-${i}`;
        const urls = await asked(async () => {
          assert.deepEqual(await assist({ ...assistDeps(undefined, KEYS), run, onError: () => undefined }, who, ask, NOW), { ok: false, error: "unchecked" });
        });
        assert.ok(urls.length > 0, ask.mode);
        for (const url of urls) assert.match(url, /^https:\/\/api\.groq\.com\//, `${ask.mode}: ${url}`);
        assert.equal(await used(run, who, "writing-assists", dayOf(NOW)), 0);
      }
    });

    test("no Groq key: «unchecked» at once, and nobody is asked, with an OpenRouter key sitting there", async () => {
      const { assistDeps } = await import("./wired.ts");
      for (const [i, ask] of ASKS.entries()) {
        const who = `no-groq-${i}`;
        const urls = await asked(async () => {
          assert.deepEqual(await assist({ ...assistDeps(undefined, { OPENROUTER_API_KEY: "test-not-a-key" }), run }, who, ask, NOW), { ok: false, error: "unchecked" });
        });
        assert.deepEqual(urls, [], ask.mode);
        assert.equal(await used(run, who, "writing-assists", dayOf(NOW)), 0);
      }
    });
  });

  test("a model is reached two ways only: the tapped writing route, and the send-time tone rewrite; reading never, and nothing else", () => {
    const root = new URL("../../../", import.meta.url);
    const source = (file: string) => readFileSync(new URL(file, root), "utf8");
    const MODEL = /@bitbaum\/ai-kit|from "\.\.\/model\/|stammtisch\/wired/;

    // Only the wiring imports a model client or a chain; the two features are handed theirs.
    const domain = readdirSync(new URL("lib/domain/exchange/", root)).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));
    assert.deepEqual(domain.filter((f) => MODEL.test(source(`lib/domain/exchange/${f}`).replace(/import type [^;]+;/g, ""))).sort(), ["wired.ts"]);
    // Who imports the wiring, the assist or the tone path, in the whole exchange domain: nobody but these.
    const reaches = (pattern: RegExp) => domain.filter((f) => pattern.test(source(`lib/domain/exchange/${f}`).replace(/import type [^;]+;/g, ""))).sort();
    assert.deepEqual(reaches(/from "\.\/wired\.ts"/), []);
    assert.deepEqual(reaches(/from "\.\/assist\.ts"/), ["wired.ts"]);
    assert.deepEqual(reaches(/from "\.\/tone\.ts"/), ["wired.ts"]);
    // The service, the store, the filter and the tutors call no model themselves: `send` is HANDED a rewriter.
    for (const file of ["service.ts", "store.ts", "contact.ts", "tutors.ts", "moderation.ts", "handle.ts", "match.ts", "erase.ts"]) {
      assert.doesNotMatch(source(`lib/domain/exchange/${file}`).replace(/import type [^;]+;/g, ""), /ai-kit|\.\/assist|\.\/tone|stammtisch\/mediate|wired/, file);
    }
    // In the service, only `send` knows there is such a thing as a rewrite: `read` and every other function do not.
    const service = source("lib/domain/exchange/service.ts");
    const functions = service.split(/\n(?=export async function |async function |export function )/).slice(1);
    const named = (name: string) => functions.find((f) => new RegExp(`^(?:export )?(?:async )?function ${name}\\(`).test(f))!;
    assert.match(named("send"), /opts\.rewrite/);
    for (const f of functions) {
      const name = /function (\w+)/.exec(f)![1]!;
      if (name !== "send") assert.doesNotMatch(f.replace(/\/\*\*[\s\S]*?\*\//g, ""), /rewrite|Rewriter|complete\(/, `${name} must not reach the tone path`);
    }
    assert.doesNotMatch(named("read"), /rewrite/);

    // At the edge: the assist is called by its own route only, the tone rewriter by the route that sends a private message only.
    const routes = readdirSync(new URL("app/api/", root), { recursive: true })
      .map(String)
      .filter((f) => f.endsWith("route.ts"));
    const using = (pattern: RegExp) => routes.filter((f) => pattern.test(source(`app/api/${f}`))).sort();
    assert.deepEqual(using(/exchange\/assist\.ts/), ["stammtisch/assist/route.ts"]);
    assert.deepEqual(using(/exchange\/wired\.ts/), ["stammtisch/assist/route.ts", "stammtisch/exchange/conversations/[id]/route.ts"]);
    assert.deepEqual(using(/toneRewriter/), ["stammtisch/exchange/conversations/[id]/route.ts"]);
    // …and in that route, by POST (a send), never by GET (a read).
    const one = source("app/api/stammtisch/exchange/conversations/[id]/route.ts");
    assert.doesNotMatch(one.slice(one.indexOf("export async function GET"), one.indexOf("export async function POST")), /wired|toneRewriter|rewrite/);
    assert.match(one.slice(one.indexOf("export async function POST")), /rewrite: toneRewriter\(/);
    // No screen calls a model: the buttons post to the one route, on a tap.
    const buttons = source("app/[locale]/_components/stammtisch/assist-buttons.tsx");
    assert.doesNotMatch(buttons, /useEffect|setInterval|setTimeout/);
    assert.equal(buttons.match(/\/api\/stammtisch\/assist/g)?.length, 1);
  });

  test("both buttons are still there, in the conversation and at the table: «fix my …» and «suggest a reply»", () => {
    const root = new URL("../../../", import.meta.url);
    const buttons = readFileSync(new URL("app/[locale]/_components/stammtisch/assist-buttons.tsx", root), "utf8");
    assert.match(buttons, /tap\("fix"\)/);
    assert.match(buttons, /tap\("reply"\)/);
    for (const file of ["app/[locale]/_components/stammtisch/exchange/conversation.tsx", "app/[locale]/_components/stammtisch/table.tsx"]) {
      assert.match(readFileSync(new URL(file, root), "utf8"), /<AssistButtons /, file);
    }
  });
});
