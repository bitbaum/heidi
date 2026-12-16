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

Storage is the app's (Heidi: `lib/domain/growth/accounts.ts`, tables
`crm_accounts`, `crm_contacts`, every row in a `space` so one deployment
can serve several companies). Imports only itself.
