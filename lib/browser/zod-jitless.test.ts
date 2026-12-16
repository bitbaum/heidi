import { test } from "node:test";
import assert from "node:assert/strict";
import { ZOD_JITLESS_SCRIPT } from "./zod-jitless.ts";

test("set before zod loads, zod reads it and never probes with Function", async () => {
  new Function(ZOD_JITLESS_SCRIPT)();
  const realFunction = globalThis.Function;
  let probed = false;
  // A stand-in that notices zod's `new Function("")` probe.
  globalThis.Function = new Proxy(realFunction, { construct(t, a) { probed = true; return Reflect.construct(t, a); }, apply(t, s, a) { probed = true; return Reflect.apply(t, s, a); } });
  try {
    const z = await import("zod");
    assert.equal(z.config().jitless, true);
    assert.deepEqual(z.object({ a: z.string() }).parse({ a: "x" }), { a: "x" });
    assert.equal(probed, false, "zod probed for eval despite jitless");
  } finally {
    globalThis.Function = realFunction;
  }
});
