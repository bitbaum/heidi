import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

/**
 * No client component may reach `lib/i18n/index.ts` at runtime. That module
 * loads all seven dictionaries statically, so one value import from a
 * "use client" file put a 2 MB chunk (642 KB compressed, nearly all unused) on
 * every phone that opened Home or the chat (Lighthouse, mobile: LCP 7.2 s,
 * blocking 1090 ms). Client components get their locale's words as props; for
 * `isLocale` and friends import `@/lib/i18n/locales`. `import type` is free.
 * A "use server" module is a boundary: the client gets a reference, not code.
 */
const ROOT = path.resolve(import.meta.dirname, "../..");
const TARGET = path.join(ROOT, "lib/i18n/index.ts");
const EXTS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

function resolve(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = path.join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec);
  else return null;
  for (const e of EXTS) {
    const p = base + e;
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
}

const directive = (src: string, word: string) => new RegExp(`^\\s*(?://[^\\n]*\\n\\s*|/\\*[\\s\\S]*?\\*/\\s*)*["']use ${word}["']`).test(src);

const seen = new Map<string, string[]>();
function runtimeDeps(file: string): string[] {
  const cached = seen.get(file);
  if (cached) return cached;
  const src = readFileSync(file, "utf8");
  const out: string[] = [];
  if (!directive(src, "server")) {
    const re = /(?:^|\n)\s*(?:import|export)\s+(type\s+)?([^;]*?)\s+from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
    for (const m of src.matchAll(re)) {
      const spec = m[4] ?? m[3];
      if (!m[4]) {
        if (m[1]) continue;
        const named = m[2].match(/^\{([^}]*)\}$/s);
        if (named && named[1].split(",").map((s) => s.trim()).filter(Boolean).every((s) => s.startsWith("type "))) continue;
      }
      const r = resolve(file, spec);
      if (r) out.push(r);
    }
  }
  seen.set(file, out);
  return out;
}

function clientFiles(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir, { withFileTypes: true })) {
    if (n.name === "node_modules" || n.name.startsWith(".")) continue;
    const p = path.join(dir, n.name);
    if (n.isDirectory()) clientFiles(p, out);
    else if (/\.tsx?$/.test(n.name) && !/\.test\.tsx?$/.test(n.name) && directive(readFileSync(p, "utf8"), "client")) out.push(p);
  }
  return out;
}

test("no client component loads every dictionary", () => {
  const clients = [...clientFiles(path.join(ROOT, "app")), ...clientFiles(path.join(ROOT, "lib"))];
  assert.ok(clients.length > 50, `found only ${clients.length} client files: the scan is broken`);
  const chains: string[] = [];
  for (const start of clients) {
    const prev = new Map<string, string | null>([[start, null]]);
    const queue = [start];
    while (queue.length) {
      const f = queue.shift()!;
      if (f === TARGET) break;
      for (const d of runtimeDeps(f)) if (!prev.has(d)) { prev.set(d, f); queue.push(d); }
    }
    if (!prev.has(TARGET)) continue;
    const chain: string[] = [];
    for (let f: string | null | undefined = TARGET; f; f = prev.get(f)) chain.unshift(path.relative(ROOT, f));
    chains.push(chain.join(" -> "));
  }
  assert.deepEqual(chains, []);
});
