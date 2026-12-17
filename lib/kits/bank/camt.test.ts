import { test } from "node:test";
import assert from "node:assert/strict";
import { closingBalances, minorUnits, readCamt053 } from "./camt.ts";
import { parseXml } from "./xml.ts";

// A statement shaped after SPS 2026 Cash Management IG v2.3, chapter 4.1
// (camt.053.001.08). Made up for the test: no real account or person.
const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr><MsgId>M1</MsgId><CreDtTm>2026-12-01T06:00:00</CreDtTm></GrpHdr>
    <Stmt>
      <Id>S1</Id>
      <Acct><Id><IBAN>CH9300762011623852957</IBAN></Id><Ccy>CHF</Ccy><Nm>Business account</Nm></Acct>
      <Bal><Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp><Amt Ccy="CHF">10000.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Dt><Dt>2026-11-30</Dt></Dt></Bal>
      <Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp><Amt Ccy="CHF">10839.55</Amt><CdtDbtInd>CRDT</CdtDbtInd><Dt><Dt>2026-11-30</Dt></Dt></Bal>
      <Ntry>
        <Amt Ccy="CHF">1200.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-11-30</Dt></BookgDt><ValDt><Dt>2026-11-30</Dt></ValDt><AcctSvcrRef>R1</AcctSvcrRef>
        <NtryDtls><TxDtls><RltdPties><Dbtr><Pty><Nm>Kunde &amp; Co AG</Nm></Pty></Dbtr></RltdPties><RmtInf><Ustrd>Invoice 17</Ustrd></RmtInf></TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="CHF">360.45</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-11-30</Dt></BookgDt>
        <NtryDtls><TxDtls><RltdPties><Cdtr><Pty><Nm>Hosting GmbH</Nm></Pty></Cdtr></RltdPties></TxDtls></NtryDtls>
        <AddtlNtryInf>Monthly server</AddtlNtryInf>
      </Ntry>
    </Stmt>
  </BkToCstmrStmt>
</Document>`;

test("a statement gives its account, balances, entries, and ties", () => {
  const f = readCamt053(SAMPLE);
  assert.equal(f.version, "camt.053.001.08");
  const s = f.statements[0];
  assert.equal(s.iban, "CH9300762011623852957");
  assert.equal(s.currency, "CHF");
  assert.equal(s.opening?.amount, 1_000_000);
  assert.equal(s.closing?.amount, 1_083_955);
  assert.equal(s.closing?.day, "2026-11-30");
  assert.deepEqual(s.entries.map((e) => [e.amount, e.party, e.text]), [
    [120_000, "Kunde & Co AG", "Invoice 17"],
    [-36_045, "Hosting GmbH", "Monthly server"],
  ]);
  assert.equal(s.ties, true);
  assert.deepEqual(closingBalances(f), [{ iban: "CH9300762011623852957", currency: "CHF", amount: 1_083_955, day: "2026-11-30" }]);
});

test("a closing balance that does not follow from the entries is caught", () => {
  const s = readCamt053(SAMPLE.replace("10839.55", "10839.65")).statements[0];
  assert.equal(s.ties, false);
});

test("an overdrawn account reads as a negative balance", () => {
  const s = readCamt053(SAMPLE.replace("<Amt Ccy=\"CHF\">10839.55</Amt><CdtDbtInd>CRDT", "<Amt Ccy=\"CHF\">10839.55</Amt><CdtDbtInd>DBIT")).statements[0];
  assert.equal(s.closing?.amount, -1_083_955);
});

test("prefixed namespaces and the older shapes read the same", () => {
  const prefixed = SAMPLE.replace(/<(\/?)(\w+)/g, "<$1c:$2").replace('<c:Document xmlns=', '<c:Document xmlns:c=');
  assert.equal(readCamt053(prefixed).statements[0].closing?.amount, 1_083_955);
  const older = SAMPLE.replace(/<Sts><Cd>BOOK<\/Cd><\/Sts>/g, "<Sts>BOOK</Sts>").replace("<Dbtr><Pty><Nm>Kunde &amp; Co AG</Nm></Pty></Dbtr>", "<Dbtr><Nm>Kunde &amp; Co AG</Nm></Dbtr>");
  const s = readCamt053(older).statements[0];
  assert.equal(s.entries[0].party, "Kunde & Co AG");
  assert.equal(s.ties, true);
});

test("interim balances of a multi-page statement are not the closing balance", () => {
  const interim = `<Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry><SubTp><Cd>INTM</Cd></SubTp></Tp><Amt Ccy="CHF">1.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Dt><Dt>2026-11-30</Dt></Dt></Bal>`;
  const s = readCamt053(SAMPLE.replace("<Bal>", `${interim}<Bal>`)).statements[0];
  assert.equal(s.closing?.amount, 1_083_955);
});

test("the wrong kind of file is refused with a reason", () => {
  assert.throws(() => readCamt053(SAMPLE.replaceAll("BkToCstmrStmt", "BkToCstmrAcctRpt")), /camt\.052/);
  assert.throws(() => readCamt053("<html><body>hi</body></html>"), /not an ISO 20022 file/);
  assert.throws(() => readCamt053(SAMPLE.replace("</Ntry>", "")), /Not well-formed/);
  assert.throws(() => readCamt053(SAMPLE.replace("<Amt Ccy=\"CHF\">1200.00</Amt>", "<Amt Ccy=\"CHF\">12,00</Amt>")), /no readable amount/);
});

test("amounts convert exactly, and more than cents is refused", () => {
  assert.equal(minorUnits("0.1"), 10);
  assert.equal(minorUnits("1234567.89"), 123_456_789);
  assert.equal(minorUnits("5.00000"), 500);
  assert.equal(minorUnits("5.001"), null);
  assert.equal(minorUnits("-5"), null);
  assert.equal(minorUnits("1e3"), null);
});

test("the reader handles entities, CDATA and comments", () => {
  const n = parseXml(`<!-- x --><a k="1 &lt; 2"><![CDATA[<raw>]]>&#x41;&#66;</a>`);
  assert.equal(n.attrs.k, "1 < 2");
  assert.equal(n.text, "<raw>AB");
});
