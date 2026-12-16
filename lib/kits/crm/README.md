# crm kit

Who a product sells to, and who there to talk to. No product, sector or
language is named here; the app passes its segments, its focus and its words.

- `model.ts`: accounts (a site, or a group that owns sites: `parentKey`),
  contacts (several per account, role first), provenance on every fact,
  matching keys (`accountKey`: name + postcode), phone/email/website
  normalising.
- `columns.ts`: which column of a list is what, guessed from the header in
  German, French, Italian and English; the person confirms before import.
- `importing.ts`: `planImport` says what an import would do (new, changed
  with the fields, unchanged, skipped and why) without writing; re-imports
  never change an account's status.
- `market.ts`: one unit per group (one decision covers its sites), the
  product's focus first, then size.
- `quick.ts`: what a pasted thing is (a name, an address, rows from a
  table, free text), the addresses and numbers in a text, and what a web
  page says about itself (its own name, its text, `mailto:`/`tel:` links).
- `fetch-page.ts`: one public web page, safely: http(s) on the usual ports,
  every resolved address and every redirect checked against private and
  reserved ranges, a time and size limit, text types only.

Storage is the app's (Heidi: `lib/domain/growth/accounts.ts`, tables
`crm_accounts`, `crm_contacts`, every row in a `space` so one deployment
can serve several companies). Imports only itself.
