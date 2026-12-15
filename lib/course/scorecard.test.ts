import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { scorecard, SUBJECTS } from "./scorecard.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { COURSES, offered } from "./registry.ts";
import { MIN_REVIEWED_CLIPS, type AsrRun } from "../speech/asr-eval.ts";

describe("the course scorecard", () => {
  const rows = scorecard();

  test("Zurich is the reference: every part counted, parity 100", () => {
    const zurich = rows[0]!;
    assert.equal(zurich.subject.id, "gsw-zh");
    assert.equal(zurich.parity, 100);
    for (const part of zurich.parts) assert.ok(part.of > 0 && part.have === part.of, part.id);
  });

  test("parity is the equal-weight mean of each part, capped at Zurich's count", () => {
    for (const row of rows) {
      const mean = row.parts.reduce((n, p) => n + Math.min(p.have / p.of, 1), 0) / row.parts.length;
      assert.equal(row.parity, Math.round(mean * 1000) / 10, row.subject.id);
    }
  });

  test("a course nobody can enrol in cannot pass the serving gate", () => {
    for (const row of rows) {
      const served = COURSES.some((c) => c.pack === row.subject.pack && offered(c));
      assert.equal(row.gates.find((g) => g.id === "A-served")?.passed, served, row.subject.id);
    }
  });

  test("gates the repository cannot see say so rather than guessing", () => {
    for (const row of rows) for (const g of row.gates) if (g.passed === null) assert.ok(g.note, `${row.subject.id} ${g.id}`);
  });

  test("every dialect area named is an area of the atlas grid", () => {
    const areas = new Set((ZURICH_GERMAN.family?.areas ?? []).map((a) => a.id));
    for (const s of SUBJECTS) if (s.area) assert.ok(areas.has(s.area), s.area);
  });

  test("S02-asr passes only from measured results, never from a published figure", () => {
    const gate = (rows: ReturnType<typeof scorecard>, id: string) => rows.find((r) => r.subject.id === id)!.gates.find((g) => g.id === "S02-asr")!;
    const none = scorecard({ runs: [] });
    for (const row of none) assert.equal(gate(none, row.subject.id).passed, false, row.subject.id);
    const measured: AsrRun = {
      variety: "gsw-zh",
      recogniser: "groq#1",
      measuredAt: "2026-12-15",
      clips: MIN_REVIEWED_CLIPS,
      unreviewed: 0,
      wer: 30,
      werBySpeaker: { native: 30, learner: null },
      outcomes: { "not-captured": 0, rendered: 12, faithful: 3, uncertain: 5 },
      cameBack: { "swiss-german": 4, "standard-german": 12, unclear: 4 },
    };
    const rows = scorecard({ runs: [measured] });
    assert.equal(gate(rows, "gsw-zh").passed, true);
    assert.match(gate(rows, "gsw-zh").note!, /30 % WER on 20 reviewed clips, 60 % rendered/);
    assert.equal(gate(rows, "gsw-be").passed, false);
  });
});
