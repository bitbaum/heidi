import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "../variety/active.ts";
import { SITUATIONS } from "../situations/active.ts";
import { foreignForms, scan, targetTexts } from "./purity.ts";

const atlas = VARIETY.family?.wordAtlas;

/** The course's own sentences: everything but the family, which compares areas on purpose. */
function courseTexts() {
  const own: Record<string, unknown> = { ...(VARIETY as unknown as Record<string, unknown>) };
  delete own.family;
  return [...targetTexts(own, "pack"), ...targetTexts(SITUATIONS, "situations")];
}

test("purity: every foreign-looking form in the course is listed with its reason, and nothing listed is stale", { skip: !atlas }, () => {
  const data = atlas!.data;
  const listed = atlas!.purity ?? [];
  const texts = courseTexts();
  assert.ok(texts.length > 1000, `only ${texts.length} sentences found: has the shape of the pack changed?`);
  const hits = scan(texts, foreignForms(data, data.reference));
  const unlisted = hits.filter((h) => !listed.some((e) => e.spoken === h.spoken && h.foreign.some((f) => f.map === e.map)));
  assert.deepEqual(
    unlisted.map((h) => `«${h.token}» looks like ${h.foreign.map((f) => `${f.area} (${f.map} ${f.title})`).join(", ")} in ${h.path}: ${h.text}`),
    [],
    "a sentence uses another area's form: fix it, or list it in the course's purity exceptions with the reason",
  );
  const stale = listed.filter((e) => !hits.some((h) => h.spoken === e.spoken && h.foreign.some((f) => f.map === e.map)));
  assert.deepEqual(stale.map((e) => `${e.spoken} ${e.map}`), []);
  for (const e of listed) assert.ok(e.why.length > 20, `${e.spoken}: say why`);
});

test("purity: the guard knows no area, so it catches mixing in either direction", { skip: !atlas }, () => {
  const data = atlas!.data;
  const bernese = [{ path: "x", text: "Mir sy albe nume am Morge cho." }];
  const zurich = [{ path: "y", text: "Mir sind amig nu am Morge cho." }];
  const inZurich = scan(bernese, foreignForms(data, "zueriduetsch")).map((h) => h.spoken);
  assert.ok(inZurich.includes("albe") && inZurich.includes("nume"), `Bernese «albe», «nume» in a Zurich course: ${inZurich}`);
  const inBern = scan(zurich, foreignForms(data, "baerndueuetsch")).map((h) => h.spoken);
  assert.ok(inBern.includes("amig"), `Zurich «amig» in a Bernese course: ${inBern}`);
  assert.deepEqual(scan(zurich, foreignForms(data, "zueriduetsch")), [], "a Zurich sentence is clean in a Zurich course");
});
