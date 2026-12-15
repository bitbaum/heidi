import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { SITUATIONS } from "./active.ts";
import { DOMAINS, SCENES } from "./display.ts";
import { REGISTERS, ROLES, type Phrase, type Situation } from "./pack.ts";
import {
  addresseeOf,
  beatOf,
  beatsOf,
  lineReviewed,
  registerOf,
  sceneReviewState,
  speakerOf,
  turnPairs,
} from "./lines.ts";
import { VARIETY } from "../variety/active.ts";
import { authoredFor } from "../variety/authored.ts";
import { registerMarks } from "../variety/pack.ts";

const MARKS = registerMarks(VARIETY);

const line = (target: string, bridge: string, direction: "hear" | "say", more: Partial<Phrase> = {}): Phrase => ({
  target,
  bridge,
  direction,
  source: "idiotikon",
  ...more,
});

const DESK: Situation = {
  id: "desk",
  reasons: ["everyday"],
  beats: [2],
  phrases: [
    line("Grüezi, was chan ich für Sie tue?", "Guten Tag, was kann ich für Sie tun?", "hear"),
    line("Ich han en Termin am drü.", "Ich habe einen Termin um drei.", "say"),
    line("Chasch du churz warte?", "Kannst du kurz warten?", "hear"),
    line("Si chunt grad.", "Sie kommt gleich.", "hear"),
  ],
};

/**
 * THE OPTIONAL FIELDS, VALIDATED. They are optional so that nothing has to be
 * filled in to look complete; what IS written has to be coherent, or a run
 * built on it shows a reply before its question or a beat that starts nowhere.
 */
describe("what a pack may say about its lines", () => {
  for (const pack of SITUATIONS) {
    for (const scene of pack.situations) {
      test(`${pack.id}/${scene.id}: every optional field that is written is valid`, () => {
        const last = scene.phrases.length - 1;
        const beats = scene.beats ?? [];
        for (const [i, at] of beats.entries()) {
          assert.ok(Number.isInteger(at) && at > 0 && at <= last, `a beat starts at ${at}, which is not a line after the first`);
          if (i > 0) assert.ok(at > beats[i - 1]!, "beats are not ascending");
        }
        for (const [index, phrase] of scene.phrases.entries()) {
          if (phrase.speaker !== undefined) assert.ok(ROLES.includes(phrase.speaker), `line ${index}: speaker`);
          if (phrase.addressee !== undefined) assert.ok(ROLES.includes(phrase.addressee), `line ${index}: addressee`);
          if (phrase.speaker !== undefined && phrase.addressee !== undefined) {
            assert.notEqual(phrase.speaker, phrase.addressee, `line ${index} is said to its own speaker`);
          }
          if (phrase.register !== undefined) assert.ok(REGISTERS.includes(phrase.register), `line ${index}: register`);
          if (phrase.reviewed !== undefined) assert.equal(typeof phrase.reviewed, "boolean", `line ${index}: reviewed`);
          if (phrase.answers !== undefined) {
            assert.ok(Number.isInteger(phrase.answers) && phrase.answers >= 0 && phrase.answers <= last, `line ${index} answers a line the scene does not have`);
            assert.notEqual(phrase.answers, index, `line ${index} answers itself`);
          }
        }
      });
    }
  }

  test("a line a speaker has read is only ever claimed where the pack or the line says so", () => {
    // `reviewed: true` on a line of a pack nobody has read would be the claim
    // §8 exists to prevent, made one line at a time.
    for (const pack of SITUATIONS) {
      const claimed = pack.situations.flatMap((s) => s.phrases).filter((p) => p.reviewed === true);
      if (claimed.length > 0) assert.ok(pack.provenance.by, `${pack.id} marks lines as read and names nobody who read them`);
    }
  });
});

describe("who says a line, and to whom", () => {
  test("the learner says the `say` lines to the other person; the other person says the `hear` lines to the learner", () => {
    assert.equal(speakerOf(DESK.phrases[0]!), "other");
    assert.equal(addresseeOf(DESK.phrases[0]!), "learner");
    assert.equal(speakerOf(DESK.phrases[1]!), "learner");
    assert.equal(addresseeOf(DESK.phrases[1]!), "other");
  });

  test("a line that names its speaker is believed over its direction", () => {
    const aside = line("Er isch nöd da.", "Er ist nicht da.", "hear", { speaker: "other", addressee: "other" });
    assert.equal(addresseeOf(aside), "other");
  });

  test("every line of every scene has a speaker and a different addressee", () => {
    let lines = 0;
    for (const scene of SCENES) {
      for (const phrase of scene.phrases) {
        lines += 1;
        assert.ok(ROLES.includes(phrase.speaker) && ROLES.includes(phrase.addressee));
        assert.notEqual(phrase.speaker, phrase.addressee, `${scene.id}: ${phrase.target}`);
        assert.equal(phrase.speaker === "learner", phrase.direction === "say");
      }
    }
    assert.ok(lines > 400);
  });
});

describe("«Sie» or «du»", () => {
  test("read from the line where the line says it, and absent where it does not", () => {
    assert.equal(registerOf(DESK.phrases[0]!, MARKS), "formal");
    assert.equal(registerOf(DESK.phrases[2]!, MARKS), "informal");
    assert.equal(registerOf(DESK.phrases[1]!, MARKS), undefined, "«Ich han en Termin» addresses nobody");
    // «Si» is "she"; only the capital «Sie» is the polite pronoun — also first in the sentence.
    assert.equal(registerOf(DESK.phrases[3]!, MARKS), undefined);
    assert.equal(registerOf(line("Sie händ rächt.", "Sie haben recht.", "say"), MARKS), "formal");
    assert.equal(registerOf(line("Ich hol Ihne öppis.", "Ich hole Ihnen etwas.", "say"), MARKS), "formal");
    assert.equal(registerOf(line("Wer bisch du?", "Wer bist du?", "hear"), MARKS), "informal");
    assert.equal(registerOf(line("Ich bi da.", "Ich bin da.", "say", { register: "informal" }), MARKS), "informal", "a written register wins");
  });

  test("in the packs: no line is both, and every polite reading is polite in the German too", () => {
    const counts = { formal: 0, informal: 0, none: 0 };
    for (const pack of SITUATIONS) {
      for (const scene of pack.situations) {
        for (const phrase of scene.phrases) {
          const register = registerOf(phrase, MARKS);
          counts[register ?? "none"] += 1;
          if (register === "formal") {
            assert.match(phrase.bridge, /(?<![\p{L}])(Sie|Ihnen|Ihr(e|er|em|en|es)?)(?![\p{L}])/u, `${scene.id}: ${phrase.target}`);
            assert.doesNotMatch(phrase.bridge, /(?<![\p{L}])(du|dir|dich)(?![\p{L}])/iu, `${scene.id}: ${phrase.target} is both`);
          }
        }
      }
    }
    assert.ok(counts.formal > 50 && counts.informal > 10, JSON.stringify(counts));
    assert.ok(counts.none > counts.formal, "most lines address nobody in particular — the reader has started guessing");
  });
});

describe("which line answers which", () => {
  const claims = [
    { heard: { scene: "desk", line: 0 }, right: { scene: "desk", line: 1 } },
    { heard: { scene: "desk", line: 2 }, right: { target: "Ja, gern.", bridge: "Ja, gern.", cite: "idiotikon" } },
    { heard: { scene: "desk", line: 2 }, right: { scene: "shop", line: 1 } },
    { heard: { scene: "shop", line: 0 }, right: { scene: "shop", line: 1 } },
    { heard: { scene: "desk", line: 0 }, right: { scene: "desk", line: 9 } },
  ];

  test("only a reply question pairing two lines of the SAME scene makes a pair", () => {
    assert.deepEqual(turnPairs(DESK, claims), [{ heard: 0, reply: 1 }]);
  });

  test("order is not a source: a question followed by a line is not a pair unless something says so", () => {
    assert.deepEqual(turnPairs(DESK, []), []);
  });

  test("a line may name the line it answers", () => {
    const scene = { ...DESK, phrases: [...DESK.phrases, line("Ja, klar.", "Ja, klar.", "say", { answers: 2 })] };
    assert.deepEqual(turnPairs(scene, claims), [{ heard: 0, reply: 1 }, { heard: 2, reply: 4 }]);
  });

  test("in the packs: every pair is a heard line and a line of the same scene, and the projection carries it", () => {
    const replies = authoredFor(VARIETY).reply;
    let pairs = 0;
    for (const scene of SCENES) {
      for (const pair of scene.pairs) {
        pairs += 1;
        assert.equal(scene.phrases[pair.heard]!.direction, "hear", `${scene.id}:${pair.heard} is replied to and was never heard`);
        assert.ok(scene.phrases[pair.reply], `${scene.id}:${pair.reply}`);
        assert.ok(
          replies.some((r) => r.heard.scene === scene.id && r.heard.line === pair.heard),
          `${scene.id}: a pair no reply question states`,
        );
        assert.equal(scene.phrases[pair.reply]!.answers, pair.heard);
      }
    }
    assert.ok(pairs >= 20, `${pairs} pairs`);
    assert.ok(pairs <= replies.length, "more pairs than reply questions: something is being inferred");
  });
});

describe("beats", () => {
  test("a recorded boundary splits the scene; none leaves it whole", () => {
    assert.deepEqual(beatsOf(DESK), [{ from: 0, to: 1 }, { from: 2, to: 3 }]);
    assert.deepEqual(beatsOf({ phrases: DESK.phrases }), [{ from: 0, to: 3 }]);
    assert.deepEqual(beatsOf({ phrases: [] }), []);
    // A boundary that is not a line after the first is ignored, not obeyed.
    assert.deepEqual(beatsOf({ phrases: DESK.phrases, beats: [0, 2, 2, 9] }), [{ from: 0, to: 1 }, { from: 2, to: 3 }]);
    const beats = beatsOf(DESK);
    assert.deepEqual([0, 1, 2, 3].map((i) => beatOf(beats, i)), [0, 0, 1, 1]);
  });

  test("in the packs: the beats cover every line once, in order", () => {
    for (const scene of SCENES) {
      const covered = scene.beats.flatMap((beat) => Array.from({ length: beat.to - beat.from + 1 }, (_, i) => beat.from + i));
      assert.deepEqual(covered, scene.phrases.map((_, i) => i), scene.id);
      for (const [index, phrase] of scene.phrases.entries()) assert.equal(phrase.beat, beatOf(scene.beats, index));
    }
    assert.ok(SCENES.some((s) => s.beats.length === 2) && SCENES.some((s) => s.beats.length === 1));
  });
});

describe("whether a speaker of the variety has read it", () => {
  test("a line is as reviewed as its pack, unless the line says otherwise", () => {
    assert.equal(lineReviewed({}, { nativeReviewed: false }), false);
    assert.equal(lineReviewed({}, { nativeReviewed: true, by: "A reader" }), true);
    assert.equal(lineReviewed({ reviewed: true }, { nativeReviewed: false }), true);
    assert.equal(lineReviewed({ reviewed: false }, { nativeReviewed: true, by: "A reader" }), false);
  });

  test("a scene says none, some or all — never rounded up", () => {
    const of = (...flags: boolean[]) => sceneReviewState({ phrases: flags.map((reviewed) => ({ reviewed })) });
    assert.deepEqual(of(false, false), { state: "none", reviewed: 0, total: 2 });
    assert.deepEqual(of(true, false, true), { state: "some", reviewed: 2, total: 3 });
    assert.deepEqual(of(true, true), { state: "all", reviewed: 2, total: 2 });
  });

  test("every scene's state is what its pack's provenance says", () => {
    for (const domain of DOMAINS) {
      for (const scene of domain.scenes) {
        assert.equal(scene.review.total, scene.phrases.length);
        assert.equal(scene.review.state, domain.nativeReviewed ? "all" : "none", scene.id);
        for (const phrase of scene.phrases) assert.equal(phrase.reviewed, domain.nativeReviewed);
      }
    }
  });
});
