import { test } from "node:test";
import assert from "node:assert/strict";
import { startWarming, warmCourses, WARM_PAGES } from "./warm-courses.ts";

test("each course's pages are asked for in that course, one at a time, and a failure stops nothing", async () => {
  const asked: string[] = [];
  const lines: string[] = [];
  let open = 0;
  const fetcher = (async (url: string, init: RequestInit) => {
    assert.equal(open, 0, "two at once");
    open += 1;
    asked.push(`${(init.headers as Record<string, string>).cookie} ${url}`);
    await new Promise((resolve) => setImmediate(resolve));
    open -= 1;
    if (asked.length === 1) throw new Error("not listening yet");
    return new Response("page");
  }) as unknown as typeof fetch;
  await warmCourses("http://127.0.0.1:1", ["de-ch", "fr-ch"], { fetcher, log: (line) => lines.push(line) });
  assert.deepEqual(asked, ["de-ch", "fr-ch"].flatMap((course) => WARM_PAGES.map((page) => `heidi-course=${course} http://127.0.0.1:1${page}`)));
  assert.match(lines[0]!, /de-ch: 1\/2 pages/);
  assert.match(lines[1]!, /fr-ch: 2\/2 pages/);
});

test("only a production server with a port warms itself", () => {
  assert.equal(startWarming({ NODE_ENV: "development", PORT: "3000" }), null);
  assert.equal(startWarming({ NODE_ENV: "production" }), null);
  const timer = startWarming({ NODE_ENV: "production", PORT: "1" }, 60_000);
  assert.ok(timer);
  clearTimeout(timer);
});
