import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * NO FIELD A PHONE ZOOMS INTO.
 *
 * An iPhone enlarges the whole page when a field whose text is under 16px
 * takes the keyboard, and does not always go back: the screen is then wider
 * than the glass, and a page made to fit has to be pushed around with a
 * finger. Found on 2026-12-29 at phone width on three drop-down lists (the
 * learning path's two, the vocabulary's scene), which took `text-sm` or
 * inherited it from the paragraph they stood in; six more fields had the
 * same and were in rooms nobody had opened on a phone.
 *
 * So a field says its own size, and it is `text-base` or larger. Read from
 * the source rather than from one rendered page: the size a field INHERITS
 * depends on where somebody later puts it, and a measurement of today's page
 * says nothing about tomorrow's. (`scripts/audit/responsive.mjs` measures the
 * rendered ones too, ZOOM: a field a package draws is not in this source.)
 *
 * Exempt: a field nobody types into. `readOnly` shows a link for copying and
 * opens no keyboard; a tick box, a slider and a file are no text at all.
 */
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const APP = join(ROOT, "app");

const NOT_TEXT = /type=\{?"(?:checkbox|radio|hidden|range|file|color|submit|button|image|reset)"/;
const SIXTEEN = /(?:^|\s)text-(?:base|lg|xl|[2-9]xl)(?:\s|$)/;

/**
 * Fields whose classes are handed in from another file, with where they are
 * written: that string is held to the rule below instead.
 */
const HANDED_IN: Readonly<Record<string, { from: string; name: string }>> = {
  "app/[locale]/_components/auth/sign-up-code.tsx": { from: "app/[locale]/_components/auth/auth-screens.tsx", name: "input" },
};

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return entry.name.endsWith(".tsx") && !entry.name.includes(".test.") ? [path] : [];
  });
}

/** Every `<input>`, `<textarea>` and `<select>` of a file, each with its line: the tag up to its own `>`. */
function fields(src: string): { tag: string; line: number }[] {
  const found: { tag: string; line: number }[] = [];
  for (const match of src.matchAll(/<(?:input|textarea|select)\b/g)) {
    let end = match.index + match[0].length;
    for (let depth = 0; end < src.length; end++) {
      const char = src[end];
      if (char === "{") depth++;
      else if (char === "}") depth--;
      else if (char === ">" && depth === 0) break;
    }
    found.push({ tag: src.slice(match.index, end + 1), line: src.slice(0, match.index).split("\n").length });
  }
  return found;
}

/** A string of classes by its name: in this file, or in the file it is imported from. */
function named(name: string, file: string, src: string, depth = 0): string | null {
  const [head = "", key] = name.split(".");
  const local = new RegExp(`\\b(?:const|let)\\s+${head}\\s*=\\s*"([^"]*)"`).exec(src);
  // `FIELD.replace("mt-1 ", "")` is still FIELD: a method on the string, not a part of an object.
  if (local) return local[1]!;
  const from = new RegExp(`import\\s*\\{[^}]*\\b${head}\\b[^}]*\\}\\s*from\\s*"(\\.[^"]+)"`).exec(src);
  if (from && depth < 2) {
    const base = resolve(dirname(file), from[1]!);
    const path = [`${base}.tsx`, `${base}.ts`].find((candidate) => existsSync(candidate));
    if (path) {
      const there = readFileSync(path, "utf8");
      const exported = named(head, path, there, depth + 1);
      if (exported !== null) return exported;
      if (key) return part(there, key);
    }
  }
  return null;
}

/** `input: "…"` in an object of class strings. */
function part(src: string, key: string): string | null {
  return new RegExp(`\\b${key}:\\s*"([^"]*)"`).exec(src)?.[1] ?? null;
}

/** The classes a field carries, as far as the source says them. Null: it says none of its own. */
function classesOf(tag: string, file: string, src: string): string | null {
  const literal = /className="([^"]*)"/.exec(tag);
  if (literal) return literal[1]!;
  const template = /className=\{`([^`]*)`\}/.exec(tag);
  if (template) {
    const written = template[1]!.replace(/\$\{[^}]*\}/g, " ");
    const filled = [...template[1]!.matchAll(/\$\{([A-Za-z_][\w.]*)/g)].map((m) => named(m[1]!, file, src) ?? "");
    return [written, ...filled].join(" ");
  }
  const reference = /className=\{([A-Za-z_][\w.]*)/.exec(tag);
  return reference ? named(reference[1]!, file, src) : null;
}

describe("no field a phone zooms into", () => {
  const files = sources(APP);

  test("every field somebody types into says its own size, 16px or larger", () => {
    const small: string[] = [];
    let seen = 0;
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      const where = relative(ROOT, file);
      for (const { tag, line } of fields(src)) {
        if (NOT_TEXT.test(tag) || /\breadOnly\b/.test(tag)) continue;
        seen++;
        if (where in HANDED_IN) continue;
        const classes = classesOf(tag, file, src);
        if (classes === null) small.push(`${where}:${line}  says no size of its own: put text-base on it`);
        else if (!SIXTEEN.test(classes)) small.push(`${where}:${line}  ${classes.slice(0, 120)}`);
      }
    }
    assert.ok(seen > 100, `the walk found the fields at all (${seen})`);
    assert.deepEqual(small, [], `a phone zooms into ${small.length} field(s): give each text-base or larger`);
  });

  test("and the classes handed in from another file are 16px too", () => {
    for (const [file, { from, name }] of Object.entries(HANDED_IN)) {
      assert.ok(existsSync(join(ROOT, file)), `${file} is still there`);
      const classes = part(readFileSync(join(ROOT, from), "utf8").replace(/:\s*\n\s*"/g, ': "'), name);
      assert.ok(classes && SIXTEEN.test(classes), `${from} «${name}»: ${classes}`);
    }
  });

  test("the rule itself: what it reads and what it lets through", () => {
    const at = (src: string) => fields(src).map(({ tag }) => classesOf(tag, join(APP, "x.tsx"), src));
    assert.deepEqual(at('<input className="px-3 text-base" />'), ["px-3 text-base"]);
    assert.deepEqual(at('const FIELD = "min-h-11 text-base";\n<select className={FIELD}>'), ["min-h-11 text-base"]);
    assert.deepEqual(at('const FIELD =\n  "mt-1 text-base";\n<input className={FIELD.replace("mt-1 ", "")} />'), ["mt-1 text-base"]);
    assert.ok(SIXTEEN.test(at('const FIELD = "text-base";\n<select className={`${FIELD} disabled:opacity-50`}>')[0]!));
    assert.deepEqual(at("<textarea rows={3} />"), [null]);
    // An arrow in a handler is not the end of the tag.
    assert.equal(fields('<select onChange={(e) => set(e.target.value)} className="text-sm">')[0]!.tag.endsWith('className="text-sm">'), true);
    assert.ok(!SIXTEEN.test("font-mono text-sm"));
    assert.ok(!SIXTEEN.test("md:text-base text-sm".replace("md:text-base", "")));
    assert.ok(SIXTEEN.test("px-3 text-2xl"));
  });
});
