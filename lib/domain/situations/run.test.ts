import { describe, test } from "node:test";
import { VARIETY } from "../../variety/active.ts";
import { bridgeGrammar } from "../../variety/pack.ts";
import assert from "node:assert/strict";
import { SCENES } from "../../situations/display.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { loadGlosses } from "../../variety/packs/glosses/index.ts";
import { NO_HISTORY } from "../practice/history.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { recordAnswer, type Ledger } from "../practice/record.ts";
import { askableLines, strengthOf } from "../practice/situation-strength.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { tasksFrom } from "../speaking/tasks.ts";
import { nextSituation } from "./next.ts";
import { partAfter, partToRun, progressAcross, situationProgress } from "./progress.ts";
import {
  STEP_SECONDS,
  SAME_SHAPE_RUN,
  FEW_ASKED,
  TURN_BUILD,
  TURN_BUILD_MORE,
  TURN_SPEAK,
  answerRun,
  beginRun,
  decodeRun,
  endRun,
  fullRun,
  ledgerItem,
  openRun,
  outcomesFor,
  planOfRun,
  planRun,
  resumeRun,
  runOver,
  runSeed,
  type LearnerState,
  type RunOutcome,
  type RunPlan,
  type RunStep,
  type StoredRun,
} from "./run.ts";
import { PART_HEARD, outlineOf, partsOf, pickOf } from "./scene.ts";
import { nearMisses } from "./near-miss.ts";
import { MOMENTS } from "../../situations/moments/index.ts";
import { askedAlone } from "../questions/bank.ts";
import { saysWord } from "../../text/words.ts";
import { OUTLINES, RUN_SCENES, runScene } from "./scenes.ts";

const NOW = new Date("2026-11-25T10:00:00.000Z");
const FRESH: LearnerState = { model: EMPTY_MODEL, memory: NO_MEMORY, now: NOW };
const EMPTY: Ledger = { history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY };
const handover = runScene("handover")!;

/** Every string a step puts in front of the learner. */
function shown(step: RunStep): string[] {
  if (step.kind === "replay") return step.lines.map((l) => l.target);
  if (step.kind === "speak") return [step.task.meaning, step.task.model];
  if (step.kind === "build") return [step.item.prompt, step.item.answer, ...step.item.words, ...step.item.extra, ...(step.after ? [step.after.said] : [])];
  const q = step.question;
  const asked = !q ? [] : q.kind === "verify" ? [q.said, q.meaning, q.truth] : [q.said ?? "", ...q.options];
  return [step.said, step.reveal.german, ...asked, ...(step.pick?.options ?? [])];
}

/** Every part of a scene as a first-time learner would run it. */
const partPlans = (scene: (typeof RUN_SCENES)[number], state: Partial<LearnerState> = {}) =>
  scene.parts.map((_, part) => planRun(scene, { ...FRESH, ...state, part }));

/** How a follow step looks: meanings to choose from, one meaning to judge, or a line only read. */
const shapeOf = (step: RunStep) => (step.kind !== "follow" || !step.question ? null : step.pick || step.word || step.which || step.question.kind !== "verify" ? "list" : "claim");

/** Walk a whole run the way the screen would: answer, record in the ledger, move on. */
function walk(plan: RunPlan, outcomeOf: (step: RunStep, i: number) => RunOutcome, from: Ledger = EMPTY, start = NOW) {
  let run = beginRun(plan, start);
  let ledger = from;
  for (const [i, step] of plan.steps.entries()) {
    const at = new Date(start.getTime() + (i + 1) * 10_000);
    const outcome = outcomeOf(step, i);
    const item = ledgerItem(step);
    if (item && outcome !== "done") {
      const recorded = recordAnswer(ledger, { item, outcome, first: true, kind: "taught" }, at);
      ledger = { history: recorded.history ?? ledger.history, model: recorded.model ?? ledger.model, memory: recorded.memory ?? ledger.memory };
    }
    run = answerRun(run, outcome, at);
  }
  return { run, ledger, at: new Date(start.getTime() + (plan.steps.length + 1) * 10_000) };
}

const allRight = (step: RunStep): RunOutcome => (ledgerItem(step) ? "right" : "done");

/** The conversations shared by every course (`situations/moments`). */
const SHARED = new Set(MOMENTS.map((moment) => moment.id));

describe("conventions in a run", () => {
  test("a heard line's convention is in its reveal, a said line's is on its build step, and nowhere else", () => {
    let revealed = 0;
    let built = 0;
    for (const scene of RUN_SCENES) {
      for (const plan of partPlans(scene)) {
        for (const step of plan.steps) {
          if (step.kind === "follow") {
            assert.equal(step.reveal.convention, scene.lines[step.line]!.convention, `${scene.id}:${step.line}`);
            if (step.reveal.convention) revealed += 1;
          } else if (step.kind === "build") {
            assert.equal(step.convention, scene.lines[step.line]!.convention, `${scene.id}:${step.line}`);
            if (step.convention) built += 1;
          }
        }
      }
    }
    // The pack has both kinds today; a run that dropped them would pass the loop above with nothing in it.
    assert.ok(revealed > 0, "no heard line of any run showed a convention");
    assert.ok(built > 0, "no built line of any run showed a convention");
  });
});

/** A part in which the learner builds and says nothing. */
const turnless = (plan: RunPlan) => !plan.steps.some((s) => s.kind === "build" || s.kind === "speak");

describe("the guided run of one situation", () => {
  for (const scene of RUN_SCENES) {
    test(`${scene.id}: each part follows in the order it is said, then your turn, then the replay of that part`, () => {
      const plans = partPlans(scene);
      const order = ["follow", "build", "speak", "replay"];
      for (const [part, plan] of plans.entries()) {
        const range = scene.parts[part]!;
        const kinds = plan.steps.map((s) => s.kind);
        assert.equal(plan.part, part);
        assert.deepEqual([...kinds].sort((a, b) => order.indexOf(a) - order.indexOf(b)), kinds, "the steps are out of order");
        assert.equal(kinds.at(-1), "replay");
        assert.equal(kinds.filter((k) => k === "replay").length, 1);

        // Every heard line of the part once, in pack order: asked, or said on the way to the next task.
        const follow = plan.steps.filter((s) => s.kind === "follow");
        const heard = scene.lines.filter((l) => l.direction === "hear" && l.index >= range.from && l.index <= range.to).map((l) => l.index);
        const met = plan.steps.flatMap((s) => (s.kind === "replay" ? [] : [...s.lead.map((l) => l.line), ...(s.kind === "follow" ? [s.line] : [])]));
        // What is heard after the last task of a part where the learner says nothing is met in the replay.
        assert.deepEqual(met, turnless(plan) ? heard.slice(0, met.length) : heard);
        assert.equal(plan.brief.follow, met.length);
        for (const step of follow) {
          assert.equal(step.said, scene.lines[step.line]!.target);
          assert.equal(step.reveal.german, scene.lines[step.line]!.bridge);
          assert.ok(step.question, "a step that asks nothing");
        }

        // Your turn: at most two lines built (four where little was asked), at most one said, all the learner's own and all of this part.
        const turn = plan.steps.filter((s) => s.kind === "build" || s.kind === "speak");
        assert.ok(turn.filter((s) => s.kind === "build").length <= (follow.length < FEW_ASKED ? TURN_BUILD_MORE : TURN_BUILD));
        assert.ok(turn.filter((s) => s.kind === "speak").length <= TURN_SPEAK);
        for (const step of turn) {
          assert.equal(scene.lines[step.line]!.direction, "say");
          assert.ok(step.line >= range.from && step.line <= range.to, `${step.id} is not of part ${part + 1}`);
        }

        // The replay is this part, in order.
        const replay = plan.steps.at(-1)!;
        assert.ok(replay.kind === "replay");
        assert.equal(replay.part, part);
        assert.deepEqual(replay.lines.map((l) => l.target), scene.lines.slice(range.from, range.to + 1).map((l) => l.target));
        const before = new Set(plan.steps.slice(0, -1).flatMap((s) => (s.kind === "replay" ? [] : [s.line, ...s.lead.map((l) => l.line)])));
        for (const l of replay.lines) assert.equal(l.met, before.has(l.index), `line ${l.index}`);

        assert.equal(new Set(plan.steps.map((s) => s.id)).size, plan.steps.length, "two steps share an id");
      }
      // Together the parts are the whole situation, each line once.
      assert.deepEqual(plans.flatMap((plan) => plan.steps.at(-1)!.kind === "replay" ? (plan.steps.at(-1) as { lines: { index: number }[] }).lines.map((l) => l.index) : []), scene.lines.map((l) => l.index));
    });

    test(`${scene.id}: a «Stimmt das?» only where the line can be asked no better way, and a word once per run`, () => {
      for (const seed of ["a", "b", "c"]) {
        for (const plan of partPlans(scene, { seed })) {
          const follow = plan.steps.filter((s) => s.kind === "follow").filter((s) => s.question);
          for (const step of follow) {
            if (shapeOf(step) !== "claim") continue;
            const entry = scene.follow.find((f) => f.line === step.line)!;
            const check = entry.items.find((item) => item.kind === "verify");
            assert.ok(check && !entry.pick, `${plan.scene} line ${step.line}: a claim although meanings could be offered`);
          }
          // A word is asked once, and once more only as a transfer: the same
          // word in a different line, later (the standard's fourth rule).
          const words = follow.flatMap((s) => (s.word && !s.transfer ? [s.word.word] : []));
          assert.equal(new Set(words).size, words.length, `${plan.scene} part ${plan.part + 1}: a word asked twice (${words.join(", ")})`);
          for (const [at, step] of follow.entries()) {
            if (!step.transfer) continue;
            const earlier = follow.slice(0, at).find((s) => s.word?.word === step.word?.word);
            assert.ok(earlier && earlier.line !== step.line, `${plan.scene}: «${step.word?.word}» is a transfer with nothing before it`);
          }
        }
      }
    });

    test(`${scene.id}: nothing in it comes from another scene`, () => {
      // THE REGRESSION. "Practise the handover" asked about a line from the
      // till. Everything a run shows is this scene's own line or its German,
      // or the meanings written for a question about one of its lines.
      const own = new Set(scene.lines.flatMap((l) => [l.target, l.bridge]));
      const foreign = new Set(
        RUN_SCENES.filter((s) => s.id !== scene.id).flatMap((s) => s.lines.flatMap((l) => [l.target, l.bridge])).filter((text) => !own.has(text)),
      );
      for (const seed of ["a", "b", "c"]) {
        for (const step of partPlans(scene, { seed }).flatMap((plan) => plan.steps)) {
          const item = ledgerItem(step);
          if (item) assert.ok(item.source.kind === "situation" && item.source.scene === scene.id, `${step.id} is asked about ${JSON.stringify(item.source)}`);
          if (step.kind === "speak") assert.equal(step.task.scene, scene.id);
          // The replies that do not fit are lines said elsewhere, chosen by whoever wrote the question.
          if (step.kind === "follow" && step.question.kind === "reply") continue;
          for (const text of shown(step)) assert.ok(!foreign.has(text), `${step.id} shows «${text}», a line of another scene`);
        }
      }
    });

    test(`${scene.id}: writing a turn is the same line as building it, and only ever offered`, () => {
      for (const step of partPlans(scene).flatMap((plan) => plan.steps)) {
        if (step.kind !== "build" || !step.write) continue;
        // The turn opens on the tiles; the written way is the same sentence, self-marked, one tap away.
        assert.equal(step.write.answer, step.item.answer, `${step.id}: the written line is not the built one`);
        assert.equal(step.write.marking, "self");
        assert.equal(ledgerItem(step)!.id, step.item.id, "recorded against the built item either way");
      }
    });

    test(`${scene.id}: recognition only while following, and nothing has to be typed`, () => {
      for (const step of partPlans(scene).flatMap((plan) => plan.steps)) {
        const item = ledgerItem(step);
        if (!item) continue;
        assert.equal(item.marking, "objective", `${step.id} is self-marked`);
        if (step.kind === "follow") assert.ok(["gist", "clock", "reply", "verify"].includes(item.kind), `${step.id} asks a ${item.kind}`);
        else assert.equal(item.kind, "build");
        assert.ok(!["translate", "cloze", "recall", "card", "transform"].includes(item.kind));
      }
    });

    test(`${scene.id}: one sitting — about eight heard lines and about five minutes a part`, () => {
      for (const plan of partPlans(scene)) {
        const { minutes, follow } = plan.brief;
        // A part whose lines are mostly read off their German is read, not
        // asked (`plain`), and is quicker.
        assert.ok(minutes >= 2 && minutes <= 6, `${minutes} minutes`);
        assert.ok(follow >= 5 && follow <= PART_HEARD + 2, `${follow} heard lines in part ${plan.part + 1}`);
        assert.ok(plan.steps.length <= PART_HEARD + 2 + TURN_BUILD + TURN_SPEAK + 1, `${plan.steps.length} steps`);
      }
    });
  }

  test("how each situation is cut: a beat where it has one, about eight heard lines otherwise", () => {
    assert.deepEqual(
      Object.fromEntries(RUN_SCENES.filter((scene) => !SHARED.has(scene.id)).map((scene) => [scene.id, scene.parts.length])),
      {
        shopping: 2, bakery: 2, tram: 2, "asking-the-way": 2, municipality: 3, bank: 2, neighbours: 2, "laundry-room": 2,
        repair: 2, buenzli: 2, "post-office": 2, pharmacy: 2, appointment: 2, doctor: 2, restaurant: 2, coiffeur: 2,
        "at-work": 2, "small-talk": 2, apero: 2, "indirect-no": 2, "school-parents": 2, badi: 2, verein: 2,
        // The citizen-side emergency scenes (2026-12-03) are one stretch each.
        "police-stop": 1, "emergency-call": 1, "emergency-patient": 1,
        handover: 2, "morning-care": 1, "washing-dressing": 2, meals: 1, "medication-round": 2, pain: 2, "pain-detail": 2,
        "doctor-rounds": 2, visitors: 1, "relative-phone": 2, "first-day": 2, "evening-unrest": 1, "at-the-door": 2, "night-check": 2,
        // The hospital: discharge's two beats hold five heard lines each, and stay one sitting.
        emergency: 2, admission: 2, discharge: 1, "shift-colleagues": 2,
        // Work: the office phone's two beats hold five heard lines each, and stay one sitting.
        "team-meeting": 2, "coffee-break": 2, "office-phone": 1, "review-talk": 2,
        "kindergarten-pickup": 2, "parents-evening": 2, "sick-call": 2, playground: 2,
        "apartment-viewing": 2, "apartment-handover": 2, "health-insurance": 2, "new-doctor": 2,
      },
    );
    // A shared conversation is twelve to sixteen lines, and one sitting.
    for (const scene of RUN_SCENES.filter((s) => SHARED.has(s.id))) assert.equal(scene.parts.length, 1, scene.id);
    // The handover's beats are its parts; the morning care's two beats hold eight heard lines together and stay one sitting.
    assert.deepEqual(handover.parts, [{ from: 0, to: 9 }, { from: 10, to: 19 }]);
    assert.deepEqual(runScene("morning-care")!.parts, [{ from: 0, to: 19 }]);
    // No beat recorded: seventeen heard lines are nine and eight, and the cut falls just before a heard line.
    const doctor = runScene("doctor")!;
    assert.equal(doctor.beats.length, 1);
    assert.deepEqual(doctor.parts.map((p) => doctor.lines.filter((l) => l.direction === "hear" && l.index >= p.from && l.index <= p.to).length), [9, 8]);
    assert.equal(doctor.lines[doctor.parts[1]!.from]!.direction, "hear");
    assert.deepEqual(partsOf([], []), []);
  });

  test("a «Stimmt das?» is the last resort, and where a part has three of them they are not all right or all wrong", () => {
    const steps = RUN_SCENES.flatMap((scene) => partPlans(scene)).flatMap((plan) => plan.steps).filter((s) => s.kind === "follow" && s.question);
    const claims = steps.filter((s) => s.kind === "follow" && s.question?.kind === "verify" && !s.pick && !s.word && !s.which);
    // Reported 2026-11-28: a true claim is the German read back and a false one is another line; both are answered unread.
    // Under the standard (2026-12-03) a claim is asked only where it is fair
    // (`askedAlone`): a false one turns on the opaque part, and true ones are
    // no more than false ones. Still the last resort.
    for (const step of claims) assert.ok(step.kind === "follow" && step.question && askedAlone(step.question), `${step.id}: an unfair claim`);
    assert.ok(claims.length / steps.length < 0.25, `${claims.length} of ${steps.length} questions are claims`);
    for (const plan of RUN_SCENES.flatMap((scene) => partPlans(scene))) {
      const own = plan.steps.flatMap((s) => (s.kind === "follow" && s.question?.kind === "verify" && !s.pick && !s.word && !s.which ? [s.question.correct] : []));
      if (own.length >= 3) assert.equal(new Set(own).size, 2, `${plan.scene} part ${plan.part + 1}: every claim is ${own[0] ? "right" : "wrong"}`);
    }
  });

  test("«which one is the variety?»: the line among its look-alikes, the German as the question, the same ledger item", () => {
    // A learner who has met every line once: the second time round is where it is asked most.
    const asks = RUN_SCENES.flatMap((scene) =>
      ["a", "b", "c"].flatMap((seed) => partPlans(scene, { seed }).flatMap((plan) => plan.steps.map((step) => ({ scene, step })))),
    ).filter(({ step }) => step.kind === "follow" && step.which && step.which.ask !== "back");
    assert.ok(asks.length > 20, `${asks.length} which-one questions`);
    for (const { scene, step } of asks) {
      assert.ok(step.kind === "follow" && step.which && step.question?.kind === "verify");
      // Two forms of one word, or (four options) one word, another, and both (`lookalikeSets`).
      assert.ok([3, 4].includes(step.which.options.length));
      assert.equal(new Set(step.which.options).size, step.which.options.length);
      assert.equal(step.which.options[step.which.answer], step.said, "the right option is the line itself");
      // Every wrong option has its reason: the word that is not the variety's, and the one that is.
      assert.equal(step.which.notes.length, 2);
      for (const note of step.which.notes) {
        assert.ok(saysWord(step.said, note.right), `«${note.right}» is not in «${step.said}»`);
        assert.ok(step.which.options.some((option) => option !== step.said && saysWord(option, note.wrong)), `no option says «${note.wrong}»`);
      }
      assert.equal(ledgerItem(step)!.id, `verify:${scene.id}:${step.line}`);
    }
  });

  test("the other direction: the German is the question, and the answer is the line among versions of itself", () => {
    const all = RUN_SCENES.flatMap((scene) =>
      ["a", "b", "c"].flatMap((seed) => partPlans(scene, { seed }).flatMap((plan) => plan.steps.map((step) => ({ scene, step })))),
    );
    const asks = all.filter(({ step }) => step.kind === "follow" && step.which?.ask === "back");
    assert.ok(asks.length > 40, `${asks.length} questions asked from the German`);
    for (const { scene, step } of asks) {
      assert.ok(step.kind === "follow" && step.which && step.question?.kind === "verify");
      assert.ok([3, 4].includes(step.which.options.length));
      assert.equal(new Set(step.which.options).size, step.which.options.length);
      assert.equal(step.which.options[step.which.answer], step.said);
      // Never another line of the scene (the standard's second rule, 2026-12-03):
      // a wrong option is the line with one word off, and says why.
      const heard = scene.lines.filter((l) => l.direction === "hear");
      for (const option of step.which.options) if (option !== step.said) assert.ok(!heard.some((l) => l.target === option), `«${option}» is another line of ${scene.id}`);
      assert.equal(step.which.notes.length, 2);
      assert.equal(ledgerItem(step)!.id, `verify:${scene.id}:${step.line}`);
    }
  });

  test("a word spelled like another is asked only where the line's German shows the meaning taught", () => {
    // «Si hät d Nacht guet gschlafe» asked «Was heisst "si" hier?» and marked
    // «sein» right; there «si» is «sie» (seen on a phone, 2026-11-28).
    const homographs = VARIETY.homographs ?? {};
    assert.ok(Object.keys(homographs).length > 0, "the pack lists no homographs; this test would pass by having nothing to look at");
    for (const scene of RUN_SCENES) {
      for (const entry of scene.follow) {
        const line = scene.lines[entry.line]!;
        for (const word of entry.words ?? []) {
          const cues = homographs[word.word.toLowerCase()];
          // A contrast ask is the OTHER sense, proven the other way round
          // (`WordAsk.contrast`, pinned in questions/standard.test.ts).
          if (!cues || word.contrast) continue;
          const german = ` ${line.bridge.toLowerCase()} `;
          assert.ok(
            cues.some((cue) => (cue.includes(",") ? german.includes(cue) : new RegExp(`(?<![\\p{L}])${cue}(?![\\p{L}])`, "u").test(german))),
            `«${word.word}» is asked as «${word.means}» in «${line.target}» — «${line.bridge}»`,
          );
        }
      }
    }
    const handover = RUN_SCENES.find((scene) => scene.lines.some((l) => l.target === "Si hät d Nacht guet gschlafe."));
    const sleptLine = handover?.lines.find((l) => l.target === "Si hät d Nacht guet gschlafe.");
    if (handover && sleptLine) {
      const asked = handover.follow.find((f) => f.line === sleptLine.index)?.words ?? [];
      assert.ok(!asked.some((w) => w.word.toLowerCase() === "si"), "«si» is still asked as «sein» in «Si hät d Nacht guet gschlafe»");
    }
  });

  test("the word a German reader does not get for free is asked in its sentence, once, against the line's own item", () => {
    const asks = RUN_SCENES.flatMap((scene) => partPlans(scene).flatMap((plan) => plan.steps.map((step) => ({ scene, step })))).filter(({ step }) => step.kind === "follow" && step.word);
    assert.ok(asks.length > 150, `${asks.length} word questions`);
    for (const { scene, step } of asks) {
      assert.ok(step.kind === "follow" && step.word && step.question?.kind === "verify");
      assert.ok(saysWord(step.said, step.word.word), `«${step.word.word}» is not in «${step.said}»`);
      assert.equal(step.word.options[step.word.answer], step.word.means);
      assert.deepEqual(step.reveal.listen, { word: step.word.word, means: step.word.means });
      assert.equal(ledgerItem(step)!.id, `verify:${scene.id}:${step.line}`);
    }
    // «scho» is «schon»: read off, never asked.
    assert.ok(!asks.some(({ step }) => step.kind === "follow" && step.word?.word === "scho"));
  });

  test("the same question the other way round: the meaning among its near misses, recorded against the same item", () => {
    const picks = RUN_SCENES.flatMap((scene) => partPlans(scene).flatMap((plan) => plan.steps.map((step) => ({ scene, step })))).filter(({ step }) => step.kind === "follow" && step.pick);
    // Fewer since 2026-12-16: no «hier» -> «dort» miss (Zurich «da» is either), and no pick a reader solves by shared words.
    assert.ok(picks.length >= 2, `${picks.length} picks`);
    for (const { scene, step } of picks) {
      assert.ok(step.kind === "follow" && step.pick && step.question?.kind === "verify");
      const n = step.pick.options.length;
      // Four: the meaning, two turns on two words, and both turns (`missSets`).
      assert.ok(n >= 2 && n <= 4, `${n} options`);
      assert.equal(new Set(step.pick.options).size, n);
      assert.equal(step.pick.options[step.pick.answer], step.reveal.german);
      // A wrong meaning is the right one with a word turned (`near-miss.ts`) on a part no German gives away, or the item's own fair false claim.
      const near = new Set([step.reveal.german, ...nearMisses(step.reveal.german, step.question.id, bridgeGrammar(VARIETY)?.nearMiss, 8, step.said), step.question.meaning]);
      const far = step.pick.options.filter((option) => !near.has(option));
      assert.ok(far.length <= (n === 4 ? 1 : 0), `«${far.join("», «")}» is not a near miss in ${scene.id}`);
      assert.equal(ledgerItem(step)!.id, `verify:${scene.id}:${step.line}`);
    }
  });

  test("the brief says what the run holds, and whether anybody who speaks the variety has read it", () => {
    const plan = planRun(handover, FRESH);
    assert.deepEqual(
      { ...plan.brief, minutes: 0 },
      { scene: "handover", part: 0, parts: 2, follow: 9, lines: 20, hear: 17, say: 3, askable: 9, minutes: 0, review: { state: "none", reviewed: 0, total: 20 } },
    );
    // Part 1 of the handover has one line of the learner's own: one built, the same one said.
    // All nine lines are asked: line 6 by «which reply fits?» since 2026-12-31.
    const seconds = 9 * STEP_SECONDS.follow + 1 * STEP_SECONDS.build + 1 * STEP_SECONDS.speak + 10 * STEP_SECONDS.replayLine;
    assert.equal(plan.brief.minutes, Math.round(seconds / 60));
    assert.equal(plan.brief.minutes, 5);
  });

  test("the same learner, scene and seed give the same run; the seed chooses among a line's questions", () => {
    assert.deepEqual(planRun(handover, FRESH), planRun(handover, FRESH));
    assert.equal(planRun(handover, FRESH).seed, "handover:0");
    assert.equal(runSeed(handover, { ...EMPTY_MODEL, scenes: { handover: { asked: 19, missed: 2 } } }), "handover:19");

    // A learner who has met every line: a line with two questions is asked either, by the seed.
    const { ledger } = walk(planRun(handover, FRESH), allRight);
    const met: LearnerState = { model: ledger.model, memory: ledger.memory, now: NOW, part: 0 };
    const ids = (seed: string) => planRun(handover, { ...met, seed }).steps.map((s) => s.id).join(" ");
    assert.equal(ids("x"), ids("x"));
    assert.ok(new Set(["a", "b", "c", "d", "e", "f"].map(ids)).size > 1, "the seed changes nothing");
  });

  test("a line met for the first time gets its written question, where it has one", () => {
    for (const scene of RUN_SCENES) {
      const steps = partPlans(scene).flatMap((plan) => plan.steps);
      const follow = steps.filter((s) => s.kind === "follow").filter((s) => s.question);
      for (const { line, items } of scene.follow) {
        if (!items.some((i) => i.kind !== "verify")) continue;
        const at = follow.findIndex((s) => s.line === line);
        const step = follow[at]!;
        if (step.question && step.question.kind !== "verify") continue;
        // The one exception: two lists came just before it, and the line can be put as a claim.
        assert.deepEqual(follow.slice(at - SAME_SHAPE_RUN, at).map(shapeOf), ["list", "list"], `${scene.id}:${line} opened with «Stimmt das?»`);
      }
    }
  });

  test("your turn is the lines least asked so far, so a second run moves on to other lines", () => {
    const care = runScene("morning-care")!;
    const first = planRun(care, FRESH);
    const built = (plan: RunPlan) => plan.steps.filter((s) => s.kind === "build").map((s) => s.line);
    const { ledger } = walk(first, allRight);
    const second = planRun(care, { model: ledger.model, memory: ledger.memory, now: NOW });
    assert.equal(built(first).length, TURN_BUILD);
    assert.ok(built(second).every((line) => !built(first).includes(line)), `${built(first)} then ${built(second)}`);
    // What is said aloud is a line just built, and the speaking list for the scene holds it.
    const spoken = first.steps.filter((s) => s.kind === "speak");
    assert.deepEqual(spoken.map((s) => s.line), built(first).slice(-TURN_SPEAK));
    const tasks = tasksFrom(SCENES, care.id);
    for (const step of spoken) assert.ok(step.kind === "speak" && tasks.some((t) => t.id === step.task.id));
  });

  test("a built line that replies to a heard one carries the line it replies to", () => {
    const pairs = RUN_SCENES.flatMap((scene) =>
      ["a", "b", "c", "d"].flatMap((seed) => planRun(scene, { ...FRESH, seed }).steps.filter((s) => s.kind === "build" && s.after)),
    );
    for (const step of pairs) assert.ok(step.kind === "build" && step.after && step.after.line !== step.line);
    const morning = planOfRun(runScene("morning-care")!, { scene: "morning-care", seed: "s", steps: ["build:19"], at: 0, answers: [], startedAt: NOW.toISOString(), savedAt: NOW.toISOString() })!;
    const step = morning.steps[0]!;
    assert.ok(step.kind === "build");
    assert.deepEqual(step.after, { line: 18, said: "Wo isch mini Brülle?" });
  });

  test("after the answer: the German, and the learner's own language when it has the line", async () => {
    const glossary = glossaryOf((await loadGlosses("gsw-zh", "en"))!);
    const reveal = (state: Partial<LearnerState>) => {
      const step = planRun(handover, { ...FRESH, ...state }).steps[0]!;
      assert.ok(step.kind === "follow");
      // A word question adds its word to the reveal (`listen`); that has its own test.
      if (!step.word) return step.reveal;
      const rest = { ...step.reveal };
      delete rest.listen;
      return rest;
    };
    const german = "Sie hat die Nacht gut geschlafen.";
    assert.deepEqual(reveal({}), { german, shown: { bridge: german } });
    const gloss = glossary[german];
    assert.ok(gloss, "the English gloss set does not have the handover's first line");
    assert.deepEqual(reveal({ glossary }), { german, gloss, shown: { bridge: german } });
    assert.deepEqual(reveal({ glossary, bridge: "some" }).shown, { bridge: german, gloss });
    assert.deepEqual(reveal({ glossary, bridge: "none" }).shown, { gloss }, "a learner with no German is shown their own language");
    // A written question's listening cue rides along; «Stimmt das?» has none.
    const cued = RUN_SCENES.flatMap((s) => partPlans(s).flatMap((plan) => plan.steps)).filter((s) => s.kind === "follow" && s.reveal.listen);
    assert.ok(cued.length > 10);
  });

  test("which scenes give a full run, and what the rest fall short by", () => {
    // Since 2026-12-14 a line a run could ask only as a bare «Stimmt das?»
    // is read (`standardRuns`): that is a shortfall of its own, a question
    // still to be written, held to a ceiling that may only go down.
    const plans = RUN_SCENES.flatMap((scene) => partPlans(scene));
    const read = plans.flatMap((plan) => plan.shortfall.filter((s) => s.kind === "read-only").flatMap((s) => (s.kind === "read-only" ? s.lines : [])));
    assert.ok(read.length <= 55, `${read.length} lines read for want of a fair question`);
    const short = plans
      .map((plan) => ({ ...plan, shortfall: plan.shortfall.filter((s) => s.kind !== "read-only") }))
      .filter((plan) => plan.shortfall.length > 0);
    // The shared conversations hold whole sentences, few of them short enough to build (nine words); what the learner
    // says in them is said and answered instead («which reply fits?»), so nothing but the building may fall short.
    for (const plan of short.filter((p) => SHARED.has(p.scene))) assert.deepEqual(plan.shortfall.filter((s) => s.kind !== "build"), [], plan.scene);
    assert.deepEqual(
      short.filter((plan) => !SHARED.has(plan.scene)).map((plan) => [plan.scene, plan.part, plan.shortfall]),
      [
        // «shopping» was here for one read-only line; a word of it joined the
        // vocabulary (2026-12-03), so the line is asked about now.
        // One of the learner's lines in its first half is short enough to build.
        ["laundry-room", 0, [{ kind: "build", have: 1, want: 2 }]],
        // Cut by count, and the learner does not speak until the second half.
        ["buenzli", 0, [{ kind: "build", have: 0, want: 2 }, { kind: "speak", have: 0, want: 1 }]],
        ["indirect-no", 0, [{ kind: "build", have: 0, want: 2 }, { kind: "speak", have: 0, want: 1 }]],
        // The first half of the handover is listening: one line is the learner's.
        ["handover", 0, [{ kind: "build", have: 1, want: 2 }]],
      ],
    );
    // «Gänd Sie mer no ächli Brot?» was read only: its false claim had to be
    // another line of the scene, and every one of them is a statement. A
    // false claim is now a near miss of the line's own meaning or none at
    // all (`verifyItems`), so it is asked like every other line.
    // Since the standard (2026-12-03), a line read off its German is read on
    // purpose (`plain`): no line of the meals is read for want of a question.
    const meals = runScene("meals")!;
    // One is read for want of a fair question since 2026-12-14: «Das han ich
    // früener au gchochet.» could be asked only as a «Stimmt das?».
    assert.deepEqual(meals.readOnly.filter((r) => r.why !== "plain"), []);
    for (const scene of RUN_SCENES) assert.ok(scene.follow.length >= 3 && (scene.build.length >= TURN_BUILD || SHARED.has(scene.id)), scene.id);
  });

  test("a scene with one line to say, or none to ask, says so instead of padding", () => {
    const thin = { ...handover, build: handover.build.slice(0, 1), speak: [], follow: handover.follow.slice(1), readOnly: [{ line: 0, why: "weak" as const }, ...handover.readOnly] };
    const plan = planRun(thin, FRESH);
    assert.deepEqual(plan.shortfall, [
      { kind: "read-only", lines: [0] },
      { kind: "build", have: 1, want: 2 },
      { kind: "speak", have: 0, want: 1 },
    ]);
    const first = plan.steps[0]!;
    // The line with no question is said on the way to the first question, not a step.
    assert.ok(first.kind === "follow" && first.line === 1 && first.question);
    assert.deepEqual(first.lead.map((l) => l.line), [0]);
    assert.deepEqual(outcomesFor(first), ["right", "wrong", "skipped"]);
    assert.equal(plan.brief.askable, 8);
  });
});

describe("a run left half way", () => {
  const plan = planRun(handover, FRESH);

  test("is picked up at the same step of the same run, though the learner's state has moved on", () => {
    let run = beginRun(plan, NOW);
    let ledger = EMPTY;
    for (let i = 0; i < 5; i++) {
      const step = plan.steps[i]!;
      const item = ledgerItem(step);
      // A line read off its German is read, not answered.
      if (item) {
        const recorded = recordAnswer(ledger, { item, outcome: i === 2 ? "wrong" : "right", first: true, kind: "taught" }, NOW);
        ledger = { history: recorded.history!, model: recorded.model!, memory: recorded.memory! };
      }
      run = answerRun(run, !item ? "done" : i === 2 ? "wrong" : "right", NOW);
    }
    const stored = decodeRun(JSON.stringify(run));
    assert.deepEqual(stored, run);

    const later = new Date(NOW.getTime() + 60 * 60 * 1000);
    const back = resumeRun(handover, stored, { now: later });
    assert.ok(back);
    assert.equal(back.run.at, 5);
    assert.deepEqual(back.plan, plan, "the run that comes back is not the run that was left");
    // Planning afresh from the moved-on state would NOT be the same run: that is why the ids are stored.
    assert.notEqual(planRun(handover, { model: ledger.model, memory: ledger.memory, now: later, part: 0 }).seed, plan.seed);

    const opened = openRun(handover, stored, { model: ledger.model, memory: ledger.memory, now: later });
    assert.equal(opened.resumed, true);
    assert.deepEqual(opened.plan.steps.map((s) => s.id), run.steps);
  });

  test("is not offered again once finished, after twelve hours, for another scene, or when a step is gone", () => {
    const run = answerRun(beginRun(plan, NOW), "right", NOW);
    assert.ok(resumeRun(handover, run, { now: NOW }));
    assert.equal(resumeRun(handover, null, { now: NOW }), null);
    assert.equal(resumeRun(handover, run, { now: new Date(NOW.getTime() + 13 * 60 * 60 * 1000) }), null);
    assert.equal(resumeRun(runScene("meals")!, run, { now: NOW }), null);
    assert.equal(resumeRun(handover, { ...run, steps: [...run.steps.slice(0, -1), "follow:0:gist:removed"] }, { now: NOW }), null);
    assert.equal(resumeRun(handover, { ...run, steps: [...run.steps.slice(0, -1), "follow:9:-"] }, { now: NOW }), null, "line 9 is said, not heard");

    const done = walk(plan, allRight).run;
    assert.equal(runOver(done), true);
    assert.equal(resumeRun(handover, done, { now: NOW }), null);
    assert.deepEqual(answerRun(done, "right", NOW), done, "a finished run takes no more answers");
    const fresh = openRun(handover, done, FRESH);
    assert.equal(fresh.resumed, false);
    assert.equal(fresh.run.at, 0);
    assert.equal(fresh.fresh, null, "a finished run was not interrupted: nothing to explain");
  });

  test("a run that cannot be resumed says why it started fresh (L05)", () => {
    const run = answerRun(beginRun(plan, NOW), "right", NOW);
    const late = new Date(NOW.getTime() + 13 * 60 * 60 * 1000);
    const stale = openRun(handover, run, { ...FRESH, now: late });
    assert.equal(stale.resumed, false);
    assert.equal(stale.fresh, "stale");
    const gone = openRun(handover, { ...run, steps: [...run.steps.slice(0, -1), "follow:0:gist:removed"] }, { ...FRESH, now: NOW });
    assert.equal(gone.resumed, false);
    assert.equal(gone.fresh, "changed");
    assert.equal(openRun(handover, run, { ...FRESH, now: NOW }).fresh, null, "resumed: nothing to explain");
    assert.equal(openRun(runScene("meals")!, run, { ...FRESH, now: late }).fresh, null, "another situation's run is not this one's");
  });

  test("a record that is not a place in a run is refused", () => {
    const run = answerRun(beginRun(plan, NOW), "right", NOW);
    const bad = (change: Partial<Record<keyof StoredRun, unknown>>) => decodeRun(JSON.stringify({ ...run, ...change }));
    assert.deepEqual(bad({}), run);
    assert.equal(bad({ at: 3 }), null);
    assert.equal(bad({ at: -1 }), null);
    assert.equal(bad({ steps: [run.steps[0], run.steps[0]] }), null);
    assert.equal(bad({ savedAt: "yesterday" }), null);
    assert.equal(bad({ scene: "" }), null);
    assert.equal(bad({ answers: [{ step: run.steps[1], outcome: "right" }] }), null);
    assert.equal(decodeRun("[]"), null);
    assert.equal(decodeRun("not json"), null);
  });
});

describe("one ledger: a run's answers are practice answers", () => {
  const plan = planRun(handover, FRESH);
  const outline = outlineOf(handover);

  test("the scene stops reading «not yet started» with the first answer", () => {
    assert.equal(situationProgress(outline, EMPTY, NOW).state, "new");
    const step = plan.steps[0]!;
    const recorded = recordAnswer(EMPTY, { item: ledgerItem(step)!, outcome: "right", first: true, kind: "taught" }, NOW);
    const after = situationProgress(outline, { model: recorded.model!, memory: recorded.memory! }, NOW);
    assert.equal(after.state, "started");
    assert.equal(after.followed, 1);
    // Seventeen heard lines; four are read off their German (`plain`). It was
    // six until a word of one of them joined the vocabulary (2026-12-03), and
    // five until «fascht nüt» (line 3) got its «what is meant?» (2026-12-13).
    // Line 17 is read since 2026-12-16: its only «which one» was answered by
    // elimination (the hub solver), and no fair set of look-alikes is left.
    // Line 6 is asked for the reply that fits since 2026-12-31.
    assert.equal(after.total, 13);
  });

  test("the next run goes on with the next part, read from the ledger; a situation gone through is revisited where most is due", () => {
    const state = (ledger: Ledger, now: Date): LearnerState => ({ model: ledger.model, memory: ledger.memory, now });
    assert.equal(partToRun(outline, EMPTY, NOW), 0);
    assert.equal(plan.part, 0);

    // Part 1 gone through — one line skipped, which records nothing: part 2 is next, and is what the ending names.
    const one = walk(plan, (step) => (step.kind === "follow" && step.line === 7 ? "skipped" : allRight(step)));
    assert.equal(partToRun(outline, one.ledger, one.at), 1);
    assert.equal(partAfter(outline, one.ledger, one.at, 0), 1);
    const second = planRun(handover, state(one.ledger, one.at));
    assert.equal(second.part, 1);
    assert.equal(second.brief.follow, 8);
    assert.deepEqual(second.steps.filter((s) => s.kind === "follow").map((s) => s.line), [10, 13, 14, 15]);

    // Both gone through: nothing is ahead, and the list reads across the parts.
    const two = walk(second, (step) => (step.kind === "follow" && step.line === 14 ? "wrong" : allRight(step)), one.ledger, one.at);
    assert.equal(partAfter(outline, two.ledger, two.at, 1), null);
    const progress = situationProgress(outline, two.ledger, two.at);
    assert.deepEqual({ followed: progress.followed, total: progress.total, open: progress.open, revisit: progress.revisit }, { followed: 11, total: 13, open: [7], revisit: [14] });
    // The next run revisits. One line to hear again in each part; part 2 has one more
    // line that is asked about since a word of it joined the vocabulary (2026-12-03),
    // so it is the part with more to hear again.
    assert.equal(partToRun(outline, two.ledger, two.at), 1);
    // Part 2 heard once more, its missed line right: now part 1, with its open line, has more to hear again.
    const third = walk(planRun(handover, state(two.ledger, two.at)), allRight, two.ledger, two.at);
    assert.equal(partToRun(outline, third.ledger, third.at), 0);

    // A learner who skipped most of part 1 is still in part 1 — and is still told that part 2 exists.
    const skipped = walk(plan, (step) => (step.kind === "follow" && step.line > 2 ? "skipped" : allRight(step)));
    assert.equal(partToRun(outline, skipped.ledger, skipped.at), 0);
    assert.equal(partAfter(outline, skipped.ledger, skipped.at, 0), 1);
    // A scene of one part has no next part.
    const care = runScene("morning-care")!;
    assert.equal(partAfter(outlineOf(care), walk(planRun(care, FRESH), allRight).ledger, NOW, 0), null);
  });

  test("both parts run, all followed, read «followed 13 of 13» — where the slower claim still says nothing", () => {
    const one = walk(plan, allRight);
    const second = planRun(handover, { model: one.ledger.model, memory: one.ledger.memory, now: one.at });
    const { ledger, at } = walk(second, allRight, one.ledger, one.at);
    const builds = [plan, second].flatMap((p) => p.steps).filter((s) => s.kind === "build").length;
    assert.equal(builds, 3);
    const progress = situationProgress(outline, ledger, at);
    assert.deepEqual(
      { state: progress.state, followed: progress.followed, total: progress.total, revisit: progress.revisit, open: progress.open },
      { state: "followed", followed: 13, total: 13, revisit: [], open: [] },
    );
    // `strengthOf` waits for a second asking before a line counts, by design.
    // That is the "does it hold" claim; this is "where am I". Same traces.
    const strength = strengthOf("handover", ledger.model, askableLines(PACK_ITEMS).get("handover")!);
    assert.equal(strength.standing, "new");
    assert.equal(strength.held, 0);
    // Nothing was recorded anywhere but the practice model and memory.
    assert.equal(ledger.model.scenes.handover!.asked, 13 + builds);
    assert.equal(Object.keys(ledger.memory).length, 13 + builds);
  });

  test("the ending counts this part; while a part is ahead it is the next step, then one next situation", () => {
    const { run, ledger, at } = walk(plan, (step) =>
      step.kind === "follow" ? (step.line === 2 ? "wrong" : step.line === 7 ? "skipped" : "right") : step.kind === "build" ? "right" : "done",
    );
    const all = progressAcross(OUTLINES, ledger, at);
    const progress = all.find((p) => p.scene === "handover")!;
    const next = nextSituation({ reasons: ["care"], situations: [] }, all, null, { after: "handover" });
    const ending = endRun(plan, run, { progress, next, nextPart: partAfter(outline, ledger, at, plan.part), memory: ledger.memory, now: at });

    assert.deepEqual({ part: ending.part, parts: ending.parts, nextPart: ending.nextPart }, { part: 0, parts: 2, nextPart: 1 });
    assert.equal(ending.followed, 7);
    assert.equal(ending.of, 9);
    assert.deepEqual(ending.revisit.map((r) => r.line), [2, 7]);
    assert.deepEqual(ending.revisit[0], { line: 2, said: "Mir händ em Herr Meier s Zmorge scho brocht.", german: "Wir haben Herrn Meier das Frühstück schon gebracht." });
    assert.deepEqual(ending.built, { right: 1, of: 1 });
    assert.equal(ending.spoken, 1);
    assert.equal(ending.progress.state, "started");
    assert.deepEqual(ending.progress.revisit, [2], "a skipped line was not asked, so it is open, not missed");
    assert.deepEqual(ending.progress.open, [7, 10, 13, 14, 15]);
    assert.deepEqual(ending.next, { scene: "morning-care", why: "reason", state: "new" });
    assert.equal(ending.comeBack?.days, 1);
    assert.ok(ending.comeBack!.at > at.getTime());

    // After the last part nothing of this situation is ahead: the next step is another situation.
    const second = planRun(handover, { model: ledger.model, memory: ledger.memory, now: at });
    const two = walk(second, allRight, ledger, at);
    const last = endRun(second, two.run, { progress, next, nextPart: partAfter(outline, two.ledger, two.at, second.part), memory: two.ledger.memory, now: two.at });
    assert.deepEqual({ part: last.part, nextPart: last.nextPart, followed: last.followed, of: last.of }, { part: 1, nextPart: null, followed: 4, of: 4 });
  });

  test("an unfinished run reports only what was answered, and promises no date before anything is recorded", () => {
    const run = beginRun(plan, NOW);
    const ending = endRun(plan, run, { progress: situationProgress(outline, EMPTY, NOW), next: null, nextPart: null, memory: NO_MEMORY, now: NOW });
    assert.deepEqual({ followed: ending.followed, of: ending.of, revisit: ending.revisit, comeBack: ending.comeBack }, { followed: 0, of: 9, revisit: [], comeBack: null });
  });
});
