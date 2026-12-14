import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { freeChain } from "@bitbaum/ai-kit";
import { engineOrder } from "./engine.ts";
import { chainFor } from "../domain/model/chain.ts";
import { VARIETY } from "../variety/active.ts";

/**
 * The projection keeps what a reader may see and drops the rest, and it
 * publishes the order the chat really asks in.
 *
 * Same discipline as `display.test.ts` one floor up: a projection whose only
 * guarantee is that somebody remembered to write it carefully will leak the
 * first time a field is added upstream.
 */

/** Every free provider's key set, so `usableChain` keeps every link. No call is made. */
function allKeys(): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = {};
  for (const provider of freeChain("HEIDI")) if (provider.keyEnv) env[provider.keyEnv] = "test-key";
  return env;
}

describe("the published model order", () => {
  test("nothing but provider, host, model, measurement and floor survives", () => {
    for (const row of engineOrder()) {
      assert.deepEqual(
        Object.keys(row).sort(),
        ["belowFloor", "host", "measured", "model", "provider"],
        "a field reached the page that the projection does not name",
      );
    }
  });

  test("it is the order the free tier's chat asks in", () => {
    // The page once said "the order is not a ranking" and listed the kit's
    // raw order while the chat asked best to worst by our own rating.
    const env = allKeys();
    const chat = chainFor(false, env).map((link) => `${link.provider.id}:${link.model}`);
    const page = engineOrder(env).map((row) => `${row.provider}:${row.model}`);
    assert.deepEqual(page, chat);
  });

  test("it is the same order without keys, so a build without secrets renders it", () => {
    assert.deepEqual(
      engineOrder({}).map((row) => row.model),
      engineOrder(allKeys()).map((row) => row.model),
    );
  });

  test("measured models come first, best first; a model below the floor comes after the unmeasured", () => {
    const rows = engineOrder({});
    const kind = rows.map((row) => (row.belowFloor ? 2 : row.measured ? 0 : 1));
    assert.deepEqual(kind, [...kind].sort((a, b) => a - b), `order by kind was ${kind.join(",")}`);
    const clean = rows.filter((row) => row.measured && !row.belowFloor).map((row) => row.measured!.writeNoLeak);
    assert.deepEqual(clean, [...clean].sort((a, b) => b - a));
  });

  test("the numbers shown are the course pack's, untouched", () => {
    for (const row of engineOrder({})) {
      assert.equal(row.measured, VARIETY.measuredModels?.[row.model] ?? null, row.model);
    }
  });

  test("no environment variable name is published", () => {
    const published = JSON.stringify(engineOrder(allKeys()));
    for (const link of freeChain()) {
      for (const name of [link.keyEnv, link.modelsEnv, link.dailyTokensEnv]) {
        if (!name) continue;
        assert.ok(!published.includes(name), `the page publishes ${name}`);
      }
    }
  });

  test("the host is a hostname, not a URL with a path on it", () => {
    for (const row of engineOrder()) {
      assert.ok(!row.host.includes("/"), `${row.provider} publishes a path: ${row.host}`);
      assert.ok(!row.host.startsWith("http"), `${row.provider} publishes a scheme: ${row.host}`);
    }
  });

  test("there is more than one provider, which is the point of a chain", () => {
    assert.ok(new Set(engineOrder({}).map((row) => row.provider)).size >= 2, "the free chain should have a fallback in it");
  });
});
