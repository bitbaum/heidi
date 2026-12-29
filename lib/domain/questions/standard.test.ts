import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { fieldOf } from "../practice/kinds/field.ts";
import {
  BALANCE_AIM,
  BALANCE_FLOOR,
  BEATS_CHANCE_AT_MOST,
  balance,
  classOf,
  distractorQuality,
  failures,
  fillerOptions,
  lookalikeVerdict,
  opacity,
  otherLines,
  provesMeaning,
  readOff,
  ruleOf,
  scoredOf,
  transparent,
  turnsOnOpaque,
  type Choice,
} from "./standard.ts";
import { LENS, askedAlone } from "./bank.ts";
import { ASKED_ITEMS, PACK_ITEMS } from "../practice/published.ts";
import { hardness } from "../practice/hardness.ts";
import { NO_MEMORY, scheduleAnswer } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { endRun, planRun, type FollowStep, type LearnerState } from "../situations/run.ts";
import { situationProgress } from "../situations/progress.ts";
import { OUTLINES, RUN_SCENES, runScene } from "../situations/scenes.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { VARIETY } from "../../variety/active.ts";
import { bridgeGrammar } from "../../variety/pack.ts";

const DE = bridgeGrammar(VARIETY);
import { check } from "../../variety/check.ts";
import type { QuestionItem, SpotItem } from "../practice/types.ts";
import { explanationFor } from "../practice/explanation.ts";
import { spellingOnly } from "../practice/kinds/spot.ts";
import { bare } from "../../text/words.ts";
import { getDictionary } from "../../i18n/index.ts";

/**
 * The standard (`standard.ts`), pinned on the two screens the owner reported
 * on 2026-12-03 — and on the parts each rule rests on.
 */
const NOW = new Date("2026-12-03T10:00:00.000Z");
const FRESH: LearnerState = { model: EMPTY_MODEL, memory: NO_MEMORY, now: NOW };
const atWork = runScene("at-work")!;
const lineAt = (i: number) => atWork.lines[i]!;
const followSteps = (): FollowStep[] =>
  atWork.parts.flatMap((_, part) => planRun(atWork, { ...FRESH, part }).steps).filter((s): s is FollowStep => s.kind === "follow");

describe("the two screens of 2026-12-03", () => {
  test("«mir» in «Mir händ am zähni e Sitzig.»: the options are pronouns, the homograph's other meaning among them, no filler", () => {
    assert.equal(lineAt(1).target, "Mir händ am zähni e Sitzig.");
    const entry = atWork.follow.find((f) => f.line === 1);
    const ask = entry?.words?.find((w) => w.word.toLowerCase() === "mir");
    assert.ok(ask, "«mir» is asked in its line");
    const options = ask.options.map((o) => o.toLowerCase());
    assert.equal(ask.options[ask.answer]?.toLowerCase(), "wir");
    assert.ok(options.includes("mir"), "«mir» (the German dative, the reading a German reader brings) is an option");
    for (const filler of ["nirgends", "nicht", "übermorgen"]) assert.ok(!options.includes(filler), `${filler} is not an option`);
    for (const o of ask.options) assert.equal(classOf(o, DE), "pronoun", `${o} is a personal pronoun`);
    assert.equal(ask.lesson?.id, "homograph-role");

    // The practice question about the same word, wherever it is asked.
    const meaning = ASKED_ITEMS.find((i) => i.id === "meaning:mir") as QuestionItem | undefined;
    assert.ok(meaning);
    assert.ok(meaning.options.map((o) => o.toLowerCase()).includes("mir"));
    for (const o of meaning.options) assert.equal(classOf(o, DE), "pronoun");
  });

  test("«Chasch mer schnäll hälfe?» is read, not asked: a German reader gets it for free", () => {
    assert.equal(lineAt(0).target, "Chasch mer schnäll hälfe?");
    assert.ok(transparent(lineAt(0).target, lineAt(0).bridge, LENS));
    const entry = atWork.follow.find((f) => f.line === 0);
    assert.equal(entry, undefined, "no question at all on the line");
    assert.equal(atWork.readOnly.find((r) => r.line === 0)?.why, "plain");
    const claim = PACK_ITEMS.find((i) => i.id === "verify:at-work:0");
    assert.ok(claim, "the line still has its ledger item");
    assert.equal(askedAlone(claim), false, "and it is not asked as a claim on its own");
    // Nor is its MEANING asked in practice: no gist, no meaning question, no claim about the line.
    const fromLine = ASKED_ITEMS.filter((i) => i.source.kind === "situation" && i.source.scene === "at-work" && i.source.line === 0 && ["verify", "gist", "meaning"].includes(i.kind));
    for (const item of fromLine) assert.equal(askedAlone(item), false, item.id);
    assert.ok(!ASKED_ITEMS.some((i) => i.kind === "gist" && (i as QuestionItem).said === lineAt(0).target));
    for (const step of followSteps().filter((s) => s.line === 0)) assert.equal(step.question, null);
  });
});

describe("rule 1: ask only what a German reader does not get for free", () => {
  test("a word is read off its German, a sound rule or a German look-alike; a trap never is", () => {
    assert.ok(readOff("schnäll", "schnell", LENS));
    assert.ok(readOff("hälfe", "helfen", LENS));
    assert.ok(!readOff("öppis", "etwas", LENS));
    // «mir» looks exactly like German «mir» and means «wir»: the one thing to ask.
    assert.ok(!readOff("mir", "wir", LENS));
  });

  test("a near miss is fair only when it changes what the opaque part says", () => {
    const said = "Mir händ am zähni e Sitzig.";
    const truth = "Wir haben um zehn eine Sitzung.";
    assert.ok(turnsOnOpaque(said, truth, "Ihr habt um zehn eine Sitzung.", LENS));
    assert.ok(!turnsOnOpaque(said, truth, "Wir haben um zehn eine Pause.", LENS));
  });

  test("opacity rises with the words no German gives away", () => {
    assert.ok(opacity("Chasch mer schnäll hälfe?", "Kannst du mir schnell helfen?", LENS) < opacity("Mir händ am zähni e Sitzig.", "Wir haben um zehn eine Sitzung.", LENS));
  });
});

describe("rule 2: wrong options are the same kind of thing", () => {
  test("word classes come from the closed-class table, nouns by their capital, verbs by their ending", () => {
    assert.equal(classOf("wir", DE), "pronoun");
    assert.equal(classOf("nicht", DE), "negation");
    assert.equal(classOf("übermorgen", DE), "time");
    assert.equal(classOf("Sitzung", DE), "noun");
    assert.equal(classOf("helfen", DE), "verb");
  });

  test("an option of another class than the answer is filler", () => {
    assert.deepEqual(fillerOptions(["wir", "nirgends", "nicht", "übermorgen"], 0, [], DE), ["nirgends", "nicht", "übermorgen"]);
    assert.deepEqual(fillerOptions(["wir", "mir", "uns", "euch"], 0, [], DE), []);
    assert.ok(failures({ prompt: "mir", options: ["wir", "nirgends", "nicht", "übermorgen"], answer: 0 }, { filler: true, grammar: DE }).includes("filler"));
  });
});

describe("rule 3: not solvable without knowledge", () => {
  test("balance drops the questions a solver wins until it beats chance by no more than the aim", () => {
    // The answer is always the longest: the «longest» reader wins every one.
    const qs: Choice[] = Array.from({ length: 20 }, (_, i) => ({
      prompt: null,
      options: i % 2 === 0 ? ["a much longer option here", "b", "c", "d"] : ["e", "f", "g", "h"],
      answer: 0,
    }));
    const kept = balance(qs, scoredOf);
    assert.ok(kept.length > 0 && kept.length < qs.length);
    const won = kept.filter((q) => q.options[0]!.length > 4).length / kept.length;
    assert.ok(won - 0.25 <= BEATS_CHANCE_AT_MOST, `longest wins ${won}`);
  });

  test("a kind of five questions is too few to balance: the floor keeps them, a larger kind still balances", () => {
    // The same giveaway as above, in a course with five such questions: the
    // average moves by a fifth with each one, and dropping them all left a
    // small course's runs without word questions (rm: 5 → 0).
    const giveaway = (n: number): Choice[] => Array.from({ length: n }, (_, i) => ({ prompt: null, options: i % 2 === 0 ? ["a much longer option here", "b", "c", "d"] : ["e", "f", "g", "h"], answer: 0 }));
    assert.equal(BALANCE_FLOOR, 5);
    assert.equal(balance(giveaway(5), scoredOf, BALANCE_AIM, { floor: BALANCE_FLOOR }).length, 5);
    assert.ok(balance(giveaway(5), scoredOf).length < 5, "without the floor, as before");
    const kept = balance(giveaway(20), scoredOf, BALANCE_AIM, { floor: BALANCE_FLOOR });
    assert.deepEqual(kept, balance(giveaway(20), scoredOf), "a kind the balance can hold is balanced as it was");
  });
});

describe("rule 4: feedback teaches the rule and carries it to other lines", () => {
  test("the «mir» ask shows the rule, a line where it means «wir» and one where it means «mir»", () => {
    const ask = atWork.follow.find((f) => f.line === 1)?.words?.find((w) => w.word.toLowerCase() === "mir");
    assert.ok(ask?.also && ask.also.length > 0, "a line with the same meaning");
    assert.ok(ask?.otherwise && ask.otherwise.length > 0, "a line with the other meaning");
    assert.ok(ask.also.every((l) => /\bmir\b/i.test(l.target) && /\bwir\b/i.test(l.bridge)));
    assert.ok(ask.otherwise.every((l) => /\bmir\b/i.test(l.target) && /\bmir\b/i.test(l.bridge)));
  });

  test("otherLines leaves out the line asked and sorts by meaning when cues are given", () => {
    const lines = [
      { target: "Mir händ Ziit.", bridge: "Wir haben Zeit." },
      { target: "Mir isch chalt.", bridge: "Mir ist kalt." },
      { target: "Mir gönd.", bridge: "Wir gehen." },
    ];
    const found = otherLines("mir", lines, { not: "Mir gönd.", cues: ["wir"], otherCues: ["mir"] });
    assert.deepEqual(found.same.map((l) => l.target), ["Mir händ Ziit."]);
    assert.deepEqual(found.other.map((l) => l.target), ["Mir isch chalt."]);
  });

  test("a later line of the same run asks the same word again, and the ending counts it as transfer", () => {
    const plan = planRun(atWork, FRESH);
    const transfers = plan.steps.filter((s): s is FollowStep => s.kind === "follow" && s.transfer === true);
    assert.ok(transfers.length > 0, "at-work asks a word again in another line");
    for (const t of transfers) {
      const first = plan.steps.find((s): s is FollowStep => s.kind === "follow" && s.word?.word.toLowerCase() === t.word?.word.toLowerCase());
      assert.ok(first && first !== t && first.line !== t.line);
    }
    const outline = OUTLINES.find((o) => o.id === atWork.id)!;
    const answers = transfers.map((s) => ({ step: s.id, outcome: "right" as const }));
    const ending = endRun(plan, { answers }, { progress: situationProgress(outline, { model: EMPTY_MODEL, memory: NO_MEMORY }, NOW), next: null, nextPart: null, memory: NO_MEMORY, now: NOW });
    assert.deepEqual(ending.transfer, { right: transfers.length, of: transfers.length });
  });
});

describe("rule 5: difficulty is real", () => {
  test("distractor quality: same-class look-alikes score above filler", () => {
    const good = distractorQuality({ prompt: "mir", options: ["wir", "mir", "uns", "euch"], answer: 0 }, DE);
    const filler = distractorQuality({ prompt: "mir", options: ["wir", "nirgends", "nicht", "übermorgen"], answer: 0 }, DE);
    assert.ok(good > filler, `${good} > ${filler}`);
  });

  test("hardness reflects the options: the same word with filler is easier than with its confusions", () => {
    const base = PACK_ITEMS.find((i) => i.id === "meaning:mir") as QuestionItem;
    const withFiller = { ...base, options: ["wir", "nirgends", "nicht", "übermorgen"], answer: 0 };
    const withConfusions = { ...base, options: ["wir", "mir", "uns", "euch"], answer: 0 };
    assert.ok(hardness(withConfusions) > hardness(withFiller));
  });
});

/**
 * The two cases of 2026-12-03, afternoon: a homograph asked in a sense its
 * line does not have, and a form said elsewhere in Switzerland called plainly
 * wrong.
 */
describe("a homograph is asked only where the line's German proves the sense", () => {
  const homographs = VARIETY.homographs ?? {};
  const other = VARIETY.homographOther ?? {};
  const lines = SITUATIONS.flatMap((pack) => pack.situations.flatMap((scene) => scene.phrases));
  const bridgeOf = (target: string) => lines.find((line) => line.target === target)?.bridge;

  test("«Ah, wo dänn?» is the question word: «Ah, wo denn?» proves no relative «wo»", () => {
    assert.equal(provesMeaning("Ah, wo denn?", homographs.wo!, other.wo!.cues), false);
    assert.equal(provesMeaning("Zeigen Sie mir, wo es weh tut.", homographs.wo!, other.wo!.cues), false);
    assert.equal(provesMeaning("Guten Tag Frau Keller, wohin möchten Sie?", homographs.wo!, other.wo!.cues), false);
    assert.equal(provesMeaning("Der Mann, der dort war, ist schon zu Hause.", homographs.wo!, other.wo!.cues), true);
    // The polite «Sie» is not «sie»: «si» = «sein» is still proven here.
    assert.equal(provesMeaning("Könnten Sie am Abend etwas leiser sein?", homographs.si!, other.si!.cues), true);
    assert.equal(provesMeaning("Sie ist krank, sie kann nicht sein.", homographs.si!, other.si!.cues), false);
  });

  test("no practice item asks «wo» on «Ah, wo dänn?», and every homograph item's line proves its sense", () => {
    for (const item of PACK_ITEMS) {
      if (item.kind !== "meaning" || !item.lesson.startsWith("homograph") || !item.said) continue;
      const word = String(item.focus).toLowerCase();
      assert.notEqual(item.said, "Ah, wo dänn?", item.id);
      const bridge = bridgeOf(item.said);
      if (bridge && homographs[word]) assert.ok(provesMeaning(bridge, homographs[word]!, other[word]?.cues), `${item.id}: «${item.said}» = «${bridge}»`);
    }
  });

  test("no run asks a homograph on a line whose German does not prove the sense it asks", () => {
    let asks = 0;
    let contrasts = 0;
    for (const scene of RUN_SCENES)
      for (const entry of scene.follow)
        for (const ask of entry.words ?? []) {
          const word = ask.word.toLowerCase();
          if (!homographs[word]) continue;
          asks++;
          const line = scene.lines[entry.line]!;
          const [cues, otherCues] = ask.contrast ? [other[word]!.cues, homographs[word]!] : [homographs[word]!, other[word]?.cues];
          if (ask.contrast) {
            contrasts++;
            assert.equal(ask.options[ask.answer], other[word]!.means);
          }
          assert.ok(provesMeaning(line.bridge, cues, otherCues), `${scene.id} ${entry.line}: «${line.target}» = «${line.bridge}»`);
        }
    assert.ok(asks > 0 && contrasts > 0);
  });

  test("a word is asked at most twice in a run, and the transfer goes to a line of the other sense where the part has one", () => {
    let contrastTransfers = 0;
    for (const scene of RUN_SCENES)
      for (let part = 0; part < scene.parts.length; part++) {
        const plan = planRun(scene, { ...FRESH, part });
        const asked = plan.steps.filter((s): s is FollowStep => s.kind === "follow" && s.word !== undefined);
        const per = new Map<string, FollowStep[]>();
        for (const s of asked) per.set(s.word!.word, [...(per.get(s.word!.word) ?? []), s]);
        for (const [word, steps] of per) {
          assert.ok(steps.length <= 2, `${scene.id} part ${part}: «${word}» asked ${steps.length} times`);
          assert.ok(!steps[0]!.word!.contrast, `${scene.id}: «${word}» is first asked in its other sense`);
          if (steps.length === 2) assert.notEqual(steps[0]!.line, steps[1]!.line);
          if (steps[1]?.word?.contrast) contrastTransfers++;
        }
      }
    assert.ok(contrastTransfers > 0, "some run carries «mir» or «si» to a line of the other sense");
  });
});

describe("close is not wrong: a form said elsewhere in Switzerland", () => {
  const marco = RUN_SCENES.flatMap((scene) => scene.follow.map((entry) => ({ scene, entry }))).filter(({ scene, entry }) => scene.lines[entry.line]!.target === "Häsch ghört? De Marco gaht.");

  test("«Häsch ghört? De Marco gaht.»: no option plants a house-style form («goht», «hesch»)", () => {
    assert.ok(marco.length > 0, "the coffee-break line is in a run");
    for (const { entry } of marco)
      for (const which of [entry.which, entry.back]) {
        if (!which) continue;
        for (const option of which.options) {
          assert.doesNotMatch(option, /\bgoht\b|\bhesch\b/i, option);
          const soft = check(option, VARIETY, "variant").findings.filter((f) => f.severity === "dispreferred" || f.severity === "variant");
          assert.deepEqual(soft.map((f) => f.form), [], `${option} plants a house-style form`);
        }
      }
  });

  test("no look-alike in any run plants a house-style or spelling variant", () => {
    for (const scene of RUN_SCENES)
      for (const entry of scene.follow)
        for (const which of [entry.which, entry.back]) {
          if (!which || which.ask === "back") continue;
          for (const note of which.notes) {
            const rule = VARIETY.rules.find((r) => r.match === note.wrong);
            assert.ok(!rule || (rule.severity !== "dispreferred" && rule.severity !== "variant"), `${scene.id} ${entry.line}: «${note.wrong}»`);
          }
        }
  });

  test("another region's form is «close», a Standard German word stays wrong", () => {
    const question = {
      options: ["Häsch ghört? De Marco gaht.", "Häsch ghört? De Marco geit.", "Hast ghört? De Marco gaht."],
      answer: 0,
      notes: [
        { wrong: "geit", right: "gaht", kind: "dialect" as const, origin: "Bern", close: true as const },
        { wrong: "Hast", right: "Häsch", kind: "standard" as const },
      ],
    };
    assert.deepEqual(lookalikeVerdict(question, 0), { verdict: "right" });
    assert.equal(lookalikeVerdict(question, 1).verdict, "close");
    assert.equal(lookalikeVerdict(question, 1).note?.origin, "Bern");
    assert.equal(lookalikeVerdict(question, 2).verdict, "wrong");
  });

  test("the runs mark only Swiss regions close: «Germany» and «Standard German» stay wrong", () => {
    const swiss = new Set(VARIETY.swissOrigins ?? []);
    let close = 0;
    for (const scene of RUN_SCENES)
      for (const entry of scene.follow)
        for (const note of [...(entry.which?.notes ?? []), ...(entry.back?.notes ?? [])]) {
          if (note.close) close++;
          assert.equal(note.close === true, note.kind === "dialect" && swiss.has(note.origin ?? ""), `${note.wrong}: ${note.origin}`);
        }
    assert.ok(close > 0);
  });

  test("close is scheduled as a hard right: sooner than right, never a lapse", () => {
    const item = { id: "which:test", kind: "meaning" as const };
    const first = scheduleAnswer(NO_MEMORY, item, "right", NOW);
    const later = new Date(first[item.id]!.due);
    const right = scheduleAnswer(first, item, "right", later)[item.id]!;
    const close = scheduleAnswer(first, item, "right", later, { close: true })[item.id]!;
    const wrong = scheduleAnswer(first, item, "wrong", later)[item.id]!;
    assert.ok(close.due < right.due, "close comes back sooner");
    assert.ok(close.due > wrong.due, "and later than a miss");
    assert.equal(close.lapses, 0);
    assert.equal(wrong.lapses, 1);
  });
});

/** The learner's review of the samples, 2026-12-03, evening. */
describe("the samples, read as a learner", () => {
  test("a rule line only where there is a rule: no line for a word nothing in German leads to", () => {
    assert.equal(ruleOf({ id: "word", slots: { word: "öppis", means: "etwas" } }), undefined);
    assert.equal(ruleOf({ id: "word-rule", slots: {} })?.id, "word-rule");
    const oeppis = PACK_ITEMS.find((i) => i.id === "meaning:öppis") as QuestionItem;
    assert.equal(oeppis.lesson, "word");
    assert.equal(explanationFor(oeppis).lesson, undefined);
    for (const scene of RUN_SCENES) for (const entry of scene.follow) for (const ask of entry.words ?? []) assert.notEqual(ask.lesson?.id, "word", `${scene.id} ${entry.line}`);
  });

  test("«mir» and «si» carry the rule that tells their senses apart, not «the sentence decides»", () => {
    const mir = PACK_ITEMS.find((i) => i.id === "meaning:mir") as QuestionItem;
    const si = PACK_ITEMS.find((i) => i.id === "meaning:si") as QuestionItem;
    assert.equal(mir.lesson, "homograph-role");
    assert.equal(si.lesson, "homograph-modal");
    for (const locale of ["de", "en", "fr", "it", "rm", "ru", "gsw"] as const) {
      const lessons = getDictionary(locale).practice.lessons;
      for (const id of ["homograph", "homograph-role", "homograph-modal", "word"] as const) {
        assert.doesNotMatch(lessons[id], /entscheidet|decides|décide|decide|decida|решает|Merk|Keep it|Retiens|Ricordalo|Tegna|Запоминай/, `${locale} ${id}`);
      }
    }
  });

  test("asked from German: never a rude word, never another field of meaning, never an answer that alone looks like the German", () => {
    const vocabulary = VARIETY.vocabulary ?? [];
    const entryOf = (word: string) => vocabulary.find((e) => e.target === word || (e.forms ?? []).some((f) => f.target === word));
    for (const item of PACK_ITEMS) {
      if (item.kind !== "meaning" || item.optionsIn !== "target" || !item.german) continue;
      const answer = entryOf(item.options[item.answer]!)!;
      for (const [i, option] of item.options.entries()) {
        if (i === item.answer) continue;
        const entry = entryOf(option);
        assert.ok(entry, `${item.id}: «${option}» is a course word`);
        // The same field of meaning (`semanticFields`, 2026-12-06), which is narrower than the group.
        assert.equal(fieldOf(VARIETY, entry.target), fieldOf(VARIETY, answer.target), `${item.id}: «${option}»`);
        assert.notEqual(entry.register, "rude", `${item.id}: «${option}»`);
      }
    }
    assert.equal(PACK_ITEMS.some((i) => i.id === "meaning:zibele" && i.kind === "meaning" && i.options.includes("Tubel")), false);
  });

  test("spot plants only a word of the standard, never a spelling of the Zurich one, and quotes it without punctuation", () => {
    assert.equal(spellingOnly("bstelle?", "bestelle?", VARIETY.orthography), true);
    assert.equal(spellingOnly("ghört", "gehört", VARIETY.orthography), true);
    assert.equal(spellingOnly("di", "die", VARIETY.orthography), true);
    assert.equal(spellingOnly("häsch", "hast", VARIETY.orthography), false);
    assert.equal(spellingOnly("hät", "hat", VARIETY.orthography), false);
    assert.equal(spellingOnly("nöd", "nicht", VARIETY.orthography), false);
    assert.equal(bare("bestelle?"), "bestelle");
    assert.equal(bare("«Grüezi»,"), "Grüezi");
    const spots = PACK_ITEMS.filter((i): i is SpotItem => i.kind === "spot");
    assert.ok(spots.length > 0);
    assert.equal(spots.some((s) => s.words.includes("bestelle?")), false, "«bestelle» for «bstelle» is not planted");
    for (const spot of spots) {
      assert.equal(spot.right, bare(spot.right), spot.id);
      assert.equal(spellingOnly(spot.right, spot.words[spot.answer]!, VARIETY.orthography), false, `${spot.id}: «${spot.words[spot.answer]}» for «${spot.right}»`);
    }
  });
});
