import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { check } from "../variety/check.ts";
import { purityProblems } from "../variety/purity.ts";
import { courseData } from "../course/data.ts";
import { CHECK_SIZE, FORMS } from "../domain/check/forms.ts";
import { subjectOf } from "../domain/practice/subject.ts";
import { EMPLOYERS_GIST_EN } from "../variety/packs/authored/en/employers-gist.ts";
import { ENGLISH } from "../variety/packs/en.ts";
import { SOURCES } from "../research/sources.ts";
import { EN_SITUATIONS } from "./packs/en.ts";
import { OWN_LINES, phrasesOf, REASONS } from "./pack.ts";
import { isSkill } from "./skills.ts";
import { laddersFor } from "../domain/practice/kinds/register.ts";
import { registerMarks } from "../variety/pack.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * The situation contract (`contract.test.ts`) held over the English packs, as
 * `fr-ch.test.ts` holds it over the Swiss French ones.
 */
describe("English situations", () => {
  const lines = EN_SITUATIONS.flatMap((pack) => phrasesOf(pack));

  test("there are at least twelve scenes, each of twelve to twenty lines", () => {
    const scenes = EN_SITUATIONS.flatMap((p) => p.situations);
    assert.ok(scenes.length >= 12, `${scenes.length} scenes`);
    for (const s of scenes) assert.ok(s.phrases.length >= 12 && s.phrases.length <= 20, `${s.id} has ${s.phrases.length} lines`);
  });

  test("every pack is in the English tag and says no first-language speaker has read it", () => {
    for (const pack of EN_SITUATIONS) {
      assert.equal(pack.variety, ENGLISH.tag);
      assert.equal(pack.provenance.nativeReviewed, false);
    }
  });

  test("every line passes the course's gate, tips included", () => {
    for (const p of lines) {
      const r = check(p.target, ENGLISH, "dispreferred");
      assert.ok(r.ok, `«${p.target}» — ${r.findings.map((f) => `${f.form} (${f.reason})`).join(", ")}`);
    }
  });

  test("every line is pure: no France form the pack replaces, no letter the course never writes", () => {
    for (const p of lines) {
      const problems = purityProblems(p.target, ENGLISH);
      assert.deepEqual(problems.map((x) => `${x.kind}: ${x.form}`), [], `«${p.target}»`);
    }
  });

  test("every line names a source that exists, a level, and differs from its meaning", () => {
    for (const p of lines) {
      assert.ok(p.source === OWN_LINES || p.source in SOURCES, `«${p.target}» cites ${p.source}`);
      assert.ok(p.level, `«${p.target}» has no level`);
      assert.ok(p.bridge.trim(), `«${p.target}» has no German meaning`);
      assert.notEqual(p.target.toLowerCase(), p.bridge.toLowerCase());
    }
  });

  test("each pack is mostly heard, and every scene has something to say", () => {
    for (const pack of EN_SITUATIONS) {
      const ps = phrasesOf(pack);
      assert.ok(ps.filter((p) => p.direction === "hear").length >= ps.length / 3, pack.id);
      for (const s of pack.situations) assert.ok(s.phrases.some((p) => p.direction === "say"), s.id);
    }
  });

  test("scene and domain ids are unique, reasons are known, and skills are said by the learner", () => {
    const ids = EN_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id));
    assert.deepEqual([...new Set(ids)], ids);
    const domains = EN_SITUATIONS.map((p) => p.id);
    assert.deepEqual([...new Set(domains)], domains);
    for (const s of EN_SITUATIONS.flatMap((p) => p.situations)) {
      assert.ok(s.reasons.length > 0 && s.reasons.every((r) => (REASONS as readonly string[]).includes(r)), s.id);
      for (const p of s.phrases) if (p.skill) {
        assert.ok(isSkill(p.skill));
        assert.equal(p.direction, "say");
      }
    }
  });

  test("the clarification skill is met in at least two domains", () => {
    const domains = EN_SITUATIONS.filter((pack) => phrasesOf(pack).some((p) => p.skill === "clarify")).map((p) => p.id);
    assert.ok(domains.length >= 2, domains.join(", "));
  });

  test("every scene and domain has its words in every interface language", () => {
    for (const pack of EN_SITUATIONS) {
      for (const locale of LOCALES) assert.ok(pack.words?.[locale]?.title && pack.words[locale]!.lead, `${pack.id} ${locale}`);
      for (const s of pack.situations) for (const locale of LOCALES) assert.ok(s.words?.[locale]?.title && s.words[locale]!.scene, `${s.id} ${locale}`);
    }
  });

  test("English has one «you»: no line of it is called formal or informal by the «du» of its German", () => {
    assert.deepEqual(registerMarks(ENGLISH), {});
  });

  test("no question asks for a polite German word: the German here only explains", () => {
    assert.deepEqual(laddersFor(ENGLISH), []);
  });
});

describe("English guided paths", () => {
  test("every lesson is a scene the course has, with a goal and a role play; every path a checkpoint", async () => {
    const { EN_PATHS, EN_LESSONS, EN_ROLE_PLAYS, EN_CHECKPOINTS, enConversationPrompt } = await import("../variety/packs/en-guided.ts");
    const scenes = new Set(EN_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id)));
    const lessons = [...new Set(EN_PATHS.flatMap((p) => p.lessons))];
    for (const id of lessons) {
      assert.ok(scenes.has(id), `${id} is not a scene`);
      assert.ok(EN_LESSONS[id]?.en && EN_LESSONS[id]?.de, `${id} has no goal`);
      assert.ok(EN_ROLE_PLAYS[id]?.en, `${id} has no role play`);
      const after = EN_LESSONS[id]!.after;
      if (after) assert.ok(scenes.has(after), `${id} follows ${after}, which is no scene`);
    }
    assert.deepEqual(Object.keys(EN_LESSONS).sort(), [...lessons].sort());
    for (const path of EN_PATHS) {
      assert.equal(path.course, "en");
      assert.ok(EN_CHECKPOINTS[path.id], `${path.id} has no checkpoint`);
      assert.ok(enConversationPrompt(undefined, path.id, "en")?.includes("in English"));
    }
    for (const id of ["english-at-work", "english-job", "english-travel", "english-people"]) assert.ok(EN_PATHS.some((p) => p.id === id), id);
  });
});

describe("English check for a team", () => {
  test("every reading is on a line said TO the learner and meets the question standard", () => {
    const { bank, situations } = courseData("en");
    const scenes = new Map(situations.flatMap((d) => d.situations).map((s) => [s.id, s]));
    const kept = new Set([...bank.asked, ...[...bank.checks.values()].flatMap((f) => FORMS.flatMap((form) => f[form]))].map((item) => item.id.split(":").at(-1)));
    for (const row of EMPLOYERS_GIST_EN) assert.equal(scenes.get(row.heard.scene)?.phrases[row.heard.line]?.direction, "hear", row.id);
    assert.deepEqual(EMPLOYERS_GIST_EN.map((row) => row.id).filter((id) => !kept.has(id)), []);
  });

  test("employers can measure English: two forms of ten, no line twice, held out of practice", () => {
    const { checks, asked } = courseData("en").bank;
    const check = checks.get("employers");
    assert.ok(check, "no check");
    const all = FORMS.flatMap((form) => check[form]);
    assert.equal(all.length, 2 * CHECK_SIZE);
    assert.equal(new Set(all.map(subjectOf)).size, all.length);
    const practised = new Set(asked.map((item) => item.id));
    assert.ok(all.every((item) => !practised.has(item.id)));
  });
});
