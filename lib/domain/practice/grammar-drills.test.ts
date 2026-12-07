import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { check } from "../../variety/check.ts";
import { courseJudges, difficultyOf, tiersOf, topTierOf, TIERS } from "../mastery/difficulty.ts";
import { askable, fromDrillSet } from "./kinds/drill.ts";
import { wayFor, writable } from "./ladder.ts";
import { NAIL_MIX, harderAhead, nailMarks, nailNext, nailProgress, pickNail } from "./nail.ts";
import { sittingPool } from "./pool.ts";
import { ASKED_ITEMS, PACK_ITEMS } from "./published.ts";
import { seeded } from "./random.ts";
import { parseScope } from "./scope.ts";
import { parseGoal, sessionPath, sittingKey } from "./sitting.ts";
import { subjectOf } from "./subject.ts";
import type { PracticeItem } from "./types.ts";

/**
 * G, 2026-12-06, after training the modal verbs: "all the questions there are
 * the same, there are very few of them … it's too easy … there is zero
 * thought put into them." The topic had three example sentences and a drill
 * that asked the same six questions every run. These hold the depth
 * (`gsw-zh-drills.ts`) and the fresh mix (`nail.ts`) in place.
 */
const TOPICS = ZURICH_GERMAN.grammar ?? [];
const DRILLS = PACK_ITEMS.filter(fromDrillSet);
const fold = (text: string) => text.normalize("NFC").toLocaleLowerCase("de").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const of = (topic: string) => DRILLS.filter((item) => item.source.kind === "grammar" && item.source.topic === topic);

/** Topics below this many questions are listed here with the reason; none today. */
const MIN_QUESTIONS = 20;
const MIN_MODAL_DRILLS = 40;
const THIN: Readonly<Record<string, string>> = {};

describe("how deep each grammar topic's practice is", () => {
  test("the modal verbs have at least forty drills, on all three levels, a real share of each", () => {
    const modals = of("modals");
    assert.ok(modals.length >= MIN_MODAL_DRILLS, `${modals.length} modal drills`);
    for (const tier of TIERS) {
      const n = modals.filter((item) => topTierOf(item) === tier).length;
      assert.ok(n >= 8, `${n} modal drills at ${tier}`);
    }
  });

  test("every topic has at least twenty questions and all three levels", () => {
    for (const topic of TOPICS) {
      if (THIN[topic.id]) continue;
      const pool = sittingPool({ kind: "topic", id: topic.id });
      assert.ok(pool.length >= MIN_QUESTIONS, `${topic.id} has ${pool.length} questions`);
      for (const tier of TIERS) assert.ok(pool.some((item) => topTierOf(item) === tier), `${topic.id} asks nothing at ${tier}`);
    }
    for (const id of Object.keys(THIN)) assert.ok(TOPICS.some((t) => t.id === id), `${id} is listed as thin and is not a topic`);
  });

  test("the modal drills cover every person, every modal, the subordinate clause, both negations, the past and the polite forms", () => {
    const lines = (TOPICS.find((t) => t.id === "modals")?.drills ?? []).map((d) => d.target);
    const has = (pattern: RegExp) => lines.filter((line) => pattern.test(line)).length;
    // Persons: ich, du, er/si/es, mir, ihr, si (they), Sie.
    for (const [who, pattern] of [
      ["ich", /\b[Ii]ch (cha|mues|wott|darf|söll|möcht)\b|\b(Darf|Söll) ich\b/],
      ["du", /\b(chasch|muesch|wotsch|darfsch)\b/i],
      ["er/si/es", /\b(De Marco|Er|Si|Das) (cha|mues|wott|sött|hät)\b/],
      ["mir", /\b[Mm]ir (müend|chönd|wänd|dörfed|händ)\b|\bMüend mir\b/],
      ["ihr", /\bIhr (chönd|müend|dörfed)\b/],
      ["si (plural)", /\b(D Nachbere|Si|D Chind) (wänd|händ)\b/],
      ["Sie", /\b(Dörfed|Chönnted|Möchted|Chönd) Sie\b|\bSie müend\b/],
    ] as const) {
      assert.ok(has(pattern) >= 1, `no modal drill for ${who}`);
    }
    for (const stem of [/\bch(a|asch|önd|önne|önnted)\b/i, /\bm(ues|uesch|üend|üesse)\b/i, /\bw(ott|otsch|änd|ele)\b/i, /\bd(arf|arfsch|örfed|örfe)\b/i, /\bs(öll|ött)\b/i, /\bmöcht(ed)?\b/i]) {
      assert.ok(has(stem) >= 2, `fewer than two drills with ${stem}`);
    }
    assert.ok(has(/, (wil|dass|öb|wo|wänn) /) >= 5, "subordinate clauses");
    assert.ok(has(/\b(muesch|mues|müend) (\S+ )?nöd\b/) >= 2, "«mues nöd»: need not");
    assert.ok(has(/\b(darfsch|darf|dörfed) (\S+ )*nöd\b/) >= 2, "«darf nöd»: must not");
    assert.ok(has(/\b(ha|hät|händ|hett) .*\b(chönne|müesse|wele|dörfe) \S+/) >= 8, "the past with two infinitives");
    assert.ok(has(/\b(Chönnted|Möchted|sött|möcht)\b/) >= 5, "polite forms");
  });
});

describe("each drill is one sound question", () => {
  test("ids are unique, and so is every sentence and every meaning, the page's examples included", () => {
    const ids = PACK_ITEMS.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length, "duplicate question ids");
    for (const topic of TOPICS) {
      const drills = topic.drills ?? [];
      assert.equal(new Set(drills.map((d) => d.id)).size, drills.length, `${topic.id}: duplicate drill ids`);
      for (const d of drills) assert.match(d.id, /^[\p{Ll}\p{N}]+(-[\p{Ll}\p{N}]+)*$/u, `${topic.id}: «${d.id}» is not a lowercase hyphenated id`);
    }
    const targets = new Map<string, string>();
    const bridges = new Map<string, string>();
    for (const topic of TOPICS) {
      for (const line of [...topic.examples.map((e, i) => ({ ...e, id: `example ${i}` })), ...(topic.drills ?? [])]) {
        const where = `${topic.id}:${line.id}`;
        assert.equal(targets.get(fold(line.target)), undefined, `«${line.target}» is in ${where} and ${targets.get(fold(line.target))}`);
        targets.set(fold(line.target), where);
        // The page's own examples may share a meaning with each other; a drill may not repeat one.
        if (!line.id.startsWith("example")) assert.equal(bridges.get(fold(line.bridge)), undefined, `«${line.bridge}» is in ${where} and ${bridges.get(fold(line.bridge))}`);
        bridges.set(fold(line.bridge), where);
      }
    }
  });

  test("no two drills of a topic are one frame with one word changed", () => {
    for (const topic of TOPICS) {
      const lines = [...topic.examples, ...(topic.drills ?? [])].map((d) => ({ target: d.target, words: fold(d.target).split(" ") }));
      for (let a = 0; a < lines.length; a++) {
        for (let b = a + 1; b < lines.length; b++) {
          const [x, y] = [lines[a]!.words, lines[b]!.words];
          if (x.length !== y.length || x.length < 4) continue;
          const differ = x.filter((w, i) => w !== y[i]).length;
          assert.ok(differ >= 2, `${topic.id}: «${lines[a]!.target}» and «${lines[b]!.target}» differ in one word`);
        }
      }
    }
  });

  test("every drill is asked: it makes a question, passes the dialect gate and meets the question standard", () => {
    const asked = new Set(ASKED_ITEMS.map((item) => item.id));
    let written = 0;
    for (const topic of TOPICS) {
      for (const drill of topic.drills ?? []) {
        written += 1;
        assert.ok(askable(drill), `${topic.id}:${drill.id} cannot be asked as «${drill.ask}»`);
        assert.equal(check(drill.target, ZURICH_GERMAN).ok, true, `${topic.id}:${drill.id} does not pass the gate: «${drill.target}»`);
        const kind = drill.ask === "choose" ? "pick" : drill.ask === "build" ? "build" : "translate";
        assert.ok(asked.has(`${kind}:drill:${topic.id}:${drill.id}`), `${topic.id}:${drill.id} is written and not asked`);
      }
    }
    assert.equal(DRILLS.length, written);
  });

  test("wrong options: three, unique, never the answer, not even in another case or with a stop", () => {
    for (const item of DRILLS) {
      if (item.kind !== "pick") continue;
      assert.equal(item.options.length, 4, item.id);
      const folded = item.options.map(fold);
      assert.equal(new Set(folded).size, 4, `${item.id}: two options are the same: ${item.options.join(" / ")}`);
      assert.ok(folded.every((o) => o.length > 0 && !/\s/.test(o)), `${item.id}: an option is not one word`);
      assert.ok(item.prompt.includes("____"), `${item.id}: no gap`);
      // Capitalised like the gap: a capital must not give the answer away.
      const capital = (o: string) => /^\p{Lu}/u.test(o);
      assert.ok(item.options.every((o) => capital(o) === capital(item.options[item.answer]!)), `${item.id}: options differ in their capital`);
    }
  });

  test("extra tiles of a built drill are not words of its sentence", () => {
    for (const item of DRILLS) {
      if (item.kind !== "build") continue;
      const own = new Set(item.words.map(fold));
      assert.ok(item.words.length >= 3 && item.words.length <= 9, `${item.id}: ${item.words.length} tiles`);
      assert.ok(item.extra.length >= 1 && item.extra.length <= 2, `${item.id}: ${item.extra.length} extra tiles`);
      for (const extra of item.extra) assert.ok(!own.has(fold(extra)), `${item.id}: «${extra}» is a word of the sentence`);
    }
  });

  test("Hard is typed: a drill is Hard only when written, and then the course judges it", () => {
    for (const item of DRILLS) {
      for (const { way, tier } of tiersOf(item)) {
        if (tier === "hard") assert.equal(way, "type", `${item.id} is Hard by ${way}`);
      }
      if (item.kind === "translate") {
        assert.equal(difficultyOf(item, "type"), "hard", `${item.id} is not Hard when typed`);
        assert.equal(courseJudges(item, "type"), true, item.id);
      } else {
        assert.notEqual(topTierOf(item), "hard", `${item.id} can be Hard without typing`);
      }
    }
  });
});

describe("a fresh mix each run (`?goal=mix`)", () => {
  const pool = sittingPool({ kind: "topic", id: "modals" });
  const pick = (seed: number, stats = {}) => pickNail({ items: pool, stats, memory: {}, now: new Date("2026-12-06T12:00:00Z"), random: seeded(seed), mix: true });

  test("one run holds no question twice and no two questions on one subject", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { targets } = pick(seed);
      assert.equal(targets.length, NAIL_MIX);
      assert.equal(new Set(targets.map((t) => t.id)).size, targets.length);
      assert.equal(new Set(targets.map(subjectOf)).size, targets.length);
    }
  });

  test("two runs differ, and the same seed gives the same run", () => {
    const ids = (seed: number) => pick(seed).targets.map((t) => t.id);
    assert.deepEqual(ids(7), ids(7));
    assert.notDeepEqual([...ids(7)].sort(), [...ids(8)].sort());
    const seen = new Set([1, 2, 3, 4, 5, 6].flatMap(ids));
    assert.ok(seen.size >= 30, `six runs reached ${seen.size} of ${pool.length} questions`);
  });

  test("what was never asked, and what was missed last, is drawn more often than what was answered right", () => {
    const now = new Date("2026-12-06T12:00:00Z").getTime();
    const subjects = [...new Set(pool.map(subjectOf))];
    const right = new Set(subjects.slice(0, 20));
    const missed = new Set(subjects.slice(20, 30));
    const stats = Object.fromEntries([
      ...[...right].map((s) => [s, { seen: 1, right: 1, typed: 0, ms: 0, at: now }] as const),
      ...[...missed].map((s) => [s, { seen: 1, right: 0, typed: 0, ms: 0, at: now, wrong: now }] as const),
    ]);
    const drawn = { right: 0, missed: 0, unseen: 0 };
    for (let seed = 1; seed <= 200; seed++) {
      for (const t of pick(seed, stats).targets) {
        const s = subjectOf(t);
        drawn[right.has(s) ? "right" : missed.has(s) ? "missed" : "unseen"] += 1;
      }
    }
    const per = { right: drawn.right / right.size, missed: drawn.missed / missed.size, unseen: drawn.unseen / (subjects.length - 30) };
    assert.ok(per.missed > per.unseen && per.unseen > per.right, JSON.stringify(per));
  });

  test("answered right, each question is asked exactly once; a miss comes back, and only the miss", () => {
    const { targets } = pick(11);
    const byId = new Map(pool.map((item) => [item.id, item]));
    const run = (missAt: number) => {
      let queue: PracticeItem[] = [...targets];
      const outcomes: { id: string; outcome: "right" | "wrong" }[] = [];
      const missed = new Set<string>();
      for (let at = 0; at < queue.length && at < 100; at++) {
        const id = queue[at]!.id;
        const outcome = at === missAt ? "wrong" : "right";
        if (outcome === "wrong") missed.add(id);
        outcomes.push({ id, outcome });
        queue = nailNext({ queue, at, outcomes, targets, pool: byId, random: seeded(3), once: true });
      }
      return { asked: queue.map((item) => item.id), outcomes, missed };
    };
    const clean = run(-1);
    assert.equal(clean.asked.length, targets.length);
    assert.equal(new Set(clean.asked).size, targets.length);
    assert.deepEqual(nailProgress(targets.map((t) => t.id), clean.outcomes, true), { nailed: targets.length, total: targets.length });

    const one = run(2);
    assert.equal(one.asked.length, targets.length + 1);
    const [again] = [...one.missed];
    assert.equal(one.asked.filter((id) => id === again).length, 2);
    assert.ok(one.asked.lastIndexOf(again!) - one.asked.indexOf(again!) >= 3, "it comes back after at least two others");
    assert.equal(nailProgress(targets.map((t) => t.id), one.outcomes, true).nailed, targets.length);
  });

  describe("«Too easy?» in a mix: the questions still ahead are asked written, which is where Hard is", () => {
    /** How hard a question is the way it is asked: by a new learner's empty record, or after the step. */
    const asked = (item: PracticeItem, written: boolean) => difficultyOf(item, wayFor(item, {}, written));

    test("a new learner's mix has no Hard question until they step up: nothing in it is written", () => {
      for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const { targets } = pick(seed);
        assert.deepEqual(targets.filter((t) => asked(t, false) === "hard").map((t) => t.id), [], `seed ${seed}`);
        assert.equal(targets.some((t) => wayFor(t, {}) === "type"), false, `seed ${seed}`);
      }
    });

    test("after the step, written Hard questions are ahead; the one on screen and the ones answered stay; no subject is asked twice", () => {
      for (const seed of [1, 2, 3, 4, 5]) {
        const { targets } = pick(seed);
        const ids = targets.map((t) => t.id);
        // Two answered, the third on screen.
        const outcomes = [{ id: ids[0]!, outcome: "right" as const }, { id: ids[1]!, outcome: "right" as const }];
        const next = harderAhead({ queue: targets, at: 2, targets: ids, outcomes, items: pool });
        assert.deepEqual(next.queue.slice(0, 3).map((t) => t.id), ids.slice(0, 3), "nothing behind or on screen moves");
        const ahead = next.queue.slice(3);
        // The topic has written questions enough: every seat ahead is one now, and they are Hard.
        assert.equal(next.writable, ahead.length, `seed ${seed}`);
        const hard = ahead.filter((item) => wayFor(item, {}, true) === "type" && asked(item, true) === "hard");
        assert.ok(hard.length >= ahead.length - 1, `seed ${seed}: ${hard.length} of ${ahead.length} ahead are written and Hard`);
        // No question and no subject twice in a sitting, and the same number of seats.
        assert.equal(next.queue.length, targets.length);
        assert.equal(new Set(next.queue.map((t) => t.id)).size, next.queue.length);
        assert.equal(new Set(next.queue.map(subjectOf)).size, next.queue.length);
        // The drill's targets follow the seats, so each is still done when answered right once.
        assert.deepEqual(next.targets, next.queue.map((t) => t.id));
        const byId = new Map(pool.map((item) => [item.id, item]));
        let queue: PracticeItem[] = [...next.queue];
        const all = [...outcomes];
        for (let at = 2; at < queue.length && at < 100; at++) {
          all.push({ id: queue[at]!.id, outcome: "right" });
          queue = nailNext({ queue, at, outcomes: all, targets: next.queue, pool: byId, random: seeded(3), once: true });
        }
        assert.equal(queue.length, targets.length, "asked once each, written or not");
        assert.deepEqual(nailProgress(next.targets, all, true), { nailed: targets.length, total: targets.length });
      }
    });

    test("only what can be written is written: a choice stays a choice, and without the step the record decides as before", () => {
      for (const item of pool) {
        const way = wayFor(item, {}, true);
        if (writable(item)) assert.equal(way, "type", item.id);
        else assert.equal(way, wayFor(item, {}), item.id);
      }
    });

    test("a second step changes nothing, and with nothing ahead there is nothing to step up to", () => {
      const { targets } = pick(3);
      const ids = targets.map((t) => t.id);
      const once = harderAhead({ queue: targets, at: 0, targets: ids, outcomes: [], items: pool });
      const twice = harderAhead({ queue: once.queue, at: 0, targets: once.targets, outcomes: [], items: pool });
      assert.equal(twice.swapped, 0);
      assert.deepEqual(twice.queue.map((t) => t.id), once.queue.map((t) => t.id));
      const last = harderAhead({ queue: targets, at: targets.length - 1, targets: ids, outcomes: [], items: pool });
      assert.deepEqual([last.swapped, last.writable], [0, 0]);
    });

    test("the screen offers it in a mix only, asks the seats after the step written, and has the way back", () => {
      const session = readFileSync(new URL("../../../app/[locale]/_components/practice/practice-session.tsx", import.meta.url), "utf8");
      assert.match(session, /\{drill && plan\.once && \(sitting\.canHarderMix \|\| sitting\.notice\) && \(/);
      assert.match(session, /onStep=\{sitting\.stepMixHarder\} onUndo=\{sitting\.undoMixHarder\}/);
      assert.match(session, /<Asked key=\{`\$\{at\}:\$\{item\.id\}`\} item=\{item\} written=\{sitting\.askWritten\}>/);
      assert.match(session, /wayFor\(item, readStatsView\(\), written\)/);
      const sitting = readFileSync(new URL("../../../app/[locale]/_components/practice/use-sitting.ts", import.meta.url), "utf8");
      assert.match(sitting, /const canHarderMix = mix && plan\.once === true && written === null && harderMix\(\)\.writable > 0;/);
      assert.match(sitting, /askWritten: written !== null && at >= written\.from,/);
    });
  });

  test("«Nail it» itself is unchanged: right twice in a row, the hardest first, and its links still open it", () => {
    const { targets } = pickNail({ items: pool, stats: {}, memory: {}, now: new Date("2026-12-06T12:00:00Z"), random: seeded(1) });
    assert.equal(targets.length, Math.min(30, new Set(pool.map(subjectOf)).size));
    const ids = targets.map((t) => t.id);
    assert.equal(nailMarks(ids, [{ id: ids[0]!, outcome: "right" }]).get(ids[0]!)!.streak, 1);
    // The link G used, as it was given out: explicit subjects, goal=nail.
    const old = { subjects: "word:wele,item:cloze:modals:0:cho,item:translate:grammar:modals:0", goal: "nail", back: "/de/grammar/modals" };
    assert.equal(parseGoal(old), "nail");
    assert.deepEqual(parseScope(old), { kind: "subjects", id: old.subjects });
    assert.ok(sittingPool(parseScope(old)).length >= 3, "the named subjects still have their questions");
  });

  test("the grammar page's link is the topic as a mix, and a mix is its own sitting", () => {
    const href = sessionPath("de", { scope: { kind: "topic", id: "modals" }, goal: "mix" }, "/de/grammar/modals");
    const params = Object.fromEntries(new URL(href, "https://x.test").searchParams);
    assert.equal(parseGoal(params), "mix");
    assert.deepEqual(parseScope(params), { kind: "topic", id: "modals" });
    assert.equal(params.subjects, undefined);
    const scope = { kind: "topic", id: "modals" } as const;
    assert.notEqual(sittingKey({ scope, mode: "mixed", goal: "mix" }), sittingKey({ scope, mode: "mixed", goal: "nail" }));
    assert.equal(parseGoal({ goal: "anything" }), "round");
  });
});
