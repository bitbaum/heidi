import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The metrics views are meant to leave this app too (the engine already has:
 * `@bitbaum/adminkit/metrics`). They may import only themselves, that engine
 * and Node built-ins: no "@/…", no "../" out of the folder, no app packages.
 */
test("the metrics kit imports nothing from the app it lives in", () => {
  const dir = new URL(".", import.meta.url).pathname;
  const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.(ts|tsx)$/.test(f));
  assert.ok(files.length > 0);
  for (const f of files) {
    const depth = f.split("/").length - 1;
    for (const [, spec] of readFileSync(join(dir, f), "utf8").matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      const ok = spec!.startsWith("node:") || spec === "react" || spec === "@bitbaum/adminkit/metrics" || (spec!.startsWith(".") && !spec!.startsWith("../".repeat(depth + 1)));
      assert.ok(ok, `${f} imports ${spec}`);
    }
  }
});
