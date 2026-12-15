import { test } from "node:test";
import assert from "node:assert/strict";
import { crc32 as nodeCrc32 } from "node:zlib";
import { planAgainstActual } from "./plan.ts";
import { readout } from "./readout.ts";
import { statementSheets, toCsv, toXlsx, type Sheet } from "./sheet.ts";
import { ties } from "./ties.ts";
import type { Facts, Payment } from "./types.ts";
import { crc32 } from "./zip.ts";

const AS_OF = new Date("2026-12-14T12:00:00.000Z");
const pay = (m: string, amount: number): Payment => {
  const from = new Date(`${m}-01T00:00:00Z`);
  const until = new Date(from);
  until.setUTCMonth(until.getUTCMonth() + 1);
  return { id: m, customer: "a", amount, at: from, covers: { from, until }, kind: "recurring" };
};
const facts: Facts = { currency: "CHF", payments: [pay("2026-10", 1550), pay("2026-11", 1550), pay("2026-12", 1550)], costs: [{ id: "c", category: "cogs.ai", amount: 12.4, at: new Date("2026-11-10T00:00:00Z") }], signups: [], activity: [] };

/** The entries of a stored zip, read back from its local headers, each checked against its CRC. */
function unzip(bytes: Uint8Array): Map<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = new Map<string, string>();
  let at = 0;
  while (view.getUint32(at, true) === 0x04034b50) {
    const crc = view.getUint32(at + 14, true);
    const size = view.getUint32(at + 18, true);
    const nameLength = view.getUint16(at + 26, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 30, at + 30 + nameLength));
    const data = bytes.subarray(at + 30 + nameLength, at + 30 + nameLength + size);
    assert.equal(crc32(data), crc, `${name}: CRC`);
    out.set(name, new TextDecoder().decode(data));
    at += 30 + nameLength + size;
  }
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50, "end of central directory");
  assert.equal(view.getUint16(bytes.length - 22 + 10, true), out.size);
  return out;
}

test("the CRC is the standard one", () => {
  const data = new TextEncoder().encode("The quick brown fox jumps over the lazy dog");
  assert.equal(crc32(data), 0x414fa339);
  assert.equal(crc32(data), nodeCrc32(data));
});

test("every statement becomes a sheet; money in francs as numbers; a figure not measured is empty with its status, never zero", () => {
  const r = readout(facts, AS_OF, 12);
  const sheets = statementSheets(r, { plan: planAgainstActual(r.report, [{ id: "1", figure: "revenue", amount: 1500, from: "2026-11" }]), ties: ties(r) });
  assert.deepEqual(sheets.map((s) => s.id), ["figures", "pnl", "mrr", "cohorts", "plan", "ties", "definitions"]);
  const byId = (id: string) => sheets.find((s) => s.id === id)!;
  const nov = byId("pnl").rows.find((row) => row[0] === "2026-11")!;
  assert.equal(nov[1], 15.5);
  assert.equal(nov[2], 0.12);
  const figures = byId("figures");
  const mrr = figures.rows.find((row) => row[0] === "mrr")!;
  assert.deepEqual([mrr[2], mrr[3], mrr[4]], ["measured", 15.5, "CHF"]);
  const churn = figures.rows.find((row) => row[0] === "logoChurn")!;
  assert.equal(churn[2], "refused");
  assert.equal(churn[3], null);
  assert.ok(churn[8]);
  const plan = byId("plan").rows.find((row) => row[0] === "2026-11")!;
  assert.deepEqual(plan, ["2026-11", "revenue", "complete", 15, "entered", 15.5, 0.5, 3.33]);
});

test("CSV: quoted where needed, formulas defused, a decimal comma with the semicolon", () => {
  const sheet: Sheet = { id: "x", name: "X", head: ["A", "B"], rows: [["=HYPERLINK(1)", 1.5], ['say "hi", then', null], ["-12", -3]] };
  assert.equal(toCsv(sheet), '﻿A,B\r\n\'=HYPERLINK(1),1.5\r\n"say ""hi"", then",\r\n\'-12,-3\r\n');
  assert.equal(toCsv(sheet, ";").split("\r\n")[1], "'=HYPERLINK(1);1,5");
});

test("Excel: a valid workbook with one worksheet per statement, numbers as numbers and text escaped", () => {
  const sheets: Sheet[] = [
    { id: "a", name: "Profit and loss", head: ["Month", "Revenue (CHF)"], rows: [["2026-11", 15.5]] },
    { id: "b", name: "A name that is far too long for Excel [really]", head: ["<x> & y"], rows: [["\u0007bell"]] },
  ];
  const files = unzip(toXlsx(sheets));
  assert.deepEqual([...files.keys()], ["[Content_Types].xml", "_rels/.rels", "xl/workbook.xml", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml"]);
  assert.match(files.get("xl/workbook.xml")!, /<sheet name="Profit and loss" sheetId="1" r:id="rId1"\/>/);
  assert.match(files.get("xl/workbook.xml")!, /<sheet name="A name that is far too long for" sheetId="2"/);
  assert.match(files.get("xl/worksheets/sheet1.xml")!, /<c r="B2"><v>15.5<\/v><\/c>/);
  assert.match(files.get("xl/worksheets/sheet2.xml")!, /&lt;x&gt; &amp; y/);
  assert.match(files.get("xl/worksheets/sheet2.xml")!, />bell</);
  // The same sheets give the same bytes.
  assert.deepEqual(toXlsx(sheets), toXlsx(sheets));
});
