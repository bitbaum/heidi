import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { FIXTURES, runFixture, scoreTurn, summarise, type Ask } from "./correspondence.ts";
import type { Answer } from "../types.ts";

/**
 * The correspondence fixtures through the real harness and a SCRIPTED model.
 * Each fixture's `script` includes the failure a guard exists for (the
 * English drift, the dropped time), so a pass here means the guard repaired
 * it, not that the model happened to behave.
 */

let script: string[] = [];
const link = { provider: { id: "openrouter", baseUrl: "https://x.invalid", keyEnv: "K", models: ["scripted"] }, model: "scripted" } as unknown as Link;
let ask: Ask;

before(async () => {
  mock.module("@bitbaum/ai-kit", {
    namedExports: {
      ...aiKit,
      usableChain: () => [link],
      complete: async () => {
        const next = script.shift();
        if (next === undefined) throw new Error("no reply scripted");
        return { text: next, id: "scripted", link, toolCalls: [], raw: {} };
      },
    },
  });
  const { respondInThread } = await import("../respond.ts");
  const { soloThread } = await import("../thread.ts");
  ask = async (messages, locale) => {
    const r = await respondInThread({ thread: soloThread(), messages, locale });
    return r.status === "answered" ? r.answer : null;
  };
});

describe("every fixture passes on all four dimensions against the scripted model", () => {
  for (const fixture of FIXTURES) {
    test(fixture.id, async () => {
      script = [...fixture.script];
      const scores = await runFixture(fixture, ask);
      scores.forEach((s, i) => {
        for (const dim of ["task", "language", "preservation", "followUp"] as const) assert.notEqual(s[dim], "fail", `${fixture.id} turn ${i + 1} ${dim}: ${s.notes.join("; ")}`);
      });
      assert.equal(script.length, 0, "every scripted answer was asked for: the guards really ran");
    });
  }
});

describe("the scorer reports each regression on its own dimension", () => {
  const base: Answer = { mode: "answer", text: "", glosses: [], suggestions: [], model: "m" };
  test("the English drift is a language failure, nothing else", () => {
    const s = scoreTurn({ ...base, task: "received", text: "The practice is moving your appointment to Thursday." }, { task: "received", textIn: "de" });
    assert.deepEqual([s.task, s.language], ["pass", "fail"]);
  });
  test("generic buttons are a follow-up failure", () => {
    const s = scoreTurn({ ...base, task: "received", text: "Die Praxis verschiebt den Termin.", next: [{ id: "reply" }] }, { actions: ["confirm-time"], noGenericReply: true });
    assert.equal(s.followUp, "fail");
    assert.match(s.notes.join(" "), /generic/);
  });
  test("lost context is a preservation failure", () => {
    const s = scoreTurn({ ...base, task: "draft", text: "Donnerstag passt." }, { task: "draft", keeps: ["14:30"] });
    assert.deepEqual([s.task, s.preservation], ["pass", "fail"]);
  });
  test("the summary keeps the dimensions apart", () => {
    const s = summarise([scoreTurn({ ...base, task: "draft", text: "Donnerstag passt." }, { task: "draft", keeps: ["14:30"] })]);
    assert.deepEqual(s, { task: "1/1", language: "0/0", preservation: "0/1", followUp: "0/0" });
  });
});
