import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * Signed out, `/en/sign-in` fetched `/api/progress` (401, a console error).
 * The runner now asks the session first, which answers 200 either way, and
 * only a signed-in visitor reaches the progress request. A source check, as
 * the runner is a client component.
 */
test("the sync runner asks the session before it probes /api/progress", () => {
  const source = readFileSync(new URL("../../../app/[locale]/_components/sync/sync-runner.tsx", import.meta.url), "utf8");
  const probe = source.slice(source.indexOf("const pending"), source.indexOf("useEffect(() => {\n    if (!on"));
  assert.match(probe, /authClient\s*\.getSession\(\)/);
  assert.match(probe, /!data\?\.user\) return undefined/);
  assert.ok(probe.indexOf("getSession") < probe.indexOf('fetch("/api/progress"'), "the progress request must come after the session answer");
});
