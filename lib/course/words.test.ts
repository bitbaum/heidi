import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../i18n/index.ts";
import { courseDictionary } from "./words.ts";
import { ACTIVE_COURSE, courseById } from "./registry.ts";
import { SITUATIONS } from "../situations/active.ts";
import type { SituationPack } from "../situations/pack.ts";
import { SHIPPED_PACKS } from "../variety/active.ts";

const STANDARD = courseById("de-ch")!;

test("the default course's dictionary is the shared one, with the words of its conversations beside it", () => {
  const { situations, ...rest } = courseDictionary("en", ACTIVE_COURSE, SITUATIONS);
  const { situations: shared, ...base } = getDictionary("en");
  assert.deepEqual(Object.keys(rest), Object.keys(base));
  assert.deepEqual(rest.practice, base.practice);
  const { scenes, domains, ...own } = situations;
  const { scenes: baseScenes, domains: baseDomains, ...baseOwn } = shared;
  assert.deepEqual(own, baseOwn);
  // Nothing the dictionary says of a scene is replaced by the shared moments.
  for (const [id, words] of Object.entries(baseScenes)) assert.deepEqual((scenes as Record<string, unknown>)[id], words, id);
  // A heading only the shared conversations fill is named by them («health»: the course has no scenes of its own there).
  const named = new Set(SITUATIONS.filter((pack) => pack.words).map((pack) => pack.id as string));
  for (const [id, words] of Object.entries(baseDomains).filter(([id]) => !named.has(id))) assert.deepEqual((domains as Record<string, unknown>)[id], words, id);
});

test("a course's dictionary names that course", () => {
  const en = getDictionary("en", STANDARD);
  assert.match(en.voice.claim.target, /Swiss Standard German/);
  assert.equal(getDictionary("en", STANDARD), en, "filled once per course and locale");
  assert.notEqual(en, getDictionary("en"));
});

test("a course's own scene and domain words win over the shared ones; other locales fall back to its English, then the shared entry", () => {
  const shared = getDictionary("de").situations.scenes as Record<string, { title: string }>;
  const reused = Object.keys(shared)[0]!;
  const packs: SituationPack[] = [
    {
      id: "everyday",
      variety: "x",
      words: { en: { title: "Life in Ticino" } },
      provenance: SITUATIONS[0]!.provenance,
      situations: [
        { ...SITUATIONS[0]!.situations[0]!, id: reused, words: { de: { title: "Im Bus von Lugano" }, en: { title: "On the bus in Lugano" } } },
        { ...SITUATIONS[0]!.situations[0]!, id: "brand-new", words: { en: { title: "Brand new", scene: "Only here." } } },
      ],
    },
  ];
  const de = courseDictionary("de", STANDARD, packs);
  const scenes = de.situations.scenes as Record<string, { title: string; scene?: string }>;
  assert.equal(scenes[reused]!.title, "Im Bus von Lugano");
  assert.equal(scenes["brand-new"]!.title, "Brand new", "no German words: the course's English");
  assert.equal((de.situations.domains as Record<string, { title: string }>).everyday!.title, "Life in Ticino");
  const other = Object.keys(shared).find((id) => id !== reused)!;
  assert.equal(scenes[other]!.title, shared[other]!.title, "an id the course does not touch keeps the shared entry");
  assert.equal(shared[reused]!.title, (getDictionary("de").situations.scenes as Record<string, { title: string }>)[reused]!.title, "the shared dictionary is not changed");
});

test("every voice claim a shipped pack makes has a sentence in every dictionary", () => {
  for (const locale of ["en", "de", "gsw", "fr", "it", "rm", "ru"] as const) {
    const claims = getDictionary(locale).voice.claim as Record<string, string>;
    for (const pack of SHIPPED_PACKS) for (const v of pack.speech.voices) assert.ok(claims[v.claim], `${locale}: ${v.claim}`);
    assert.ok(claims.target, `${locale}: target`);
  }
});

test("every course's own scenes and domains have a title in every interface language", async () => {
  const { COURSES } = await import("./registry.ts");
  const { packOf } = await import("../variety/active.ts");
  const { situationsFor } = await import("../situations/active.ts");
  for (const course of COURSES) {
    const situations = situationsFor(packOf(course));
    for (const locale of ["en", "de", "gsw", "fr", "it", "rm", "ru"] as const) {
      const t = courseDictionary(locale, course, situations).situations;
      const scenes = t.scenes as Record<string, { title?: string } | undefined>;
      const domains = t.domains as Record<string, { title?: string } | undefined>;
      for (const pack of situations) {
        assert.ok(domains[pack.id]?.title?.trim(), `${course.id} ${locale}: domain ${pack.id} has no title`);
        for (const s of pack.situations) assert.ok(scenes[s.id]?.title?.trim(), `${course.id} ${locale}: scene ${s.id} has no title`);
      }
    }
  }
});
