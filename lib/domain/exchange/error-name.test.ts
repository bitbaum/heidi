import { test, describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { VARIETY } from "../../variety/active.ts";
import type { Run } from "../../db/run.ts";
import { kindOf } from "../errors/sink.ts";
import type { Complete } from "../stammtisch/mediate.ts";
import { failed as tableFailed } from "../stammtisch/http.ts";
import { tableOnError } from "../stammtisch/wired.ts";
import { assist, type AssistDeps } from "./assist.ts";
import { errorName, logFailure, nameOnly } from "./error-name.ts";
import { failed } from "./http.ts";
import { check, type ToneDeps } from "./tone.ts";
import { exchangeOnError } from "./wired.ts";

/**
 * A FAILURE ON A PRIVATE PATH LOGS THE ERROR'S NAME ONLY (`error-name.ts`):
 * no message, no text, no stack. A vendor's error can quote the request, and
 * on the exchange, the writing help, the tone rewrite and a table's filter
 * the request is somebody's message.
 */
describe("exchange and tone failures are logged by name only", () => {
  const SECRET = "zzqprivate you stupid idiot 079 555 12 34";
  /** A vendor error as it really looks: the request quoted in the message, and a stack that repeats it. */
  const vendorError = () => {
    const error = new TypeError(`400 from vendor: could not process «${SECRET}»`);
    error.stack = `TypeError: 400 from vendor: could not process «${SECRET}»\n    at complete (kit.js:1:1)`;
    (error as { cause?: unknown }).cause = SECRET;
    return error;
  };

  let logged: unknown[][] = [];
  const original = console.error;
  beforeEach(() => {
    logged = [];
    console.error = (...args: unknown[]) => void logged.push(args);
  });
  afterEach(() => {
    console.error = original;
  });
  /** Everything that reached the console, as text: what a journal would hold. */
  const journal = () => logged.map((args) => args.map((a) => (a instanceof Error ? `${a.name} ${a.message} ${a.stack}` : typeof a === "string" ? a : JSON.stringify(a))).join(" ")).join("\n");
  const onlyTheName = (line: string, name = "TypeError") => {
    assert.deepEqual(logged, [[line, name]]);
    assert.equal(journal().includes("zzqprivate"), false);
    assert.equal(journal().includes("stupid"), false);
    assert.equal(journal().includes("kit.js"), false, "no stack");
    assert.equal(journal().includes("vendor"), false, "no message");
  };

  test("errorName: the name of an error, and `unknown` for anything else", () => {
    assert.equal(errorName(vendorError()), "TypeError");
    assert.equal(errorName(new Error(SECRET)), "Error");
    assert.equal(errorName(SECRET), "unknown", "a thrown string is text, not a name");
    assert.equal(errorName({ name: "TypeError", message: SECRET }), "unknown");
    assert.equal(errorName(null), "unknown");
    // A library that put a sentence where the name goes does not get it into the log.
    const worded = new Error("x");
    worded.name = `Failed on ${SECRET}`;
    assert.equal(errorName(worded), "unknown");
  });

  test("nameOnly: what the error sink is handed has the name, an empty message and no stack", () => {
    const bare = nameOnly(vendorError());
    assert.equal(bare.name, "TypeError");
    assert.equal(bare.message, "");
    assert.equal(bare.stack, undefined);
    assert.equal((bare as { cause?: unknown }).cause, undefined);
    // And what the sink would file it under holds nothing of the original.
    assert.deepEqual({ ...kindOf("/api/stammtisch/tone", bare), hash: "" }, { hash: "", route: "/api/stammtisch/tone", name: "TypeError", message: "" });
    assert.equal(JSON.stringify(kindOf("/api/stammtisch/tone", nameOnly(SECRET))).includes("zzqprivate"), false);
  });

  test("the tone path's onError and the writing help's: the name only", () => {
    exchangeOnError("tone")(vendorError());
    onlyTheName("[exchange/tone] failed");
    logged = [];
    exchangeOnError("assist")(vendorError());
    onlyTheName("[exchange/assist] failed");
    logged = [];
    exchangeOnError("tone")(SECRET);
    onlyTheName("[exchange/tone] failed", "unknown");
  });

  test("through the real tone rewrite: a model call that fails quoting the message logs the name only", async () => {
    const run: Run = async (text) => (/^\s*insert|^\s*update/i.test(text) ? [{ used: 1, n: 1, count: 1 }] : []);
    const complete: Complete = async () => {
      throw vendorError();
    };
    const chain = { chain: [{ provider: { paid: false }, model: "free-model" }] as unknown as ToneDeps["chain"]["chain"], env: {}, own: false };
    const seen: unknown[] = [];
    const onError = (error: unknown) => {
      seen.push(error);
      exchangeOnError("tone")(error);
    };
    const verdict = await check({ pack: VARIETY, chain, cap: 30, checkCap: 300, secret: "", complete, onError }, run, "tone-err-1", SECRET, Date.UTC(2026, 11, 6, 12), { conversation: "c1" });
    assert.deepEqual(verdict, { status: "held", code: "unchecked" }, "fails closed");
    // The first try and its one retry: two lines, each the name and nothing else.
    assert.equal(seen.length, 2);
    assert.deepEqual(logged, [["[exchange/tone] failed", "TypeError"], ["[exchange/tone] failed", "TypeError"]]);
    for (const part of ["zzqprivate", "stupid", "kit.js", "vendor"]) assert.equal(journal().includes(part), false, part);
  });

  test("through the real writing help: the same", async () => {
    const run: Run = async (text) => (/^\s*insert|^\s*update/i.test(text) ? [{ used: 1, n: 1, count: 1 }] : []);
    const complete: Complete = async () => {
      throw vendorError();
    };
    const chain = { chain: [{ provider: { paid: false } }] as unknown as AssistDeps["chain"]["chain"], env: {}, own: false };
    const seen: unknown[] = [];
    const onError = (error: unknown) => {
      seen.push(error);
      exchangeOnError("assist")(error);
    };
    await assist({ run, pack: VARIETY, chain, cap: 5, complete, onError }, "assist-err-1", { mode: "fix", draft: SECRET }, Date.UTC(2026, 11, 6, 12)).catch(() => null);
    if (seen.length > 0) onlyTheName("[exchange/assist] failed");
    else assert.equal(journal().includes("zzqprivate"), false);
  });

  test("a route's catch (`failed`), for the exchange and for the Stammtisch: the name only, and the answer is a code", async () => {
    const response = failed("send", vendorError());
    onlyTheName("[exchange/send] failed");
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "unavailable" });
    logged = [];
    const table = tableFailed("say", vendorError());
    onlyTheName("[stammtisch/say] failed");
    assert.deepEqual(await table.json(), { error: "unavailable" });
  });

  test("a table's filter and Heidi's line (the Stammtisch's onError): the name only", () => {
    tableOnError("mediate")(vendorError());
    onlyTheName("[stammtisch/mediate] failed");
    logged = [];
    logFailure("stammtisch", "heidi", vendorError());
    onlyTheName("[stammtisch/heidi] failed");
  });

  test("no file on these paths reads an error's message or stack, or writes to the console itself", () => {
    const root = fileURLToPath(new URL("../../../", import.meta.url));
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const full = join(dir, e.name);
        return e.isDirectory() ? walk(full) : /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [full] : [];
      });
    const files = [
      ...walk(join(root, "lib/domain/exchange")),
      ...walk(join(root, "app/api/stammtisch")),
      join(root, "lib/domain/stammtisch/wired.ts"),
      join(root, "lib/domain/stammtisch/http.ts"),
      join(root, "lib/domain/stammtisch/mediate.ts"),
    ];
    assert.ok(files.length > 20, "the walk found the routes");
    for (const file of files) {
      const code = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
      const rel = file.slice(root.length);
      if (!rel.endsWith("error-name.ts")) assert.equal(/console\.(error|warn|log|info|debug)\(/.test(code), false, `${rel} writes to the console itself; use logFailure`);
      assert.equal(/\.message\b/.test(code), false, `${rel} reads an error's message`);
      assert.equal(/\.stack\b(?!\s*=\s*undefined)/.test(code), false, `${rel} reads an error's stack`);
      assert.equal(/String\((?:error|err|e)\)/.test(code), false, `${rel} turns an error into text`);
      assert.equal(/reportServerError\([^)]*,\s*(?:error|err|e)\)/.test(code), false, `${rel} hands the error itself to the sink; hand it nameOnly(error)`);
    }
    // The one console line there is, and what it prints.
    const helper = readFileSync(join(root, "lib/domain/exchange/error-name.ts"), "utf8");
    assert.equal(helper.match(/console\.error\(/g)?.length, 1);
    assert.match(helper, /console\.error\(`\[\$\{scope\}\/\$\{where\}\] failed`, errorName\(error\)\);/);
  });
});
