import { test } from "node:test";
import assert from "node:assert/strict";
import { MIN_REVIEWED_CLIPS, asrGate, judgeClip, mergeRuns, readManifest, readMeasured, summarise, type AsrRun, type ManifestClip } from "./asr-eval.ts";

const MARKERS = { target: ["isch", "nöd", "gaht"], bridge: ["ist", "nicht", "geht"] };
const silent = (t: string) => t === "Untertitel im Auftrag des ZDF";
const CLIP: ManifestClip = { audio: "a.webm", text: "Das isch nöd so schlimm.", speaker: "native", reviewed: { by: "R.", at: "2026-12-01" } };

test("each answer says what happened: not captured, rendered, faithful or uncertain (S01)", () => {
  assert.equal(judgeClip(CLIP, "", "swiss-german", MARKERS, silent).outcome, "not-captured");
  assert.equal(judgeClip(CLIP, "Untertitel im Auftrag des ZDF", "swiss-german", MARKERS, silent).outcome, "not-captured");
  const rendered = judgeClip(CLIP, "Das ist nicht so schlimm.", "swiss-german", MARKERS, silent);
  assert.equal(rendered.outcome, "rendered");
  assert.equal(rendered.cameBack, "standard-german");
  assert.equal(judgeClip(CLIP, "das isch nöd so schlimm", "swiss-german", MARKERS, silent).outcome, "faithful");
  assert.equal(judgeClip(CLIP, "das isch velo bus schlimm", "swiss-german", MARKERS, silent).outcome, "uncertain");
  const std = { ...CLIP, text: "Das ist nicht so schlimm." };
  assert.equal(judgeClip(std, "Das isch nöd so schlimm.", "standard-german", MARKERS, silent).outcome, "rendered", "Standard German written as dialect is rendered too");
});

test("the manifest: unreviewed entries are read but flagged, malformed ones refused with a reason", () => {
  const { clips, problems } = readManifest({
    clips: [CLIP, { audio: "b.webm", text: "Grüezi", speaker: "learner" }, { audio: "../x", text: "a", speaker: "native" }, { audio: "c.webm", text: "a", speaker: "robot" }, { audio: "d.webm", text: "a", speaker: "native", reviewed: { by: "R." } }],
  });
  assert.equal(clips.length, 3);
  assert.equal(clips[1]!.reviewed, undefined);
  assert.equal(clips[2]!.reviewed, undefined, "a review without a date is no review");
  assert.equal(problems.length, 3);
  assert.deepEqual(readManifest("nope").clips, []);
});

const run = (clips: number, wer: number | null, variety: AsrRun["variety"] = "gsw-zh"): AsrRun => ({
  variety,
  recogniser: "groq#1",
  measuredAt: "2026-12-15",
  clips,
  unreviewed: 0,
  wer,
  werBySpeaker: { native: wer, learner: null },
  outcomes: { "not-captured": 0, rendered: clips, faithful: 0, uncertain: 0 },
  cameBack: { "swiss-german": 0, "standard-german": clips, unclear: 0 },
});

test("summing a run: corpus WER, native and learner apart, outcomes counted", () => {
  const results = [judgeClip(CLIP, "Das ist nicht so schlimm.", "swiss-german", MARKERS, silent), judgeClip({ ...CLIP, speaker: "learner" }, "das isch nöd so schlimm", "swiss-german", MARKERS, silent)];
  const s = summarise({ variety: "gsw-zh", recogniser: "groq#1", measuredAt: "2026-12-15", unreviewed: 2 }, results);
  assert.equal(s.clips, 2);
  assert.equal(s.wer, 20);
  assert.deepEqual(s.werBySpeaker, { native: 40, learner: 0 });
  assert.equal(s.outcomes.rendered, 1);
  assert.equal(s.outcomes.faithful, 1);
});

test("the S02-asr gate passes only from a measured run on enough reviewed clips of that variety", () => {
  assert.equal(asrGate({ runs: [] }, "gsw-zh").passed, false, "nothing measured: no pass, whatever the pack says");
  assert.equal(asrGate({ runs: [run(MIN_REVIEWED_CLIPS - 1, 10)] }, "gsw-zh").passed, false, "too few clips");
  assert.match(asrGate({ runs: [run(5, 10)] }, "gsw-zh").note!, /5 reviewed clips/);
  assert.equal(asrGate({ runs: [run(MIN_REVIEWED_CLIPS, 31.5)] }, "gsw-zh").passed, true);
  assert.equal(asrGate({ runs: [run(MIN_REVIEWED_CLIPS, 31.5)] }, "gsw-be").passed, false, "Zurich audio says nothing about Bernese");
  assert.equal(asrGate({ runs: [run(MIN_REVIEWED_CLIPS, null)] }, "gsw-zh").passed, false, "no rate, no pass");
  assert.equal(asrGate({ runs: [run(40, 8, "de-CH")] }, "de-ch").passed, true);
  assert.equal(asrGate({ runs: [run(40, 8)] }, "fr-ch").passed, false);
});

test("a hand-edited results file cannot pass a gate with a half-written row; a new run replaces its own", () => {
  assert.deepEqual(readMeasured({ runs: [{ variety: "gsw-zh", clips: 99, wer: 1 }, run(20, 9)] }).runs.length, 1);
  assert.deepEqual(readMeasured(null), { runs: [] });
  const merged = mergeRuns({ runs: [run(20, 30), { ...run(20, 9), recogniser: "groq#2" }] }, [run(25, 28)]);
  assert.deepEqual(merged.runs.map((r) => [r.recogniser, r.clips]), [["groq#1", 25], ["groq#2", 20]]);
});
