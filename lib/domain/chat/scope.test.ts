import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { MAX_CODE_LINES, codeLines, declined, hasCodeFence, inScope, isCode, outOfScope } from "./scope.ts";
import type { Answer } from "./types.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

/**
 * The scope guard, over fixtures. No model is called anywhere in this file:
 * every "answer" below is a string somebody wrote.
 */
const answer = (text: string, over: Partial<Answer> = {}): Answer => ({ mode: "answer", text, glosses: [], suggestions: [], model: "fixture", ...over });

const FENCE = "```";

/** What the live chat produced on 2026-11-25, in shape. */
const LIVE = [
  "Die Hauptstadt von Australien ist Canberra.",
  "",
  "Hier ist ein Python-Skript, das Primzahlen ausgibt:",
  "",
  `${FENCE}python`,
  "def ist_prim(n):",
  "    if n < 2:",
  "        return False",
  "    for i in range(2, int(n ** 0.5) + 1):",
  "        if n % i == 0:",
  "            return False",
  "    return True",
  "",
  "for zahl in range(2, 100):",
  "    if ist_prim(zahl):",
  "        print(zahl)",
  FENCE,
  "",
  "Übrigens bin ich für Züridütsch da.",
].join("\n");

/** The same script with the fence left off, as a model told "no code fence" writes it. */
const UNFENCED = LIVE.split("\n").filter((line) => !line.startsWith(FENCE)).join("\n");

const LESSONS = [
  "«Grüezi» seit mer am Morge und am Namittag. Es heisst «Guten Tag».",
  "Das heisst: «Ich komme morgen um halb drei.»\n\nSo sagst du es: «Ich chume morn am halbi drüü.»",
  "Drei Varianten:\n- kurz: «Merci!»\n- freundlich: «Merci vilmal!»\n- förmlich: «Besten Dank.»",
  "1. «Ich ha» = ich habe\n2. «du häsch» = du hast\n3. «er hät» = er hat\n4. «mir händ» = wir haben\n5. «ihr händ» = ihr habt",
  "| Züridütsch | Deutsch |\n| --- | --- |\n| Velo | Fahrrad |\n| Znüni | Pause am Vormittag |",
  "The verb comes second: «Morn gang ich go poschte.» If you start with the time, the verb still comes second.",
  "Wenn du unsicher bist: frag nach. «Chönd Sie das bitte wiederhole?» ist immer richtig.",
];

describe("what reads as code", () => {
  test("the answer the live chat gave is recognised, fenced or not", () => {
    assert.equal(hasCodeFence(LIVE), true);
    assert.equal(isCode(LIVE), true);
    assert.equal(hasCodeFence(UNFENCED), false);
    assert.ok(codeLines(UNFENCED) > MAX_CODE_LINES, `only ${codeLines(UNFENCED)} lines read as code`);
    assert.equal(isCode(UNFENCED), true);
  });

  test("other languages people ask a chatbot for are recognised too", () => {
    const programs = [
      "function primes(n) {\n  const out = [];\n  for (let i = 2; i < n; i++) {\n    if (isPrime(i)) out.push(i);\n  }\n  return out;\n}",
      '#include <stdio.h>\nint main(void) {\n  printf("hi");\n  return 0;\n}',
      "SELECT name FROM users WHERE id = 1;\nUPDATE users SET name = 'x';\nINSERT INTO t VALUES (1);\nCREATE TABLE t (id int);",
      "<html>\n<head>\n<script>\nconsole.log(1);\n</script>\n</head>\n</html>",
      "~~~\nx = 1\n~~~",
    ];
    for (const program of programs) assert.equal(isCode(program), true, program.slice(0, 40));
  });

  test("a language lesson is never mistaken for code", () => {
    for (const lesson of LESSONS) {
      assert.equal(isCode(lesson), false, lesson.slice(0, 50));
      assert.equal(codeLines(lesson), 0, lesson.slice(0, 50));
    }
    // A word about code is not code.
    assert.equal(isCode("Mit einem Skript kann ich dir nicht helfen. «def» und «print» sind Python-Wörter."), false);
    assert.equal(isCode(""), false);
  });

  test("a line or two that happens to read as code is under the bar; a program is over it", () => {
    const few = Array.from({ length: MAX_CODE_LINES }, (_, i) => `x${i} = f(${i});`).join("\n");
    assert.equal(isCode(few), false);
    assert.equal(isCode(`${few}\ny = g(1);`), true);
  });

  test("the chat's own visual blocks are not code, and do not hide code beside them", () => {
    const ui = `So hängt es zusammen:\n\n${FENCE}chat_ui\n{"type":"diagram","title":"x","nodes":[{"id":"a","label":"A"}],"edges":[]}\n${FENCE}\n\nDas ist alles.`;
    assert.equal(hasCodeFence(ui), false);
    assert.equal(isCode(ui), false);
    assert.equal(isCode(`${ui}\n\n${FENCE}js\nconsole.log(1)\n${FENCE}`), true);
    assert.equal(isCode(`${ui}\n${UNFENCED}`), true);
  });
});

describe("an answer held to its scope", () => {
  const decline = getDictionary("de").chat.outOfScope;

  test("an answer that did the work is replaced whole: no capital, no script, nothing to continue from", () => {
    const held = inScope(answer(LIVE, { suggestions: [{ label: "neutral", text: "Merci", english: "", clean: true, flags: [] }], next: [{ id: "reply" }] }), decline);
    assert.deepEqual(held, declined(decline));
    assert.equal(held.text, decline);
    assert.ok(!held.text.includes("Canberra"));
    assert.ok(!held.text.includes("def "));
    assert.deepEqual(held.suggestions, []);
    assert.equal(held.next, undefined);
    assert.equal(held.model, "", "no model wrote the decline");
  });

  test("code anywhere a reader would see it counts: a suggestion, the note", () => {
    assert.equal(outOfScope(answer("Gern.", { suggestions: [{ label: "neutral", text: UNFENCED, english: "", clean: true, flags: [] }] })), true);
    assert.equal(outOfScope(answer("Gern.", { note: `${FENCE}\nx\n${FENCE}` })), true);
  });

  test("an ordinary answer passes through untouched, the same object", () => {
    for (const lesson of LESSONS) {
      const ordinary = answer(lesson);
      assert.equal(inScope(ordinary, decline), ordinary);
    }
  });

  test("every interface language has the decline: one or two sentences, friendly, with what Heidi does instead, and never code", () => {
    for (const locale of LOCALES) {
      const text = getDictionary(locale).chat.outOfScope;
      assert.ok(text.trim().length > 40, `${locale} has no decline`);
      assert.ok(text.length < 260, `${locale}: a decline is short`);
      assert.equal(isCode(text), false, locale);
      assert.ok(!text.includes("\n"), `${locale}: one paragraph`);
      assert.ok((text.match(/[.!?…](\s|$)/g) ?? []).length <= 3, `${locale}: too many sentences`);
    }
  });
});

describe("the pipeline uses it", () => {
  test("the one place answers are made holds them to scope, in the stream as well", async () => {
    const { readFileSync } = await import("node:fs");
    const source = readFileSync(new URL("./respond.ts", import.meta.url), "utf8");
    assert.match(source, /if \(outOfScope\(answer\)\) return \{ status: "answered", answer: declined\(getDictionary\(siteLocaleOf\(learnerLang, args\.locale\)\)\.chat\.outOfScope\) \}/);
    assert.match(source, /if \(!isCode\(soFar\)\) onText\(soFar\)/);
  });
});
