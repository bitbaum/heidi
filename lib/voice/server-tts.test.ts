import { test } from "node:test";
import assert from "node:assert/strict";
import { memorySpendLedger } from "@bitbaum/ai-kit";
import { asWav, serverVoiceConfigured, synthesize } from "./server-tts.ts";

const env = { GEMINI_API_KEY: "test-key-not-real", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1", AI_USAGE_DIR: "off" };
const pcm = Buffer.from(new Uint8Array([1, 0, 2, 0, 3, 0, 4, 0])).toString("base64");
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

test("without a key there is no server voice, and nothing is fetched", async () => {
  assert.equal(serverVoiceConfigured({}), false);
  assert.equal(await synthesize("Grüezi", { env: {}, fetch: async () => assert.fail("fetched") }), null);
});

test("the generateContent route: raw PCM comes back as a playable WAV, key in a header", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const wav = await synthesize("Grüezi mitenand", {
    env,
    fetch: async (url, init) => {
      calls.push({ url, init });
      return json({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "audio/L16;codec=pcm;rate=24000", data: pcm } }] } }] });
    },
  });
  assert.ok(wav);
  assert.equal(String.fromCharCode(...wav.subarray(0, 4)), "RIFF");
  assert.equal(wav.length, 44 + 8);
  assert.match(calls[0].url, /gemini-2\.5-flash-preview-tts:generateContent$/);
  assert.equal((calls[0].init?.headers as Record<string, string>)["x-goog-api-key"], "test-key-not-real");
  assert.doesNotMatch(calls[0].url, /key=/, "the key never rides in the URL");
});

test("a refused first route falls through to the interactions route", async () => {
  const urls: string[] = [];
  const wav = await synthesize("Merci vilmal", {
    env,
    fetch: async (url) => {
      urls.push(url);
      if (urls.length === 1) return json({ error: "not found" }, 404);
      return json({ steps: [{ type: "model_output", content: [{ type: "audio", data: pcm }] }] });
    },
  });
  assert.ok(wav);
  assert.match(urls[1], /\/interactions$/);
});

test("no audio anywhere, or a network failure, is null rather than a throw", async () => {
  assert.equal(await synthesize("x", { env, fetch: async () => json({ candidates: [] }) }), null);
  assert.equal(await synthesize("x", { env, fetch: async () => { throw new TypeError("offline"); } }), null);
});

test("a WAV already is left alone; PCM gets a correct 24 kHz mono header", () => {
  const riff = new Uint8Array([82, 73, 70, 70, 0, 0]);
  assert.equal(asWav(riff, "audio/wav"), riff);
  const out = asWav(new Uint8Array(10), "audio/L16");
  const view = new DataView(out.buffer);
  assert.equal(view.getUint32(24, true), 24000);
  assert.equal(view.getUint16(22, true), 1);
  assert.equal(view.getUint32(40, true), 10);
});

const audioOk = async () => json({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "audio/L16;codec=pcm;rate=24000", data: pcm } }] } }] });

test("kill switch unset: a key alone is not a voice, and Gemini is never fetched", async () => {
  const bare = { GEMINI_API_KEY: "k", AI_USAGE_DIR: "off" };
  assert.equal(serverVoiceConfigured(bare), false);
  assert.equal(await synthesize("Grüezi", { env: bare, ledger: memorySpendLedger(), fetch: async () => assert.fail("fetched") }), null);
});

test("switch off but no Heidi opt-in: refused, nothing fetched", async () => {
  const half = { GEMINI_API_KEY: "k", AI_PAID_DISABLED: "0", AI_USAGE_DIR: "off" };
  assert.equal(serverVoiceConfigured(half), false);
  assert.equal(await synthesize("Grüezi", { env: half, ledger: memorySpendLedger(), fetch: async () => assert.fail("fetched") }), null);
});

test("both opt-ins: the call is made and counted against Heidi's paid day", async () => {
  const ledger = memorySpendLedger();
  assert.equal(serverVoiceConfigured(env), true);
  let calls = 0;
  const wav = await synthesize("Grüezi mitenand", { env, ledger, fetch: async () => (calls++, audioOk()) });
  assert.ok(wav);
  assert.equal(calls, 1);
  const day = new Date().toISOString().slice(0, 10);
  assert.equal(ledger.get("app:HEIDI", day).calls, 1);
  assert.equal(ledger.get("fleet", day).calls, 1);
});

test("paid cap reached: refused without a fetch", async () => {
  const ledger = memorySpendLedger();
  const capped = { ...env, HEIDI_DAILY_PAID_CALLS: "2" };
  let calls = 0;
  const fetch = async () => (calls++, audioOk());
  assert.ok(await synthesize("eins", { env: capped, ledger, fetch }));
  assert.ok(await synthesize("zwei", { env: capped, ledger, fetch }));
  assert.equal(await synthesize("drü", { env: capped, ledger, fetch }), null);
  assert.equal(calls, 2);
});
