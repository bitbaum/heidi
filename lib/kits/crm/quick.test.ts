import { test } from "node:test";
import assert from "node:assert/strict";
import { classify, found, readPage } from "./quick.ts";

test("one box tells a name, a website, spreadsheet rows and prose apart", () => {
  assert.deepEqual(classify("  Senevita AG "), { kind: "name", name: "Senevita AG" });
  assert.deepEqual(classify("www.senevita.ch"), { kind: "url", url: "https://www.senevita.ch/" });
  assert.deepEqual(classify("https://www.tertianum.ch/de/standorte"), { kind: "url", url: "https://www.tertianum.ch/de/standorte" });
  assert.deepEqual(classify("Name\tOrt\nHaus Sonne\tZürich\nHaus Mond\tBern"), { kind: "rows", rows: [["Name", "Ort"], ["Haus Sonne", "Zürich"], ["Haus Mond", "Bern"]] });
  assert.equal(classify("Anna Muster\nLeitung Pflege\nHaus Sonne\n044 123 45 67")!.kind, "text");
  assert.equal(classify("info@haus-sonne.ch")!.kind, "text");
  assert.equal(classify("   "), null);
  assert.deepEqual(classify("Stadt Zürich, Gesundheitszentren für das Alter"), { kind: "name", name: "Stadt Zürich, Gesundheitszentren für das Alter" });
  assert.equal(classify("Wir freuen uns auf Ihre Bewerbung und eine gute Zusammenarbeit.")!.kind, "text");
});

test("addresses, numbers and links are read without a model", () => {
  const f = found("Anna Muster, Leitung Pflege\nT +41 44 123 45 67 · M 079 555 12 34\nanna.muster@haus-sonne.ch\nwww.haus-sonne.ch.");
  assert.deepEqual(f, { emails: ["anna.muster@haus-sonne.ch"], phones: ["+41441234567", "+41795551234"], websites: ["https://www.haus-sonne.ch/"] });
});

test("a page gives its own name, its text, and the addresses in its links", () => {
  const html = `<html><head><title>Kontakt – Haus Sonne</title><meta property="og:site_name" content="Haus Sonne &amp; Co"></head>
    <body><script>var x="spam@tracker.com"</script><h1>Kontakt</h1><p>Leitung Pflege: Anna Muster<br>Telefon 044 123 45 67</p>
    <a href="mailto:info@haus-sonne.ch?subject=Hi">Mail</a><a href="tel:+41441234500">Zentrale</a><img src="logo@2x.png"></body></html>`;
  const page = readPage(html);
  assert.equal(page.name, "Haus Sonne & Co");
  assert.match(page.text, /Leitung Pflege: Anna Muster\nTelefon 044 123 45 67/);
  assert.ok(!page.text.includes("tracker"));
  assert.deepEqual(page.found.emails, ["info@haus-sonne.ch"]);
  assert.deepEqual(page.found.phones, ["+41441234567", "+41441234500"]);
  assert.equal(readPage("<title>Über uns | Senevita</title>", "CH", "www.senevita.ch").name, "Senevita");
  assert.equal(readPage("<title>Startseite - Pflegezentrum Sonnenberg</title>", "CH", "pflegezentrum-sonnenberg.ch").name, "Pflegezentrum Sonnenberg");
  assert.equal(readPage("<title>Willkommen</title>", "CH", "x.ch").name, "Willkommen");
});
