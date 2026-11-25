import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A `loading.tsx` starts the response before the page has run, so the page
 * can no longer answer 404 or redirect with a real status: it answers 200.
 * (Measured on this site, and documented by Next under "Status codes" in its
 * `loading.js` reference.) A loading file is therefore only allowed where the
 * page and every route below it never call `notFound()` or `redirect()`.
 */
const APP = fileURLToPath(new URL("../../app/[locale]", import.meta.url));

function pagesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return entry === "_components" ? [] : pagesUnder(full);
    return entry === "page.tsx" || entry === "layout.tsx" ? [full] : [];
  });
}

function loadingDirs(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (!statSync(full).isDirectory() || entry === "_components") return [];
    return [...(existsSync(join(full, "loading.tsx")) ? [full] : []), ...loadingDirs(full)];
  });
}

test("the locale segment itself has no loading file: it would turn every 404 into a 200", () => {
  assert.equal(existsSync(join(APP, "loading.tsx")), false);
});

test("a route with a loading file can only ever answer 200, and so can everything under it", () => {
  const dirs = loadingDirs(APP);
  assert.ok(dirs.length > 0, "no route has a loading state at all");
  for (const dir of dirs) {
    for (const page of pagesUnder(dir)) {
      const code = readFileSync(page, "utf8");
      assert.ok(
        !/\b(notFound|redirect|permanentRedirect|forbidden|unauthorized)\(/.test(code),
        `${relative(APP, page)} can answer something other than 200, under ${relative(APP, dir)}/loading.tsx`,
      );
    }
  }
});

test("there is an error screen for the segment, and it keeps the reader's language", () => {
  const error = readFileSync(join(APP, "error.tsx"), "utf8");
  assert.match(error, /^"use client";/, "an error boundary must be a Client Component");
  assert.match(error, /useShellWords\(\)/, "the error screen does not read the reader's words");
  assert.doesNotMatch(error, /getDictionary/, "importing the dictionaries here ships all seven to the browser");
});
