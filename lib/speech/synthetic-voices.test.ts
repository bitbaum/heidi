import { test } from "node:test";
import assert from "node:assert/strict";
import { SYNTHETIC_VOICES, mayTeach, reviewedSyntheticFor, syntheticLabel, type SyntheticVoice } from "./synthetic-voices.ts";

const approved: SyntheticVoice = { id: "x", speaks: "de-CH", kind: "server", review: "approved", reviewedBy: "R.", reviewedAt: "2026-12-15" };

test("no synthetic voice teaches until a person has reviewed and approved it for that variety", () => {
  for (const v of SYNTHETIC_VOICES) {
    assert.equal(v.review, "unreviewed", `${v.id}: nobody has reviewed it`);
    assert.equal(mayTeach(v, v.speaks), false);
    assert.equal(syntheticLabel(v), "synthetic-unreviewed");
  }
  assert.equal(mayTeach(approved, "de-CH"), true);
  assert.equal(mayTeach(approved, "gsw-u-sd-chzh"), false, "approved for Standard German is not approved for Zurich");
  assert.equal(mayTeach({ ...approved, reviewedBy: undefined }, "de-CH"), false, "approved without a reviewer is not approved");
  assert.equal(mayTeach({ ...approved, review: "rejected" }, "de-CH"), false);
  assert.equal(syntheticLabel(undefined), "synthetic-unreviewed");
});

test("the scorecard counts only an approved one", () => {
  assert.equal(reviewedSyntheticFor("de-CH"), false);
  assert.equal(reviewedSyntheticFor("de-CH", [approved]), true);
});
