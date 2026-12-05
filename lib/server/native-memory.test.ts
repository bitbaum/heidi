import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { limitNativeMemory, resetNativeMemoryForTest } from "./native-memory.ts";

function fakeSharp() {
  const calls: string[] = [];
  return {
    calls,
    sharp: {
      cache: (v: boolean) => calls.push(`cache:${v}`),
      concurrency: (n?: number) => {
        calls.push(`concurrency:${n}`);
        return n ?? 4;
      },
    },
  };
}

beforeEach(() => resetNativeMemoryForTest());

test("turns sharp's operation cache off and runs it on one thread", async () => {
  const f = fakeSharp();
  assert.equal(await limitNativeMemory(async () => f.sharp), true);
  assert.deepEqual(f.calls, ["cache:false", "concurrency:1"]);
});

test("is idempotent: a second call does not touch sharp again", async () => {
  const f = fakeSharp();
  await limitNativeMemory(async () => f.sharp);
  let loaded = false;
  assert.equal(
    await limitNativeMemory(async () => {
      loaded = true;
      return f.sharp;
    }),
    true,
  );
  assert.equal(loaded, false);
  assert.equal(f.calls.length, 2);
});

test("is a no-op when sharp is missing or its import fails", async () => {
  assert.equal(await limitNativeMemory(async () => null), false);
  assert.equal(await limitNativeMemory(() => Promise.reject(new Error("MODULE_NOT_FOUND"))), false);
});

test("never throws when sharp refuses a setting", async () => {
  const broken = {
    cache: () => {
      throw new Error("no");
    },
    concurrency: () => 1,
  };
  assert.equal(await limitNativeMemory(async () => broken), false);
});

test("the real sharp accepts the limits", async () => {
  assert.equal(await limitNativeMemory(), true);
  const sharp = (await import("sharp")).default;
  assert.equal(sharp.concurrency(), 1);
  sharp.cache(true); // leave the module as other tests in this process expect it
});
