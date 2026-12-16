# Bank kit

Reads bank files into facts the metrics kit uses, so cash comes from the bank
and isn't typed in.

- `camt.ts`: ISO 20022 camt.053 (end-of-day statement). It reads the
  account, the balances (OPBD, CLBD, CLAV, FWAV, with INTM interim balances
  kept apart), and the booked entries with counterparty and text. It also
  checks that opening balance + booked entries = closing balance, to the
  cent. Every element is cited from SIX, Swiss Payment Standards,
  Implementation Guidelines Cash Management v2.3 (20.02.2026), chapter 4.1.
- `costs.ts`: payments out as cost suggestions. A category is guessed from
  well-known payees (whole words only), and a payment that is probably an
  entered recurring cost (payee named in its note, or the same amount within
  1 %) is flagged so it isn't counted twice. Nothing is added without the
  owner's tap: VAT, loan repayments and own-account transfers aren't costs.
- `xml.ts`: a small, strict XML reader. It refuses a malformed file rather
  than guessing. Namespace prefixes are dropped.

Rules:
- Money is in minor units, converted from the decimal text without floating
  point. An amount with more precision than cents is refused.
- The kit imports only itself and node built-ins (`kit.test.ts`).

Used by Heidi at `/manage/money/bank`. The closing balance is stored as a
cash entry when the owner takes it, and each payment out the owner confirms is
stored as a cost; the rest of the bookings are shown and dropped.

Not built yet:
- camt.052 and camt.054;
- credits into revenue (Heidi's revenue comes from its own payment ledger, so
  credits would double-count it);
- remembering a confirmed payee, so next month's payment is preselected;
- bank CSV exports;
- several accounts summed into one cash figure.
