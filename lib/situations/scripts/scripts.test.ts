import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { COURSES } from "../../course/registry.ts";
import { courseData } from "../../course/data.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { glossLocales, loadGlosses } from "../../variety/packs/glosses/index.ts";
import { OWN_LINES } from "../pack.ts";
import { SOURCES } from "../../research/sources.ts";
import { packOf } from "../../variety/active.ts";
import { check } from "../../variety/check.ts";
import { purityProblems, spellingClashes } from "../../variety/purity.ts";
import { situationsFor } from "../active.ts";
import { MOMENT_DOMAINS, MOMENT_PATHS, MOMENTS } from "../moments/index.ts";
import { scriptReplies, scriptScenes } from "./index.ts";

/** What `docs/engineering/situations.md` asks of the shared moments and of every course's lines for them. */
const READERS = LOCALES.filter((locale) => locale !== "gsw");
const WRITTEN = COURSES.filter((c) => scriptScenes(c.pack).size > 0);

describe("the shared moments", () => {
  test("every text is there in every interface language, and no two are the same", () => {
    for (const m of MOMENTS) {
      for (const locale of LOCALES) assert.ok(m.words[locale].title.trim() && m.words[locale].scene.trim(), `${m.id} ${locale}`);
      for (const locale of READERS) assert.ok(m.goal[locale].trim() && m.rolePlay[locale].trim(), `${m.id} ${locale}`);
      assert.equal(new Set(READERS.map((l) => m.rolePlay[l])).size, READERS.length, `${m.id}: one text stands under two languages`);
    }
    for (const d of MOMENT_DOMAINS) for (const locale of LOCALES) assert.ok(d.words[locale].title && d.words[locale].lead, `${d.id} ${locale}`);
    for (const p of MOMENT_PATHS) for (const locale of READERS) assert.ok(p.title[locale] && p.checkpoint[locale], `${p.id} ${locale}`);
  });

  test("ids are unique, every moment stands under a heading and on a path, every path's lesson is a moment", () => {
    const ids = MOMENTS.map((m) => m.id);
    assert.deepEqual([...new Set(ids)], ids);
    const headings = new Set(MOMENT_DOMAINS.map((d) => d.id));
    const onPath = new Set(MOMENT_PATHS.flatMap((p) => p.lessons));
    for (const m of MOMENTS) {
      assert.ok(headings.has(m.domain), m.id);
      assert.ok(onPath.has(m.id), `${m.id} is on no path`);
      if (m.after) assert.ok(ids.includes(m.after), `${m.id} follows ${m.after}`);
    }
    for (const id of onPath) assert.ok(ids.includes(id), id);
  });

  test("no text guesses the reader's gender", () => {
    const guesses: [(typeof READERS)[number], RegExp][] = [
      ["ru", /(?<![а-яё])ты (не )?[а-яё]+(л|лся|ёл|ёлся)(?![а-яё])|\((а|ла)\)/iu],
      ["it", /\b(solo|sola|da sol[oa])\b/i],
      ["fr", /\bseule?s?\b|\(e\)|·/i],
    ];
    const found = MOMENTS.flatMap((m) => guesses.flatMap(([l, p]) => [m.goal[l], m.rolePlay[l]].filter((t) => p.test(t)).map((t) => `${m.id} ${l}: ${t}`)));
    // «solo» also means «only» («nominare solo un punto forte»): read those by hand.
    assert.deepEqual(found.filter((t) => !/nominare solo/.test(t)), []);
  });
});

for (const course of WRITTEN) {
  describe(`the scripts of ${course.id}`, () => {
    const scenes = situationsFor({ tag: course.pack }).flatMap((p) => p.situations);
    const own = scriptScenes(course.pack);
    const scripts = scenes.filter((s) => own.has(s.id));

    test("each is a conversation of 12 to 20 lines with somebody to hear and something to say, a level on every line", () => {
      for (const s of scripts) {
        assert.ok(s.phrases.length >= 12 && s.phrases.length <= 20, `${s.id}: ${s.phrases.length} lines`);
        const said = s.phrases.filter((p) => p.direction === "say").length;
        assert.ok(said >= s.phrases.length / 3 && said <= (s.phrases.length * 2) / 3, `${s.id}: ${said} of ${s.phrases.length} said`);
        for (const p of s.phrases) assert.ok(p.level, `${s.id}: «${p.target}» has no level`);
      }
    });

    test("every line is in the course's own words and spelling", () => {
      const pack = packOf(course);
      const wrong = scripts.flatMap((s) => s.phrases.flatMap((p) => [
        ...check(p.target, pack, "dispreferred").findings.map((f) => `${s.id}: «${p.target}» ${f.form} (${f.reason})`),
        ...purityProblems(p.target, pack).map((x) => `${s.id}: «${p.target}» ${x.kind} ${x.form}`),
        ...(p.source === OWN_LINES || p.source in SOURCES ? [] : [`${s.id}: source ${p.source}`]),
        ...(/ß/.test(p.target + p.bridge) ? [`${s.id}: ß in «${p.target}»`] : []),
      ]));
      assert.deepEqual(wrong, []);
      const clashes = spellingClashes(scenes.flatMap((s) => s.phrases.map((p) => p.target)), pack);
      assert.deepEqual(clashes, []);
    });

    test("no line and no meaning of a script stands twice in the course", () => {
      const seen = new Map<string, string>();
      const twice: string[] = [];
      for (const s of scenes) for (const [i, p] of s.phrases.entries()) {
        for (const text of [`target ${p.target}`, `bridge ${p.bridge}`]) {
          const at = `${s.id}:${i}`;
          const other = seen.get(text);
          if (other && (own.has(s.id) || own.has(other.split(":")[0]!))) twice.push(`${text} (${other}, ${at})`);
          seen.set(text, at);
        }
      }
      assert.deepEqual(twice, []);
    });

    test("every reply question is asked, about a line heard, with lines the learner says", () => {
      const byId = new Map(scenes.map((s) => [s.id, s]));
      const at = (ref: unknown) => { const { scene, line } = ref as { scene: string; line: number }; return byId.get(scene)?.phrases[line]; };
      for (const r of scriptReplies(course.pack)) {
        assert.equal(at(r.heard)?.direction, "hear", r.id);
        for (const said of [r.right, ...r.wrong]) assert.equal(at(said)?.direction, "say", `${r.id}: ${JSON.stringify(said)}`);
        if (r.listen) assert.ok(at(r.heard)!.target.includes(r.listen.word), `${r.id}: «${r.listen.word}» is not in the line`);
      }
      const asked = new Set(courseData(course.id).bank.items.map((i) => i.id.split(":").at(-1)));
      assert.deepEqual(scriptReplies(course.pack).filter((r) => !asked.has(r.id)).map((r) => r.id), [], "refused by the question standard");
      for (const s of scripts) assert.ok(scriptReplies(course.pack).filter((r) => r.id.startsWith(`${s.id}-`)).length >= 3, `${s.id} has under three reply questions`);
    });

    test("every line has its meaning in every language the course is explained in", async () => {
      for (const locale of glossLocales(course.id)) {
        const set = (await loadGlosses(course.id, locale))!;
        const missing = scripts.flatMap((s) => s.phrases.filter((p) => !set.phrases[p.bridge]).map((p) => `${s.id}: ${p.bridge}`));
        assert.deepEqual(missing, [], locale);
      }
    });
  });
}
