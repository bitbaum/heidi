/**
 * `pnpm run speech:eval -- [--dir speech-eval] [--only gsw-zh] [--write] [--json]`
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
 * Only reviewed clips are scored (`lib/speech/asr-eval.ts`). Each recogniser
 * of the speech chain (`lib/domain/model/speech.ts`) is called ALONE through
 * ai-kit's `transcribe`, with the same language hint the speaking route
 * sends, so a failover cannot mix two recognisers into one figure. Per clip it
 * prints the transcript, its WER, which variety came back and the outcome
 * (not-captured / rendered / faithful / uncertain); per recogniser and
 * variety, the corpus WER, native and learner apart.
 *
 * `--write` merges the runs into `lib/speech/measured.json`, the file the
 * scorecard's S02-asr gate reads. Commit it with the date it was measured.
 * Spelling is not folded: Zurich German has no official spelling, so a
 * variant spelling counts as an error. Read the rate with that in mind.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { transcribe, whisperLanguage } from "@bitbaum/ai-kit";
import { speechChain, speechConfigured } from "../lib/domain/model/speech.ts";
import { looksLikeSilence } from "../lib/domain/chat/transcription.ts";
import { ZURICH_GERMAN } from "../lib/variety/packs/gsw-zh.ts";
import { EVAL_VARIETIES, judgeClip, mergeRuns, readManifest, readMeasured, summarise, type AsrRun, type ClipResult } from "../lib/speech/asr-eval.ts";

const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const dir = resolve(arg("dir") ?? "speech-eval");
const only = arg("only");
const asJson = args.includes("--json");
const MEASURED_FILE = new URL("../lib/speech/measured.json", import.meta.url);
const MIME: Record<string, string> = { ".webm": "audio/webm", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".m4a": "audio/mp4", ".mp4": "audio/mp4", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".flac": "audio/flac" };

if (!speechConfigured()) {
  console.error("GROQ_API_KEY is not set: there is no recogniser to measure.");
  process.exit(2);
}
const markers = ZURICH_GERMAN.speech.markers;
if (!markers) {
  console.error("the Zurich pack has no marker words: which variety came back cannot be read.");
  process.exit(2);
}

const today = new Date().toISOString().slice(0, 10);
const chain = speechChain();
// A recogniser is named by its place in the chain, never by its model (`AsrRun.recogniser`).
const named = chain.map((link, n) => ({ link, name: `${link.provider.id}#${n + 1}` }));
const runs: AsrRun[] = [];

for (const variety of EVAL_VARIETIES) {
  if (only && only !== variety.id) continue;
  const folder = join(dir, variety.id);
  const manifestPath = join(folder, "manifest.json");
  if (!existsSync(manifestPath)) {
    console.log(`${variety.id}: no ${manifestPath}, skipped`);
    continue;
  }
  const { clips, problems } = readManifest(JSON.parse(readFileSync(manifestPath, "utf8")));
  for (const p of problems) console.warn(`${variety.id}: ${p}`);
  const reviewed = clips.filter((c) => c.reviewed);
  const unreviewed = clips.length - reviewed.length;
  // The hint the speaking route sends for this kind of speech: Whisper takes `de` for both.
  const hint = whisperLanguage("de");
  for (const { link, name } of named) {
    const results: ClipResult[] = [];
    for (const clip of reviewed) {
      const file = join(folder, clip.audio);
      if (!existsSync(file)) {
        console.warn(`${variety.id} ${clip.audio}: file missing, not scored`);
        continue;
      }
      const audio = new Blob([readFileSync(file)], { type: MIME[extname(file).toLowerCase()] ?? "application/octet-stream" });
      let text = "";
      try {
        const out = await transcribe({ audio, filename: clip.audio, language: hint, chain: [link], timeoutMs: 60_000 });
        text = out.text;
      } catch (error) {
        console.warn(`${variety.id} ${clip.audio} ${name}: ${error instanceof Error ? error.message : String(error)} — counted as not captured`);
      }
      const result = judgeClip(clip, text, variety.spoken, markers, looksLikeSilence);
      results.push(result);
      if (!asJson) console.log(`${variety.id} ${name} ${clip.audio} [${clip.speaker}] ${result.outcome} · ${result.cameBack} · WER ${result.wer ?? "–"} % · «${result.transcript}»`);
    }
    const run = summarise({ variety: variety.id, recogniser: name, measuredAt: today, ...(hint ? { hint } : {}), unreviewed }, results);
    runs.push(run);
    if (!asJson) {
      console.log(
        `\n${variety.id} · ${name}: ${run.clips} reviewed clips (${run.unreviewed} not reviewed, not scored) · WER ${run.wer ?? "–"} % (native ${run.werBySpeaker.native ?? "–"}, learner ${run.werBySpeaker.learner ?? "–"}) · ${JSON.stringify(run.outcomes)} · came back ${JSON.stringify(run.cameBack)}\n`,
      );
    }
  }
}

if (asJson) console.log(JSON.stringify({ runs }, null, 2));
if (args.includes("--write") && runs.length > 0) {
  const before = existsSync(MEASURED_FILE) ? readMeasured(JSON.parse(readFileSync(MEASURED_FILE, "utf8"))) : { runs: [] };
  writeFileSync(MEASURED_FILE, `${JSON.stringify(mergeRuns(before, runs), null, 2)}\n`);
  console.log(`written: lib/speech/measured.json (${runs.length} run${runs.length === 1 ? "" : "s"}). Commit it.`);
}
