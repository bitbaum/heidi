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

  test("the wiring hands in the free chain only, whatever paid fallback the deployment has", async () => {
    const { assistDeps } = await import("./wired.ts");
    const env = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key", HEIDI_FALLBACK_MODELS: "vendor/paid-model", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" };
    const wired = assistDeps(undefined, env);
    assert.ok(wired.chain.chain.length > 0);
    assert.ok(wired.chain.chain.every((link) => !link.provider.paid));
  });

  test("nothing but the assist route calls the assist: sending and reading a private message never reaches a model", () => {
    const root = new URL("../../../", import.meta.url);
    for (const file of ["lib/domain/exchange/service.ts", "lib/domain/exchange/store.ts", "lib/domain/exchange/contact.ts", "lib/domain/exchange/tutors.ts"]) {
      const source = readFileSync(new URL(file, root), "utf8");
      assert.doesNotMatch(source, /ai-kit|from "\.\/assist|from "\.\.\/stammtisch\/mediate|wired\.ts/, file);
    }
    const callers = ["app/api/stammtisch/assist/route.ts"];
    const grepped = readdirSync(new URL("app/api/stammtisch/exchange/", root), { recursive: true })
      .map(String)
      .filter((f) => f.endsWith("route.ts"))
      .filter((f) => /exchange\/assist|assist\.ts/.test(readFileSync(new URL(`app/api/stammtisch/exchange/${f}`, root), "utf8")));
    assert.deepEqual(grepped, [], `only ${callers.join(", ")} may call the assist`);
  });
});
