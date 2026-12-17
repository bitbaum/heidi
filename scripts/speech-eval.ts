/**
 * `pnpm run speech:eval -- [--dir speech-eval] [--only gsw-zh] [--recogniser groq#2] [--write] [--json] [--answers out.jsonl]`
 *
 * The owner's speech-recognition evaluation (S01/S02). ON DEMAND ONLY, never
 * on a timer: every clip is one recognition call per recogniser, billed by
 * audio seconds on the deployment's speech key (GROQ_API_KEY).
 *
 * THE FOLDER (gitignored: voices are personal data, and the speakers agreed
 * to an evaluation, not to publication):
 *
 *   speech-eval/
 *     gsw-zh/manifest.json  + the audio it names
 *     gsw-be/manifest.json  + …
 *     de-CH/manifest.json   + …
 *
 * manifest.json is a list (or `{ "clips": [...] }`) of
 *
 *   { "audio": "001.webm", "text": "what was said, written by a person",
 *     "speaker": "native" | "learner",
 *     "reviewed": { "by": "initials", "at": "YYYY-MM-DD" },
 *     "tags": ["short", "pauses"] }
 *
 * or `{ "source": {...}, "clips": [...] }` for a published test set, whose
 * `source` (set, licence, url, how the sample was picked) is copied into the
 * run. An entry may join several utterances (`utterances`), which is how a
 * public set is measured under the vendor's daily request limit.
 *
 * Only reviewed clips are scored (`lib/speech/asr-eval.ts`). Each recogniser
 * of the speech chain (`lib/domain/model/speech.ts`) is called ALONE through
 * ai-kit's `transcribe`, with the language hint the routes send for the set's
 * course and variety (`lib/config/speech-eval.ts`), so a failover cannot mix
 * two recognisers into one figure. The recognisers take turns clip by clip,
 * and a rate-limited answer is waited out and sent again, never scored as
 * silence. `--answers` keeps every answer as it came (segments with the
 * recogniser's own confidence, word timings): the data the "machine was
 * unsure" thresholds are chosen from (`lib/domain/chat/transcription.ts`). Per clip it
 * prints the transcript, its WER, which variety came back and the outcome
 * (not-captured / rendered / faithful / uncertain); per recogniser and
 * variety, the corpus WER, native and learner apart.
 *
 * `--write` merges the runs into `lib/speech/measured.json`, the file the
 * scorecard's S02-asr gate reads. Commit it with the date it was measured.
 * Spelling is not folded: Zurich German has no official spelling, so a
 * variant spelling counts as an error. Read the rate with that in mind.
 * Marker words are the pack's and optional: a course with one written
 * variety has none, and every answer then reads "unclear".
 */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { transcribe, whisperLanguage } from "@bitbaum/ai-kit";
import { recogniserName, speechChain, speechConfigured, withSegments } from "../lib/domain/model/speech.ts";
import { looksLikeSilence } from "../lib/domain/chat/transcription.ts";
import { courseById } from "../lib/course/registry.ts";
import { packOf } from "../lib/variety/active.ts";
import { spokenVarieties } from "../lib/domain/speaking/varieties.ts";
import { EVAL_VARIETIES, judgeClip, mergeRuns, readManifest, readMeasured, summarise, type AsrRun, type ClipResult, type ManifestClip } from "../lib/speech/asr-eval.ts";

const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const dir = resolve(arg("dir") ?? "speech-eval");
const only = arg("only");
const onlyRecogniser = arg("recogniser");
const answersFile = arg("answers");
const asJson = args.includes("--json");
const MEASURED_FILE = new URL("../lib/speech/measured.json", import.meta.url);
const MIME: Record<string, string> = { ".webm": "audio/webm", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".m4a": "audio/mp4", ".mp4": "audio/mp4", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".flac": "audio/flac" };

if (!speechConfigured()) {
  console.error("GROQ_API_KEY is not set: there is no recogniser to measure.");
  process.exit(2);
}

/** How long one attempt may take before it counts as no answer. */
const ATTEMPT_MS = 150_000;

/**
 * A rate-limited answer is waited out and sent again, up to a few times. The
 * vendor limits audio seconds per hour and requests per day; scoring a 429 as
 * "not captured" would bill the vendor's limit to the recogniser's accuracy.
 * The deadline is per attempt, here, not ai-kit's per link (`timeoutMs: 0`
 * below): a link deadline would run out during the wait and score the clip
 * as silence.
 */
function patient(fetchImpl: typeof fetch): typeof fetch {
  return async (input, init) => {
    for (let attempt = 0; ; attempt++) {
      const res = await fetchImpl(input, { ...init, signal: AbortSignal.timeout(ATTEMPT_MS) });
      if (res.status !== 429 || attempt >= 8) return res;
      const text = await res.clone().text();
      const header = Number(res.headers.get("retry-after"));
      const prose = text.match(/try again in (?:(\d+)m)?([\d.]+)s/);
      const wait = Number.isFinite(header) && header > 0 ? header : prose ? Number(prose[1] ?? 0) * 60 + Number(prose[2]) : 60;
      console.warn(`rate-limited; waiting ${Math.ceil(wait)} s`);
      await new Promise((r) => setTimeout(r, (wait + 2) * 1000));
    }
  };
}

const fetchImpl = patient(withSegments());
const today = new Date().toISOString().slice(0, 10);
// A recogniser is named by its place in the vendor's list, never by its model (`recogniserName`).
const named = speechChain()
  .map((link) => ({ link, name: recogniserName(link) }))
  .filter(({ name }) => !onlyRecogniser || name === onlyRecogniser);
const runs: AsrRun[] = [];

for (const variety of EVAL_VARIETIES) {
  if (only && only !== variety.id) continue;
  const folder = join(dir, variety.id);
  const manifestPath = join(folder, "manifest.json");
  if (!existsSync(manifestPath)) {
    console.log(`${variety.id}: no ${manifestPath}, skipped`);
    continue;
  }
  const course = courseById(variety.course);
  if (!course) throw new Error(`${variety.id}: no course ${variety.course}`);
  const pack = packOf(course);
  const spoken = spokenVarieties(pack).find((v) => v.id === variety.spoken);
  if (!spoken) throw new Error(`${variety.id}: ${variety.course} offers no ${variety.spoken} variety`);
  // The hint a route sends for this speech: the variety's recognition language, as Whisper takes it.
  const hint = whisperLanguage(spoken.recognitionLang);
  const markers = pack.speech.markers;

  const { clips, problems, source } = readManifest(JSON.parse(readFileSync(manifestPath, "utf8")));
  for (const p of problems) console.warn(`${variety.id}: ${p}`);
  const reviewed = clips.filter((c) => c.reviewed && existsSync(join(folder, c.audio)));
  for (const c of clips) if (c.reviewed && !existsSync(join(folder, c.audio))) console.warn(`${variety.id} ${c.audio}: file missing, not scored`);
  const unreviewed = clips.filter((c) => !c.reviewed).length;

  const results = new Map(named.map(({ name }) => [name, [] as ClipResult[]]));
  for (const clip of reviewed) {
    for (const { link, name } of named) {
      const text = await hear(variety.id, clip, folder, link, name, hint);
      const result = judgeClip(clip, text, variety.spoken, markers, looksLikeSilence);
      results.get(name)!.push(result);
      if (!asJson) console.log(`${variety.id} ${name} ${clip.audio} [${clip.speaker}×${result.utterances}] ${result.outcome} · ${result.cameBack} · WER ${result.wer ?? "–"} % · «${result.transcript.slice(0, 120)}»`);
    }
  }
  for (const { name } of named) {
    const run = summarise({ variety: variety.id, recogniser: name, measuredAt: today, ...(hint ? { hint } : {}), unreviewed, ...(source ? { source } : {}) }, results.get(name)!);
    runs.push(run);
    if (!asJson) {
      console.log(
        `\n${variety.id} · ${name}: ${run.clips} reviewed utterances (${run.unreviewed} not reviewed, not scored) · WER ${run.wer ?? "–"} % (native ${run.werBySpeaker.native ?? "–"}, learner ${run.werBySpeaker.learner ?? "–"}) · ${JSON.stringify(run.outcomes)} · came back ${JSON.stringify(run.cameBack)}\n`,
      );
    }
  }
}

/** One clip through one recogniser: the transcript, or "" when it failed (counted as not captured). */
async function hear(set: string, clip: ManifestClip, folder: string, link: ReturnType<typeof speechChain>[number], name: string, hint: string | undefined): Promise<string> {
  const file = join(folder, clip.audio);
  const audio = new Blob([readFileSync(file)], { type: MIME[extname(file).toLowerCase()] ?? "application/octet-stream" });
  try {
    // Word timings and segments, as the speaking route asks for them.
    const out = await transcribe({ audio, filename: clip.audio, language: hint, chain: [link], timeoutMs: 0, words: true, fetchImpl });
    if (answersFile) appendFileSync(answersFile, `${JSON.stringify({ set, recogniser: name, audio: clip.audio, raw: out.raw })}\n`);
    return out.text;
  } catch (error) {
    console.warn(`${set} ${clip.audio} ${name}: ${error instanceof Error ? error.message : String(error)} — counted as not captured`);
    return "";
  }
}

if (asJson) console.log(JSON.stringify({ runs }, null, 2));
if (args.includes("--write") && runs.length > 0) {
  const before = existsSync(MEASURED_FILE) ? readMeasured(JSON.parse(readFileSync(MEASURED_FILE, "utf8"))) : { runs: [] };
  writeFileSync(MEASURED_FILE, `${JSON.stringify(mergeRuns(before, runs), null, 2)}\n`);
  console.log(`written: lib/speech/measured.json (${runs.length} run${runs.length === 1 ? "" : "s"}). Commit it.`);
}
