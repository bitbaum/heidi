import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { check, checkAgainst } from "../variety/check.ts";
import { bridgeRules } from "../variety/bridge.ts";
import { SHIPPED_PACKS, VARIETY } from "../variety/active.ts";
import type { VarietyPack } from "../variety/pack.ts";
import { IT_CH_SITUATIONS } from "./packs/it-ch.ts";
import { SOURCES } from "../research/sources.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { courseDictionary } from "../course/words.ts";
import { COURSES, DEFAULT_COURSE } from "../course/registry.ts";
import { CARE } from "./packs/gsw-zh-care.ts";
import { EVERYDAY } from "./packs/gsw-zh-everyday.ts";
import { ALL_SITUATION_PACKS, SITUATIONS } from "./active.ts";
import { RM_SITUATIONS } from "./packs/rm-first-steps.ts";
import { DOMAINS, SCENES } from "./display.ts";
import { MOMENT_DOMAINS, MOMENTS } from "./moments/index.ts";
import { phrasesOf, resolvesTo, type SituationPack } from "./pack.ts";
import { OWN_LINES } from "./pack.ts";
import { CONVENTIONS, CONVENTION_IDS, conventionOf, isConvention } from "./conventions.ts";
import { purityProblems, spellingClashes } from "../variety/purity.ts";
import { SKILLS, isSkill, placesOf } from "./skills.ts";

/**
 * The contract every situation pack keeps, run over every pack there is.
 *
 * WHY A CONTRACT SUITE RATHER THAN TESTS PER PACK. The variety layer made this
 * argument first and it holds harder here: a half-finished pack should turn
 * the build red rather than ship, because the failure mode is not a missing
 * page. It is a page of plausible sentences in a language the reader cannot
 * audit — and the reader here is somebody about to say one of them to a
 * frightened person at six in the morning.
 *
 * Every pack added to `active.ts` is tested by this file without anybody
 * writing a new test, which is the only version of this that survives a second
 * domain.
 */

/**
 * Written as a list so a second pack is one edit, not a new describe block.
 * Each pack is held to the gates of the variety it is WRITTEN in (its own
 * pack, `variety`), not to the one this build happens to serve: a Swiss
 * Italian line is checked by the Swiss Italian rules.
 */
const PACKS: readonly SituationPack[] = [EVERYDAY, CARE, ...IT_CH_SITUATIONS, ...RM_SITUATIONS];

function varietyOf(pack: SituationPack): VarietyPack {
  const variety = SHIPPED_PACKS.find((p) => p.tag === pack.variety);
  assert.ok(variety, `${pack.id} is written in ${pack.variety}, which no shipped pack teaches`);
  return variety;
}

describe("every situation pack", () => {
  for (const pack of PACKS) {
    describe(`${pack.id} (${pack.variety})`, () => {
      const variety = varietyOf(pack);
      test("is written in a variety some pack actually teaches", () => {
        // Not `=== variety.tag`: a repo may legitimately carry a pack for a
        // variety this BUILD does not serve, which is what `active.ts`
        // filters. What it must never carry is a tag belonging to nothing.
        assert.ok(pack.variety.trim(), "a pack with no variety tag cannot be filtered by one");
        assert.ok(varietyOf(pack));
      });

      test("has situations, and each has lines", () => {
        assert.ok(pack.situations.length > 0, "a domain with no scenes is a heading");
        for (const situation of pack.situations) {
          assert.ok(
            situation.phrases.length >= 4,
            `${situation.id} has ${situation.phrases.length} lines; fewer than four is an anecdote, not a scene`,
          );
        }
      });

      test("every line passes the deterministic variety gate", () => {
        /**
         * THE ONE THAT MATTERS MOST.
         *
         * §2: the learner is buying this variety precisely because they do not
         * have it, so they cannot tell a Zurich sentence from a Bernese one.
         * A human reviewer cannot reliably tell either, at sixty lines, on the
         * fourth read. The gate can, every time, for nothing — and it is the
         * same gate the product already runs over the model's output, so a
         * phrase file held to a lower standard than a chat reply would be the
         * inversion of the whole argument.
         *
         * `foreign` is the generation threshold: never ship another variety's
         * forms.
         */
        for (const phrase of phrasesOf(pack)) {
          const result = check(phrase.target, variety, "dispreferred");
          assert.ok(
            result.ok,
            `"${phrase.target}" — ${result.findings.map((f) => `${f.form} (${f.origin ?? f.reason})`).join(", ")}`,
          );
        }
      });

      test("every line is pure: no bridge word, no other dialect, one spelling", () => {
        /**
         * The gate above is the one a chat reply passes. A line somebody will
         * say to another person is held to more (`lib/variety/purity.ts`): no
         * Standard German word where the pack gives the form, no marked form
         * of a neighbouring dialect, and the pack's spelling of every word the
         * pack writes. Over the 412 lines of 2026-11-25 it finds 37 — 29
         * spellings, 5 Standard German words, 4 Weinland «üs» — and the next
         * person to add a scene meets the same gate.
         */
        for (const phrase of phrasesOf(pack)) {
          const problems = purityProblems(phrase.target, variety);
          assert.deepEqual(
            problems.map((p) => `${p.kind}: ${p.form} → ${p.suggest ?? "?"}`),
            [],
            `"${phrase.target}"`,
          );
        }
      });

      test("every bridge is Swiss Standard German, not Germany's", () => {
        /**
         * The target gate, one variety over.
         *
         * The bridge is what a learner anchors the line to and what they will
         * write back to a landlord or a doctor, and it is the half nobody
         * checked: `neighbours` glossed «S Velo» as "Das Fahrrad" and `meals`
         * glossed «Poulet» as "Hähnchen" — fluent German, marking the reader
         * as foreign in exactly the way `bridgeRules` exists to catch. Same
         * gate, same `foreign` threshold as the target.
         */
        const rules = bridgeRules(variety);
        for (const phrase of phrasesOf(pack)) {
          const result = checkAgainst(phrase.bridge, rules, "foreign");
          assert.ok(
            result.ok,
            `"${phrase.bridge}" — ${result.findings.map((f) => `${f.form} → ${f.suggest ?? "?"}`).join(", ")}`,
          );
        }
      });

      test("every line names a source that exists", () => {
        for (const phrase of phrasesOf(pack)) {
          assert.ok(phrase.source === OWN_LINES || phrase.source in SOURCES, `"${phrase.target}" cites "${phrase.source}", which is not a source`);
          for (const citation of phrase.citations ?? []) {
            assert.ok(citation.source in SOURCES, `"${phrase.target}" cites "${citation.source}", which is not a source`);
            assert.ok(citation.locator.trim(), `"${phrase.target}" cites ${citation.source} without saying where`);
          }
          if (phrase.citations?.length) assert.equal(phrase.source, phrase.citations[0]!.source, `"${phrase.target}": \`source\` is the first citation`);
        }
      });

      test("every grammar link resolves to a topic the variety pack has", () => {
        // A dead id is not a broken link here — it is a scene silently
        // offering no way into the grammar section, which is the one thing
        // situations were supposed to add over a phrase list.
        const topics = variety.grammar ?? [];
        for (const phrase of phrasesOf(pack)) {
          if (!phrase.grammar) continue;
          assert.ok(
            resolvesTo(phrase.grammar, topics),
            `"${phrase.target}" points at grammar topic "${phrase.grammar}", which the pack does not have`,
          );
        }
      });

      test("no line is identical in both varieties", () => {
        // A row whose two halves are the same string teaches nothing — the
        // vocabulary test refuses exactly this, and a whole sentence that
        // survives the bridge unchanged is a sentence nobody needed us for.
        for (const phrase of phrasesOf(pack)) {
          assert.notEqual(
            phrase.target.toLowerCase(),
            phrase.bridge.toLowerCase(),
            `"${phrase.target}" is the same in both varieties`,
          );
        }
      });

      test("is mostly things the learner HEARS", () => {
        /**
         * The pack staying inside the product's own thesis, as a number.
         *
         * §1 puts listening first and speaking last on purpose: understanding
         * dialect and replying in Standard German is a complete way to take
         * part. A domain pack is the easiest place in this codebase to forget
         * that, because a phrasebook is the obvious shape and a phrasebook is
         * all `say`.
         *
         * A third is the floor rather than a half, because `care` legitimately
         * leans on production — the reply to somebody frightened at six in the
         * morning is not a sentence you get to compose in another language
         * first — and a rule that made the honest pack fail would be a rule
         * nobody keeps.
         */
        const phrases = phrasesOf(pack);
        const heard = phrases.filter((p) => p.direction === "hear").length;
        assert.ok(
          heard >= phrases.length / 3,
          `${pack.id} is ${heard}/${phrases.length} heard; a pack that is nearly all "say" has become a phrasebook`,
        );
      });
    });
  }

  // Per variety: two courses legitimately write lines for the same scene id
  // and the same domain (an id names a moment, `course/readiness.ts`).
  const varieties = [...new Set(PACKS.map((p) => p.variety))];

  test("no word is spelled two ways across the scenes", () => {
    // Where the pack is silent a word may be written either way — but not
    // both ways in one product. «schwirig» and «schwierig» were both here.
    for (const tag of varieties) {
      const packs = PACKS.filter((p) => p.variety === tag);
      const lines = packs.flatMap((pack) => phrasesOf(pack).map((phrase) => phrase.target));
      assert.deepEqual(spellingClashes(lines, varietyOf(packs[0]!)), [], tag);
    }
  });

  test("no two scenes share an id", () => {
    // Scene ids are the URL, flat across domains. A clash would serve one
    // domain's scene at the other's address, and the loser would be whichever
    // pack `active.ts` lists second — a bug that depends on array order.
    for (const tag of varieties) {
      const ids = PACKS.filter((p) => p.variety === tag).flatMap((p) => p.situations.map((s) => s.id));
      assert.deepEqual([...new Set(ids)], ids, `two scenes claim the same URL in ${tag}`);
    }
  });

  test("no two domains share an id", () => {
    for (const tag of varieties) {
      const ids = PACKS.filter((p) => p.variety === tag).map((p) => p.id);
      assert.deepEqual([...new Set(ids)], ids, `two domains claim the same key in ${tag}`);
    }
  });

  test("every course names its own scenes and domains in every language", () => {
    // Per course (A06): a scene's title is the course's own words when its
    // pack carries them (`Situation.words`), else the shared dictionary entry
    // for its id (`course/words.ts`). Another course's scenes never count:
    // an id one course has and another lacks is no gap, and no title.
    for (const tag of varieties) {
      const packs = PACKS.filter((p) => p.variety === tag);
      const course = COURSES.find((c) => c.pack === tag) ?? DEFAULT_COURSE;
      for (const locale of LOCALES) {
        const words = courseDictionary(locale, course, packs).situations;
        const scenes = words.scenes as Record<string, { title?: string } | undefined>;
        const domains = words.domains as Record<string, { title?: string } | undefined>;
        for (const pack of packs) {
          assert.ok(domains[pack.id]?.title?.trim(), `${tag} ${locale}: the domain «${pack.id}» has no words`);
          for (const scene of pack.situations) assert.ok(scenes[scene.id]?.title?.trim(), `${tag} ${locale}: the scene «${scene.id}» has no words`);
        }
      }
    }
  });
});

/**
 * The join between the packs and the seven dictionaries — same shape, same
 * failure and same fix as the grammar topics: a key on one side and not the
 * other renders a heading with nothing under it, in six languages, because
 * whoever added it checked German.
 */
describe("situations and their words", () => {
  // The shared moments carry their own words (`lib/situations/moments/`), held by «every course names its own scenes» above.
  const OWN_WORDS = new Set([...MOMENTS.map((m) => m.id), ...MOMENT_DOMAINS.map((d) => d.id)]);

  test("every scene has its words in every language", () => {
    for (const locale of LOCALES) {
      const t = getDictionary(locale).situations;
      for (const scene of SCENES) {
        if (OWN_WORDS.has(scene.id)) continue;
        const words = t.scenes[scene.id as keyof typeof t.scenes];
        assert.ok(words, `${locale} has no words for the "${scene.id}" scene`);
        assert.ok(words.title.trim(), `${locale}.${scene.id} has no title`);
        assert.ok(words.scene.trim(), `${locale}.${scene.id} does not say what the moment is`);
      }
      for (const domain of DOMAINS) {
        if (OWN_WORDS.has(domain.id)) continue;
        const words = t.domains[domain.id as keyof typeof t.domains];
        assert.ok(words, `${locale} has no words for the "${domain.id}" domain`);
        assert.ok(words.title.trim() && words.lead.trim(), `${locale}.${domain.id} is missing its heading`);
      }
      assert.ok(t.title.trim() && t.lead.trim(), `${locale} is missing the index page's own words`);
      assert.ok(t.hear.trim() && t.say.trim(), `${locale} cannot label which way a line travels`);
      assert.ok(t.verified.trim(), `${locale} cannot say how the pack is verified — which it must`);
    }
  });

  test("no dictionary describes a scene no pack has", () => {
    // Any pack of any course: the dictionaries are shared, and a course this
    // build does not serve (Swiss Standard German) still needs its scenes named.
    const known = new Set(ALL_SITUATION_PACKS.flatMap((p) => p.situations.map((s) => s.id)));
    const domains = new Set(ALL_SITUATION_PACKS.map((p) => p.id));
    for (const locale of LOCALES) {
      for (const id of Object.keys(getDictionary(locale).situations.scenes)) {
        assert.ok(known.has(id), `${locale} describes the "${id}" scene, which is in no pack`);
      }
      for (const id of Object.keys(getDictionary(locale).situations.domains)) {
        assert.ok(domains.has(id), `${locale} describes the "${id}" domain, which is no pack`);
      }
    }
  });
});

/**
 * The projection guard.
 *
 * `lib/variety/display.test.ts` makes this argument at length: English written
 * for maintainers reached readers three times, and the fix that ended it was a
 * projection plus a walk asserting the forbidden keys are gone.
 *
 * Nothing in a situation pack carries those keys TODAY, so this test passes
 * trivially — and that is exactly when it is worth writing. The pull request
 * that adds a `note` to `Situation`, explaining in English when a scene
 * applies, is an entirely reasonable pull request. This is what stops it
 * rendering in Russian.
 */
/**
 * Conventions: what a line does beyond its words (`conventions.ts`).
 *
 * The easiest content here to invent, so held to what a dialect form is held
 * to. These run over `SITUATIONS`, every pack the build serves.
 */
describe("conventions on lines", () => {
  const carried = SITUATIONS.flatMap((pack) =>
    pack.situations.flatMap((situation) =>
      situation.phrases.flatMap((phrase, line) => (phrase.convention ? [{ scene: situation.id, line, phrase }] : [])),
    ),
  );

  test("every convention a line names exists, and is of the line's own direction", () => {
    for (const { scene, line, phrase } of carried) {
      const convention = conventionOf(phrase.convention);
      assert.ok(convention, `${scene}:${line} names a convention that does not exist: «${phrase.convention}»`);
      assert.equal(
        convention.direction,
        phrase.direction,
        `${scene}:${line} is a ${phrase.direction} line and carries «${convention.id}», which is about what you ${convention.direction}`,
      );
    }
  });

  test("every convention names sources that exist", () => {
    for (const id of CONVENTION_IDS) {
      const { sources } = CONVENTIONS[id];
      assert.ok(sources.length > 0, `${id} rests on nothing`);
      for (const source of sources) assert.ok(source in SOURCES, `${id} cites unknown source «${source}»`);
    }
  });

  test("no convention is defined that no line carries", () => {
    const used = new Set(carried.map((c) => c.phrase.convention));
    const idle = CONVENTION_IDS.filter((id) => !used.has(id));
    assert.deepEqual(idle, [], `conventions no line carries: ${idle.join(", ")}`);
  });

  test("every convention has its sentence in every language, and no dictionary has one more", () => {
    for (const locale of LOCALES) {
      const words = getDictionary(locale).situationRun.follow.conventions as Record<string, string>;
      for (const id of CONVENTION_IDS) assert.ok(words[id]?.trim(), `${locale}: no sentence for «${id}»`);
      for (const id of Object.keys(words)) assert.ok(isConvention(id), `${locale}: a sentence for «${id}», which is no convention`);
    }
  });

  test("the projection carries the convention to the page", () => {
    const shown = SCENES.flatMap((scene) => scene.phrases.filter((p) => p.convention)).length;
    assert.equal(shown, carried.length);
    assert.ok(shown > 0);
  });
});

describe("the situations projection", () => {
  const SOURCE_ONLY = ["reason", "cue", "note", "who", "because"] as const;

  test("carries no source-language field", () => {
    const seen: string[] = [];
    const walk = (value: unknown, path: string) => {
      if (Array.isArray(value)) return value.forEach((v, i) => walk(v, `${path}[${i}]`));
      if (value && typeof value === "object") {
        for (const [k, v] of Object.entries(value)) {
          if ((SOURCE_ONLY as readonly string[]).includes(k)) seen.push(`${path}.${k}`);
          walk(v, `${path}.${k}`);
        }
      }
    };
    walk(DOMAINS, "DOMAINS");

    assert.deepEqual(seen, [], `source-language fields leaked into the situations projection: ${seen.join(", ")}`);
  });

  test("serves only packs written in the variety this build teaches", () => {
    for (const pack of SITUATIONS) {
      assert.equal(pack.variety, VARIETY.tag, `${pack.id} is in ${pack.variety} but this build teaches ${VARIETY.tag}`);
    }
  });

  test("says whether a native speaker has read each domain", () => {
    // Not "is reviewed" — `false` is a legitimate and expected answer. What is
    // refused is a domain that claims a review without naming who did it.
    for (const domain of DOMAINS) {
      if (domain.nativeReviewed) {
        assert.ok(domain.reviewedBy?.trim(), `${domain.id} claims a native review but names nobody`);
      }
    }
  });
});

/**
 * Skills that travel (`skills.ts`, L06): the same act in different places.
 * The acceptance is that one clarification skill appears in two professions
 * with distinct vocabulary, so these hold every skill to that.
 */
describe("skills on lines", () => {
  const tagged = SITUATIONS.flatMap((pack) =>
    pack.situations.flatMap((situation) =>
      situation.phrases.flatMap((phrase, line) => (phrase.skill ? [{ domain: pack.id, scene: situation.id, line, phrase }] : [])),
    ),
  );
  const words = (text: string) => new Set(text.toLowerCase().replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2));

  test("every skill a line names exists, and is something the learner says", () => {
    assert.ok(tagged.length > 0, "no line carries a skill");
    for (const { scene, line, phrase } of tagged) {
      assert.ok(isSkill(phrase.skill), `${scene}:${line} names a skill that does not exist: «${phrase.skill}»`);
      assert.equal(phrase.direction, "say", `${scene}:${line}: asking for clarification is said by the learner`);
    }
  });

  test("every skill spans at least two domains, with different words in each", () => {
    for (const skill of SKILLS) {
      const places = placesOf(skill, SITUATIONS);
      const domains = [...new Set(places.map((p) => p.domain))];
      assert.ok(domains.length >= 2, `${skill} is met in ${domains.join(", ") || "no domain"} only`);
      const lines = tagged.filter((t) => t.phrase.skill === skill);
      // Two lines from different domains that do not say the same thing in the same words.
      const distinct = lines.some((a) => lines.some((b) => {
        if (a.domain === b.domain) return false;
        const wa = words(a.phrase.target);
        const wb = words(b.phrase.target);
        const shared = [...wa].filter((w) => wb.has(w)).length;
        return shared / Math.min(wa.size, wb.size) < 0.5;
      }));
      assert.ok(distinct, `${skill}: every pair of domains uses the same words`);
    }
  });

  test("the clarification skill is in a work scene and a care scene", () => {
    const domains = new Set(placesOf("clarify", SITUATIONS).map((p) => p.domain));
    assert.ok(domains.has("employers"), "a work scene");
    assert.ok(domains.has("care"), "a care scene");
  });

  test("every skill has its name in every language", () => {
    for (const locale of LOCALES) {
      const names = getDictionary(locale).learningPath.skills;
      for (const skill of SKILLS) assert.ok(names[skill]?.trim(), `${locale} has no name for ${skill}`);
      assert.deepEqual(Object.keys(names).sort(), [...SKILLS].sort(), `${locale} names a skill that does not exist`);
    }
  });
});
