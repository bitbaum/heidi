# forms kit

Fill a form from a pasted document (a loan agreement, an invoice, an email)
without letting a model invent a value.

- `fill(fields, text, ask)`: asks a model (through the caller's `ask`) for a
  value **and the exact words it came from** for each field, then keeps only:
  - values whose quote stands in the text (spaces and case aside);
  - money and numbers whose digits are written in that quote (no arithmetic);
  - choices that are one of the field's own options;
  - real calendar days whose year is in the quote.
- `null` ("not in the text") is a normal answer: the field stays empty.
- A reply that does not parse goes to the next attempt; the caller decides
  which model each attempt uses.
- Nothing is saved. The values go into the form; the person saves.

The kit imports nothing but itself. The app keeps its form list on the
server (in Heidi: `lib/domain/owner/forms.ts`), so a browser picks a form,
never a prompt.
