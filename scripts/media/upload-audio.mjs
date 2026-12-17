#!/usr/bin/env node
/**
 * Put the course audio in the bucket (Cloudflare R2), for the set that is too
 * large for the repository (`COURSE_AUDIO_SCOPE` in `lib/config/voices.ts`).
 *
 *   node --experimental-strip-types scripts/media/build-audio.ts --full --out /tmp/heidi-audio
 *   node scripts/media/upload-audio.mjs --from /tmp/heidi-audio            # dry run: says what it would do
 *   node scripts/media/upload-audio.mjs --from /tmp/heidi-audio --upload   # does it
 *
 * Then set NEXT_PUBLIC_AUDIO_BASE=<the bucket's public domain>/audio for the
 * build, and every course reads its files and index from there
 * (`lib/voice/audio-files.ts`). Unset, the box serves `public/audio/`, as now.
 *
 * Keys are `audio/<course>/<hash>.m4a`, year-long and immutable (a changed
 * line is a new hash), and `audio/<course>/index.json`, which changes with
 * every run and is cached for five minutes only. IDEMPOTENT: a file already
 * there with the same bytes is skipped. The PHOTOS_S3_* settings, as for the
 * photographs (`s3.mjs`). Imports nothing from the app.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { exists, missingSettings, put, settings } from "./s3.mjs";

const DEFAULT = fileURLToPath(new URL("../../public/audio/", import.meta.url));
const INDEX_CACHE = "public, max-age=300";

/** Every object to put, files before each course's index, so an index never names a file not yet there. */
export function audioObjects(root) {
  return readdirSync(root)
    .filter((course) => statSync(join(root, course)).isDirectory())
    .sort()
    .flatMap((course) => {
      const names = readdirSync(join(root, course)).filter((f) => f.endsWith(".m4a")).sort();
      return [
        ...names.map((name) => ({ key: `audio/${course}/${name}`, path: join(root, course, name), type: "audio/mp4", cacheControl: undefined })),
        { key: `audio/${course}/index.json`, path: join(root, course, "index.json"), type: "application/json", cacheControl: INDEX_CACHE },
      ];
    });
}

async function main() {
  const args = process.argv.slice(2);
  const upload = args.includes("--upload");
  const fromAt = args.indexOf("--from");
  const root = fromAt >= 0 ? args[fromAt + 1] : DEFAULT;
  const s = settings();
  if (upload && !s) {
    console.error(`${missingSettings().join(", ")} needed to upload.`);
    process.exitCode = 1;
    return;
  }
  let sent = 0;
  for (const object of audioObjects(root)) {
    const body = readFileSync(object.path);
    const md5 = createHash("md5").update(body).digest("hex");
    const index = object.key.endsWith("index.json");
    if (s && !index && (await exists(s, object.key, md5))) continue;
    if (!upload) {
      console.log(`would  ${object.key}  ${Math.round(body.length / 1024)} KB`);
      continue;
    }
    await put(s, object.key, body, { type: object.type, ...(object.cacheControl ? { cacheControl: object.cacheControl } : {}) });
    sent += 1;
  }
  if (upload) console.log(`[audio] ${sent} objects put`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
