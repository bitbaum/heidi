import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "./check.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { lookalikePair, lookalikes } from "./lookalike.ts";
import { RUN_SCENES } from "../domain/situations/scenes.ts";

test("a Zurich line has the look-alike with the standard word and the one from elsewhere", () => {
  const made = lookalikes("D Schue ghöred nöd vor d Tür.", ZURICH_GERMAN);
  const lines = made.map((l) => l.line);
  assert.ok(lines.includes("D Schue ghöred nicht vor d Tür."));
  assert.ok(lines.some((l) => /ghöred (nid|nit) vor/.test(l)));
  assert.equal(made.find((l) => l.to === "nicht")!.kind, "standard");
});

test("the capital is kept, and a line the gate refuses has none", () => {
  assert.ok(lookalikes("Händ Sie en Uuswiis debii?", ZURICH_GERMAN).some((l) => l.line.startsWith("Haben Sie")));
  assert.deepEqual(lookalikes("Das ist nicht gut.", ZURICH_GERMAN), []);
});

test("across the whole pack: the real line passes the gate, every look-alike is refused, and they differ by one word", () => {
  let pairs = 0;
  for (const scene of RUN_SCENES) {
    for (const line of scene.lines) {
      if (line.direction !== "hear") continue;
      const pair = lookalikePair(line.target, ZURICH_GERMAN, `${scene.id}:${line.index}`);
      if (!pair) continue;
      pairs += 1;
      assert.equal(check(line.target, ZURICH_GERMAN, "dispreferred").findings.length, 0, line.target);
      assert.notEqual(pair[0].line, pair[1].line);
      for (const made of pair) {
        assert.ok(check(made.line, ZURICH_GERMAN, "dispreferred").findings.length > 0, `the gate passes «${made.line}»`);
        const a = line.target.split(/\s+/);
        const b = made.line.split(/\s+/);
        assert.equal(a.length, b.length);
        assert.equal(a.filter((word, i) => word !== b[i]).length, 1, `«${made.line}» differs from «${line.target}» in more than one word`);
      }
    }
  }
  assert.ok(pairs > 250, `${pairs} lines have two look-alikes`);
});
