import { test } from "node:test";
import assert from "node:assert/strict";
import { MIN_FOR_AVERAGE, teamCheck, teamOverview, teamScenes } from "./overview.ts";
import { EMPTY_MODEL, lineKey } from "../practice/model.ts";

const askable = new Map([
  ["handover", new Set([0, 1])],
  ["pain", new Set([0, 1])],
]);
const sure = (scene: string) => ({
  ...EMPTY_MODEL,
  lines: { [lineKey(scene, 0)]: { asked: 3, missed: 0 }, [lineKey(scene, 1)]: { asked: 3, missed: 0 } },
});

test("a member who does not share shows nothing but their name", () => {
  const [row] = teamOverview(
    [{ actorId: "a", displayName: "Ana", shares: false, models: [sure("handover")], certificates: 2 }],
    ["handover"],
    askable,
  );
  assert.deepEqual(row, { actorId: "a", displayName: "Ana", state: "private" });
});

test("sharing without sync is 'cannot see', not 'has not started'", () => {
  const [row] = teamOverview([{ actorId: "b", displayName: "Ben", shares: true, models: [], certificates: 0 }], ["handover"], askable);
  assert.equal(row.state, "no-sync");
});

test("a sharing member shows a standing per focus situation — and nothing about which lines", () => {
  const [row] = teamOverview(
    [{ actorId: "c", displayName: "Cem", shares: true, models: [sure("handover")], certificates: 1 }],
    ["handover", "pain"],
    askable,
  );
  assert.equal(row.state, "shared");
  if (row.state !== "shared") return;
  assert.deepEqual(
    row.scenes.map((s) => [s.scene, s.standing]),
    [
      ["handover", "sure"],
      ["pain", "new"],
    ],
  );
  assert.equal(row.ready, 1);
  assert.ok(!JSON.stringify(row).includes("lines"), "no per-line evidence reaches the lead");
});

test("two devices count together for the lead as they do for the member", () => {
  const phone = { ...EMPTY_MODEL, lines: { [lineKey("pain", 0)]: { asked: 3, missed: 0 } } };
  const laptop = { ...EMPTY_MODEL, lines: { [lineKey("pain", 1)]: { asked: 3, missed: 0 } } };
  const [row] = teamOverview([{ actorId: "d", displayName: "Dua", shares: true, models: [phone, laptop], certificates: 0 }], ["pain"], askable);
  assert.equal(row.state === "shared" && row.scenes[0].standing, "sure");
});

test("the check: a member's two scores in the focus, and the team's averages only from three people up", () => {
  const sat = (before: number | null, after: number | null) => [
    ...(before === null ? [] : [{ domain: "care", form: "before" as const, score: before, total: 10 }]),
    ...(after === null ? [] : [{ domain: "care", form: "after" as const, score: after, total: 10 }]),
    { domain: "everyday", form: "before" as const, score: 1, total: 10 },
  ];
  const member = (id: string, before: number | null, after: number | null, shares = true) => ({
    actorId: id,
    displayName: id,
    shares,
    models: [sure("handover")],
    certificates: 0,
    checks: sat(before, after),
  });
  const two = teamOverview([member("a", 4, 7), member("b", 5, 9)], ["handover"], askable, "care");
  const a = two[0]!;
  assert.equal(a.state, "shared");
  if (a.state === "shared") assert.deepEqual(a.check, { before: 4, after: 7, total: 10 }, "another sector's check is not this team's");
  assert.deepEqual(teamCheck(two), { before: null, after: null, change: null, total: 10 }, `fewer than ${MIN_FOR_AVERAGE}: no average`);

  const rows = teamOverview(
    [member("a", 4, 7), member("b", 5, 9), member("c", 6, null), member("d", 3, 6), member("e", 9, 9, false)],
    ["handover"],
    askable,
    "care",
  );
  const team = teamCheck(rows);
  assert.deepEqual(team.before, { mean: 4.5, n: 4 }, "a member who does not share is not counted");
  assert.deepEqual(team.after, { mean: 7.3, n: 3 });
  assert.deepEqual(team.change, { mean: 3.3, n: 3 }, "change only from those who sat both");
});

test("the report's table counts sharing members per situation, and stays empty below three", () => {
  const m = (id: string, shares = true, model = sure("handover")) => ({ actorId: id, displayName: id, shares, models: [model], certificates: 0 });
  assert.equal(teamScenes(teamOverview([m("a"), m("b"), m("c", false)], ["handover", "pain"], askable)), null);
  const table = teamScenes(teamOverview([m("a"), m("b"), m("c", true, sure("pain")), m("d", false)], ["handover", "pain"], askable))!;
  assert.deepEqual(table.find((r) => r.scene === "handover")!.counts.sure, 2);
  assert.equal(Object.values(table.find((r) => r.scene === "pain")!.counts).reduce((a, b) => a + b, 0), 3, "every sharing member counted once");
});
