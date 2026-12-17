import { all, at, parseXml, textAt, type XmlNode } from "./xml.ts";

/**
 * A BANK STATEMENT FILE (ISO 20022 camt.053, "Bank-to-Customer Statement") read
 * into balances and entries, so cash comes from the bank instead of being typed.
 *
 * Source for every element used here: Swiss Payment Standards, "Customer-Bank
 * Messages (Reports)", Implementation Guidelines Cash Management, version 2.3
 * of 20.02.2026, SIX (ig-cash-management-sps-2026-en.pdf), chapter 4.1:
 * - camt.053 is based on the ISO schema camt.053.001.08 and is "the most
 *   frequently used message in Switzerland" (4.1.1).
 * - Stmt: "Only one instance will be provided, one account per camt message"
 *   (B level). We still read every Stmt, in case another bank sends more.
 * - Stmt/Acct/Id/IBAN, Stmt/Acct/Ccy (account currency, optional), Acct/Nm.
 * - Stmt/Bal/Tp/CdOrPrtry/Cd: for camt.053 "mandatory OPBD in combination with
 *   CLBD", optional CLAV and FWAV; Prtry "is not sent in Switzerland". A
 *   multi-page statement marks interim balances with Tp/SubTp/Cd INTM.
 * - Bal/Amt with @Ccy, Bal/CdtDbtInd, Bal/Dt/Dt or Bal/Dt/DtTm.
 * - Ntry/Amt@Ccy, Ntry/CdtDbtInd, Ntry/RvslInd, Ntry/Sts/Cd ("camt.053: Only
 *   BOOK is sent"), Ntry/BookgDt/Dt ("camt.053: Element is always sent"),
 *   Ntry/ValDt/Dt, Ntry/AcctSvcrRef, Ntry/AddtlNtryInf.
 * - NtryDtls/TxDtls/RltdPties/Dbtr/Pty/Nm and .../Cdtr/Pty/Nm, RmtInf/Ustrd.
 *
 * Older files (schema versions before .08) put some of these one level higher
 * (a bare <Sts>BOOK</Sts>, <Dbtr><Nm>). Both shapes are read; that tolerance
 * is ours, not the guideline's.
 *
 * Money is in minor units (cents), as everywhere in the metrics kit. Amounts are
 * converted from the decimal text exactly, never through floating point.
 */

export type CamtBalance = {
  /** OPBD opening booked, CLBD closing booked, CLAV closing available, FWAV forward available. */
  code: string;
  /** Interim balance of a multi-page statement (SubTp INTM): not the day's own. */
  interim: boolean;
  amount: number;
  currency: string;
  /** Calendar day of the balance, YYYY-MM-DD as the bank wrote it. */
  day: string;
};

export type CamtEntry = {
  /** Signed: credits positive, debits negative. A reversal keeps the sign the bank booked. */
  amount: number;
  currency: string;
  reversal: boolean;
  status: string;
  booked: string | null;
  value: string | null;
  ref: string | null;
  /** Who paid us (on a credit) or whom we paid (on a debit), when the bank says. */
  party: string | null;
  text: string | null;
};

export type CamtStatement = {
  iban: string | null;
  accountName: string | null;
  currency: string | null;
  balances: CamtBalance[];
  entries: CamtEntry[];
  /** The closing booked balance of the statement, the one that counts as cash on that day. */
  closing: CamtBalance | null;
  opening: CamtBalance | null;
  /** Opening + entries = closing, to the cent, when both balances are there. Null: cannot be checked. */
  ties: boolean | null;
};

export type CamtFile = { version: string | null; statements: CamtStatement[] };

/** "1234.5" → 123450. Null for anything that is not a plain decimal. */
export function minorUnits(text: string | null): number | null {
  if (!text) return null;
  const m = /^(\d+)(?:\.(\d{1,5}))?$/.exec(text.trim());
  if (!m) return null;
  const frac = (m[2] ?? "").padEnd(2, "0");
  if (frac.length > 2 && /[1-9]/.test(frac.slice(2))) return null; // more precision than cents: refuse rather than round
  return Number(m[1]) * 100 + Number(frac.slice(0, 2));
}

function dayOf(node: XmlNode | undefined): string | null {
  const d = textAt(node, "Dt") ?? textAt(node, "DtTm");
  return d && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : null;
}

function signed(node: XmlNode): number | null {
  const amount = minorUnits(textAt(node, "Amt"));
  const ind = textAt(node, "CdtDbtInd");
  if (amount === null || (ind !== "CRDT" && ind !== "DBIT")) return null;
  return ind === "DBIT" ? -amount : amount;
}

function partyName(tx: XmlNode | undefined, credit: boolean): string | null {
  const parties = at(tx, "RltdPties");
  const role = credit ? "Dbtr" : "Cdtr";
  return textAt(parties, role, "Pty", "Nm") ?? textAt(parties, role, "Nm") ?? textAt(parties, credit ? "UltmtDbtr" : "UltmtCdtr", "Pty", "Nm") ?? textAt(parties, credit ? "UltmtDbtr" : "UltmtCdtr", "Nm");
}

function readStatement(stmt: XmlNode): CamtStatement {
  const balances: CamtBalance[] = [];
  for (const bal of all(stmt, "Bal")) {
    const code = textAt(bal, "Tp", "CdOrPrtry", "Cd");
    const amount = signed(bal);
    const day = dayOf(at(bal, "Dt"));
    const currency = at(bal, "Amt")?.attrs.Ccy ?? null;
    if (!code || amount === null || !day || !currency) throw new Error(`A balance in the statement is incomplete (type ${code ?? "missing"}).`);
    balances.push({ code, interim: textAt(bal, "Tp", "SubTp", "Cd") === "INTM", amount, currency, day });
  }
  const entries: CamtEntry[] = all(stmt, "Ntry").map((n) => {
    const amount = signed(n);
    const currency = at(n, "Amt")?.attrs.Ccy;
    if (amount === null || !currency) throw new Error("An entry in the statement has no readable amount.");
    const tx = at(n, "NtryDtls", "TxDtls");
    const ustrd = all(at(tx, "RmtInf"), "Ustrd").map((u) => u.text.trim()).filter(Boolean);
    return {
      amount,
      currency,
      reversal: textAt(n, "RvslInd") === "true",
      status: textAt(n, "Sts", "Cd") ?? textAt(n, "Sts") ?? "",
      booked: dayOf(at(n, "BookgDt")),
      value: dayOf(at(n, "ValDt")),
      ref: textAt(n, "AcctSvcrRef"),
      party: partyName(tx, amount > 0),
      text: ustrd.length ? ustrd.join(" ") : textAt(n, "AddtlNtryInf"),
    };
  });
  const own = balances.filter((b) => !b.interim);
  const closing = own.find((b) => b.code === "CLBD") ?? null;
  const opening = own.find((b) => b.code === "OPBD") ?? null;
  const booked = entries.filter((e) => e.status === "BOOK");
  return {
    iban: textAt(stmt, "Acct", "Id", "IBAN"),
    accountName: textAt(stmt, "Acct", "Nm"),
    currency: textAt(stmt, "Acct", "Ccy"),
    balances,
    entries,
    closing,
    opening,
    ties: closing && opening ? opening.amount + booked.reduce((s, e) => s + e.amount, 0) === closing.amount : null,
  };
}

/** Reads a camt.053 file. Throws, with a reason a person can act on, if it is not one. */
export function readCamt053(xml: string): CamtFile {
  const doc = parseXml(xml.replace(/^\uFEFF/, ""));
  if (doc.name !== "Document") throw new Error(`This is not an ISO 20022 file: its top element is <${doc.name}>, not <Document>.`);
  const body = at(doc, "BkToCstmrStmt");
  if (!body) {
    const kind = doc.children[0]?.name;
    throw new Error(kind === "BkToCstmrAcctRpt" ? "This is an intraday report (camt.052), not an end-of-day statement (camt.053)." : kind === "BkToCstmrDbtCdtNtfctn" ? "This is a notification (camt.054), not a statement (camt.053)." : "This file holds no bank statement (camt.053).");
  }
  const statements = all(body, "Stmt").map(readStatement);
  if (!statements.length) throw new Error("The file holds no statement.");
  const ns = /xmlns(?::\w+)?="urn:iso:std:iso:20022:tech:xsd:(camt\.053\.\d{3}\.\d{2})"/.exec(xml);
  return { version: ns ? ns[1] : null, statements };
}

/** The latest closing booked balance per account and currency: what counts as cash. */
export function closingBalances(file: CamtFile): { iban: string | null; currency: string; amount: number; day: string }[] {
  const latest = new Map<string, { iban: string | null; currency: string; amount: number; day: string }>();
  for (const s of file.statements) {
    if (!s.closing) continue;
    const key = `${s.iban ?? "?"}|${s.closing.currency}`;
    const prev = latest.get(key);
    if (!prev || prev.day < s.closing.day) latest.set(key, { iban: s.iban, currency: s.closing.currency, amount: s.closing.amount, day: s.closing.day });
  }
  return [...latest.values()];
}
