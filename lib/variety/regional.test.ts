import { test } from "node:test";
import assert from "node:assert/strict";
import { acceptedAlternatives, comparisonsIn, isShared, regionalProblems, REGIONAL_FORMS, type RegionalForm } from "./regional.ts";

/**
 * A04. The fixtures are placeholders, not dialect: «shared-form» and
 * «bern-only» stand for a reviewed form and its regions. Nothing here is a
 * claim about how anybody speaks.
 */
const ZH = "gsw-u-sd-chzh";
const BE = "gsw-u-sd-chbe";
const LAYER: readonly RegionalForm[] = [
  { form: "shared-form", accepted: { [ZH]: "zurich-form", [BE]: "bern-form" }, source: "fixture" },
  { form: "bern-only", accepted: { [BE]: "bern-form" }, comparedIn: [ZH], source: "fixture" },
];

test("a form authored as shared is accepted by both courses, in place of each one's own form", () => {
  assert.ok(isShared(LAYER[0]!));
  assert.deepEqual(acceptedAlternatives(ZH, "zurich-form", LAYER), ["shared-form"]);
  assert.deepEqual(acceptedAlternatives(BE, "bern-form", LAYER), ["shared-form", "bern-only"]);
  assert.deepEqual(acceptedAlternatives(ZH, "Zurich-Form", LAYER), ["shared-form"], "case of the taught form does not matter");
});

test("a comparison never enters another course's answer bank", () => {
  assert.deepEqual(comparisonsIn(ZH, LAYER).map((e) => e.form), ["bern-only"]);
  for (const taught of ["zurich-form", "bern-form"]) assert.ok(!acceptedAlternatives(ZH, taught, LAYER).includes("bern-only"));
  // Even if somebody also writes the course into `accepted`: refused by the check, and still not accepted.
  const both: RegionalForm = { form: "bern-only", accepted: { [ZH]: "zurich-form" }, comparedIn: [ZH], source: "fixture" };
  assert.deepEqual(acceptedAlternatives(ZH, "zurich-form", [both]), []);
  assert.deepEqual(regionalProblems([both]), [`bern-only: accepted and compared in ${ZH}`]);
});

test("the shipped layer is consistent, sourced, and empty until reviewed forms exist", () => {
  assert.deepEqual(regionalProblems(REGIONAL_FORMS), []);
  assert.deepEqual(regionalProblems([{ form: "x", accepted: {}, source: " " }]), ["x: no source", "x: belongs to no course"]);
});
