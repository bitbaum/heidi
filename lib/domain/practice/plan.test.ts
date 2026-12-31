import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { SITUATIONS } from "../../situations/active.ts";
import { PACK_ITEMS } from "./published.ts";
import { adjacentPool, sittingPool } from "./pool.ts";
import {
  BEYOND_SHARE,
  NEW_SHARE,
  planSession,
  requeue,
  subjectOf,
  swapFresh,
  type Plan,
} from "./session.ts";
import { NO_MEMORY, REVIEWS_PER_DAY, scheduleAnswer, type Memory } from "./memory.ts";
import { EMPTY_MODEL, modelFrom, observe, type LearnerModel } from "./model.ts";
import { remember, type History } from "./history.ts";
import { seeded } from "./random.ts";
import { recordAnswer } from "./record.ts";
import {
  DIFFICULTIES,
  NUDGE_UP_AFTER,
  decodeDifficulty,
  difficultiesFor,
  fadedOut,
  levelCost,
  nudgeOf,
  stepDifficulty,
  targetLevel,
} from "./difficulty.ts";
import { MODES, MODE_KINDS, OFFERED_MODES, inMode, itemsFor } from "./mode.ts";
import { KINDS } from "./kinds/registry.ts";
import { catalogOf, courseProgress, newlyMet, pairOf, takeaway } from "./round.ts";
import { decodeSaved, restore } from "./resume.ts";
import { SESSION_SIZE, type PracticeItem } from "./types.ts";

const DAY = 86_400_000;
const START = new Date("2026-11-01T08:00:00Z");
const APERO = sittingPool({ kind: "scene", id: "apero" });

/**
 * A learner, simulated: sittings one after another, each answer recorded the
 * way the session screen records it (history, model, memory; a miss comes
 * back once). Deterministic — the answers come from a seed.
 */
function learner(items: readonly PracticeItem[], { seed = 1, rightShare = 0.7, beyond = [] as readonly PracticeItem[] } = {}) {
  const answers = seeded(seed);
  let model: LearnerModel = EMPTY_MODEL;
  let memory: Memory = NO_MEMORY;
  let history: History = [];
  let round = 0;
  const plans: Plan[] = [];
  return {
    plans,
    get memory() {
      return memory;
    },
    sit(now: Date, options: { rest?: "skip" | "fill"; difficulty?: "easier" | "fit" | "harder" } = {}): Plan {
      const plan = planSession({ items, beyond, saved: [], now, seen: history, model, memory, random: seeded(seed * 1000 + round++), ...options });
      plans.push(plan);
      let queue = plan.items;
      const asked: string[] = [];
      for (let at = 0; at < queue.length; at++) {
        const item = queue[at]!;
        const right = answers() < rightShare;
        history = remember(history, [item.id]);
        if (!asked.includes(item.id)) {
          model = observe(model, item, right ? "right" : "wrong");
          // A review asked in another form moves the card that was due (`recordAnswer`).
          memory = scheduleAnswer(memory, { id: plan.reviewOf[item.id] ?? item.id, kind: item.kind }, right ? "right" : "wrong", now);
        }
        if (!right) queue = [...queue.slice(0, at + 1), ...requeue({ remaining: queue.slice(at + 1), item, asked })];
        asked.push(item.id);
      }
      return plan;
    },
  };
}

const days = (n: number) => new Date(START.getTime() + n * DAY);
const ids = (plan: Plan) => plan.items.map((item) => item.id);

describe("a sitting shares its seats between reviews and new questions", () => {
  test("practising once a day, every sitting still brings new questions", () => {
    // The report this answers: ten daily sittings on «Am Apéro» held 24
    // different questions in 80 seats, and five of the ten had nothing new.
    // ONE LEARNER IS LUCK: which answers fall where moves the level band, and
    // with it whether a sitting has three new questions or four. Measured
    // 2026-12-03 over 200 seeds: 15% of learners met one sitting with three
    // while the order was the ranking, 22% once it was shuffled (`order.ts`).
    // So the promise is checked over many learners: never fewer than one
    // below the share, and most learners never even that.
    const fewestNew = Math.round(SESSION_SIZE * NEW_SHARE);
    let short = 0;
    const LEARNERS = 40;
    for (let seed = 1; seed <= LEARNERS; seed++) {
      const one = learner(APERO, { seed });
      for (let day = 0; day < 10; day++) one.sit(days(day));
      let wasShort = false;
      for (const [i, plan] of one.plans.entries()) {
        // Unless the reviews are over a day's cap: then new questions pause by
        // design while they catch up (`newShareFor`). Since words rest for two
        // days in every form (`SUBJECT_GAP_DAYS`), that happens once in 400
        // sittings here (measured 2026-12-16: learner 16, sitting 10, 29 waiting).
        const piled = plan.due.length + plan.waiting > REVIEWS_PER_DAY;
        assert.ok(piled || plan.fresh.length >= fewestNew - 1, `learner ${seed}, sitting ${i + 1} had ${plan.fresh.length} new questions`);
        assert.equal(plan.items.length, SESSION_SIZE);
        if (plan.fresh.length < fewestNew) wasShort = true;
      }
      if (wasShort) short++;
    }
    assert.ok(short <= LEARNERS * 0.35, `${short} of ${LEARNERS} learners met a sitting one new question short`);
    const owner = learner(APERO, { seed: 5 });
    for (let day = 0; day < 10; day++) owner.sit(days(day));
    const distinct = new Set(owner.plans.flatMap(ids));
    assert.ok(distinct.size >= SESSION_SIZE + 9 * fewestNew, `only ${distinct.size} different questions in ten sittings`);
  });

  test("reviews are delayed by a sitting, never dropped: what found no seat leads the next one", () => {
    // Half right: enough misses that level 1 does not "hold" and fade its
    // own reviews out from under this test (`fadedOut`, below).
    const owner = learner(APERO, { seed: 3, rightShare: 0.5 });
    const first = owner.sit(days(0));
    const second = owner.sit(days(3));
    // All eight are due three days later (a first miss comes back after one
    // day, a first right answer after three: FSRS-5's first stabilities); half
    // the seats are held for new ones.
    assert.equal(second.due.length, SESSION_SIZE - Math.round(SESSION_SIZE * NEW_SHARE));
    assert.equal(second.waiting, SESSION_SIZE - second.due.length);
    // By the card that was due: a review may be seated in another form (`reviewOf`).
    const cards = (plan: Plan) => plan.due.map((id) => plan.reviewOf[id] ?? id);
    assert.ok(cards(second).every((id) => ids(first).includes(id)));
    const third = owner.sit(days(3.01));
    const waited = ids(first).filter((id) => !cards(second).includes(id));
    assert.deepEqual(cards(third).sort(), [...waited].sort(), "the reviews that waited are asked next");
  });

  test("with nothing new left, the reviews take the whole sitting", () => {
    const few = APERO.slice(0, 6);
    const owner = learner(few, { rightShare: 1 });
    owner.sit(days(0));
    const next = owner.sit(days(3));
    assert.equal(next.fresh.length, 0);
    assert.equal(next.due.length, 6);
  });
});

describe("a question answered and not yet due is not asked again", () => {
  test("several sittings in one day never repeat a question", () => {
    const owner = learner(APERO, { seed: 4 });
    for (let i = 0; i < 6; i++) owner.sit(new Date(START.getTime() + i * 600_000));
    const all = owner.plans.flatMap(ids);
    assert.equal(new Set(all).size, all.length);
  });

  test("a question shown and skipped stays out for the next sittings, then returns", () => {
    const [skipped, ...others] = APERO;
    // Skipped: in the history, with no answer and so no due date.
    const justNow = planSession({ items: APERO, saved: [], now: START, seen: [skipped!.id] });
    assert.ok(!ids(justNow).includes(skipped!.id));
    const filler = others.slice(0, 40).map((item) => item.id);
    const later = planSession({ items: [skipped!], saved: [], now: START, seen: [skipped!.id, ...filler] });
    assert.deepEqual(ids(later), [skipped!.id]);
  });

  test("a used-up scope says so instead of looping — and repeats only when asked to", () => {
    const small = APERO.slice(0, 12);
    const owner = learner(small, { rightShare: 1 });
    owner.sit(START);
    const second = owner.sit(new Date(START.getTime() + 60_000));
    assert.equal(second.items.length, 4, "the four left, and no filler");
    assert.equal(second.left, 0);
    const third = owner.sit(new Date(START.getTime() + 120_000));
    assert.deepEqual(third.items, [], "nothing due and nothing new: an empty plan, which the screen names");
    const anyway = owner.sit(new Date(START.getTime() + 180_000), { rest: "fill" });
    assert.equal(anyway.items.length, SESSION_SIZE);
    assert.equal(anyway.early.length, SESSION_SIZE);
  });

  test("`left` counts what the scope still has to show", () => {
    const first = planSession({ items: APERO, saved: [], now: START });
    assert.equal(first.left, APERO.length - first.fresh.length);
  });
});

describe("consecutive questions and consecutive sittings differ", () => {
  test("one question per word or line in a sitting", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const plan = planSession({ items: APERO, saved: [], now: START, random: seeded(seed) });
      const subjects = plan.items.map(subjectOf);
      assert.equal(new Set(subjects).size, subjects.length, `seed ${seed}: ${subjects.join(", ")}`);
    }
  });

  test("no two neighbours of one kind, and the kinds rotate between sittings", () => {
    // One simulated learner, one seed: a sampling check, not a guarantee (grammar is about 6% of the items, so an unlucky seed can sit four times without one; seed 5 did once the pack's regional rules grew, seed 1 once the word fields were split, 2026-12-06, and seed 4 once the questions a reader without Zurich German solves left the pool, 2026-12-16).
    const owner = learner(PACK_ITEMS, { seed: 2 });
    for (let i = 0; i < 4; i++) owner.sit(new Date(START.getTime() + i * 600_000));
    for (const plan of owner.plans) {
      for (let i = 1; i < plan.items.length; i++) assert.notEqual(plan.items[i]!.kind, plan.items[i - 1]!.kind);
    }
    const kinds = new Set(owner.plans.flatMap((plan) => plan.items.map((item) => item.kind)));
    assert.ok(kinds.size >= 12, `only ${kinds.size} kinds in four sittings`);
    const sources = new Set(owner.plans.flatMap((plan) => plan.items.map((item) => item.source.kind)));
    assert.ok(sources.has("word") && sources.has("situation") && sources.has("grammar"), [...sources].join(","));
  });

  test("the same seed is the same sitting; another seed is another", () => {
    const sit = (seed: number) => ids(planSession({ items: APERO, saved: [], now: START, random: seeded(seed) }));
    assert.deepEqual(sit(7), sit(7));
    assert.notDeepEqual(sit(7), sit(8));
  });
});

describe("questions from outside the scope", () => {
  // What a caller MAY pass as `beyond`: here, the questions of two other scenes.
  const own = new Set(APERO.map((item) => item.id));
  const next = sittingPool({ kind: "scenes", id: "small-talk,at-work" }).filter((item) => !own.has(item.id));

  test("a sitting on a scene is given none: it asks about the scene it was opened on", () => {
    // The regression: a quarter of "practise the handover" came from the other
    // care scenes, so a learner met a line from a situation they had not opened.
    for (const id of ["apero", "handover", "shopping"]) assert.deepEqual(adjacentPool({ kind: "scene", id }), [], id);
    assert.deepEqual(adjacentPool({ kind: "scenes", id: "apero,handover" }), []);
    assert.deepEqual(adjacentPool({ kind: "topic", id: "articles" }), []);
    assert.deepEqual(adjacentPool({ kind: "all" }), []);
    assert.ok(next.length > 0);
  });

  test("take a quarter of the sitting while the scope has new questions, and more when it has none", () => {
    const plan = planSession({ items: APERO, beyond: next, saved: [], now: START, random: seeded(1) });
    assert.equal(plan.beyond.length, Math.round(SESSION_SIZE * BEYOND_SHARE));
    assert.equal(plan.fresh.length, SESSION_SIZE - plan.beyond.length);

    let memory: Memory = NO_MEMORY;
    for (const item of APERO) memory = scheduleAnswer(memory, item, "right", START);
    const usedUp = planSession({ items: APERO, beyond: next, saved: [], now: new Date(START.getTime() + 60_000), memory });
    assert.equal(usedUp.beyond.length, SESSION_SIZE, "the neighbours carry the sitting");
    assert.equal(usedUp.left, 0);
  });
});

describe("difficulty: the learner's own lever", () => {
  const holding = (level: "1" | "2"): LearnerModel =>
    modelFrom((name) => (name === "levels" ? Object.fromEntries((level === "2" ? ["1", "2"] : ["1"]).map((l) => [l, { asked: 16, missed: 0 }])) : {}));
  const levelsOf = (plan: Plan) => plan.items.map((item) => item.source.level);

  test("three settings, one band apart, kept inside the three levels", () => {
    assert.equal(targetLevel(EMPTY_MODEL, "fit"), 1);
    assert.equal(targetLevel(EMPTY_MODEL, "harder"), 2);
    assert.equal(targetLevel(EMPTY_MODEL, "easier"), 1);
    assert.equal(targetLevel(holding("2"), "fit"), 3);
    assert.equal(targetLevel(holding("2"), "harder"), 3);
    assert.equal(targetLevel(holding("2"), "easier"), 2);
    // A button that would change nothing is not offered.
    assert.deepEqual(difficultiesFor(EMPTY_MODEL), ["fit", "harder"]);
    assert.deepEqual(difficultiesFor(holding("1")), [...DIFFICULTIES]);
    assert.deepEqual(difficultiesFor(holding("2")), ["easier", "fit"]);
    assert.equal(stepDifficulty("fit", 1), "harder");
    assert.equal(stepDifficulty("harder", 1), "harder");
    assert.equal(stepDifficulty("fit", -1), "easier");
    assert.equal(decodeDifficulty('"easier"'), "easier");
    assert.equal(decodeDifficulty('"brutal"'), null);
  });

  test("the setting decides the level of the NEW questions", () => {
    // The level aimed at, and one band of stretch above it — never below.
    for (const [difficulty, level] of [["fit", 1], ["harder", 2]] as const) {
      for (const seed of [1, 2, 3]) {
        const plan = planSession({ items: PACK_ITEMS, saved: [], now: START, difficulty, random: seeded(seed) });
        const levels = levelsOf(plan);
        assert.ok(levels.every((l) => l === level || l === level + 1), `${difficulty}: ${levels.join(",")}`);
        assert.ok(levels.filter((l) => l === level).length >= SESSION_SIZE / 2, `${difficulty}: mostly on the level — ${levels.join(",")}`);
        assert.equal(new Set(plan.items.map((item) => item.kind)).size, SESSION_SIZE, "and every question a different kind");
      }
    }
    const hard = planSession({ items: PACK_ITEMS, saved: [], now: START, model: holding("1"), difficulty: "harder", random: seeded(3) });
    assert.ok(levelsOf(hard).every((l) => l === 3), levelsOf(hard).join(","));
  });

  test("once level 1 holds, «like German» questions leave «just right» and «harder» — and return on «easier»", () => {
    // The owner's screenshot: «Was mached Sie beruflich?» = «Was machen Sie
    // beruflich?», with level 1 already marked as holding on the dashboard.
    const model = holding("1");
    for (const difficulty of ["fit", "harder"] as const) {
      for (const seed of [1, 2, 3]) {
        const plan = planSession({ items: PACK_ITEMS, saved: [], now: START, model, difficulty, random: seeded(seed) });
        assert.ok(!levelsOf(plan).includes(1), `${difficulty}, seed ${seed}: ${levelsOf(plan).join(",")}`);
      }
    }
    const easier = planSession({ items: PACK_ITEMS, saved: [], now: START, model, difficulty: "easier", random: seeded(1) });
    assert.ok(levelsOf(easier).includes(1));
  });

  test("an easy question answered right is not brought back for review; one that was missed is", () => {
    // Two different words: two reviews of one word wait for different sittings (`planSession`).
    const first = PACK_ITEMS.find((item) => item.source.level === 1)!;
    const easy = [first, PACK_ITEMS.find((item) => item.source.level === 1 && subjectOf(item) !== subjectOf(first))!] as [PracticeItem, PracticeItem];
    assert.equal(fadedOut(easy[0], { lapses: 0 }, 2), true);
    assert.equal(fadedOut(easy[0], { lapses: 1 }, 2), false);
    assert.equal(fadedOut(easy[0], { lapses: 0 }, 1), false, "on its own level it is reviewed like anything else");
    assert.equal(fadedOut(easy[0], undefined, 3), false, "never answered is not faded, it is new");
    const rule = PACK_ITEMS.find((item) => item.source.level === 2)!;
    assert.equal(fadedOut(rule, { lapses: 0 }, 3), false, "a sound rule keeps its reviews at any level");

    let memory = scheduleAnswer(NO_MEMORY, easy[0], "right", days(-3));
    memory = scheduleAnswer(scheduleAnswer(memory, easy[1], "right", days(-5)), easy[1], "wrong", days(-3));
    const plan = planSession({ items: PACK_ITEMS, saved: [], now: START, model: holding("1"), memory });
    assert.ok(!ids(plan).includes(easy[0].id));
    const dueCards = (p: Plan) => p.due.map((id) => p.reviewOf[id] ?? id);
    assert.ok(dueCards(plan).includes(easy[1].id));
    const easier = planSession({ items: PACK_ITEMS, saved: [], now: START, model: holding("1"), memory, difficulty: "easier" });
    assert.ok(dueCards(easier).includes(easy[0].id), "on «easier» it is on the level again, and due");
  });

  test("off the target, above costs less than below", () => {
    const at = (level: 1 | 2 | 3) => PACK_ITEMS.find((item) => item.source.level === level)!;
    assert.equal(levelCost(at(2), 2), 0);
    assert.ok(levelCost(at(3), 2) < levelCost(at(1), 2), "when the band runs out, harder before «like German»");
    assert.ok(levelCost(at(2), 3) < levelCost(at(1), 3));
    assert.ok(levelCost(at(2), 1) < levelCost(at(3), 1));
  });

  test("a run of first-try right answers suggests a step up; repeated misses a step down; a skip neither", () => {
    const right = Array.from({ length: NUDGE_UP_AFTER }, () => "right" as const);
    assert.equal(nudgeOf(right), 1);
    assert.equal(nudgeOf(right.slice(1)), 0);
    assert.equal(nudgeOf(["right", "right", "wrong", "right", "right"]), 0);
    assert.equal(nudgeOf(["wrong", "right", "wrong", "wrong"]), -1);
    assert.equal(nudgeOf(["wrong", "skipped", "skipped", "wrong"]), 0);
    assert.equal(nudgeOf([...right.slice(1), "skipped", "right"]), 1, "a skip does not break a run");
  });

  test("changing level mid-sitting swaps only the new questions still ahead", () => {
    const plan = planSession({ items: PACK_ITEMS, saved: [], now: START, random: seeded(2) });
    const queue = plan.items;
    const replacements = planSession({
      items: PACK_ITEMS, saved: [], now: START, difficulty: "harder", newOnly: true, without: ids(plan), size: 3, random: seeded(2),
    }).items;
    assert.equal(replacements.length, 3);
    assert.ok(replacements.every((item) => !ids(plan).includes(item.id)));

    // The second question was missed and waits for its second attempt.
    const withRepeat = [...queue.slice(0, 4), queue[1]!, ...queue.slice(4)];
    const swapped = swapFresh({ queue: withRepeat, at: 2, fresh: plan.fresh, replacements });
    assert.deepEqual(swapped.slice(0, 3), withRepeat.slice(0, 3), "what was asked stays");
    assert.equal(swapped[4], queue[1], "a second attempt is not a matter of level");
    assert.deepEqual([swapped[3], swapped[5], swapped[6]], replacements);
    assert.equal(swapped.length, withRepeat.length);
    // A review ahead is left alone.
    const kept = swapFresh({ queue, at: 0, fresh: plan.fresh.filter((id) => id !== queue[3]!.id), replacements });
    assert.equal(kept[3], queue[3]);
  });
});

describe("modes: a few named mixes over the kinds", () => {
  test("every kind belongs to exactly one of the modes that say WHAT is practised", () => {
    const what = ["understand", "words", "grammar", "write"] as const;
    for (const kind of KINDS) {
      const homes = what.filter((mode) => MODE_KINDS.get(mode)!.has(kind.id));
      assert.equal(homes.length, 1, `${kind.id}: ${homes.join(", ") || "no mode"}`);
    }
  });

  test("«write» is building and translating; the modes without a keyboard hold no typed kind", () => {
    assert.deepEqual([...MODE_KINDS.get("write")!].sort(), ["build", "transform", "translate"]);
    for (const mode of ["understand", "words", "grammar"] as const) {
      for (const kind of KINDS) if (MODE_KINDS.get(mode)!.has(kind.id)) assert.notEqual(kind.answering, "write", kind.id);
    }
  });

  test("every offered mode has questions, and the chooser offers a handful", () => {
    assert.ok(OFFERED_MODES.length <= 6);
    for (const mode of OFFERED_MODES) {
      assert.ok(MODES.includes(mode));
      assert.ok(itemsFor(PACK_ITEMS, mode, "practice").length >= 100, mode);
    }
    assert.ok(PACK_ITEMS.every((item) => inMode(item, "mixed")));
  });
});

describe("the end of a sitting", () => {
  const plan = planSession({ items: APERO, saved: [], now: START, random: seeded(1) });
  const outcomes = plan.items.map((item, i) => ({ id: item.id, outcome: i === 0 ? "skipped" : i % 3 === 0 ? "wrong" : "right" }));

  test("names what was new and answered — not what was skipped, and each once", () => {
    const met = newlyMet(plan.items, [...outcomes, outcomes[3]!], plan.fresh);
    assert.ok(met.length > 0);
    assert.ok(!met.some((entry) => entry.id === plan.items[0]!.id));
    assert.equal(new Set(met.map((entry) => entry.id)).size, met.length);
    assert.deepEqual(newlyMet(plan.items, outcomes, []), [], "a sitting of reviews met nothing new");
  });

  test("offers one thing to take away, as both halves of a sentence", () => {
    const one = takeaway(plan.items, outcomes, plan.fresh);
    assert.ok(one && one.dialect && one.german);
    assert.equal(takeaway(plan.items, [], plan.fresh), null);
    // Of two new lines both answered right, the one further from German.
    const verifies = PACK_ITEMS.filter((item) => item.kind === "verify");
    const near = verifies.find((item) => item.source.level === 1)!;
    const far = verifies.find((item) => item.source.level === 3 && item.said.length <= 60)!;
    const both = [near, far];
    const right = both.map((item) => ({ id: item.id, outcome: "right" }));
    assert.equal(takeaway(both, right, both.map((item) => item.id))!.dialect, far.said);
  });

  test("a takeaway is a pair that is true on its own", () => {
    // A gap's word beside its whole sentence's meaning is not a translation.
    const pick = PACK_ITEMS.find((item) => item.kind === "pick")!;
    assert.equal(pairOf(pick).german, undefined);
    assert.equal(takeaway([pick], [{ id: pick.id, outcome: "right" }], [pick.id]), null);
    // A card is read by its direction: the dialect is always the dialect.
    const produce = PACK_ITEMS.find((item) => item.kind === "card" && item.direction === "produce")!;
    const recognise = PACK_ITEMS.find((item) => item.kind === "card" && item.direction === "recognise" && item.source.kind === "word" && produce.source.kind === "word" && item.source.word === produce.source.word)!;
    assert.deepEqual(pairOf(produce), pairOf(recognise));
  });

  test("counts words met and scenes started against what the course holds", () => {
    const catalog = catalogOf(PACK_ITEMS);
    assert.ok(catalog.words.length > 100);
    assert.equal(catalog.scenes.length, SITUATIONS.flatMap((pack) => pack.situations).length);
    assert.deepEqual(courseProgress(EMPTY_MODEL, catalog).words, { n: 0, total: catalog.words.length });
    let model = EMPTY_MODEL;
    for (const item of APERO.slice(0, 30)) model = observe(model, item, "right");
    const progress = courseProgress(model, catalog);
    assert.equal(progress.scenes.n, 1);
    assert.ok(progress.words.n <= catalog.words.length);
    // A sound rule is recorded on the words axis too; it is not a word of the course.
    const rule = PACK_ITEMS.find((item) => item.source.kind === "rule")!;
    assert.equal(courseProgress(observe(EMPTY_MODEL, rule, "right"), catalog).words.n, 0);
  });

  test("a sitting picked up again still knows what was new", () => {
    const saved = { key: "mixed|scene:apero", ids: ids(plan), at: 2, outcomes: [], savedAt: START.toISOString(), plan: { fresh: plan.fresh, beyond: [], left: plan.left } };
    const decoded = decodeSaved(JSON.stringify(saved))!;
    assert.deepEqual(decoded.plan, saved.plan);
    assert.deepEqual(restore(decoded, saved.key, APERO, START)!.plan.fresh, plan.fresh);
    // A record from before plans existed resumes, naming nothing as new.
    const old = decodeSaved(JSON.stringify({ ...saved, plan: undefined }))!;
    assert.deepEqual(restore(old, saved.key, APERO, START)!.plan, { fresh: [], beyond: [], left: 0 });
    assert.equal(decodeSaved(JSON.stringify({ ...saved, plan: { fresh: "x" } }))!.plan, undefined);
  });
});

describe("a review comes back in another form", () => {
  test("a due question with a sibling about the same subject is asked as the sibling", () => {
    // A subject the pack asks in more than one form.
    const bySubject = new Map<string, PracticeItem[]>();
    for (const item of PACK_ITEMS) {
      const subject = subjectOf(item);
      if (!subject.startsWith("item:")) bySubject.set(subject, [...(bySubject.get(subject) ?? []), item]);
    }
    const family = [...bySubject.values()].find((list) => new Set(list.map((i) => i.kind)).size >= 3)!;
    const first = family[0]!;
    const memory = scheduleAnswer(NO_MEMORY, first, "wrong", days(-2));
    const plan = planSession({ items: PACK_ITEMS, saved: [], now: START, memory, random: seeded(4) });
    const seated = plan.items.find((item) => plan.reviewOf[item.id] === first.id);
    assert.ok(seated, "the review is seated as another question");
    assert.equal(subjectOf(seated), subjectOf(first));
    assert.notEqual(seated.kind, first.kind);
    assert.ok(!ids(plan).includes(first.id), "and not also as itself");

    // Answering the stand-in moves the card that was due, and makes no second card.
    const after = recordAnswer({ history: [], model: EMPTY_MODEL, memory }, { item: seated, outcome: "right", first: true, kind: "taught" }, START, family);
    assert.ok(after.memory![first.id]!.due > START.getTime());
    assert.equal(after.memory![seated.id], undefined);
  });

  test("a question with no sibling is asked as itself", () => {
    const alone = PACK_ITEMS.find((item) => PACK_ITEMS.filter((other) => subjectOf(other) === subjectOf(item)).length === 1)!;
    const memory = scheduleAnswer(NO_MEMORY, alone, "wrong", days(-2));
    const plan = planSession({ items: PACK_ITEMS, saved: [], now: START, memory, random: seeded(4) });
    assert.ok(plan.due.includes(alone.id));
    assert.deepEqual(plan.reviewOf, {});
  });

  test("twelve daily sittings, all right: most questions are ones not asked before", () => {
    // Before this rule: 52 different questions in 96. The identical question
    // came back on its day, in the same form.
    const owner = learner(PACK_ITEMS, { seed: 5, rightShare: 1 });
    const asked: string[] = [];
    for (let day = 0; day < 12; day++) asked.push(...ids(owner.sit(days(day))));
    assert.ok(new Set(asked).size >= 75, `${new Set(asked).size} different questions in ${asked.length}`);
  });
});

test("nobody is asked to type in their first two sittings, and typing still arrives after", async () => {
  // Measured 2026-11-28: a brand-new learner met a typed translation in 55% of
  // first sittings. Tapping is the default; typing is a later, harder turn.
  const { PACK_ITEMS } = await import("./published.ts");
  const { WRITE_AFTER } = await import("./session.ts");
  const { KIND_BY_ID } = await import("./kinds/registry.ts");
  const typed = (kind: PracticeItem["kind"]) => KIND_BY_ID.get(kind)?.answering === "write";
  const now = new Date("2026-11-28T10:00:00Z");
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) {
    const first = planSession({ items: PACK_ITEMS, saved: [], now, random });
    assert.ok(!first.items.some((item) => typed(item.kind)), "a typed question in a first sitting");
  }
  // Somebody with history gets them again…
  const seen = PACK_ITEMS.slice(0, WRITE_AFTER).map((item) => item.id);
  let later = 0;
  for (let i = 0; i < 40; i++) later += planSession({ items: PACK_ITEMS, saved: [], now, random, seen }).items.filter((item) => typed(item.kind)).length;
  assert.ok(later > 0, "typed questions never come back");
  // …and a sitting scoped to typed questions alone is honoured from the start.
  const onlyTyped = PACK_ITEMS.filter((item) => typed(item.kind));
  assert.ok(planSession({ items: onlyTyped, saved: [], now, random }).items.length > 0);
});

test("a brand-new learner's first question is answered with a tap", async () => {
  // Measured 2026-11-29: 16% of first sittings opened on a card with nothing to press.
  const { PACK_ITEMS } = await import("./published.ts");
  const { KIND_BY_ID } = await import("./kinds/registry.ts");
  const now = new Date("2026-11-29T10:00:00Z");
  for (let i = 0; i < 200; i++) {
    let seed = i * 7919 + 3;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const first = planSession({ items: PACK_ITEMS, saved: [], now, random }).items[0]!;
    assert.equal(KIND_BY_ID.get(first.kind)?.answering, "tap", `sitting ${i} opened on ${first.kind}`);
  }
});

test("a brand-new learner's first question shows its meaning, in every course", async () => {
  // Counted 2026-12-24 over 150 first sittings per course: 48 to 58 opened on a screen with no word in the learner's language.
  const { courseData } = await import("../../course/data.ts");
  const { bridgeTextsOf } = await import("./glossed.ts");
  const now = new Date("2026-12-24T10:00:00Z");
  for (const course of ["gsw-zh", "de-ch", "fr-ch", "en"] as const) {
    const { items } = courseData(course).bank;
    for (let i = 0; i < 40; i++) {
      const first = planSession({ items, saved: [], now, random: seeded(i * 7919 + 3) }).items[0]!;
      assert.ok(first.kind === "verify" || bridgeTextsOf(first).length > 0, `${course}, sitting ${i} opened on ${first.kind}`);
    }
  }
});
