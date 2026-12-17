import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { spokenVarieties } from "./varieties.ts";
import { VARIETY } from "../../variety/active.ts";

/**
 * THE DEFECT THIS FILE EXISTS FOR, in two halves.
 *
 * FIRST: an engine nothing called. `speech/fluency.ts`, `speech/syllables.ts`
 * and `speech/grammar.ts` were written, documented and unit-tested, and a
 * `grep` for their importers found `capability.ts` naming their PATHS in
 * strings and nothing else in the whole app. Meanwhile `packs/gsw-zh.ts` had
 * declared a faithful bridge recogniser from the day it was written. Every
 * unit test passed, because each half worked; the product shipped one path for
 * everybody because the branch that would have used the other was never
 * written. That is the same failure `lib/voice/wired.test.ts` exists for — a
 * setting nothing read — and it is caught the same way.
 *
 * SECOND, and more serious: the sentence "the sound never leaves your device"
 * is printed under the practice screen, and a mode that uploads the recording
 * now exists a tap away from it. Two ways for that to become a lie, both
 * one careless edit wide: the recorder keeping the audio by default, or the
 * upload firing on a take that was not recorded in an uploading mode. Neither
 * would fail a unit test and neither is visible in the UI.
 *
 * Source-level assertions, in the shape `display.test.ts` uses for "no
 * component imports the full variety pack". What failed here is a JOIN, and a
 * join is exactly what a source check can see.
 */

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

/**
 * The practice screen is one composition and its pieces
 * (`_components/speaking/*`): the joins asserted here run across them, so
 * they are read as one text. Moving a line between pieces must not be able
 * to hide a broken join.
 */
/** In the same folder, and asserted on by name below rather than as part of the surface. */
const APART = new Set(["use-recorder.ts", "use-takes.ts", "take-playback.tsx"]);
const PIECES = new URL("../../../app/[locale]/_components/speaking/", import.meta.url);
const practiceSurface = () =>
  readdirSync(PIECES)
    .filter((f) => /\.tsx?$/.test(f) && !APART.has(f))
    .sort((x, y) => Number(y === "speaking-practice.tsx") - Number(x === "speaking-practice.tsx") || x.localeCompare(y))
    .map((f) => readFileSync(new URL(f, PIECES), "utf8"))
    .join("\n");
const RECORDER = "../../../app/[locale]/_components/speaking/use-recorder.ts";

test("the pack's own capability declarations reach the practice screen", () => {
  // The projection is what a component may read, so the wiring has to run
  // through it rather than around it.
  const display = read("../../variety/display.ts");
  // `displayOf(pack)` projects any course; DISPLAY is the default course's (2026-12-16).
  assert.match(display, /spokenVarieties\(pack\)/, "DISPLAY does not project the practice varieties");

  const practice = practiceSurface();
  assert.match(practice, /DISPLAY\.practice/, "the practice screen does not read the projected varieties");
  // The IMPORT, not the word: this file's own prose names `variety/active` to
  // explain why it may not be imported, and a bare substring match would fail
  // on the sentence describing the rule.
  assert.doesNotMatch(
    practice,
    /from ["'][^"']*variety\/active["']/,
    "the practice screen must read DISPLAY, never the pack — see display.test.ts",
  );
});

test("the transcript measures are called by something a learner can reach", () => {
  const practice = practiceSurface();
  assert.match(practice, /measureSpoken\(/, "nothing computes the rate pair");
  assert.match(practice, /spokenNotes\(/, "nothing turns it into sentences");

  // And the sentences have to be joined to wording, or six locales render a
  // blank line. The map is the join; this asserts it is the one being used.
  assert.match(practice, /NOTE_WORDING\[/, "notes are not rendered through the wording map");
});

test("the transcript half is offered exactly where the pack says it is honest", () => {
  // Not a fact about German: a fact about what `evidence.ts` concluded from
  // what the pack declared. If a future pack turns the bridge off, this moves
  // with it rather than failing.
  const bridge = spokenVarieties(VARIETY).find((v) => v.id === "bridge");
  assert.ok(bridge, "Zurich German declares a faithful bridge recogniser; nothing offers it");
  assert.equal(bridge.transcribable, true);
  assert.equal(
    spokenVarieties(VARIETY)[0]!.transcribable,
    false,
    "the dialect must NOT be transcribed — §7, and the whole reason the learner types",
  );
});

/**
 * THE PRIVACY JOIN.
 *
 * `privacy` says the sound never leaves the device. `privacyTranscribed` says
 * it goes to a service. Rendering the first over a take that did the second is
 * the one false statement this product cannot afford, and it is one deleted
 * ternary away at all times.
 */
test("the recorder keeps no audio unless it was asked to, before the take", () => {
  const recorder = read(RECORDER);
  assert.match(
    recorder,
    /retainAudio\s*=\s*false/,
    "retaining the recording must be the OPT-IN, or the default silently uploads",
  );
  assert.match(
    recorder,
    /if \(keep\) setAudio\(blob\)/,
    "the recorder must hand the blob over only on the take's own retain flag",
  );
});

test("the take kept for playback stays on the device and its memory is given back", () => {
  const recorder = read(RECORDER);
  assert.doesNotMatch(
    recorder,
    /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/,
    "the recorder must have no network call: the playback URL is for an <audio> element only",
  );
  assert.match(recorder, /URL\.createObjectURL\(blob\)/, "playback is an in-memory object URL");
  assert.match(recorder, /URL\.revokeObjectURL\(/, "and it is revoked on a new take, on reset and on unmount");
  assert.doesNotMatch(recorder, /localStorage|sessionStorage|indexedDB/, "a take is never stored");
});

test("the recorder asks for the capture the measurement needs and stops by itself", () => {
  const recorder = read(RECORDER);
  assert.match(recorder, /getUserMedia\(\{ audio: \{ \.\.\.CAPTURE_CONSTRAINTS \} \}\)/, "the constraints come from recording.ts");
  assert.match(recorder, /shouldStop\(elapsed, capMs\)/, "the stop decision comes from recording.ts");
  assert.match(recorder, /\}, capMs\);/, "and a timer backs it for a tab nobody is looking at");
  assert.match(recorder, /ignoredConstraints\(/, "what the browser actually did is read from the track");
});

test("the take can be heard again in both varieties, from memory, with its pauses drawn", () => {
  const practice = practiceSurface();
  const playback = read("../../../app/[locale]/_components/speaking/take-playback.tsx");
  assert.match(practice, /<TakePlayback[^>]*url=\{recorder\.playbackUrl\}/, "the practice screen does not mount the playback");
  assert.doesNotMatch(practice, /transcribes &&[^\n]*<TakePlayback/, "playback must not depend on the variety");
  assert.match(playback, /segments\(totalMs, delivery\.pauseSpans\)/, "the bar is not drawn from the measured pauses");
  assert.doesNotMatch(playback, /\bfetch\(|\bscore\w*\s*[:=(]/i, "playback sends nothing and rates nothing");
});

test("the upload is gated on the mode the take was recorded in", () => {
  const practice = practiceSurface();
  assert.match(
    practice,
    /if \(!audio \|\| !takeId \|\| !transcribes\) return;/,
    "the transcription effect must refuse a take recorded in a non-transcribing mode",
  );
  assert.match(
    practice,
    /useRecorder\(\{ retainAudio: transcribes \}\)/,
    "the recorder must be told which mode this is before the microphone opens",
  );
});

test("the privacy line describes the mode the learner is actually in", () => {
  const practice = practiceSurface();
  assert.match(
    practice,
    /transcribes \? t\.privacyTranscribed : t\.privacy/,
    "one of the two privacy sentences is being printed unconditionally, and one of them is then false",
  );
});

/**
 * TASKS, THE MEANING CHECK, THE LADDER, THE MODEL LINE — the joins.
 *
 * Each of these has a pure half with its own tests. What those tests cannot
 * see is whether a screen calls it, and whether the call keeps the promises
 * the pure half was written around.
 */
const piece = (name: string) => readFileSync(new URL(name, PIECES), "utf8");
// The judgement the take route returns: `judge.ts`, which the route calls.
const TAKE_ROUTE = "./judge.ts";

test("a task reaches the model by its id, and its text never arrives from the browser", () => {
  const route = read(TAKE_ROUTE);
  assert.match(piece("use-take.ts"), /task: task\.id/, "the take request does not say which task it answered");
  assert.match(route, /sayTasks\(scenes\)\.find\(\(t\) => t\.id === task\)/, "the route does not look the task up in the packs");
  const takeRoute = read("../../../app/api/speaking/take/route.ts");
  assert.match(takeRoute, /const course = courseData\(routeCourse\(request\)\.id\);\s+const take = readTakeRequest\(body, course\.scenes\)/, "the route does not hand the course's scenes to the reader");
  assert.match(takeRoute, /pack: course\.pack/, "the take is judged by the request's course's pack, not the deployment's");
  assert.doesNotMatch(route, /body[^\n]*points|points\?: unknown|meaning\?: unknown/, "content points must not be read from the request");
});

test("the verdict rides in the take's own call on the dialect, and is one call on request on the bridge", () => {
  const route = read(TAKE_ROUTE);
  assert.match(route, /takePrompt\([^\n]*\) \+ \(asked \? /, "the verdict must ride in the existing prompt, not in a second call");
  assert.match(route, /if \(request\.variety !== "target"\) \{\s+if \(!asked\) return NO_JUDGEMENT;/, "a bridge take without a task must still stop before any model call");
  assert.equal(route.match(/await complete\(/g)?.length, 2, "one call per path: the dialect's own, and the bridge's meaning question");
  const panel = piece("said-panel.tsx");
  assert.match(panel, /varietyId === "bridge" && task\.kind === "say" && \(\s+<button\s+type="button"\s+onClick=\{\(\) => void ask\(\)\}/, "the bridge question is not behind a button");
  for (const file of ["use-take.ts", "use-heard.ts", "use-plan.ts", "next-step.tsx"]) {
    assert.doesNotMatch(piece(file), /useEffect\([^]*?\bask\(\)/, `${file} must not ask by itself`);
  }
});

test("a verdict is read through the validator at both ends, and kept with the take", () => {
  assert.match(read(TAKE_ROUTE), /parseMeaning\(/, "the route trusts the model's verdict as it came");
  const take = piece("use-take.ts");
  assert.match(take, /decodeMeaning\(data\.meaning\)/, "the screen trusts the route's verdict as it came");
  assert.match(take, /task\.points\.includes\(m\)/, "a missing point is not held to the task's own points");
  assert.match(take, /saveSaid\(text, verdict\)/, "the verdict is not kept with the take");
  assert.match(take, /variety: varietyId,\s+taskId: task\.id,/, "takes are not tagged with their variety and task");
});

test("there is ONE next step, and the ladder is speechkit's", () => {
  const next = piece("next-step.tsx");
  assert.equal(next.match(/nextAction\(/g)?.length, 1, "the next step is not picked by advice.ts, or is picked more than once");
  assert.match(next, /ladderView\(/, "the trend is not read from the ladder");
  assert.match(next, /view\.rateTrend && /, "the rate trend must be shown only when there is one");
  assert.match(read("./ladder.ts"), /import \{ POCKET_LADDER, nextLimit, trajectory,/, "the method must be speechkit's, not a second copy");
  assert.match(piece("use-take.ts"), /recorder\.start\(tag\.limitSeconds\)/, "a ladder step does not limit its take");
});

test("the model line never puts a machine voice over a dialect sentence, and labels the one it plays", () => {
  const line = piece("model-line.tsx");
  // What may be heard is `readAloud`'s (`lib/voice/read-aloud.ts`): never a line handed to a voice directly.
  assert.doesNotMatch(line, /speak\(task\.(model|meaning)\)/, "a line reaches the voice without readAloud");
  assert.match(line, /readAloud\(\{ target: task\.model, bridge: task\.meaning \}, display\.voice\)/, "the model line does not ask readAloud");
  assert.match(line, /reading\?\.reads === "meaning" \? reading\.text : null/, "the bridge line is heard where the course's voice does not read meanings");
  assert.match(line, /speech\.speak\(meaning\)/, "the bridge line cannot be heard");
  // The target line only through `ListenLine`, which plays nothing but a line `readAloud` reads as the target.
  assert.match(line, /<ListenLine line=\{\{ target: task\.model \}\}/, "the target line cannot be heard where the course's voice speaks it");
  assert.match(read("../../../app/[locale]/_components/voice/listen-line.tsx"), /reading\?\.reads !== "target"\) return null/, "the listen control plays something other than the line");
  assert.match(line, /t\.modelMachine/, "the machine voice is not labelled as one");
  // The request's course decides (`useDisplay()`), never the deployment's default.
  assert.match(line, /const display = useDisplay\(\)/, "the model line does not read the request's course");
  assert.match(line, /!display\.capabilities\.tts && [^\n]*t\.modelNoVoice/, "the missing voice is not said, or is said regardless of the pack");
});

test("nothing on the practice surface is a score", () => {
  for (const file of readdirSync(PIECES)) {
    const code = piece(file).replace(/\/\*[^]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
    assert.doesNotMatch(code, /\bscore\w*|percent|\brating\b|\bgrade\b/i, `${file} names a score`);
  }
});
