import { test } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { briefWait, MAX_WAIT_MS } from "./cooldown.ts";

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
