import { inflateRawSync } from "node:zlib";

/**
 * READ A LIST someone downloaded: a CSV file or an Excel workbook (.xlsx),
 * as rows of text. Nothing else: what the columns mean is the caller's
 * business (`kits/crm/columns.ts` guesses it from the header).
 *
 * - CSV: UTF-8 with or without BOM, or Windows-1252 (what Excel on a Swiss
 *   or German PC writes); `;`, `,` or tab, whichever the first line uses
 *   most; quoted cells with "" inside.
 * - XLSX: every sheet, cells placed by their reference (A1, C7), so a blank
 *   cell keeps its column. Shared strings, inline strings, numbers and
 *   booleans. Formulas give their cached value. Dates stay Excel serials:
 *   lists of organisations do not need them.
 *
 * No dependency: a workbook is a zip of XML; the parts read here are
 * machine-written, so a small tokenizer is enough.
 */

export type Sheet = { name: string; rows: string[][] };

export const MAX_BYTES = 5_000_000;

export function readSheets(bytes: Uint8Array, fileName = ""): Sheet[] {
  if (bytes.length > MAX_BYTES) throw new Error("The file is larger than 5 MB.");
  const zip = bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (zip) return readXlsx(bytes);
  if (/\.(xls|numbers|ods)$/i.test(fileName)) throw new Error("Save the list as .xlsx or .csv first.");
  return [{ name: fileName.replace(/\.[^.]+$/, "") || "Sheet 1", rows: readCsv(decodeText(bytes)) }];
}

// ---------- text and CSV

export function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^\uFEFF/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

export function readCsv(text: string): string[][] {
  const firstLine = text.slice(0, text.search(/\r?\n|$/));
  const delimiter = [";", ",", "\t"].map((d) => [d, firstLine.split(d).length] as const).sort((a, b) => b[1] - a[1])[0]![0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === delimiter) {
      row.push(cell.trim());
      cell = "";
    }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell.trim());
  if (row.some((x) => x !== "")) rows.push(row);
  return rows;
}

// ---------- zip

function unzip(bytes: Uint8Array): Map<string, Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65_557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("This is not a readable .xlsx file.");
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const files = new Map<string, Uint8Array>();
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new Error("This is not a readable .xlsx file.");
    const method = view.getUint16(at + 10, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const extra = view.getUint16(at + 30, true);
    const comment = view.getUint16(at + 32, true);
    const local = view.getUint32(at + 42, true);
    const name = dec.decode(bytes.subarray(at + 46, at + 46 + nameLength));
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const raw = bytes.subarray(start, start + size);
    if (method === 0) files.set(name, raw);
    else if (method === 8) files.set(name, new Uint8Array(inflateRawSync(raw)));
    at += 46 + nameLength + extra + comment;
  }
  return files;
}

// ---------- xlsx

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unescape = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? whole),
  );
const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
/** The text of every <t> inside a fragment (a shared string can be split into runs). */
const texts = (xml: string) => [...xml.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map((m) => unescape(m[1]!)).join("");

function column(ref: string): number {
  let n = 0;
  for (const ch of ref.replace(/\d+$/, "")) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

function readXlsx(bytes: Uint8Array): Sheet[] {
  const files = unzip(bytes);
  const text = (path: string) => {
    const f = files.get(path);
    return f ? new TextDecoder().decode(f) : "";
  };
  const workbook = text("xl/workbook.xml");
  if (!workbook) throw new Error("This is not a readable .xlsx file.");
  const shared = [...text("xl/sharedStrings.xml").matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map((m) => texts(m[1]!));
  const rels = new Map([...text("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\b[^>]*>/g)].map((m) => [attr(m[0], "Id") ?? "", attr(m[0], "Target") ?? ""]));
  const sheets: Sheet[] = [];
  for (const [i, m] of [...workbook.matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)].entries()) {
    const target = rels.get(attr(m[0], "r:id") ?? "") ?? `worksheets/sheet${i + 1}.xml`;
    const path = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`;
    const xml = text(path);
    const rows: string[][] = [];
    for (const r of xml.matchAll(/<(?:\w+:)?row\b[^>]*>([\s\S]*?)<\/(?:\w+:)?row>/g)) {
      const row: string[] = [];
      let next = 0;
      for (const c of r[1]!.matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const tag = ` ${c[1]!}`;
        const ref = attr(tag, "r");
        const col = ref ? column(ref) : next;
        next = col + 1;
        const body = c[2] ?? "";
        const type = attr(tag, "t");
        const v = /<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/.exec(body)?.[1];
        let value = "";
        if (type === "s") value = shared[Number(v)] ?? "";
        else if (type === "inlineStr") value = texts(body);
        else if (type === "b") value = v === "1" ? "TRUE" : "FALSE";
        else if (v !== undefined) value = unescape(v);
        while (row.length < col) row.push("");
        row[col] = value.trim();
      }
      if (row.some((x) => x !== "")) rows.push(row);
    }
    sheets.push({ name: unescape(attr(m[0], "name") ?? `Sheet ${i + 1}`), rows });
  }
  return sheets;
}
