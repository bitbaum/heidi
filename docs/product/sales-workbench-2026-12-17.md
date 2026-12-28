# The sales workbench: market, contacts, calls and mails (2026-12-17)

The owner's ask: make it "extremely easy, first of all, to analyze the
market", with "concrete numbers as much as possible", then "concrete
contacts", with scripts and mails "generated with AI"; cover every kind of
customer, not only care homes; keep it simple; build it so it can become a
product of its own.

This note says what was built, how it is stored, where AI is used and what
it may not do, and how the parts split between a reusable kit and Heidi.

## 1. Three screens, one question each

| Screen | Question | Address |
|---|---|---|
| Market | Who can our customers be? | `/manage/growth/market` |
| Customer type | What is this type like, and who in it do we start with? | `/manage/growth/market?segment=care` |
| Organisation | What do we know, who do we talk to, what do we say? | `/manage/growth/org/[key]` |

- **Market** lists every customer type in one row each: its sourced size
  (the first figure of the canton), how many organisations of it are in the
  owner's lists, how many are in work, and how many can be reached by phone.
  Below it, "Neue Kundengruppe" adds a type (§2).
- **Customer type** shows, top to bottom:
  - the market in figures, each with its source, year and the quoted cell
    (§3);
  - the owner's list in figures: organisations, sites, size; how many can be
    reached by phone, website, e-mail and a named person; how concentrated
    the market is ("22 von 168 Organisationen halten die Hälfte der 18'847
    Betten"); the biggest ten; regions; size bands;
  - the organisations, biggest first, each a link to its workbench;
  - where the lists come from, the quick add box and the import;
  - the words the AI writes to this type in, editable.
- **Organisation** is the workbench. A line at the top says what comes next
  ("Als Nächstes: anrufen oder schreiben"). Four cards:
  - **Kontakt**: the phone as a call button, e-mail, website; with no
    website, "Website finden";
  - **Personen**: the people known, "Personen auf der Website finden", or
    add one by hand (or from pasted text);
  - **Anruf**: "Gesprächsleitfaden schreiben", then log the call with one
    tap on the outcome, a note, a date to call back and a person met;
  - **Erste Mail**: "Erste Mail schreiben", edit, send.

  Three folds hold the rest (what we know with sources, history, sites), and
  the status buttons sit at the bottom.

Nothing else is on these screens. Every AI button says what it costs and
what is checked, in one small line under it.

## 2. Every kind of customer, as data

A customer type (`Profile`, `lib/kits/crm/segments.ts`) is: name, who reads
(audience), the roles to ask for, their problem, what we do, the offer, the
link for the first mail, what we never write, the size unit (beds, schools,
…), its figures and its lead sources.

- Heidi's defaults are in `lib/config/segments.ts`, in this order: Alters-
  und Pflegeheime, Spitex, Spitäler, Volksschulen, Sprachschulen,
  Relocation-Dienste, Arbeitgeber mit internationalen Teams, Forschung und
  Partner.
- A workspace changes a default or adds a type in the table `crm_segments`
  (§5). A stored field replaces the default's field; fields not stored keep
  the default (`mergeProfiles`). A stored type with no default is a new type.
- **Adding a type** takes a name and two sentences ("Hotels in Zürich mit
  Mitarbeitenden aus dem Ausland, die mit Gästen Mundart hören."). A free
  model drafts the rest; the draft must name an audience, a problem, a
  promise and roles, and may contain no number and no claim (customers,
  references, prices, guarantees). The owner reads each line and saves.
  Nothing is stored before that.
- Every organisation carries its type (`segment`). Mails, call scripts,
  analysis and the quick add read the type's words from the merged profile,
  so a new type works on every screen at once.

## 3. The market in figures, and where each comes from

Each figure was read on its page or in its table on 2026-12-17 and is shown
with its source link and the quoted cell. The BFS published its 2025 health
statistics on 23.11.2026.

| Type | Kanton Zürich | Schweiz |
|---|---|---|
| Alters- und Pflegeheime | 212 Betriebe, 17'797 Betten (Gesundheitsdirektion); 27'044 Mitarbeitende (BFS SOMED); 26.3 % of tertiary-level nurses in homes with a foreign diploma, 2024 (Obsan) | 1'465 Betriebe, 151'705 Mitarbeitende (SOMED); 91'973 Bewohnende (BFS press release) |
| Spitex | 321 Organisationen (Gesundheitsdirektion); 18'032 Mitarbeitende (BFS SPITEX) | 1'050 private, 610 gemeinnützige (press release); 80'834 Mitarbeitende |
| Spitäler | 39 Spitäler (90 Standorte); 44'180 Personal, 18'250 Pflegepersonal, 6'143 with a German passport (BFS Krankenhausstatistik) | 265 Spitäler |
| Volksschulen | 596 Schulen, 20'300 Lehrpersonen (Bildungsdirektion, 2025/26) | – |
| Relocation-Dienste | 34'556 foreign nationals who moved to the canton from abroad in 2025 (BFS STATPOP) | 37 member firms of SARA (its homepage, undated) |
| Arbeitgeber | 500 companies with 250+ employees, 2024 (BFS STATENT); about 472'000 residents with a foreign passport, end of 2025 (Statistisches Amt) | – |
| Sprachschulen, Forschung | none yet | – |

What to know about them:

- **Canton and federation count differently.** The canton's care-home list
  has 329 homes (sites); its statistics count 212 Betriebe. Both are shown,
  with the difference named.
- **Spot-checked by opening the source again:** the zh.ch long-term-care
  page (212, 17'797, 321), the BFS press release PDF (1'050, 610, 91'973),
  the schools PDF (596, 20'300); the BFS table pages and the Obsan indicator
  page answer.
- **Not spot-checked:** the SARA homepage (37 members) did not load through
  this session's network; the figure comes from the research pass and is
  marked "ohne Datum".
- The owner's own list is analysed in `lib/kits/crm/analysis.ts`: reach
  (phone, website, e-mail, person), concentration (how few organisations
  hold half the size), regions, size bands. These are counts of the owner's
  own rows, nothing estimated.

## 4. AI: where it helps, and what it may not do

Every call is made because the owner pressed a button. There is no
scheduled or background job. Only free models are asked
(`modelChain(null, env, "free")`), so **the cost is CHF 0**.

| Button | What the model does | What is checked before anything shows |
|---|---|---|
| Website finden | first tries the addresses the name suggests (`alterszentrum-neuhof.ch`, `grueneck-gossau.ch`), no model; only if none fits, a web search (Groq browser search on GPT-OSS, the smaller model first) | the page must show the list's phone number; or the postcode with every distinctive word of the name (not the town's name), one of them in the site's own address. On an operator's site the home's own page is saved, not the operator's home page |
| Personen finden | reads the home page and up to four pages like Team, Kontakt, Impressum | each name and role must stand verbatim on the page, the role outside the name; it must look like a person's name; a general address goes in its own list. Nothing is saved until "Hinzufügen" |
| Gesprächsleitfaden | writes opening, who to ask for, questions, objections with answers, close, voicemail | every number must be in the facts; no forbidden claim; Swiss spelling. After three failed attempts a plain script without the model is shown |
| Anruf festhalten (from notes) | fills the call form from pasted notes | every value quoted from the notes |
| Erste Mail | writes the middle; greeting, link and sign-off are ours | every number in the facts; no claim; 2–6 word subject; one link; length. On failure, the template draft |
| Neue Kundengruppe | drafts the words of a type | no numbers, no claims, all required fields |

Facts given to the models come from the lists and from pages opened by the
tools, each with its source (`crm_accounts.facts`, §5). The model never
sends anything: the owner sends, one mail at a time.

Measured live on 2026-12-17 against the canton's list:

- **Address guessing alone found 9 of 20 homes** (random sample), every one
  confirmed by the list's phone number or full name and postcode, with no
  model call. Two false matches seen in a first run (a place name on an
  unrelated site; a neighbourhood centre) led to the stricter rule above.
- **The search shares a free allowance with learners.** Groq gives each free
  model a daily token allowance, and learners' chat runs on the same models.
  A browser search counts its results as input and is token-heavy; during
  the test the allowance ran out. So the search is the last resort, uses the
  model learners lean on least, and when the allowance is used up the
  button says so ("busy") instead of "failed".
- **People finder** read four pages of one site and kept six people, each
  quoted from the page, the head of nursing first.
- **Call script**, after the test: the caller now introduces themself by
  name and company, the reason to call is their problem (not the list they
  are on), and nothing is claimed about Heidi beyond the agreed words.

## 5. Database

One migration, `0077_crm_segments.sql`:

- `crm_segments (space, id, name, profile jsonb, hidden, created_at,
  updated_at)`, primary key `(space, id)`. A workspace's changes to a
  default type, or its own types.
- `crm_accounts.facts jsonb default '[]'`: what was learned about an
  organisation, each fact with where it came from (`{ text, source, url?,
  quote?, seen }`), shown under "Was wir wissen" and given to the writers.

Calls are events in the existing `growth_events` log, kind `called`, with
the outcome and note. An outcome moves the prospect like a reply does
(meeting; replied; snoozed until the day named, or 90 days; closed); a
call nobody answered moves nothing. Every table keeps its `space` column,
so one deployment can serve several companies.

## 6. Kit, engine and filling: how it becomes a product

Three layers. Only the last names Heidi, a language or a country; the
repository's guard test (`lib/variety/leak.test.ts`) fails if a place, a
language name or a word of a taught language appears in the first two.

| Layer | Files | What it knows |
|---|---|---|
| Kit (`lib/kits/crm/`) | `segments.ts` (type profile, merging, headline figure), `analysis.ts` (reach, concentration, regions, size bands), `confirm.ts` (does a page belong to this organisation?), `people.ts` (people from a page, verbatim or dropped), `model.ts`, `columns.ts`, `importing.ts`, `market.ts`, `quick.ts`, `fetch-page.ts` | Organisations, contacts, pages. No product, no market |
| Engine (`lib/domain/growth/`) | `@bitbaum/adminkit/growth` (who to write to and call today, the phone guide and the customer's path; the guide's words: `lib/config/call-guide.ts`, the path's: `lib/config/customer-path.ts`), `writer.ts` (mail, new type: prompts come from a `Voice`, every answer checked), `ai.ts` (free model chain, web search, website and people finders; where to look comes from a `Market`), `segments.ts`, `accounts.ts` | How to sell one to one. No language, no country |
| Heidi's filling | `lib/config/segments.ts` (types, words, figures, lead sources, `PRODUCT_LINE`), `lib/config/sales-voice.ts` (`VOICE_DE`: prompts, greeting, sign-off, claim patterns, spelling, the script without a model; `MARKET`: country, search wording, domains, directories, common name words), `lib/config/growth.ts` (positioning, sequence, `unitFact`), `lib/domain/operator/sales.ts` (one organisation, best contact, brief), `lib/i18n/dictionaries/sales.ts` (the screens' words, German and English) | Heidi, Swiss Standard German, Switzerland |

Another project replaces the filling: its types with sourced figures, its
voice, its market, one sentence about its product. The screens, the engine
and the kit stay as they are.

## 7. Rules kept

- No figure without a page opened; unverified ones are marked.
- Mail is one to one, written and sent by the owner (BAKOM's line on mass
  mail, `b2b-strategy.md` §9). No bulk path.
- The canton's lists are "zum Eigengebrauch": the owner downloads and
  imports them; nothing fetches them automatically or ships them in the
  repository.
- Real names found on websites are not in the repository; tests use made-up
  names.

## 8. Open

- Who phones in German, and when.
- Whether quick add should also fetch a pasted website, or read pasted text
  only.
- Figures for Sprachschulen and for research partners.
- Import the canton's lists on the live site (owner, one time).
