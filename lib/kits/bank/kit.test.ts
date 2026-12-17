import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The bank kit is meant to leave this app with the metrics kit: it imports only itself and node built-ins. */
test("the bank kit imports nothing from the app it lives in", () => {
  const dir = new URL(".", import.meta.url).pathname;
  for (const f of readdirSync(dir).filter((x) => /\.tsx?$/.test(x))) {
    for (const [, spec] of readFileSync(join(dir, f), "utf8").matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      assert.ok(spec.startsWith("./") || spec.startsWith("node:"), `${f} imports ${spec}`);
    }
  }
});
