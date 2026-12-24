import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A server page cannot hand a function to the browser: React refuses the
 * whole page. Two back-office screens (metrics, sharing) answered 500 for
 * that reason and nobody saw it, because the type checker allows it and no
 * test opened them (2026-12-24). A words type with functions in it may be
 * looked up inside a client component, never passed to one as a prop.
 */
const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

function files(dir: string, ends: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path, ends);
    return path.endsWith(ends) && !path.endsWith(`.test${ends}`) ? [path] : [];
  });
}

/** The exported words types that hold a function: `export type XWords = { … n: (n: number) => string; … };` */
function wordsWithFunctions(): string[] {
  return files(join(ROOT, "lib/i18n/dictionaries"), ".ts").flatMap((path) =>
    [...readFileSync(path, "utf8").matchAll(/^export type (\w+) = \{\n([\s\S]*?)^\};/gmu)].filter((m) => /\) => /u.test(m[2]!)).map((m) => m[1]!),
  );
}

test("no client component takes words that hold functions as a prop", () => {
  const types = wordsWithFunctions();
  assert.ok(types.includes("AskWords") && types.includes("SharingWords"), "the reading of the types is broken");
  const bad: string[] = [];
  const all = files(join(ROOT, "app"), ".tsx").map((path) => ({ path, text: readFileSync(path, "utf8") }));
  const client = (text: string) => /^["']use client["']/u.test(text);
  const server = all.filter((f) => !client(f.text)).map((f) => f.text);
  for (const { path, text } of all) {
    if (!client(text)) continue;
    // Its exported components, and the type of their props; one drawn only by other client components may take any.
    for (const [, name, props] of text.matchAll(/^export (?:default )?function ([A-Z]\w*)\([^)]*?\}: \{([\s\S]*?)\}\) \{/gmu)) {
      if (!server.some((page) => new RegExp(`import [^;]*\\b${name}\\b[^;]*;`, "u").test(page) && page.includes(`<${name}`))) continue;
      // The whole type; a part of it (`SalesWords["add"]`) is its own and may be plain text.
      for (const type of types) if (new RegExp(`:\\s*${type}\\b(?!\\[)`, "u").test(props!)) bad.push(`${path.slice(ROOT.length)}: ${name} takes ${type}`);
    }
  }
  assert.deepEqual(bad, []);
});
