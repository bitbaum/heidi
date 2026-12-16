# Bank kit

Reads bank files into facts the metrics kit uses, so cash comes from the bank
and isn't typed in.

- `camt.ts`: ISO 20022 camt.053 (end-of-day statement). It reads the
  account, the balances (OPBD, CLBD, CLAV, FWAV, with INTM interim balances
  kept apart), and the booked entries with counterparty and text. It also
  checks that opening balance + booked entries = closing balance, to the
  cent. Every element is cited from SIX, Swiss Payment Standards,
  Implementation Guidelines Cash Management v2.3 (20.02.2026), chapter 4.1.
- `xml.ts`: a small, strict XML reader. It refuses a malformed file rather
  than guessing. Namespace prefixes are dropped.

Rules:
- Money is in minor units, converted from the decimal text without floating
  point. An amount with more precision than cents is refused.
- The kit imports only itself and node built-ins (`kit.test.ts`).

Used by Heidi at `/manage/money/bank`. Only the closing balance is stored, as
a cash entry; the bookings are shown and dropped.

Not built yet:
- camt.052 and camt.054;
- bookings turned into cost and revenue lines;
- bank CSV exports;
- several accounts summed into one cash figure.
