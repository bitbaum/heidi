import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "../../variety/active.ts";
import { check } from "../../variety/check.ts";
import { SCENES } from "../../situations/display.ts";
import { modelChain } from "../model/chain.ts";
import { judgeTake, NO_JUDGEMENT, readTakeRequest, type JudgeDeps, type TakeRequest } from "./judge.ts";
import { MAX_SAID_LENGTH } from "./take.ts";
import { sayTasks } from "./tasks.ts";

const TASK = sayTasks(SCENES)[0];
const CHAIN = modelChain({ provider: "groq", key: "gsk_test_0123456789abcdef", model: "m" }, {});
const NO_CHAIN = modelChain(undefined, {});

const take = (over: Partial<TakeRequest> = {}): TakeRequest => ({ said: "Ich gang hüt go poschte.", variety: "target", reader: "de", level: "blocking", task: null, byok: undefined, ...over });

/** A model that answers `reply` and remembers what it was asked. */
function model(reply: string | Error) {
  const calls: string[] = [];
  const complete: NonNullable<JudgeDeps["complete"]> = async (args) => {
    calls.push(String(args.messages.at(-1)?.content ?? ""));
    if (reply instanceof Error) throw reply;
    return { text: reply };
  };
  return { calls, deps: { chain: CHAIN, complete } satisfies JudgeDeps };
}

test("the request: a sentence is required, and everything else has a safe default", () => {
  assert.equal(readTakeRequest(null, SCENES), null);
  assert.equal(readTakeRequest({ said: "   " }, SCENES), null);
  assert.equal(readTakeRequest({ said: "x".repeat(MAX_SAID_LENGTH + 1) }, SCENES), null);
  const plain = readTakeRequest({ said: "  Grüezi  ", locale: "xx", correction: "loud", variety: "klingon", task: "nope" }, SCENES);
  assert.deepEqual(plain, { said: "Grüezi", variety: "target", reader: "de", level: "blocking", task: null, byok: undefined });
});

test("the task is looked up by id: its text never arrives from the browser", () => {
  const read = readTakeRequest({ said: "Grüezi", task: TASK.id, points: ["invented"], meaning: "invented" }, SCENES);
  assert.deepEqual(read?.task, TASK);
});

test("a bridge take without a task asks no model at all", async () => {
  const m = model('{"better":"x"}');
  assert.deepEqual(await judgeTake(take({ variety: "bridge" }), m.deps), NO_JUDGEMENT);
  assert.equal(m.calls.length, 0);
});

test("a bridge take with a task is one question, about the meaning, and no rewrite", async () => {
  const m = model('{"meaning":"yes","missing":[]}');
  const out = await judgeTake(take({ variety: "bridge", task: TASK }), m.deps);
  assert.equal(m.calls.length, 1);
  assert.equal(out.opinion, "given");
  assert.equal(out.meaning?.verdict, "yes");
  assert.equal(out.suggestion, null);
  assert.deepEqual(out.language, []);
});

test("a dialect take gets one suggestion, and the verdict rides in the same call", async () => {
  const m = model('{"better":"Ich gang hüt go poschte.","why":"Passt.","meaning":"yes","missing":[]}');
  const out = await judgeTake(take({ task: TASK }), m.deps);
  assert.equal(m.calls.length, 1);
  assert.equal(out.opinion, "given");
  assert.equal(out.suggestion?.better, "Ich gang hüt go poschte.");
  assert.equal(out.suggestion?.why, "Passt.");
  assert.equal(out.meaning?.verdict, "yes");
});

test("the suggestion goes through the same gate as every generated line", async () => {
  // A word the pack itself marks as another variety's, found through the gate
  // from a few probe words, so the test follows the pack if a rule changes.
  const foreign = check("Das isch nicht guet.", VARIETY, "foreign").findings.find((f) => f.severity === "foreign");
  assert.ok(foreign, "the pack no longer marks any of the probe words; pick others");
  const out = await judgeTake(take(), model(JSON.stringify({ better: `Das isch ${foreign.form} guet.`, why: "" })).deps);
  assert.ok((out.suggestion?.flagged.length ?? 0) > 0, `${foreign.form} was handed to a learner unflagged`);
});

test("which kind of nothing: the model had nothing, could not be reached, or is not configured", async () => {
  assert.equal((await judgeTake(take(), model('{"better":"","why":""}').deps)).opinion, "nothing");
  // An answer that is not JSON at all is a failed call, and is reported as one.
  assert.equal((await judgeTake(take(), model("I cannot help with that.").deps)).opinion, "failed");
  const failed: unknown[] = [];
  const down = await judgeTake(take(), { ...model(new Error("timeout")).deps, onError: (e) => failed.push(e) });
  assert.equal(down.opinion, "failed");
  assert.equal(failed.length, 1);
  assert.equal((await judgeTake(take(), { chain: NO_CHAIN })).opinion, "unavailable");
  assert.equal((await judgeTake(take({ variety: "bridge", task: TASK }), { chain: NO_CHAIN })).opinion, "unavailable");
  assert.equal((await judgeTake(take({ variety: "bridge", task: TASK }), model(new Error("x")).deps)).opinion, "failed");
});

test("a dead model does not take the deterministic notes down with it", async () => {
  const withNotes = await judgeTake(take(), { chain: NO_CHAIN });
  const down = await judgeTake(take(), model(new Error("down")).deps);
  assert.deepEqual(down.language, withNotes.language);
});

test("'off' is honoured before the gate runs: no notes, whatever was said", async () => {
  const out = await judgeTake(take({ level: "off" }), { chain: NO_CHAIN });
  assert.deepEqual(out.language, []);
});

/** A course whose target a recogniser writes faithfully, with or without a measured error rate. */
const heard = (wer?: number) => ({
  ...VARIETY,
  capabilities: { ...VARIETY.capabilities, recognition: { available: true, returnsSpokenVariety: true, ...(wer === undefined ? {} : { wer }) } },
});

test("a machine transcript whose forms may not be judged is asked about its meaning, never rewritten", async () => {
  // The Swiss French «Check it» sent the recogniser's sentence to the rewrite (evaluation, 2026-12-17).
  const m = model('{"meaning":"partly","missing":[]}');
  const out = await judgeTake(take({ said: "Bonjour, je voudrais une baguette.", task: TASK }), { ...m.deps, pack: heard() });
  assert.equal(m.calls.length, 1);
  assert.doesNotMatch(m.calls[0]!, /ONE improvement/, "the rewrite prompt was sent");
  assert.equal(out.suggestion, null);
  assert.deepEqual(out.language, []);
  const none = model('{"better":"x"}');
  assert.deepEqual(await judgeTake(take({ said: "Bonjour." }), { ...none.deps, pack: heard() }), NO_JUDGEMENT, "no task: no call at all");
  assert.equal(none.calls.length, 0);
});

test("a machine transcript measured accurate enough to judge forms may be rewritten", async () => {
  const m = model('{"better":"Bonjour, je voudrais une baguette, s’il vous plaît.","why":"Plus poli."}');
  const out = await judgeTake(take({ said: "Bonjour, je voudrais une baguette." }), { ...m.deps, pack: heard(8.3) });
  assert.match(m.calls[0]!, /ONE improvement/);
  assert.equal(out.opinion, "given");
});
