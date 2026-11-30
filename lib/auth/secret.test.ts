import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { sessionSecret } from "./secret.ts";

const LONG = "x".repeat(40);

test("the secret is found under either name, as the sign-in finds it", () => {
  assert.equal(sessionSecret({ BETTER_AUTH_SECRET: LONG } as unknown as NodeJS.ProcessEnv), LONG);
  assert.equal(sessionSecret({ AUTH_SECRET: LONG } as unknown as NodeJS.ProcessEnv), LONG, "the live server's name");
});

test("nothing signs with process.env.BETTER_AUTH_SECRET on its own", () => {
  // Reading one of the two names is how the owner link and every reminder
  // mail broke on the live server (2026-11-30).
  const offenders: string[] = [];
  const walk = (dir: URL) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const url = new URL(entry.name + (entry.isDirectory() ? "/" : ""), dir);
      if (entry.isDirectory()) walk(url);
      else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
        if (/process\.env\.BETTER_AUTH_SECRET/.test(readFileSync(url, "utf8"))) offenders.push(url.pathname);
      }
    }
  };
  walk(new URL("../../lib/", import.meta.url));
  walk(new URL("../../app/", import.meta.url));
  assert.deepEqual(offenders, []);
});
