import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData, courseRunScene } from "../../course/data.ts";
import { loadGlosses } from "../../variety/packs/glosses/index.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { glossesIn } from "./seed.ts";

test("a page brings the glosses of its own texts, however deep, and no others", () => {
  const glossary = { one: "eins", two: "zwei", three: "drei" };
  assert.deepEqual(glossesIn({ lines: [{ bridge: "one" }, { options: ["two", "four"] }], n: 3, none: null }, glossary), { one: "eins", two: "zwei" });
});

test("a guided run brings the meaning of every line it shows, and far less than the whole set", async () => {
  const glossary = glossaryOf((await loadGlosses("fr-ch", "de"))!);
  const scene = courseRunScene(courseData("fr-ch"), "bakery")!;
  const seed = glossesIn(scene, glossary);
  for (const line of scene.lines) assert.ok(seed[line.bridge], `no gloss travels for «${line.bridge}»`);
  assert.ok(Object.keys(seed).length < Object.keys(glossary).length / 3);
});
