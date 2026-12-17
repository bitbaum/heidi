import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "./check.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { lookalikePair, lookalikes, writtenWords } from "./lookalike.ts";
import { standardPairs } from "./pack.ts";
import { ROMANSH } from "./packs/rm.ts";
import { SWISS_FRENCH } from "./packs/fr-ch.ts";
import { RUN_SCENES } from "../domain/situations/scenes.ts";
import { courseWritten } from "../domain/situations/scene.ts";

const written = courseWritten();

test("a Zurich line has the look-alike with the standard word and the one from elsewhere", () => {
  const made = lookalikes("Mir händ eus no nöd kännegleert.", ZURICH_GERMAN);
  const lines = made.map((l) => l.line);
  assert.ok(lines.includes("Mir händ eus no nicht kännegleert."));
  assert.ok(lines.includes("Wier händ eus no nöd kännegleert."));
  assert.equal(made.find((l) => l.to === "nicht")!.kind, "standard");
  assert.equal(made.find((l) => l.to === "Wier")!.kind, "dialect");
});

test("a house-style form real speakers say («nid», «het») is never offered as the wrong one", () => {
  // `dispreferred` in the pack: said in parts of the canton. Quizzing it as
  // wrong would teach that something correct is an error (`pair.ts`).
  const lines = lookalikes("D Schue ghöred nöd vor d Tür.", ZURICH_GERMAN, { written }).map((l) => l.line);
  assert.ok(!lines.some((l) => /ghöred (nid|nit) vor/.test(l)), lines.join(" | "));
});

test("the capital is kept, and a line the gate refuses has none", () => {
  assert.ok(lookalikes("Händ Sie en Uuswiis debii?", ZURICH_GERMAN).some((l) => l.line.startsWith("Haben Sie")));
  assert.deepEqual(lookalikes("Das ist nicht gut.", ZURICH_GERMAN), []);
});

test("the course's own word pairs: «mached» is «machen», where the course never writes «machen» in Zurich German", () => {
  const lines = lookalikes("Was mached Sie beruflich?", ZURICH_GERMAN, { written }).map((l) => l.line);
  assert.ok(lines.includes("Was machen Sie beruflich?"), lines.join(" | "));
  // Without what the course writes, only the gate's own leaks are used.
  assert.ok(!lookalikes("Was mached Sie beruflich?", ZURICH_GERMAN).some((l) => l.line === "Was machen Sie beruflich?"));
});

test("a wrong article only where the noun can never take it: «s» before a feminine or masculine noun", () => {
  const made = lookalikes("Sehr guet, nur d Arbet isch no schwirig.", ZURICH_GERMAN, { written });
  const article = made.filter((l) => l.kind === "article");
  for (const l of article) assert.equal(l.to, "s", l.line);
  // A neuter noun has none: «de» is the dative plural, «d» the plural.
  assert.ok(!lookalikes("S Chind schlaft.", ZURICH_GERMAN, { written }).some((l) => l.kind === "article"));
});

test("across the whole pack: the real line passes the gate, every look-alike is certainly wrong, and they differ by one word", () => {
  let pairs = 0;
  for (const scene of RUN_SCENES) {
    for (const line of scene.lines) {
      if (line.direction !== "hear") continue;
      const pair = lookalikePair(line.target, ZURICH_GERMAN, `${scene.id}:${line.index}`, { written });
      if (!pair) continue;
      pairs += 1;
      assert.equal(check(line.target, ZURICH_GERMAN, "dispreferred").findings.length, 0, line.target);
      assert.notEqual(pair[0].line, pair[1].line);
      for (const made of pair) {
        // Wrong by construction: the gate refuses it, or it puts in a word the
        // course never writes in Zurich German, or an article the noun never takes.
        const refused = check(made.line, ZURICH_GERMAN, "dispreferred").findings.length > 0;
        const unwritten = made.kind === "standard" && !written.has(made.to.toLowerCase());
        assert.ok(refused || unwritten || made.kind === "article", `«${made.line}» is not certainly wrong`);
        const a = line.target.split(/\s+/);
        const b = made.line.split(/\s+/);
        assert.equal(a.length, b.length);
        assert.equal(a.filter((word, i) => word !== b[i]).length, 1, `«${made.line}» differs from «${line.target}» in more than one word`);
      }
    }
  }
  assert.ok(pairs > 450, `${pairs} lines have two look-alikes`);
});

test("«Tschüss» is never planted as the wrong, Standard German word", () => {
  for (const line of ["Tschau zäme!", "Tschau Lea, bis morn!"]) {
    const found = lookalikes(line, ZURICH_GERMAN).map((l) => JSON.stringify(l));
    assert.ok(!found.some((l) => /tschüss/i.test(l)), found.join("\n"));
  }
});

test("a spelling or a form real Zurich speakers use is never marked wrong (owner, 2026-12-03: «hesch», «Wann»)", () => {
  const found = lookalikes("Wänn häsch Fiirabig?", ZURICH_GERMAN).map((l) => l.to.toLowerCase());
  assert.ok(!found.includes("hesch"), found.join(", "));
  assert.ok(!found.includes("wann"), found.join(", "));
});

test("a wrong article names the noun it never goes with", () => {
  for (const l of lookalikes("D Rächnig, bitte.", ZURICH_GERMAN)) if (l.kind === "article") assert.ok(l.noun, JSON.stringify(l));
});

test("a course glossed in English plants no English word as the one to find", () => {
  // «Jau hai fever.», «Ça fait vingt-huit francs ninety.»: the gloss bridge
  // explains meanings, it is not a standard of the language (`standardPairs`).
  for (const [pack, line] of [
    [ROMANSH, "Jau hai num Sara."],
    [SWISS_FRENCH, "Ça fait vingt-huit francs nonante."],
  ] as const) {
    assert.equal(standardPairs(pack), false);
    const made = lookalikes(line, pack, { written: writtenWords([line]) });
    assert.deepEqual(made.filter((l) => l.kind === "standard"), [], made.map((l) => l.line).join(" | "));
  }
  assert.equal(standardPairs(ZURICH_GERMAN), true);
});
