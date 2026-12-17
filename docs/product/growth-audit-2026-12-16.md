# Growth in the back office: where it stands, what to build (2026-12-16)

The owner's question: the focus is running Heidi, which means reaching
customers and growing. How good is the admin portal at that, and what would
make a marketer's job easiest ("already have leads, already have contacts,
and the whole process of reaching out as simple as possible")?

## 1. What exists today (read in the code on 2026-12-16)

`/manage/growth` with the engine `lib/domain/growth/` (no product in it) and
Heidi's filling `lib/config/growth.ts`:

| Piece | State |
|---|---|
| Prospect record: organisation, segment, contact role (+ name with its source), signals with URL and date, why, hook, ask | good, but **written in code** |
| Grade from signals that tie to the pain, stale ones half | good |
| Four touches on days 0, 4, 9, 16; any answer stops it | good |
| Drafts from templates, checked (`compose.ts`: 2–6 word subject, one link, ≤170 words, no markup, no unfilled slot) | good |
| Send from the screen, one at a time, plain text, no pixel, reply-to the contact address, daily limit | good |
| Pipeline by stage, history per prospect, results as counts beside rates | good |
| Posts built from the course's sourced content, copy and mark posted | good, LinkedIn/German only |
| Inbound: the sector pages' pilot form (`org_requests`, with campaign), answered from `/manage/inbox` with a prepared reply | good |
| Overview card: today's mails and one post | good |

The rules behind it are sourced in `b2b-strategy.md` §9 (BAKOM on mass
mail; the open playbooks of boringmarketer and Corey Haines).

## 2. Where it fails the owner's test

1. **Leads live in code.** 13 prospects in `lib/config/growth.ts`
   (5 buyers, 8 research partners). Adding one is a code change and a
   deploy. A marketer adds leads every day.
2. **No addresses.** The prospects carry a role and sometimes a name, never
   an address; the owner must find each one before the first send.
3. **No list to work through.** The 5 buyers were picked by hand. Nothing
   shows the market they come from.
4. **Replies are invisible.** They land in the contact mailbox; the stage
   moves only when the owner comes back and taps "replied". No help with
   answering.
5. **Phone does not exist.** Swiss care homes publish a phone number, not an
   address (see §3); there is no call script and no way to log a call.
6. **Learners (B2C) are not counted by source.** Only an organisation's
   request keeps its campaign; a sign-up or a paid plan does not, so
   nobody can say which post or channel brought paying learners.
7. **AI does not help.** Drafts are templates by design ("we took the rules,
   not the tools"). The owner now asks for AI where something must be filled
   in; the form filler (`lib/kits/forms`, quotes or nothing) is the safe way.

## 3. The lead source that already exists (opened and counted 2026-12-16)

The canton of Zurich publishes, on
[zh.ch, Pflegeversorgung → Heim- und Spitexlisten](https://www.zh.ch/de/gesundheit/heime-spitex/pflegeversorgung.html),
three XLSX lists (downloaded from the paths on that page and read here):

- `Pflegeheimliste.xlsx`: columns Trägerschaft, Standort, Strasse, PLZ, Ort,
  Telefon, Betten-zahl, Bezirk. **329 homes, 18,771 beds, 318 with a phone
  number, 164 operators, 100 in the city of Zurich, 57 with 100 beds or
  more.**
- `Spitexliste_mit_Leistungsvereinbarung.xlsx`: 94 Spitex organisations with
  a municipal agreement (same columns without beds).
- `Spitexliste_ohne_Leistungsvereinbarung.xlsx`: 345 private Spitex
  organisations.

No e-mail, no person: the page itself says individual addresses are asked
for at the municipality. The terms of use are linked in the page footer
([Nutzungshinweise](https://www.zh.ch/de/nutzungshinweise.html)); **not yet
read**: read them before importing.

Largest operators by beds (one decision covers many sites):

| Operator | Sites | Beds |
|---|---|---|
| Stadt Zürich, Gesundheitszentren für das Alter | 38 | 3,415 |
| Tertianum AG | 22 | 1,018 |
| Stadt Winterthur, Alterszentren | 6 | 572 |
| Senevita AG | 8 | 510 |
| Zweckverband Gesundheitszentrum Dielsdorf | 3 | 379 |
| Pflege- und Betreuungszentrum Sonnhalde AG | 1 | 320 |
| KZU Kompetenzzentrum Pflege und Gesundheit | 4 | 310 |

Two of these (Stadt Zürich GFA, Tertianum) are already prospects; Senevita,
Winterthur and KZU are not.

The same page names the canton's open data on opendata.swiss (per-home
staff, residents): opendata.swiss refused automated reads (HTTP 403) from
here, so it is **unverified** what it adds.

For learners, the canton runs a German-course database and free course
advice in 16 languages
([zh.ch integration offers](https://www.zh.ch/de/migration-integration/integration/integrationsangebote.html));
the city funds low-threshold courses
([Sprachförderung](https://www.stadt-zuerich.ch/de/lebenslagen/unterstuetzung-und-beratung/diversitaet-und-inklusion/integration/sprachfoerderung.html)).
These are referral partners, not buyers; not counted yet.

## 4. What to build, in order

Each step stands alone and is useful the day it ships.

1. **Leads in the database.** A `growth_leads` table read by the same
   engine; the 13 coded prospects become the first rows. Add a lead by hand,
   or by pasting a page (job ad, "about us") into the form filler: every
   field with its quote.
2. **Import the canton lists, on demand.** One button fetches the three XLSX
   files (three requests, no model), keeps source and date on every row,
   groups sites under their operator, and shows the market: operators by
   beds, city first. Re-import shows what changed. Nothing runs on a timer.
3. **Find the person.** Paste the operator's team or contact page (or give
   its URL and the server reads that one page once); the filler proposes
   name, role and address, each quoted from the page, or nothing. No
   guessed addresses.
4. **Call as well as write.** Tap to call, a short script from the
   positioning record, and outcomes in one tap: reached, voicemail, call
   back on a date, ask for someone else (name and role). Calls count as
   touches.
5. **Replies in.** "Paste their answer": a free model sorts it (interested,
   later, no, someone else, question) with a quote, proposes the stage and
   drafts the answer from the positioning record. The owner confirms both.
6. **Learners by source.** Keep the campaign on sign-up and on the first paid
   plan, so the results show learners and paying learners per post and per
   channel.

Kept from the rules: one person, one message; nothing sent without the
owner; any answer ends the sequence; no tracking pixel; counts beside rates.

## 4a. Built on 2026-12-16 (branch claude/portal-bank-statement)

- Steps 1 and 2 as a general import rather than a fetch of the canton's
  files: the zh.ch terms of use allow viewing and downloading "zum
  Eigengebrauch" only ([Nutzungshinweise](https://www.zh.ch/de/nutzungshinweise.html),
  version 4.0 of 18.01.2024), so the owner downloads a list and imports it;
  the screen says so. `lib/kits/sheets` reads CSV/XLSX, `lib/kits/crm` holds
  the model, column guessing, import plan and market ranking,
  `crm_accounts`/`crm_contacts` store it per workspace (`space`).
- `/manage/growth/market`: import with a preview (columns, new, changed,
  skipped), the market by unit (groups first, the city of Zurich in focus),
  "work on this" / "later", people with their source, "fill from a document"
  for a person.
- A unit marked "work on this" joins the outreach on `/manage/growth`: its
  draft opens with facts from the list (sites, beds, town) and the segment's
  agreed pain sentence; no signal is invented, so it grades cold.
- Tried on the three real lists (scratch copy, not in the repo): 763 sites
  under 223 operators, 18,713 beds; stored in about 20 ms per list.

- **Quick add** (step 3, and step 1 by hand): one box on Market and
  Growth takes a name (no model), a website (the server reads that one
  public page: http(s) on ports 80/443 only, every address and every
  redirect checked against private ranges, 10 s, 1.5 MB, HTML or text), a
  signature, a job ad or rows copied from a table. Numbers and addresses
  are read with patterns; the organisation, town and person come from the
  free chain and must stand word for word in the text, or they are left
  out. What is added is in today's work at once, opened first, with its
  draft. `lib/kits/crm/quick.ts`, `lib/kits/crm/fetch-page.ts`,
  `lib/domain/growth/quick-add.ts`.
- **Replies in** (step 5): paste an answer as it came. Who wrote is matched
  without a model (the address written to, its domain unless it is a
  shared mail service, then the names; never a closed file, never the
  sender's own domain). What it says is one of eight outcomes from the
  free chain, kept only with the sentence it quotes; a date only with its
  year. The usual next step is proposed (meeting, replied, back on the day
  they named or in 90 days, closed) with Heidi's own draft answer, Swiss
  spelling, [brackets] for what only the owner knows; no answer to an
  unsubscribe or an absence note. Nothing is written until the owner
  confirms; only the quoted sentence is kept. The answer is sent from the
  owner's own mail app, so it stays in the thread.
  `lib/domain/growth/replies.ts`, `replyDraft` in `lib/config/growth.ts`.
  Tried with the free Groq models on six replies written for the test
  (later with a date, referral with name and address, meeting, question,
  no, absence with a return date): all six sorted right, each with its
  sentence.
- **The screens.** Growth opens with the funnel (counts beside rates);
  only the next mail is open, the rest are rows; posts beyond the next two
  and the positioning fold. Market leads with quick add, folds the
  whole-list import, shows totals as figures, units in the reader's
  language and Swiss phone numbers.

Model cost of all of the above: free models only, at most 3 calls per
press of a button, nothing on a timer. A name, rows and the matching cost
nothing.

## 5. Open questions for the owner

- B2B care first, or learners first? The lists above make care outreach
  ready to work today; learners need step 6 to be measured at all.
- Phone: will the owner (or someone) call in German? If not, step 4 waits.
- The server now reads one public page when the owner pastes its address
  (quick add). Say if it should be paste-only instead.
