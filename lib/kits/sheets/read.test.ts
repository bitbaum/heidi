import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readCsv, readSheets, decodeText } from "./read.ts";

/** A minimal zip writer for the test: one deflated entry per file. */
function zip(files: Record<string, string>): Uint8Array {
  const enc = new TextEncoder();
  const parts: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = deflateRawSync(enc.encode(content));
    const n = Buffer.from(name);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt16LE(n.length, 26);
    parts.push(local, n, data);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(8, 10);
    c.writeUInt32LE(data.length, 20);
    c.writeUInt16LE(n.length, 28);
    c.writeUInt32LE(offset, 42);
    central.push(c, n);
    offset += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 8);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...parts, cd, end]));
}

test("an Excel workbook reads as rows, a blank cell keeps its column", () => {
  const book = zip({
    "xl/workbook.xml": `<workbook xmlns:r="x"><sheets><sheet name="Heime &amp; Spitex" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>`,
    "xl/sharedStrings.xml": `<sst><si><t>Trägerschaft</t></si><si><t>Standort</t></si><si><r><t>Senevita</t></r><r><t xml:space="preserve"> AG</t></r></si></sst>`,
    "xl/worksheets/sheet1.xml": `<worksheet><sheetData>
      <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="inlineStr"><is><t>PLZ</t></is></c><c r="D1" t="inlineStr"><is><t>Betten</t></is></c></row>
      <row r="2"><c r="A2" t="s"><v>2</v></c><c r="C2"><v>8910</v></c><c r="D2"><v>120</v></c></row>
      <row r="3"/></sheetData></worksheet>`,
  });
  assert.deepEqual(readSheets(book, "list.xlsx"), [
    { name: "Heime & Spitex", rows: [["Trägerschaft", "Standort", "PLZ", "Betten"], ["Senevita AG", "", "8910", "120"]] },
  ]);
});

test("CSV in the shapes Excel writes: semicolons, quotes, Windows-1252", () => {
  assert.deepEqual(readCsv('Name;Ort;Notiz\r\n"Haus ""Sonne""";Zürich;"zwei\nZeilen"\r\n\r\n'), [
    ["Name", "Ort", "Notiz"],
    ['Haus "Sonne"', "Zürich", "zwei\nZeilen"],
  ]);
  assert.deepEqual(readCsv("a,b\n1,2"), [["a", "b"], ["1", "2"]]);
  assert.equal(decodeText(new Uint8Array([0x5a, 0xfc, 0x72, 0x69, 0x63, 0x68])), "Zürich");
  assert.equal(decodeText(new Uint8Array([0xef, 0xbb, 0xbf, 0x41])), "A");
  assert.throws(() => readSheets(new Uint8Array([1, 2]), "old.xls"), /xlsx or \.csv/);
});

test("the sheets kit imports only itself and node built-ins", () => {
  const dir = new URL(".", import.meta.url).pathname;
  for (const f of readdirSync(dir).filter((x) => /\.tsx?$/.test(x))) {
    for (const [, spec] of readFileSync(join(dir, f), "utf8").matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      assert.ok(spec.startsWith("./") || spec.startsWith("node:"), `${f} imports ${spec}`);
    }
  }
});
