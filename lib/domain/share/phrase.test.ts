import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import type { Answer } from "../chat/types.ts";
import { isSlug, phraseKey, shareable, shareableKind, sharePagesOn, slugOf } from "./phrase.ts";
import { postgresShareStore } from "./store.ts";

const phrase = (over: Partial<Answer> = {}): Answer => ({
  mode: "produce",
  text: "In the morning you say «Guete Morge». To a friend, «Morge» is enough.",
  dialect: "Guete Morge!",
  dialectClean: true,
  glosses: [],
  suggestions: [],
  model: "test",
  ...over,
});

describe("which answers may be shared (SH02)", () => {
  test("a phrase and an explanation may", () => {
    assert.equal(shareableKind(phrase()), true);
    assert.equal(shareableKind(phrase({ mode: "answer" })), true);
  });

  test("an answer about a received message, a reply, a draft or a review may not", () => {
    assert.equal(shareableKind(phrase({ mode: "understand" })), false);
    for (const task of ["received", "reply", "draft", "review", "roleplay", "clarify-reply"] as const) {
      assert.equal(shareableKind(phrase({ task })), false, task);
    }
  });

  test("no sendable line, or one the gate refused: nothing to share", () => {
    assert.equal(shareableKind(phrase({ dialect: undefined })), false);
    assert.equal(shareable(phrase({ dialectClean: false }), "q").ok, false);
  });

  test("the page holds the phrase and one line of meaning, the quiet local line first", () => {
    assert.deepEqual(shareable(phrase(), "How do you say good morning?"), {
      ok: true,
      phrase: "Guete Morge!",
      meaning: "In the morning you say «Guete Morge».",
    });
    assert.deepEqual(shareable(phrase({ local: "Good morning!" }), "q"), { ok: true, phrase: "Guete Morge!", meaning: "Good morning!" });
  });

  test("a pasted message is refused whatever the model called it", () => {
    const letter = "Dear Ms Meier,\nthank you for your letter.\nKind regards";
    assert.deepEqual(shareable(phrase(), letter), { ok: false, reason: "kind" });
    assert.deepEqual(shareable(phrase(), "x".repeat(201)), { ok: false, reason: "kind" });
  });

  test("an address, a number or a link is refused, not stripped", () => {
    assert.deepEqual(shareable(phrase({ local: "Call me on 079 123 45 67" }), "q"), { ok: false, reason: "personal" });
    assert.deepEqual(shareable(phrase({ local: "Write to anna@example.com" }), "q"), { ok: false, reason: "personal" });
    assert.deepEqual(shareable(phrase({ dialect: "Lueg uf www.example.ch" }), "q"), { ok: false, reason: "personal" });
  });

  test("a rude phrase is refused (SH07) by the check the server passes in", () => {
    assert.deepEqual(shareable(phrase(), "q", (t) => t.includes("Morge")), { ok: false, reason: "rude" });
  });
});

describe("one page per phrase (SH03)", () => {
  test("case, punctuation and spacing do not make a second key", () => {
    assert.equal(phraseKey("Guete Morge!"), phraseKey("guete   morge"));
  });

  test("a readable slug, umlauts as letter pairs", () => {
    assert.equal(slugOf("Guete Morge!"), "guete-morge");
    assert.equal(slugOf("Grüezi mitenand"), "grueezi-mitenand");
    assert.equal(isSlug("guete-morge"), true);
    assert.equal(isSlug("../x"), false);
  });

  test("off unless the owner turns it on", () => {
    assert.equal(sharePagesOn({}), false);
    assert.equal(sharePagesOn({ HEIDI_SHARE_PAGES: "1" }), true);
  });
});

describe("the pages in Postgres", () => {
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const FILES = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  before(async () => {
    db = new PGlite();
    for (const file of FILES) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("the same phrase twice is one page; a taken-down page is not served; no column could hold a person", async () => {
    const store = postgresShareStore(run);
    const a = await store.publish({ course: "gsw-zh", phrase: "Guete Morge!", meaning: "Good morning", meaningLang: "en", locale: "en" });
    const b = await store.publish({ course: "gsw-zh", phrase: "guete morge", meaning: "Guten Morgen", meaningLang: "de", locale: "de" });
    assert.equal(a.slug, "guete-morge");
    assert.equal(b.slug, a.slug);
    // Another course's phrase with the same letters is its own page.
    const other = await store.publish({ course: "de-ch", phrase: "Guete Morge!", meaning: "x", meaningLang: "en", locale: "en" });
    assert.notEqual(other.slug, a.slug);
    assert.equal(other.course, "de-ch");
    assert.equal((await store.get("guete-morge"))?.meaning, "Good morning");
    await run(`update shared_phrases set status = 'removed' where slug = $1`, ["guete-morge"]);
    assert.equal(await store.get("guete-morge"), null);
    const columns = (await run(`select column_name from information_schema.columns where table_name = 'shared_phrases'`, [])).map((r) => r.column_name);
    assert.deepEqual(columns.filter((c) => /actor|user|account|ip|email|name$/.test(String(c))), []);
  });
});
