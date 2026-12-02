import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pickFreeModel } from "./free-pick.ts";

test("picking a free model saves it and closes the sheet, whatever the model", () => {
  for (const model of ["vendor/free-one", ""]) {
    const calls: string[] = [];
    pickFreeModel(model, (p) => calls.push(`save:${p.model}`), () => calls.push("close"));
    assert.deepEqual(calls, [`save:${model}`, "close"]);
  }
});

test("the sheet wires the free pick through it, not straight to the prefs", () => {
  const src = readFileSync(new URL("./model-sheet.tsx", import.meta.url), "utf8");
  assert.match(src, /onFreePick=\{\(model\) => pickFreeModel\(model, setChatPrefs, onClose\)\}/);
});
