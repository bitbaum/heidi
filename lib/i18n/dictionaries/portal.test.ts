import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { LOCALES } from "../locales.ts";

/** Every word of every portal part, in every interface language: the same keys as English, none empty. */
test("the portal speaks all seven interface languages, with nothing left empty", async () => {
  const dir = new URL(".", import.meta.url).pathname;
  const parts = readdirSync(dir).filter((f) => /^portal-.*\.ts$/.test(f) && !f.endsWith(".test.ts"));
  assert.ok(parts.length > 0);
  const shape = (value: unknown, path: string, out: Map<string, string>) => {
    if (typeof value === "function") out.set(path, "function");
    else if (typeof value === "string") out.set(path, value.trim() ? "string" : "EMPTY");
    else if (Array.isArray(value)) value.forEach((v, i) => shape(v, `${path}[${i}]`, out));
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) shape(v, path ? `${path}.${k}` : k, out);
    return out;
  };
  for (const file of parts) {
    const mod = (await import(new URL(file, import.meta.url).href)) as Record<string, unknown>;
    const tables = Object.entries(mod).filter(([, v]) => v && typeof v === "object" && LOCALES.every((l) => l in (v as object)));
    assert.ok(tables.length > 0, `${file} exports no per-language table`);
    for (const [name, table] of tables) {
      const english = shape((table as Record<string, unknown>).en, "", new Map());
      for (const locale of LOCALES) {
        const words = shape((table as Record<string, unknown>)[locale], "", new Map());
        assert.deepEqual([...words.keys()].sort(), [...english.keys()].sort(), `${file} ${name}.${locale}: not the same words as English`);
        const empty = [...words].filter(([, kind]) => kind === "EMPTY").map(([k]) => k);
        assert.deepEqual(empty, [], `${file} ${name}.${locale}: empty`);
      }
    }
  }
});
