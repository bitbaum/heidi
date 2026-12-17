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
- `segments.ts`: a customer type as data (who reads, roles to ask for,
  their problem, the offer, what is never written, size unit, sourced
  figures, lead sources); the app's defaults merged field by field with a
  workspace's stored changes; the figure a type leads with.
- `analysis.ts`: a list in numbers: reach (phone, website, e-mail, a named
  person), how few organisations hold half the size, regions, size bands.
  Counts of rows only, nothing estimated.
- `confirm.ts`: does a web page belong to this account? Only if it shows the
  list's phone number or postcode and a distinctive word of the name (the
  app passes the words its market's names share); which of a site's pages
  are worth reading for people.
- `people.ts`: people from a page's text through any model the app passes:
  kept only if name and role stand verbatim on the page, ranked by the
  roles the type asks for.

Every model call is the app's (an `ask` function passed in); the kit only
builds the messages and checks the answers.

Storage is the app's (Heidi: `lib/domain/growth/accounts.ts`, tables
`crm_accounts`, `crm_contacts`, every row in a `space` so one deployment
can serve several companies). Imports only itself.
