import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contentFor, SHIPPED_CONTENT, type PackContent } from "./content.ts";
import { SHIPPED_PACKS } from "./active.ts";
import { guidedFor } from "./guided.ts";
import { authoredFor } from "./authored.ts";
import { readingFor } from "./reading.ts";
import { fieldsFor } from "./fields.ts";

/**
 * A second course is data only: its content is found by its own tag, and a
 * course that has written none gets nothing, never the first course's.
 */
describe("a course's content beyond its pack", () => {
  test("every shipped content belongs to a shipped pack, once", () => {
    const tags = SHIPPED_CONTENT.map((c) => c.tag);
    assert.equal(new Set(tags).size, tags.length, "a pack's content is registered twice");
    for (const tag of tags) assert.ok(SHIPPED_PACKS.some((p) => p.tag === tag), `content for ${tag}, which no shipped pack has`);
  });

  test("a pack with no content gets the empty value from every seam", () => {
    const other = { tag: "xx-test" };
    assert.equal(guidedFor(other).paths.length, 0);
    assert.equal(Object.keys(guidedFor(other).rolePlays).length, 0);
    assert.equal(guidedFor(other).conversationPrompt("neighbours", undefined, "en"), undefined);
    const authored = authoredFor(other);
    assert.equal(authored.reply.length + authored.gist.length + authored.transform.length + authored.clock.length, 0);
    assert.equal(readingFor(other).sourced.length, 0);
    assert.deepEqual(fieldsFor(other), {});
  });

  test("a second pack's content is found by its tag and does not reach the first", () => {
    const second: PackContent = { tag: "xx-second", reading: { sourced: [] }, fields: {} };
    const shipped = [...SHIPPED_CONTENT, second];
    assert.equal(contentFor({ tag: "xx-second" }, shipped), second);
    for (const first of SHIPPED_CONTENT) assert.equal(contentFor({ tag: first.tag }, shipped), first);
  });

  test("the four seams name no pack: they only ask the registry", () => {
    // Until 2026-12-14 each held a one-entry map with the first course in it
    // (scale audit, blocker #2), so a second course needed four engine edits.
    for (const file of ["guided.ts", "authored.ts", "reading.ts", "fields.ts"]) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      assert.ok(!/from "\.\/packs\//.test(source), `${file} imports a pack's content directly`);
      assert.ok(!/BY_PACK/.test(source), `${file} keeps its own map of packs again`);
    }
  });
});
