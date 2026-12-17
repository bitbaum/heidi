import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describeModel, ratedModels } from "./describe.ts";
import { standing } from "./measured.ts";
import { courseRating } from "../../research/engine.ts";
import { VARIETY } from "../../variety/active.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { getDictionary } from "../../i18n/index.ts";

const measured = VARIETY.measuredModels ?? {};
const ids = Object.keys(measured);

test("a model is described by the maker its host files it under and the size its name states", () => {
  assert.deepEqual(describeModel("vendor-a/some-model-120b"), { maker: "vendor-a", billions: 120 });
  assert.deepEqual(describeModel("openai/x-20b"), { maker: "OpenAI", billions: 20 });
  assert.deepEqual(describeModel("qwen/qwen9.9-27b"), { maker: "Qwen", billions: 27 });
  // No namespace: the host names no maker, and none is guessed.
  assert.deepEqual(describeModel("family-2-7b"), { maker: null, billions: 7 });
  assert.deepEqual(describeModel("family-3.3-70b-versatile"), { maker: null, billions: 70 });
  assert.deepEqual(describeModel("no-size-here"), { maker: null, billions: null });
});

test("the rating lists every measured model once, best first by the course's own standing, with the measurement's own numbers", () => {
  const rows = courseRating();
  assert.ok(ids.length > 0, "the premise: the course measured models");
  assert.equal(rows.length, ids.length);
  assert.deepEqual(rows.map((r) => r.rank), ids.map((_, i) => i + 1));
  const byStanding = [...ids].sort((a, b) => standing(a, measured) - standing(b, measured));
  byStanding.forEach((id, i) => assert.equal(rows[i]!.measured, measured[id], `rank ${i + 1}`));
  assert.deepEqual(ratedModels(undefined), []);
});

test("nothing a reader is shown names a model identifier", () => {
  const rows = courseRating();
  const shown = JSON.stringify(rows.map(({ maker, billions, rank }) => ({ maker, billions, rank })));
  for (const id of ids) {
    assert.ok(!shown.includes(id), `${id} reaches the page`);
    // Nor the part after the maker's namespace, which is the product code.
    const product = id.includes("/") ? id.slice(id.indexOf("/") + 1) : id;
    assert.ok(!shown.includes(product), `${product} reaches the page`);
  }
  // The page renders the description, not `row.model`.
  const page = readFileSync(fileURLToPath(new URL("../../../app/[locale]/technology/page.tsx", import.meta.url)), "utf8");
  assert.ok(!/>\s*\{row\.model\}\s*</.test(page), "the technology page prints a model identifier");
});

test("the rating's words are in every language", () => {
  for (const locale of LOCALES) {
    const r = getDictionary(locale).technology.rating;
    for (const [key, value] of Object.entries(r)) assert.ok(value.trim(), `${locale}: technology.rating.${key}`);
    assert.match(r.maker, /\{maker\}/, locale);
    assert.match(r.size, /\{n\}/, locale);
    assert.match(r.rank, /\{n\}/, locale);
  }
});

test("a model is named by maker and size, never by its identifier", async () => {
  const { describeModel, modelName } = await import("./describe.ts");
  const words = { maker: "Model by {maker}", makerUnknown: "Maker not named by the host", size: "{n} billion parameters" };
  assert.equal(modelName(describeModel("openai/x-120b"), words, "en"), "Model by OpenAI · 120 billion parameters");
  assert.equal(modelName(describeModel("unnamed-model"), words, "en"), "Maker not named by the host");
});

test("what made an answer without a model is not listed as a model", async () => {
  const { isModelStamp } = await import("./describe.ts");
  for (const stamp of ["clarification", "course", "listings"]) assert.equal(isModelStamp(stamp, ["openai/x-120b"]), false, stamp);
  assert.equal(isModelStamp("openai/x-120b", []), true);
  assert.equal(isModelStamp("bare-model-70b", ["bare-model-70b"]), true);
});
