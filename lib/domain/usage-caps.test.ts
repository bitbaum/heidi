import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../db/run.ts";
import { PASS_BLOCK_MS, passBlock } from "../config/caps.ts";
import { add, take, used } from "./usage-meter.ts";
import { chainFor } from "./model/chain.ts";

/**
 * The pass-period allowances against Heidi's own migrations on a real
 * Postgres: the meter, the dictation gate and the server-voice gate. Who holds
 * a pass is the one thing replaced (`callerPassHolder`); the counting is real.
 */

let pg: PGlite;
let run: Run;
let holder: { actorId: string; expiresAt: Date; tier: "plus" | "max" } | null = null;
let dictationGate: typeof import("./dictation-cap.ts").dictationGate;
let voice: typeof import("../voice/voice-cap.ts");

before(async () => {
  pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  run = async (text, params) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
  mock.module(new URL("../pay/service.ts", import.meta.url).href, {
    namedExports: { callerPassHolder: async () => holder },
  });
  ({ dictationGate } = await import("./dictation-cap.ts"));
  voice = await import("../voice/voice-cap.ts");
});

after(async () => {
  await pg.close();
});

const in30 = () => new Date(Date.now() + PASS_BLOCK_MS);
const request = () => new Request("https://heidi.invalid/api/transcribe", { method: "POST", headers: { "x-forwarded-for": "198.51.100.77" } });

test("the meter counts a unit only while it fits, and two at once cannot both take the last place", async () => {
  const block = "block-a";
  for (let i = 0; i < 3; i++) assert.equal((await take(run, "u1", "dictation-clips", block, 1, 3)).ok, true);
  const refused = await take(run, "u1", "dictation-clips", block, 1, 3);
  assert.deepEqual(refused, { ok: false, used: 3 });

  const results = await Promise.all(Array.from({ length: 5 }, () => take(run, "u2", "dictation-clips", block, 1, 2)));
  assert.equal(results.filter((r) => r.ok).length, 2);
  assert.equal(await used(run, "u2", "dictation-clips", block), 2);

  // Another block, another kind, another person: each its own count.
  assert.equal(await used(run, "u1", "dictation-clips", "block-b"), 0);
  assert.equal(await used(run, "u1", "voice-seconds", block), 0);
  assert.equal(await used(run, "u3", "dictation-clips", block), 0);
  // A cap of nothing takes nothing, not even the first.
  assert.equal((await take(run, "u4", "dictation-clips", block, 1, 0)).ok, false);
});

test("the counts are in the database, so another process reads the same", async () => {
  await add(run, "u5", "voice-seconds", "block-a", 7);
  await add(run, "u5", "voice-seconds", "block-a", 5);
  const [row] = (await pg.query<{ amount: number }>("select amount from usage_meter where actor_id = 'u5'")).rows;
  assert.equal(row.amount, 12);
});

test("dictation with a pass stops at the pass cap, with a 429 that names the limit", async () => {
  holder = { actorId: "pass-dictator", expiresAt: in30(), tier: "plus" };
  const env = { HEIDI_CAP_PASS_DICTATION: "3", HEIDI_CAP_FREE_DICTATION_DAILY: "0" };
  for (let i = 0; i < 3; i++) assert.equal(await dictationGate(request(), { run, env }), null, `clip ${i + 1} was refused`);
  const refused = await dictationGate(request(), { run, env });
  assert.ok(refused);
  assert.equal(refused?.status, 429);
  assert.equal(refused?.headers.get("x-heidi-limit"), "dictation");
  const body = (await refused?.json()) as { limit: string; pass: boolean };
  assert.deepEqual([body.limit, body.pass], ["dictation", true]);
  // The next pass period starts again.
  const next = { actorId: "pass-dictator", expiresAt: new Date(Date.now() + 2 * PASS_BLOCK_MS) };
  assert.notEqual(passBlock(next.expiresAt), passBlock(holder.expiresAt));
});

test("Max reads its own caps: more dictation and more server voice than Plus, from the same meter", async () => {
  const env = { HEIDI_CAP_PASS_DICTATION: "2", HEIDI_CAP_MAX_DICTATION: "5", HEIDI_CAP_PASS_VOICE_SECONDS: "20", HEIDI_CAP_FREE_DICTATION_DAILY: "0" };
  holder = { actorId: "max-dictator", expiresAt: in30(), tier: "max" };
  let allowed = 0;
  for (let i = 0; i < 8; i++) if ((await dictationGate(request(), { run, env })) === null) allowed++;
  assert.equal(allowed, 5);
  // Voice is three times Plus's when Max is not set on its own.
  holder = { actorId: "max-listener", expiresAt: in30(), tier: "max" };
  const access = await voice.voiceAccess(request(), { run, env });
  assert.ok(access.ok && access.leftSeconds === 60);
});

test("dictation without a pass is counted per day, and the pass meter is not touched", async () => {
  holder = null;
  // The default is ten a day, by address here (nobody is signed in).
  let allowed = 0;
  for (let i = 0; i < 15; i++) if ((await dictationGate(request(), { run })) === null) allowed++;
  assert.equal(allowed, 10);
  const meter = (await pg.query<{ n: number }>("select count(*)::int as n from usage_meter where actor_id like '198.%'")).rows[0].n;
  assert.equal(meter, 0);
});

test("server voice is a pass holder's: nobody else gets it, and the check reads the meter", async () => {
  holder = null;
  assert.deepEqual(await voice.voiceAccess(request(), { run }), { ok: false, reason: "no-pass" });

  holder = { actorId: "pass-listener", expiresAt: in30(), tier: "plus" };
  const env = { HEIDI_CAP_PASS_VOICE_SECONDS: "20" };
  const first = await voice.voiceAccess(request(), { run, env });
  assert.ok(first.ok && first.leftSeconds === 20);
  if (!first.ok) return;

  // A 12.5-second clip at 24 kHz, 16-bit mono (48,000 bytes a second): 13 seconds, rounded up.
  const wav = new Uint8Array(44 + 600_000);
  new DataView(wav.buffer).setUint32(28, 48_000, true);
  assert.equal(voice.wavSeconds(wav), 13);
  await voice.chargeVoice(first, wav, run);

  const second = await voice.voiceAccess(request(), { run, env });
  assert.ok(second.ok && second.leftSeconds === 7);
  if (!second.ok) return;
  // The clip that crosses the line is delivered; the next request is refused.
  await voice.chargeVoice(second, wav, run);
  assert.deepEqual(await voice.voiceAccess(request(), { run, env }), { ok: false, reason: "spent" });
});

test("an unreadable meter is never read as 'allowed' for a paid call", async () => {
  holder = { actorId: "pass-broken", expiresAt: in30(), tier: "plus" };
  const broken: Run = async () => {
    throw new Error("connection refused");
  };
  const quiet = mock.method(console, "error", () => undefined);
  try {
    assert.deepEqual(await voice.voiceAccess(request(), { run: broken }), { ok: false, reason: "unavailable" });
  } finally {
    quiet.mock.restore();
  }
});

test("the speak route lets a free caller's browser read, and caches are free", () => {
  const src = readFileSync(new URL("../../app/api/speak/route.ts", import.meta.url), "utf8");
  assert.match(src, /voiceAccess\(request\)/);
  assert.match(src, /fallback: "browser"/);
  // The charge happens only on a miss, where audio was made.
  assert.ok(src.indexOf("await chargeVoice(") > src.indexOf("await synthesize(text)"));
  assert.equal(src.split("chargeVoice(").length, 2);
});

test("the pass route is the free chain until the deployment says otherwise, and a separate key makes it its own", () => {
  const env = { GROQ_API_KEY: "gsk_free", OPENROUTER_API_KEY: "sk-or-free" };
  const ids = (pass: boolean, e: Record<string, string>) => chainFor(pass, e).map((l) => `${l.provider.id}/${l.model}`);
  assert.deepEqual(ids(true, env), ids(false, env), "the default pass route is not the free chain");
  assert.ok(ids(false, env).length > 0);

  const own = { ...env, HEIDI_PASS_GROQ_API_KEY: "gsk_pass_only" };
  const passLinks = chainFor(true, own);
  assert.ok(passLinks.some((l) => l.provider.id === "groq-pass" && l.provider.keyEnv === "HEIDI_PASS_GROQ_API_KEY"));
  assert.ok(!chainFor(false, own).some((l) => l.provider.id === "groq-pass"), "the free chain took the pass key");
  // No paid vendor row appears by itself: nothing is paid here.
  assert.ok(chainFor(true, own).every((l) => !l.provider.paid));

  const models = { ...env, HEIDI_PASS_GROQ_MODELS: "pass-model-a" };
  assert.ok(chainFor(true, models).some((l) => l.provider.id === "groq" && l.model === "pass-model-a"));
  assert.ok(!chainFor(false, models).some((l) => l.model === "pass-model-a"));
});
