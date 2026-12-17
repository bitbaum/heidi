import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { check } from "../variety/check.ts";
import { purityProblems } from "../variety/purity.ts";
import { SWISS_FRENCH } from "../variety/packs/fr-ch.ts";
import { SOURCES } from "../research/sources.ts";
import { FR_CH_SITUATIONS } from "./packs/fr-ch.ts";
import { phrasesOf, REASONS } from "./pack.ts";
import { isSkill } from "./skills.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * The situation contract (`contract.test.ts`) held over the Swiss French
 * packs, against the Swiss French pack. The shared suite checks the packs
 * the BUILD serves against `VARIETY`; until a deployment serves this course,
 * this file is what keeps its lines to the same gate, the same purity and
 * the same proportions.
 */
describe("Swiss French situations", () => {
  const lines = FR_CH_SITUATIONS.flatMap((pack) => phrasesOf(pack));

  test("there are at least twelve scenes, each of twelve to twenty lines", () => {
    const scenes = FR_CH_SITUATIONS.flatMap((p) => p.situations);
    assert.ok(scenes.length >= 12, `${scenes.length} scenes`);
    for (const s of scenes) assert.ok(s.phrases.length >= 12 && s.phrases.length <= 20, `${s.id} has ${s.phrases.length} lines`);
  });

  test("every pack is in the Swiss French tag and says nobody from Romandie has read it", () => {
    for (const pack of FR_CH_SITUATIONS) {
      assert.equal(pack.variety, SWISS_FRENCH.tag);
      assert.equal(pack.provenance.nativeReviewed, false);
    }
  });

  test("every line passes the course's gate, tips included", () => {
    for (const p of lines) {
      const r = check(p.target, SWISS_FRENCH, "dispreferred");
      assert.ok(r.ok, `«${p.target}» — ${r.findings.map((f) => `${f.form} (${f.reason})`).join(", ")}`);
    }
  });

  test("every line is pure: no France form the pack replaces, no letter the course never writes", () => {
    for (const p of lines) {
      const problems = purityProblems(p.target, SWISS_FRENCH);
      assert.deepEqual(problems.map((x) => `${x.kind}: ${x.form}`), [], `«${p.target}»`);
    }
  });

  test("every line names a source that exists, a level, and differs from its meaning", () => {
    for (const p of lines) {
      assert.ok(p.source in SOURCES, `«${p.target}» cites ${p.source}`);
      assert.ok(p.level, `«${p.target}» has no level`);
      assert.ok(p.bridge.trim(), `«${p.target}» has no English meaning`);
      assert.notEqual(p.target.toLowerCase(), p.bridge.toLowerCase());
    }
  });

  test("each pack is mostly heard, and every scene has something to say", () => {
    for (const pack of FR_CH_SITUATIONS) {
      const ps = phrasesOf(pack);
      assert.ok(ps.filter((p) => p.direction === "hear").length >= ps.length / 3, pack.id);
      for (const s of pack.situations) assert.ok(s.phrases.some((p) => p.direction === "say"), s.id);
    }
  });

  test("scene and domain ids are unique, reasons are known, and skills are said by the learner", () => {
    const ids = FR_CH_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id));
    assert.deepEqual([...new Set(ids)], ids);
    const domains = FR_CH_SITUATIONS.map((p) => p.id);
    assert.deepEqual([...new Set(domains)], domains);
    for (const s of FR_CH_SITUATIONS.flatMap((p) => p.situations)) {
      assert.ok(s.reasons.length > 0 && s.reasons.every((r) => (REASONS as readonly string[]).includes(r)), s.id);
      for (const p of s.phrases) if (p.skill) {
        assert.ok(isSkill(p.skill));
        assert.equal(p.direction, "say");
      }
    }
  });

  test("the clarification skill is met in at least two domains", () => {
    const domains = FR_CH_SITUATIONS.filter((pack) => phrasesOf(pack).some((p) => p.skill === "clarify")).map((p) => p.id);
    assert.ok(domains.length >= 2, domains.join(", "));
  });

  test("every scene id already has its words in the dictionaries (it is a moment the Zurich course names too)", () => {
    for (const locale of LOCALES) {
      const known = new Set(Object.keys(getDictionary(locale).situations.scenes));
      for (const id of FR_CH_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id))) assert.ok(known.has(id), `${locale}: ${id}`);
    }
  });

  test("the Swiss items are used where a speaker in Romandie would use them", () => {
    const all = lines.map((p) => p.target.toLowerCase()).join(" \n ");
    for (const word of ["septante", "nonante", "cornet", "natel", "panosse", "dîner", "service", "fourre", "agende", "votation", "galetas", "annoncer", "foehn"]) {
      assert.ok(all.includes(word), `no line says «${word}»`);
    }
  });
});

describe("Swiss French guided paths", () => {
  test("every lesson is a scene the course has, with a goal and a role play; every path a checkpoint", async () => {
    const { FR_CH_PATHS, FR_CH_LESSONS, FR_CH_ROLE_PLAYS, FR_CH_CHECKPOINTS, frChConversationPrompt } = await import("../variety/packs/fr-ch-guided.ts");
    const scenes = new Set(FR_CH_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id)));
    const lessons = [...new Set(FR_CH_PATHS.flatMap((p) => p.lessons))];
    for (const id of lessons) {
      assert.ok(scenes.has(id), `${id} is not a scene`);
      assert.ok(FR_CH_LESSONS[id]?.en && FR_CH_LESSONS[id]?.de, `${id} has no goal`);
      assert.ok(FR_CH_ROLE_PLAYS[id]?.en, `${id} has no role play`);
      const after = FR_CH_LESSONS[id]!.after;
      if (after) assert.ok(scenes.has(after), `${id} follows ${after}, which is no scene`);
    }
    assert.deepEqual(Object.keys(FR_CH_LESSONS).sort(), [...lessons].sort());
    for (const path of FR_CH_PATHS) {
      assert.equal(path.course, "fr-ch");
      assert.ok(FR_CH_CHECKPOINTS[path.id], `${path.id} has no checkpoint`);
      assert.ok(frChConversationPrompt(undefined, path.id, "en")?.includes("Romandie"));
    }
    for (const id of ["everyday-romandie", "work", "health", "commune-housing"]) assert.ok(FR_CH_PATHS.some((p) => p.id === id), id);
  });
});
