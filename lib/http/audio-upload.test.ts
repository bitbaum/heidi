import { test } from "node:test";
import assert from "node:assert/strict";
import { readAudioUpload } from "./audio-upload.ts";
import { isUuid, UUID } from "./ids.ts";

const MAX = 1024;

function upload(bytes: number | null, extra: Record<string, string> = {}): Request {
  const form = new FormData();
  if (bytes !== null) form.set("audio", new Blob([new Uint8Array(bytes)], { type: "audio/webm" }), "take.webm");
  for (const [k, v] of Object.entries(extra)) form.set(k, v);
  return new Request("http://localhost/api/transcribe", { method: "POST", body: form });
}

test("a recording within the limit is handed back with the rest of the form", async () => {
  const read = await readAudioUpload(upload(100, { locale: "de" }), MAX);
  assert.equal(read.ok, true);
  if (!read.ok) return;
  assert.equal(read.audio.size, 100);
  assert.equal(read.form.get("locale"), "de");
});

test("no audio, an empty recording, or a body that is not a form is a 400", async () => {
  for (const request of [
    upload(null),
    upload(0),
    new Request("http://localhost/x", { method: "POST", body: "{}", headers: { "content-type": "application/json" } }),
  ]) {
    assert.deepEqual(await readAudioUpload(request, MAX), { ok: false, error: "expected an audio upload", status: 400 });
  }
});

test("a recording over the limit is a 413, whatever the request declared", async () => {
  const read = await readAudioUpload(upload(MAX + 1), MAX);
  assert.deepEqual(read, { ok: false, error: "that recording is too long", status: 413 });
});

test("a request that declares far too much is refused before its body is read", async () => {
  const request = new Request("http://localhost/x", {
    method: "POST",
    headers: { "content-length": String(50 * 1024 * 1024), "content-type": "multipart/form-data; boundary=x" },
    body: "not a form at all",
  });
  assert.equal((await readAudioUpload(request, MAX)).ok, false);
  assert.equal(((await readAudioUpload(request.clone(), MAX)) as { status: number }).status, 413);
  // Refused on the header alone: the body was never consumed.
  assert.equal(request.bodyUsed, false);
});

test("an id is a UUID and nothing else", () => {
  assert.equal(isUuid("00000000-0000-4000-8000-000000000000"), true);
  assert.equal(isUuid("00000000-0000-4000-8000-00000000000G"), false);
  assert.equal(isUuid("00000000-0000-4000-8000-000000000000; drop"), false);
  assert.equal(isUuid(undefined), false);
  assert.equal(isUuid(7), false);
  assert.equal(UUID.test("ABCDEF00-0000-4000-8000-000000000000"), true);
});

test("one definition each: the id pattern, the organiser check, the upload guard", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      if (e.name === "node_modules" || e.name.startsWith(".")) return [];
      const full = join(dir, e.name);
      return e.isDirectory() ? walk(full) : /\.tsx?$/.test(e.name) && !e.name.endsWith(".test.ts") ? [full] : [];
    });
  const files = [...walk(join(root, "app")), ...walk(join(root, "lib"))].map((f) => ({ f: f.slice(root.length), code: readFileSync(f, "utf8") }));
  const defining = (pattern: RegExp) => files.filter(({ code }) => pattern.test(code)).map(({ f }) => f);
  assert.deepEqual(defining(/const UUID\s*=/), ["lib/http/ids.ts"]);
  assert.deepEqual(defining(/function organiserGroup\(/), ["lib/domain/groups/store.ts"]);
  assert.deepEqual(defining(/\.formData\(\)[\s\S]{0,300}instanceof Blob/), ["lib/http/audio-upload.ts"]);
});
