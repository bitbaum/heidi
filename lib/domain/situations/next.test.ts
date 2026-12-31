import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { NEXT_REASONS, PREVIEW_SIZE, SITUATION_GROUPS, nextSituation, orderSituations, previewOf, yoursOf } from "./next.ts";
import { progressAcross, SITUATION_STATES, type SituationProgress, type SituationState } from "./progress.ts";
import { OUTLINES } from "./scenes.ts";
import { MOMENTS } from "../../situations/moments/index.ts";

const NOW = new Date("2026-11-25T10:00:00.000Z");
/** The course's older scenes, a fixed list the order can be read against; the shared conversations grow with every industry. */
const SHARED = new Set(MOMENTS.map((moment) => moment.id));
const FRESH = progressAcross(OUTLINES.filter((outline) => !SHARED.has(outline.id)), { model: EMPTY_MODEL, memory: NO_MEMORY }, NOW);

/** The build's scenes, with some of them moved to another state. */
function withStates(states: Record<string, SituationState>): SituationProgress[] {
  return FRESH.map((p) => (states[p.scene] ? { ...p, state: states[p.scene]! } : p));
}
const everything = (state: SituationState) => FRESH.map((p) => ({ ...p, state }));

const CARER = { reasons: ["care" as const], situations: [] };
const NOBODY = { reasons: [], situations: [] };

describe("the one situation to do next", () => {
  test("with nothing known about the learner: the first situation, because it is the next unopened one", () => {
    assert.deepEqual(nextSituation(null, FRESH, null), { scene: "shopping", why: "any", state: "new" });
    assert.deepEqual(nextSituation(NOBODY, FRESH, null), { scene: "shopping", why: "any", state: "new" });
  });

  test("a reason for learning chooses among the new ones", () => {
    assert.deepEqual(nextSituation(CARER, FRESH, null), { scene: "handover", why: "reason", state: "new" });
    assert.deepEqual(nextSituation({ reasons: ["moving" as const], situations: [] }, FRESH, null), { scene: "asking-the-way", why: "reason", state: "new" });
  });

  test("situations the learner picked come before their reason, in the order they picked them", () => {
    const picked = { reasons: ["care" as const], situations: ["doctor", "tram", "no-such-scene"] };
    assert.deepEqual(yoursOf(picked, FRESH), { ids: ["doctor", "tram"], by: "chosen" });
    assert.deepEqual(nextSituation(picked, FRESH, null), { scene: "doctor", why: "chosen", state: "new" });
  });

  test("the warm-up points at where to start, unless the learner picked other situations", () => {
    const warmup = { followed: ["handover", "shopping"], startAt: "pain" };
    assert.deepEqual(nextSituation(CARER, FRESH, warmup), { scene: "pain", why: "warmup", state: "new" });
    assert.deepEqual(nextSituation(NOBODY, FRESH, warmup), { scene: "pain", why: "warmup", state: "new" });
    assert.deepEqual(nextSituation({ reasons: [], situations: ["tram"] }, FRESH, warmup), { scene: "tram", why: "chosen", state: "new" });
    assert.deepEqual(nextSituation({ reasons: [], situations: ["tram", "pain"] }, FRESH, warmup), { scene: "pain", why: "warmup", state: "new" });
    // Once that situation is begun, the pointer has done its work.
    assert.deepEqual(nextSituation(NOBODY, withStates({ pain: "followed" }), warmup), { scene: "bakery", why: "any", state: "new" });
    // The warm-up's own answer is in the ledger: the scene it points at reads "started".
    assert.deepEqual(nextSituation(NOBODY, withStates({ pain: "started", tram: "started" }), warmup), { scene: "pain", why: "warmup", state: "started" });
  });

  test("among new situations, one the warm-up showed to be easy waits behind one it did not", () => {
    const warmup = { followed: ["handover", "morning-care"] };
    assert.deepEqual(nextSituation(CARER, FRESH, warmup), { scene: "washing-dressing", why: "reason", state: "new" });
    // When every one of them was easy, the first is still offered rather than nothing.
    const all = { followed: FRESH.map((p) => p.scene) };
    assert.deepEqual(nextSituation(CARER, FRESH, all), { scene: "handover", why: "reason", state: "new" });
  });

  test("finish what you began, then hear again what is due, then open something new", () => {
    const begun = withStates({ meals: "started", handover: "due" });
    assert.deepEqual(nextSituation(CARER, begun, null), { scene: "meals", why: "started", state: "started" });
    assert.deepEqual(nextSituation(CARER, withStates({ handover: "due" }), null), { scene: "handover", why: "due", state: "due" });
    // Your own new situations come before somebody else's started one.
    assert.deepEqual(nextSituation(CARER, withStates({ tram: "started" }), null), { scene: "handover", why: "reason", state: "new" });
    assert.deepEqual(nextSituation(NOBODY, withStates({ tram: "started" }), null), { scene: "tram", why: "started", state: "started" });
  });

  test("the end of a run hands on: never back to the situation just done", () => {
    const after = withStates({ handover: "started" });
    assert.deepEqual(nextSituation(CARER, after, null), { scene: "handover", why: "started", state: "started" });
    assert.deepEqual(nextSituation(CARER, after, null, { after: "handover" }), { scene: "morning-care", why: "reason", state: "new" });
    // With no profile, the next one is beside the one just done.
    assert.deepEqual(nextSituation(null, withStates({ pain: "followed" }), null, { after: "pain" }), { scene: "handover", why: "domain", state: "new" });
  });

  test("when your own are all followed: the ones beside them, then any, then nothing", () => {
    // The care home done, the hospital is still the learner's own: the same reason.
    const care = Object.fromEntries(FRESH.filter((p) => p.domain === "care").map((p) => [p.scene, "followed" as const]));
    assert.deepEqual(nextSituation(CARER, withStates(care), null), { scene: "emergency", why: "reason", state: "new" });
    const careAndHospital = Object.fromEntries(FRESH.filter((p) => p.domain === "care" || p.domain === "hospitals").map((p) => [p.scene, "followed" as const]));
    assert.deepEqual(nextSituation(CARER, withStates(careAndHospital), null), { scene: "shopping", why: "any", state: "new" });
    const most = Object.fromEntries(FRESH.filter((p) => p.scene !== "visitors" && p.scene !== "tram").map((p) => [p.scene, "followed" as const]));
    assert.deepEqual(nextSituation({ reasons: ["work" as const], situations: [] }, withStates(most), null), { scene: "tram", why: "domain", state: "new" });
    assert.equal(nextSituation(CARER, everything("followed"), null), null);
    assert.equal(nextSituation(null, [], null), null);
  });
});

describe("the list of situations", () => {
  test("yours first, then the ones in the same place, then the rest — every scene once, with its state", () => {
    const list = orderSituations({ reasons: ["work" as const], situations: [] }, withStates({ "at-work": "started" }), null);
    assert.equal(list.length, FRESH.length);
    assert.equal(new Set(list.map((l) => l.scene)).size, FRESH.length);
    const groups = list.map((l) => l.group);
    assert.deepEqual([...groups].sort((a, b) => SITUATION_GROUPS.indexOf(a) - SITUATION_GROUPS.indexOf(b)), groups, "the groups are interleaved");
    assert.deepEqual(list.filter((l) => l.group === "yours").map((l) => l.scene), [
      "at-work", "small-talk", "apero", "indirect-no", "team-meeting", "coffee-break", "office-phone", "review-talk",
    ]);
    assert.ok(list.filter((l) => l.group === "near").every((l) => l.domain === "everyday"));
    assert.deepEqual(list.filter((l) => l.group === "rest").map((l) => l.domain), [...Array(14).fill("care"), ...Array(4).fill("hospitals"), ...Array(4).fill("schools"), ...Array(4).fill("relocation")]);
    assert.equal(list[0]!.state, "started");
    assert.deepEqual(list.filter((l) => l.next).map((l) => [l.scene, l.next]), [["at-work", "started"]]);
  });

  test("a carer's list opens with the care home, in the order a day there runs; picked situations keep the learner's own order", () => {
    const carer = orderSituations(CARER, FRESH, null);
    assert.deepEqual(carer.slice(0, 14).map((l) => l.scene), [
      "handover", "morning-care", "washing-dressing", "meals", "medication-round", "pain", "pain-detail",
      "doctor-rounds", "visitors", "relative-phone", "first-day", "evening-unrest", "at-the-door", "night-check",
    ]);
    // Then the hospital: the same reason, «for work in care or a hospital», in the order a stay runs.
    assert.deepEqual(carer.slice(14, 18).map((l) => l.scene), ["emergency", "admission", "discharge", "shift-colleagues"]);
    assert.ok(carer.slice(0, 18).every((l) => l.group === "yours"));
    assert.ok(carer.slice(18).every((l) => l.group === "rest"), "no everyday scene is 'in the same place' as a ward");
    const picked = orderSituations({ reasons: ["care" as const], situations: ["tram", "handover"] }, FRESH, null);
    assert.deepEqual(picked.slice(0, 2).map((l) => [l.scene, l.group]), [["tram", "yours"], ["handover", "yours"]]);
    assert.equal(picked[0]!.next, "chosen");
    // Everyday and the care home each hold one of the picks; the hospital and work modules hold none.
    assert.ok(picked.slice(2).every((l) => l.group === (l.domain === "everyday" || l.domain === "care" ? "near" : "rest")), "both domains of the picks are near; the others are the rest");
  });

  test("with no profile nothing is «yours», the order is the packs', and one is still recommended", () => {
    const list = orderSituations(null, FRESH, null);
    assert.deepEqual(list.map((l) => l.scene), FRESH.map((p) => p.scene));
    assert.ok(list.every((l) => l.group === "rest"));
    assert.deepEqual(list.filter((l) => l.next).map((l) => l.scene), ["shopping"]);
    assert.equal(orderSituations(null, everything("followed"), null).filter((l) => l.next).length, 0);
  });

  test("a short list shows where the learner is among their own, never all fourteen", () => {
    const yours = (progress: SituationProgress[]) => orderSituations(CARER, progress, null).filter((l) => l.group === "yours");
    const ids = (list: { scene: string }[]) => list.map((l) => l.scene);
    // Nothing done: the first five, in the learner's order, the next one first.
    const fresh = previewOf(yours(FRESH), PREVIEW_SIZE);
    assert.deepEqual(ids(fresh), ["handover", "morning-care", "washing-dressing", "meals", "medication-round"]);
    assert.equal(fresh[0]!.next, "reason");
    // Two followed: they drop off the front, and the window moves on without reshuffling.
    const moved = previewOf(yours(withStates({ handover: "followed", "morning-care": "followed" })), PREVIEW_SIZE);
    assert.deepEqual(ids(moved), ["washing-dressing", "meals", "medication-round", "pain", "pain-detail"]);
    // A situation begun far down the list is the next one, and it is shown in its place.
    const begun = previewOf(yours(withStates({ "night-check": "started" })), PREVIEW_SIZE);
    assert.deepEqual(ids(begun), ["handover", "morning-care", "washing-dressing", "meals", "night-check"]);
    assert.equal(begun.at(-1)!.next, "started");
    // Everything followed: the first five again. And a short list is all of it.
    assert.deepEqual(ids(previewOf(yours(everything("followed")), PREVIEW_SIZE)), ids(yours(FRESH)).slice(0, PREVIEW_SIZE));
    const work = orderSituations({ reasons: ["work" as const], situations: [] }, FRESH, null).filter((l) => l.group === "yours");
    // Work: the everyday office first, then the employers module, five at a time like any list.
    assert.deepEqual(ids(previewOf(work, PREVIEW_SIZE)), ["at-work", "small-talk", "apero", "indirect-no", "team-meeting"]);
  });

  test("the list does not reshuffle as lines are answered", () => {
    const before = orderSituations(CARER, FRESH, null).map((l) => l.scene);
    const after = orderSituations(CARER, withStates({ visitors: "started", handover: "followed", tram: "due" }), null).map((l) => l.scene);
    assert.deepEqual(after, before);
  });
});

describe("the words a screen needs for all of this", () => {
  test("every state, reason, group and review notice has wording in every language", () => {
    for (const locale of LOCALES) {
      const t = getDictionary(locale).situationRun;
      assert.deepEqual(Object.keys(t.states).sort(), [...SITUATION_STATES].sort(), `${locale} states`);
      assert.deepEqual(Object.keys(t.why).sort(), [...NEXT_REASONS].sort(), `${locale} reasons`);
      assert.deepEqual(Object.keys(t.groups).sort(), [...SITUATION_GROUPS].sort(), `${locale} groups`);
      assert.deepEqual(Object.keys(t.review).sort(), ["all", "none", "some"], `${locale} review`);
      assert.deepEqual(Object.keys(t.speakers).sort(), ["learner", "other"], `${locale} speakers`);
      assert.deepEqual(Object.keys(t.registers).sort(), ["formal", "informal"], `${locale} registers`);
      assert.match(t.ending.followed, /\{x\}.*\{y\}/, `${locale} ending`);
      assert.match(t.progress, /\{x\}.*\{y\}/, `${locale} progress`);
      for (const form of Object.values(t.ending.comeBack)) assert.match(form, /\{n\}/, `${locale} comeBack`);
    }
    assert.match(getDictionary("de").situationRun.review.none, /noch nicht von einer Muttersprachlerin oder einem Muttersprachler gelesen/);
  });
});
