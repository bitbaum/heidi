import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { recogniserName, speechChain, speechConfigured, withSegments } from "./speech.ts";

describe("where dictation goes", () => {
  test("it is a chain, not a vendor", () => {
    // The whole point of the change. One fetch at one host meant a bad minute
    // at Groq broke dictation outright, with a 502 as the only signal.
    const chain = speechChain();
    assert.ok(chain.length >= 2, "a chain of one is the single point of failure it replaced");
  });

  test("every link transcribes", () => {
    // A chat model at a transcription endpoint answers 404 per link and then
    // reports that every vendor is down.
    for (const link of speechChain()) {
      assert.match(link.model, /whisper/i, `${link.model} does not look like a transcription model`);
      assert.match(link.provider.baseUrl, /^https:\/\//);
    }
  });

  test("turbo leads by default", () => {
    // Measured as strong on German and the cheapest option that is — which is
    // the pairing dictation needs, since the learner is speaking the language
    // they already have rather than the one they are learning.
    assert.equal(speechChain()[0].model, "whisper-large-v3-turbo");
  });

  test("it claims no share of the token pool", () => {
    // Transcription bills by audio seconds, not tokens. Claiming capacity here
    // would hand out shares of a budget this work never spends, and fair-share
    // would ration the chat against money that was never at stake.
    for (const link of speechChain()) assert.equal(link.provider.dailyTokens, 0);
  });

  test("a deployment with no key says so rather than failing mid-request", () => {
    assert.equal(speechConfigured({}), false);
    assert.equal(speechConfigured({ GROQ_API_KEY: "   " }), false);
    assert.equal(speechConfigured({ GROQ_API_KEY: "gsk-x" }), true);
  });

  test("the key env the chain reads is the one `speechConfigured` checks", () => {
    // Two names for the same secret is a route that reports itself configured
    // and then finds no key on every link.
    for (const link of speechChain()) {
      assert.equal(speechConfigured({ [link.provider.keyEnv]: "x" }), true);
    }
  });

  test("each link carries its own provider object", () => {
    // Shared mutable state across links is how one link's failure bookkeeping
    // silently edits another's.
    const chain = speechChain();
    assert.notEqual(chain[0].provider, chain[1].provider);
  });

  test("a course measured more accurate on the full model leads with it, and keeps the other as its fallback", () => {
    const accurate = speechChain("accurate");
    assert.equal(accurate[0]!.model, "whisper-large-v3");
    assert.deepEqual(new Set(accurate.map((l) => l.model)), new Set(speechChain().map((l) => l.model)), "the same two recognisers, in the other order");
  });

  test("a recogniser's name in a measurement is its place in the vendor's list, whatever lead the course takes", () => {
    // `measured.json` names no model, and a figure must mean the same recogniser on every course.
    const byModel = (chain: ReturnType<typeof speechChain>) => Object.fromEntries(chain.map((l) => [l.model, recogniserName(l)]));
    assert.deepEqual(byModel(speechChain("accurate")), byModel(speechChain("fast")));
    assert.deepEqual(speechChain().map(recogniserName), ["groq#1", "groq#2"]);
  });

  test("the segments are asked for beside whatever the caller asked, so the recogniser's confidence comes back", async () => {
    // Groq answers `segments: null` to a request for word timings alone (seen 2026-12-17).
    const seen: FormData[] = [];
    const fake: typeof fetch = async (_input, init) => {
      seen.push(init!.body as FormData);
      return new Response("{}");
    };
    const plain = new FormData();
    plain.set("response_format", "json");
    await withSegments(fake)("https://x", { method: "POST", body: plain });
    const timed = new FormData();
    timed.set("response_format", "verbose_json");
    timed.append("timestamp_granularities[]", "word");
    await withSegments(fake)("https://x", { method: "POST", body: timed });
    assert.equal(seen[0]!.get("response_format"), "verbose_json");
    assert.deepEqual(seen[0]!.getAll("timestamp_granularities[]"), ["segment"]);
    assert.deepEqual(seen[1]!.getAll("timestamp_granularities[]"), ["word", "segment"], "the words are kept");
  });
});
