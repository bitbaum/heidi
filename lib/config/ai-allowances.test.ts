import { test } from "node:test";
import assert from "node:assert/strict";
import { AI_FEATURES, allowanceTable, GUEST_DEFAULTS, guestAllowance, teaserCeiling, TEASER_CEILING_DEFAULT_CHF } from "./ai-allowances.ts";

test("a guest gets a small teaser of each feature that has one, and nothing of the ones behind an account", () => {
  assert.equal(guestAllowance("chat", {}), 2);
  assert.equal(guestAllowance("speaking", {}), 2);
  assert.equal(guestAllowance("reading", {}), 1);
  assert.equal(guestAllowance("dictation", {}), 3);
  assert.equal(guestAllowance("coach", {}), 1);
  for (const feature of ["voice", "writing", "tone", "table", "video", "retell"] as const) assert.equal(guestAllowance(feature, {}), 0, feature);
  assert.deepEqual(Object.keys(GUEST_DEFAULTS).sort(), [...AI_FEATURES].sort());
});

test("each guest number is an environment setting, the chat's under its older name; a typo keeps the default", () => {
  assert.equal(guestAllowance("speaking", { HEIDI_GUEST_SPEAKING: "5" }), 5);
  assert.equal(guestAllowance("speaking", { HEIDI_GUEST_SPEAKING: "0" }), 0);
  assert.equal(guestAllowance("speaking", { HEIDI_GUEST_SPEAKING: "lots" }), 2);
  assert.equal(guestAllowance("chat", { HEIDI_GUEST_TURNS: "4" }), 4);
  assert.equal(guestAllowance("chat", { HEIDI_GUEST_CHAT: "9" }), 2, "the chat reads HEIDI_GUEST_TURNS, not a second name");
});

test("the teaser ceiling: one franc a day billed by default, off when asked, 0 pauses, a typo keeps the default", () => {
  assert.deepEqual(teaserCeiling({}), { micro: TEASER_CEILING_DEFAULT_CHF * 1_000_000, basis: "billed" });
  assert.deepEqual(teaserCeiling({ HEIDI_TEASER_DAILY_CEILING_CHF: "2.5" }), { micro: 2_500_000, basis: "billed" });
  assert.deepEqual(teaserCeiling({ HEIDI_TEASER_DAILY_CEILING_CHF: "0" }), { micro: 0, basis: "billed" });
  assert.deepEqual(teaserCeiling({ HEIDI_TEASER_DAILY_CEILING_CHF: "off" }), { micro: null, basis: "billed" });
  assert.deepEqual(teaserCeiling({ HEIDI_TEASER_DAILY_CEILING_CHF: "" }), { micro: null, basis: "billed" });
  assert.deepEqual(teaserCeiling({ HEIDI_TEASER_DAILY_CEILING_CHF: "-3" }), { micro: 1_000_000, basis: "billed" });
  assert.deepEqual(teaserCeiling({ HEIDI_TEASER_DAILY_CEILING_CHF: "ten" }), { micro: 1_000_000, basis: "billed" });
  assert.equal(teaserCeiling({ HEIDI_TEASER_CEILING_BASIS: "list" }).basis, "list");
  assert.equal(teaserCeiling({ HEIDI_TEASER_CEILING_BASIS: "nonsense" }).basis, "billed");
});

test("the table reads every tier's numbers from the one place they are set", () => {
  const table = allowanceTable({ HEIDI_CAP_FREE_DAILY: "20", HEIDI_GUEST_READING: "2" });
  assert.deepEqual(table.chat.guest, { count: 2, per: "ever", francCapMicro: 0 });
  assert.deepEqual(table.reading.guest, { count: 2, per: "ever", francCapMicro: 0 });
  assert.deepEqual(table.chat.free, { count: 20, per: "day", francCapMicro: 0 });
  // Plus defaults to three times free; Max to three times Plus. Their franc caps are the ceilings of `config/spend.ts`.
  assert.deepEqual(table.speaking.plus, { count: 60, per: "day", francCapMicro: 1_800_000 });
  assert.deepEqual(table.speaking.max, { count: 180, per: "day", francCapMicro: 2_950_000 });
  assert.deepEqual(table.dictation.free, { count: 10, per: "day", francCapMicro: 0 });
  assert.equal(table.dictation.plus.per, "block");
  assert.deepEqual(table.voice.free, { count: 0, per: null, francCapMicro: 0 });
  assert.equal(table.voice.plus.count, 1200);
});

test("a deployment that switched the free daily count off shows no count, not zero", () => {
  assert.deepEqual(allowanceTable({ HEIDI_CAP_FREE_DAILY: "0" }).chat.free, { count: null, per: null, francCapMicro: 0 });
});
