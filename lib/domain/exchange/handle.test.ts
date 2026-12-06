import { test } from "node:test";
import assert from "node:assert/strict";
import { impersonates } from "./handle.ts";

test("lookalikes of Heidi, bitbaum, admin, support, moderator, owner, staff and team are refused, however they are dressed", () => {
  for (const handle of [
    "Heidi", "heidi", "HEIDI", "Héidi", "H e i d i", "h.e.i.d.i", "He1di", "Heldi", "HEIDI_", "Heidi M", "Неidi", "Ηeidi 2",
    "bitbaum", "Bit Baum", "b1tbaum", "bitbaum team",
    "Admin", "adm1n", "4dmin", "ADMIN", "Administrator", "a_d_m_i_n", "Adrnin",
    "Support", "5upport", "Supp0rt", "Heidi Support", "support team", "Support Help",
    "Moderator", "M0derator", "moderat0r", "Mod Team",
    "Owner", "0wner", "Staff", "5taff", "Team", "T3am", "Tearn", "Heidi Official", "Offiziell Heidi", "Team Help",
  ]) {
    assert.equal(impersonates(handle), true, handle);
  }
});

test("only close lookalikes: people who merely contain the letters keep their names", () => {
  for (const handle of [
    "Heidrun", "Heidemarie", "Adelheid", "Stafford", "Steamboat", "Teamo", "Admira", "Sadmin K", "Supporter99", "Modest", "Owen", "Bit", "Baum", "Anna", "Hans Muster", "Zürcher 42",
    "Mod", "Official", "Service", "Help", "Mo D",
  ]) {
    assert.equal(impersonates(handle), false, handle);
  }
});
