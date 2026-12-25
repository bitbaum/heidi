import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { used } from "../usage-meter.ts";
import { dayOf } from "../stammtisch/unlock.ts";
import { assist, degenerate, fixPrompt, replyPrompt, writingCap, writingMeter, writingNudge, writingUpgrade, WRITING_NUDGE_AT, type AssistDeps } from "./assist.ts";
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

  describe("an answer that is a loop never reaches the box (QA, 23 Dec 2026: 98 characters of «Tüüüü…»)", () => {
    const LOOP = `T${"ü".repeat(97)}`;
    const REPLY = { mode: "reply", context: [{ mine: false, text: "Was machsch hüt?" }] } as const;
    const two = { ...chain, chain: [chain.chain[0], chain.chain[0]] as unknown as AssistDeps["chain"]["chain"] };
    /** Answers in order, and how many links each call was handed. */
    const answering = (...answers: string[]) => {
      const links: number[] = [];
      const complete: Complete = async (args) => {
        links.push(args.chain?.length ?? 0);
        return { text: answers[Math.min(links.length, answers.length) - 1]! };
      };
      return { links, complete };
    };

    test("loops are told from messages", () => {
      for (const bad of [LOOP, "Tüüüüüüüü…", "ha ha ha ha ha ha", "hahahahahaha", "Ja, ja, ja, ja, ja!", "hoi du hoi du hoi du hoi du", "x ".repeat(200)]) assert.equal(degenerate(bad), true, bad.slice(0, 30));
      for (const good of ["Ich gang hüt go poschte.", "Das isch für mich chli schwirig gsi 😅", "Neeei, würkli?!!!", "ha ha ha, das isch guet", "Hoi! Hoi!", "Ja.", "Ich ha hüt vill z tue, aber am Abig gang ich mit de Chind go schwümme. Und du, was machsch du hüt am Abig?"]) assert.equal(degenerate(good), false, good);
      assert.equal(degenerate("Mir gönd hüt am Abig zäme go ässe und nachher no is Kino.", 30), true, "over the length it was given");
    });

    test("a loop, then a sentence: the next link is asked once, and its sentence is the answer, for one unit", async () => {
      const { links, complete } = answering(LOOP, "Ich gang hüt go poschte.");
      assert.deepEqual(await assist({ ...deps(), chain: two, complete }, "loop-1", REPLY, NOW), { ok: true, text: "Ich gang hüt go poschte.", left: 1 });
      assert.deepEqual(links, [2, 1]);
      assert.equal(await used(run, "loop-1", "writing-assists", dayOf(NOW)), 1);
    });

    test("loops from both, or no next link: nothing in the box, the tap is given back, and nobody is asked a third time", async () => {
      const both = answering(LOOP, "ha ha ha ha ha ha", "Ich gang hüt go poschte.");
      assert.deepEqual(await assist({ ...deps(), chain: two, complete: both.complete }, "loop-2", REPLY, NOW), { ok: false, error: "unchecked" });
      assert.deepEqual(both.links, [2, 1]);
      const one = answering(LOOP, "Ich gang hüt go poschte.");
      assert.deepEqual(await assist({ ...deps(), complete: one.complete }, "loop-2", REPLY, NOW), { ok: false, error: "unchecked" });
      assert.deepEqual(one.links, [1]);
      assert.equal(await used(run, "loop-2", "writing-assists", dayOf(NOW)), 0);
    });
  });

  describe("the meter is a soft nudge to the plans, never a block", () => {
    test("visible without a tap: what is left, of how many, and when it starts again; reading it takes nothing", async () => {
      calls.length = 0;
      assert.deepEqual(await writingMeter(run, "meter-1", 20, "free", NOW), { left: 20, cap: 20, resetsAt: Date.UTC(2026, 11, 7), upgrade: "plus" });
      assert.equal(await used(run, "meter-1", "writing-assists", dayOf(NOW)), 0);
      // The count is right after each use.
      for (const left of [19, 18, 17]) {
        const r = await assist(deps(20), "meter-1", { mode: "fix", draft: "Hallo" }, NOW);
        assert.ok(r.ok && r.left === left);
        assert.equal((await writingMeter(run, "meter-1", 20, "free", NOW)).left, left);
      }
      assert.equal(calls.length, 3, "only the taps asked a model");
      // The next UTC day starts again; never below zero when a cap was lowered.
      assert.equal((await writingMeter(run, "meter-1", 20, "free", NOW + 24 * 60 * 60_000)).left, 20);
      assert.equal((await writingMeter(run, "meter-1", 2, "free", NOW)).left, 0);
      // The route reads it on GET, from the same function, and the pill is drawn from it without a tap.
      const root = new URL("../../../", import.meta.url);
      const route = readFileSync(new URL("app/api/stammtisch/assist/route.ts", root), "utf8");
      const get = route.slice(route.indexOf("export async function GET"), route.indexOf("export async function POST"));
      assert.match(get, /writingMeter\(run, me\.actorId, writingCap\(process\.env, tier\), tier, Date\.now\(\)\)/);
      assert.doesNotMatch(get, /assist\(|wired|take\(/);
      const buttons = readFileSync(new URL("app/[locale]/_components/stammtisch/assist-buttons.tsx", root), "utf8");
      assert.match(buttons, /\n      <WritingMeter t=\{t\} meter=\{meter\} plansHref=\{plansHref\} \/>/);
    });

    test("the nudge: nothing above five left, the link to the plans at five and fewer, one «See Plus» button at none", () => {
      assert.equal(WRITING_NUDGE_AT, 5);
      assert.deepEqual([20, 14, 6].map(writingNudge), ["none", "none", "none"]);
      assert.deepEqual([5, 4, 1].map(writingNudge), ["low", "low", "low"]);
      assert.deepEqual([0, -1].map(writingNudge), ["spent", "spent"]);
      assert.deepEqual((["free", "plus", "max"] as const).map(writingUpgrade), ["plus", "max", null]);
      const root = new URL("../../../", import.meta.url);
      const pill = readFileSync(new URL("app/[locale]/_components/stammtisch/writing-meter.tsx", root), "utf8");
      // A link to the plans page, never a dialog.
      assert.match(pill, /nudge === "low" && meter\.upgrade && \(\s*<Link href=\{plansHref\}/);
      assert.doesNotMatch(pill, /ModalSheet|<dialog|Sheet\b|window\.confirm|alert\(/);
      const buttons = readFileSync(new URL("app/[locale]/_components/stammtisch/assist-buttons.tsx", root), "utf8");
      assert.match(buttons, /\{spent \? \(\s*<SeePlan /);
      // The message box beside the buttons is not told about the meter: sending is never blocked by it.
      for (const screen of ["exchange/messenger.tsx", "table.tsx"]) {
        const code = readFileSync(new URL(`app/[locale]/_components/stammtisch/${screen}`, root), "utf8");
        assert.match(code, /plansHref=\{href\(locale, "plans"\)\}/, screen);
        assert.doesNotMatch(code, /useWritingMeter|writingNudge|meter\.left/, screen);
      }
    });

    test("more taps with a plan: free 20, Plus five times free, Max three times Plus, each with its own setting and never fewer than the tier below", () => {
      assert.deepEqual((["free", "plus", "max"] as const).map((tier) => writingCap({}, tier)), [20, 100, 300]);
      assert.equal(writingCap({}), 20, "no tier is free");
      const env = { HEIDI_CAP_WRITING_DAILY: "10" };
      assert.deepEqual((["free", "plus", "max"] as const).map((tier) => writingCap(env, tier)), [10, 50, 150]);
      assert.equal(writingCap({ HEIDI_CAP_WRITING_PLUS_DAILY: "60" }, "plus"), 60);
      assert.equal(writingCap({ HEIDI_CAP_WRITING_PLUS_DAILY: "60" }, "max"), 180);
      assert.equal(writingCap({ HEIDI_CAP_WRITING_MAX_DAILY: "500" }, "max"), 500);
      // A paid tier is never given fewer than the one below, and a typo does not remove a ceiling.
      assert.equal(writingCap({ HEIDI_CAP_WRITING_PLUS_DAILY: "5" }, "plus"), 20);
      assert.equal(writingCap({ HEIDI_CAP_WRITING_MAX_DAILY: "1" }, "max"), 100);
      for (const bad of ["", " ", "-1", "2.5", "many"]) assert.equal(writingCap({ HEIDI_CAP_WRITING_PLUS_DAILY: bad }, "plus"), 100, bad);
      // The plan changes the number, never the chain.
      const wired = readFileSync(new URL("./wired.ts", import.meta.url), "utf8");
      assert.match(wired, /chain: groqOnlyChain\(env\), cap: writingCap\(env, tier\)/);
    });

    test("at none left the tone gate is untouched: it has its own meters, and a rude line is still rewritten", async () => {
      const { check, SELF_CHECK } = await import("./tone.ts");
      await assist(deps(1), "meter-2", { mode: "fix", draft: "Hallo" }, NOW);
      assert.deepEqual(await assist(deps(1), "meter-2", { mode: "fix", draft: "Hallo" }, NOW), { ok: false, error: "spent" });
      const kind = JSON.stringify({ rude: true, playful: "You are a riddle 😄", calm: "Let us try again." });
      const verdict = await check({ pack: VARIETY, chain: chain as never, cap: 30, checkCap: 300, secret: "", complete: async (args) => ({ text: String(args.messages[0]?.content).startsWith(SELF_CHECK) ? JSON.stringify({ lang: "en", ok: [true, true] }) : kind }) }, run, "meter-2", "you idiot", NOW, { conversation: "c1" });
      assert.equal(verdict.status, "nicer");
      assert.equal(await used(run, "meter-2", "writing-assists", dayOf(NOW)), 1, "the gate took nothing from the writing meter");
      assert.equal(await used(run, "meter-2", "tone-rewrites", dayOf(NOW)), 1);
    });
  });

  describe("«suggest a reply» answers somebody else, never the asker's own last line", () => {
    test("my own line last: refused as `own-last`, with no model call and no unit; the partner's line last: as ever", async () => {
      calls.length = 0;
      for (const context of [
        [{ mine: true, text: "Hoi, wie gaht s?" }],
        [{ mine: false, text: "Was machsch hüt?" }, { mine: true, text: "Ich gang go poschte." }],
        [{ mine: false, text: "Was machsch hüt?" }, { mine: true, text: "Ich gang go poschte." }, { mine: true, text: "Und du?" }],
      ]) {
        assert.deepEqual(await assist(deps(), "own-1", { mode: "reply", context }, NOW), { ok: false, error: "own-last" });
      }
      assert.equal(calls.length, 0);
      assert.equal(await used(run, "own-1", "writing-assists", dayOf(NOW)), 0);
      // A blank line at the end is no line: what counts is the last one with words in it.
      assert.deepEqual(await assist(deps(), "own-1", { mode: "reply", context: [{ mine: true, text: "Hoi" }, { mine: false, text: "  " }] }, NOW), { ok: false, error: "own-last" });
      const r = await assist(deps(), "own-1", { mode: "reply", context: [{ mine: true, text: "Hoi" }, { mine: false, text: "Was machsch hüt?" }] }, NOW);
      assert.ok(r.ok);
      assert.equal(calls.length, 1);
      assert.equal(await used(run, "own-1", "writing-assists", dayOf(NOW)), 1);
    });

    test("the route answers it 409, and the screens do not draw the button unless the last line is somebody else's", () => {
      const root = new URL("../../../", import.meta.url);
      const source = (file: string) => readFileSync(new URL(file, root), "utf8");
      assert.match(source("app/api/stammtisch/assist/route.ts"), /result\.error === "spent" \|\| result\.error === "own-last" \? 409/);
      const buttons = source("app/[locale]/_components/stammtisch/assist-buttons.tsx");
      // Not rendered, rather than disabled.
      assert.match(buttons, /\{canReply && \(\s*<button[^>]*onClick=\{\(\) => tap\("reply"\)\}/);
      assert.equal(buttons.match(/tap\("reply"\)/g)?.length, 1);
      // A table: the last line is not mine (Heidi's or another guest's counts as somebody to answer).
      assert.match(source("app/[locale]/_components/stammtisch/table.tsx"), /canReply=\{lines\.length > 0 && !lines\[lines\.length - 1\]!\.mine\}/);
    });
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
      assert.match(wired.slice(wired.indexOf("export function assistDeps"), wired.indexOf("export function toneRewriter")), /tone: toneGate\(pack, signal, env\)/);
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
    const wired = assistDeps(VARIETY, undefined, env);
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
          assert.deepEqual(await assist({ ...assistDeps(VARIETY, undefined, KEYS), run, onError: () => undefined }, who, ask, NOW), { ok: false, error: "unchecked" });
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
          assert.deepEqual(await assist({ ...assistDeps(VARIETY, undefined, { OPENROUTER_API_KEY: "test-not-a-key" }), run }, who, ask, NOW), { ok: false, error: "unchecked" });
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
    for (const file of ["app/[locale]/_components/stammtisch/exchange/messenger.tsx", "app/[locale]/_components/stammtisch/table.tsx"]) {
      assert.match(readFileSync(new URL(file, root), "utf8"), /<AssistButtons /, file);
    }
  });
});
