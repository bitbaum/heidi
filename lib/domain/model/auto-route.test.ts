import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Link } from "@bitbaum/ai-kit";
import { linksFor } from "./auto-route.ts";
import { speechChain } from "./speech.ts";
import { chainFor } from "./chain.ts";
import { servedBy, vendorLabel } from "./served-by.ts";

/**
 * AI03: «Auto» takes three separate decisions. A text turn walks the chat
 * chain; a picture only reaches links that can read an image; speech goes to
 * the transcription chain, never the chat's. Placeholder model names only.
 */
const vendor = { id: "vendor-a", baseUrl: "https://example.invalid/v1", keyEnv: "X", models: ["blind-model", "seeing-model"], visionModels: ["seeing-model"] };
const CHAT: Link[] = [
  { provider: vendor, model: "blind-model" },
  { provider: vendor, model: "seeing-model" },
] as unknown as Link[];

test("a text turn walks the whole chat chain, in its order", () => {
  assert.deepEqual(linksFor("text", CHAT).map((l) => l.model), ["blind-model", "seeing-model"]);
});

test("a picture reaches only a link that can read it, and none at all when every link is declared blind", () => {
  assert.deepEqual(linksFor("picture", CHAT).map((l) => l.model), ["seeing-model"]);
  const blindOnly = [{ provider: { ...vendor, models: ["blind-model"], visionModels: [] }, model: "blind-model" }] as unknown as Link[];
  assert.deepEqual(linksFor("picture", blindOnly), []);
});

test("speech goes to the transcription chain, which shares no link with any chat chain", () => {
  const speech = linksFor("speech", CHAT);
  assert.deepEqual(speech, speechChain());
  assert.ok(speech.length > 0);
  const env = { GROQ_API_KEY: "k", OPENROUTER_API_KEY: "k", GEMINI_API_KEY: "k" };
  for (const tier of ["free", "plus", "max"] as const) {
    const chat = new Set(chainFor(tier, env).map((l) => l.model));
    for (const link of speech) assert.equal(chat.has(link.model), false, `${tier} chat chain holds a transcription model`);
  }
});

test("the real routes take the same three paths (the chat narrows a picture; both transcribe routes use the speech chain)", () => {
  const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
  assert.match(read("lib/domain/chat/respond.ts"), /pictures\.length > 0 \? seeingLinks\(chain\) : chain/);
  assert.match(read("lib/domain/chat/respond.ts"), /NoVisionLinkError/);
  for (const route of ["app/api/transcribe/route.ts", "app/api/speaking/transcribe/route.ts"]) assert.match(read(route), /chain: speechChain\([^)]*\)/, route);
});

test("AI02: the vendor that served a turn is named by vendor, never guessed", () => {
  assert.equal(vendorLabel("groq-pass"), vendorLabel("groq"));
  assert.equal(servedBy("no-such-model", {}), null);
  assert.equal(servedBy(undefined, {}), null);
  const env = { GROQ_API_KEY: "k" };
  const first = chainFor("free", env)[0];
  if (first) assert.equal(servedBy(first.model, env), vendorLabel(first.provider.id));
});
