import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { check } from "../../variety/check.ts";
import { VARIETY } from "../../variety/active.ts";
import { LEARNER_ID, type ChatMessage } from "./types.ts";

/**
 * The «More formal» rewording of the canton answer (G, 2026-12-06): «Ein
 * Austritt eines Kantons isch nach der Bundesverfassig nöd vorgesehen.» was
 * shown as Zurich German. Half of it is Standard German, and the gate named
 * none of it. Deterministic: a fake `complete`, no live model.
 */

const LEAKED = "Ein Austritt eines Kantons isch nach der Bundesverfassig nöd vorgesehen.";
const CLEAN = "En Austritt vo me Kanton isch i de Bundesverfassig nöd vorgseh. Es bräucht e Verfassigsänderig mit Volksabstimmig und em Ständemehr.";

describe("the formal variant is held to the dialect gate", () => {
  test("the live sentence is refused, and every Standard German word in it is named", () => {
    const verdict = check(LEAKED, VARIETY);
    assert.equal(verdict.ok, false);
    const named = verdict.findings.map((f) => f.form.toLowerCase());
    for (const word of ["eines", "vorgesehen"]) assert.ok(named.includes(word), `${word} in ${named.join(", ")}`);
  });

  test("the Zurich German rewording passes", () => {
    assert.equal(check(CLEAN, VARIETY).ok, true, check(CLEAN, VARIETY).findings.map((f) => f.form).join(", "));
  });

  test("every course line still passes (the new words are not Zurich German anywhere in the course)", () => {
    const lines = (VARIETY.vocabulary ?? []).flatMap((v) => [v.target, v.example?.target ?? ""]).filter(Boolean);
    for (const line of lines) {
      const hits = check(line, VARIETY).findings.filter((f) => ["eines", "vorgesehen"].includes(f.form.toLowerCase()));
      assert.equal(hits.length, 0, line);
    }
  });
});

describe("the formal variant of the canton answer has no Standard-only forms", () => {
  // QA, 2026-12-06: «Verfahrens» in the «More formal» rewording, shown as Zurich German.
  const VERFAHRENS = "D Änderig vo de Verfassig isch Teil vom ordentliche Verfahrens.";
  const ZURICH = "En Austritt vo me Kanton isch nöd vorgseh. S Verfahre wär e Verfassigsänderig mit Volksabstimmig und em Ständemehr.";

  test("«Verfahrens» and «Verfahren» are named, with the Zurich form", () => {
    const findings = check(`${VERFAHRENS} Das Verfahren isch lang.`, VARIETY).findings;
    assert.deepEqual(findings.map((f) => `${f.form} → ${f.suggest}`).sort(), ["Verfahren → Verfahre", "Verfahrens → vom Verfahre"]);
  });

  test("the Zurich rewording with «s Verfahre» passes, and so does every Standard-only word's own Zurich form", () => {
    assert.equal(check(ZURICH, VARIETY).ok, true, check(ZURICH, VARIETY).findings.map((f) => f.form).join(", "));
    for (const form of ["Verfahre", "vom Verfahre", "vo me", "vorgseh"]) assert.equal(check(form, VARIETY).ok, true, form);
  });

  test("no course line uses the Standard form", () => {
    const lines = (VARIETY.vocabulary ?? []).flatMap((v) => [v.target, v.example?.target ?? ""]).filter(Boolean);
    for (const line of lines) assert.doesNotMatch(line, /(?<!\p{L})Verfahrens?(?!\p{L})/u, line);
  });
});

describe("Talk: a leaked «More formal» is asked again, and the Ständemehr stays fixed", () => {
  const calls: { system: string }[] = [];
  let replies: string[] = [];
  const link = (model: string) => ({ provider: { id: "groq", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  let respond: typeof import("./respond.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("strong/model-a"), link("fast/model-b")],
        complete: async (call: { chain: Link[]; messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0].content });
          const next = replies.shift();
          if (next === undefined) throw new Error("no reply scripted");
          return { text: next, id: `groq/${call.chain[0]!.model}`, link: call.chain[0], toolCalls: [], raw: {} };
        },
        completeStream: async function* () {
          throw new Error("not streamed in this test");
        },
      },
    });
    respond = await import("./respond.ts");
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const answer = (formal: string) =>
    JSON.stringify({
      mode: "answer",
      text: "Nei, d Verfassig kennt kei Austritt.",
      suggestions: [{ label: "formal", text: formal }],
    });

  test("the leaked variant is refused, the second answer's Zurich variant is shown, with «em Ständemehr»", async () => {
    calls.length = 0;
    replies = [answer(LEAKED), answer("En Austritt vo me Kanton isch nöd vorgseh; es bräucht e Volksabstimmig und de Meischter vo de Kantone.")];
    const { soloThread } = await import("./thread.ts");
    const r = await respond.respondInThread({ thread: soloThread(), messages: say("Kann ein Kanton aus der Schweiz austreten?"), locale: "en" });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.ok(calls.length >= 2, "the refused variant is asked for again");
    assert.match(calls[1]!.system, /REFUSED by the dialect check/);
    const formal = r.answer.suggestions.find((s) => s.label === "formal");
    assert.ok(formal, "the formal variant is kept");
    assert.equal(formal.clean, true);
    assert.doesNotMatch(formal.text, /\b(?:eines|vorgesehen)\b/);
    assert.match(formal.text, /Ständemehr/);
    assert.doesNotMatch(formal.text, /Meischter/);
  });

  test("a formal variant with «Verfahrens» is refused and asked for again; what is shown has no Standard-only form", async () => {
    calls.length = 0;
    replies = [
      answer("En Austritt vo me Kanton isch nöd Teil vom ordentliche Verfahrens."),
      answer("En Austritt vo me Kanton isch nöd vorgseh; s Verfahre wär e Verfassigsänderig mit em Ständemehr."),
    ];
    const { soloThread } = await import("./thread.ts");
    const r = await respond.respondInThread({ thread: soloThread(), messages: say("Kann ein Kanton aus der Schweiz austreten?"), locale: "en" });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.ok(calls.length >= 2, "the refused variant is asked for again");
    assert.match(calls[1]!.system, /Verfahrens/);
    const formal = r.answer.suggestions.find((s) => s.label === "formal");
    assert.ok(formal, "the formal variant is kept");
    assert.equal(formal.clean, true);
    assert.equal(check(formal.text, VARIETY).ok, true);
    assert.doesNotMatch(formal.text, /Verfahrens?(?!\p{L})/u);
  });

  test("the prompt says «formal» is still Zurich German", async () => {
    assert.ok(calls.some((c) => /"formal" is still Zurich German/.test(c.system)));
  });
});
