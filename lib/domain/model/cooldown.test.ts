import { test } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { backAt, correctorWait, briefWait, MAX_WAIT_MS } from "./cooldown.ts";

const link = (p: string, m: string) => ({ provider: { id: p }, model: m }) as unknown as Link;
const chain = [link("groq", "a"), link("groq", "b")];

test("a link free now means no wait", () => {
  assert.equal(briefWait(chain, [{ link: "groq/a", until: 5_000 }], 1_000), null);
});

test("all cooling, the first back within the limit: wait for it", () => {
  assert.equal(briefWait(chain, [{ link: "groq/a", until: 9_000 }, { link: "groq/b", until: 4_000 }], 1_000), 3_000);
});

test("all cooling for longer than a reader should wait: no wait", () => {
  assert.equal(briefWait(chain, [{ link: "groq/a", until: MAX_WAIT_MS + 5_000 }, { link: "groq/b", until: 86_400_000 }], 1_000), null);
});

test("feedback waits for a model that may correct when it is back in seconds, and for nothing else", () => {
  const link = (model: string) => ({ provider: { id: "groq", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as Parameters<typeof correctorWait>[0][number];
  const best = link("best");
  const now = 1_000_000;
  const cooling = (ms: number) => [{ link: "groq/best", until: now + ms }];
  assert.equal(correctorWait([best], cooling(6_000), now), 6_000);
  assert.equal(correctorWait([best], [], now), null, "free now");
  assert.equal(correctorWait([best], cooling(60_000), now), null, "too long to wait");
  assert.equal(correctorWait([], cooling(6_000), now), null, "nobody may correct");
  assert.equal(correctorWait([best, link("other")], cooling(6_000), now), null, "another one is free");
});

test("a crowded turn knows when the first model is back, and says nothing when nobody said", () => {
  const link = (model: string) => ({ provider: { id: "groq", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as Parameters<typeof backAt>[0][number];
  const now = 1_000_000;
  const chain = [link("crowd-a"), link("crowd-b")];
  assert.equal(backAt(chain, [], now), undefined, "no vendor named a wait");
  assert.equal(backAt(chain, [{ link: "groq/crowd-a", until: now + 90_000 }, { link: "groq/crowd-b", until: now + 20_000 }], now), now + 20_000, "the earliest");
  assert.equal(backAt(chain, [{ link: "groq/crowd-a", until: now - 1 }], now), undefined, "a wait that is over is no wait");
  assert.equal(backAt(chain, [{ link: "groq/elsewhere", until: now + 5_000 }], now), undefined, "another chain's link");
});
