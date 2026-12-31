# Executive portal: handoff (updated 2026-12-18)

The executive portal lets one person run a whole company with AI. It covers:

- metrics for lenders, investors and funders;
- sales and marketing;
- presentations;
- the rest of the back office.

It will become its own product. It lives in Heidi on `main`
(`github.com/bitbaum/heidi`), under `/manage`, and is live at
heidi.orangecat.ch: live = main. There is no long-lived portal branch any
more; every change is a short branch, a pull request with auto-merge, and is
deleted when it lands.

## Read first

- `docs/product/executive-portal-research-2026-12-14.md`: what lenders,
  investors, founders, solo founders and foundations hate about reporting.
  Every finding is sourced. It ends with the ranked build list.
- `lib/kits/metrics/README.md`: how the metrics kit works, its rules and what
  is not built yet.

## The boundary (what makes extraction cheap later)

- Portal code lives under `lib/kits/<kit>/` and must never import Heidi app
  code. `lib/kits/metrics/kit.test.ts` enforces this for the metrics kit. Every
  new portal kit gets the same test.
- Heidi wires each kit in through thin pages under `app/[locale]/manage/...`
  and its own dictionaries in `lib/i18n/dictionaries/`.
- Kit words live in `.ts` files (`board-words.ts`, `pack-words.ts`) because
  `node --test` cannot import `.tsx`. German versions are in
  `lib/i18n/dictionaries/metrics-board.ts`.
- **The metrics engine is packaged** (owner, relayed 2026-12-17: "packaging it
  sooner is better than packaging it later"). `@bitbaum/adminkit/metrics`
  (`packages/adminkit` in `bitbaum/kits`, kits#41; on npm from 0.2.1, buildable by Next from 0.2.2) holds
  the engine and its tests, and Heidi imports it from there. Since 0.4.0 the
  screens are packaged too (`@bitbaum/adminkit/metrics/react`); Heidi's
  adapter, words and `--mk-*` colours stay here. One rename: `planEconomics`
  returns `EconomicsFigure` (Heidi's `PlanFigure` collided with the plan's).
- **Spending safety is packaged** (`@bitbaum/adminkit/spend`, 0.4.0): the
  verdicts, what payers fund, the alarm and its Inbox items. Heidi keeps only
  its list of ways to spend (`HEIDI_SPEND_PATHS` in
  `lib/domain/admin/spend-safety.ts`) and its page. The package's
  `SpendSafety` screen (0.5.0) is what a second product uses; Solon is the
  first.
- Other kits (`crm`, `sheets`, `forms`, `deadlines`, `foundation`, `bank`) move
  the same way when a second app needs them, or sooner.
- Evig: don't move anything yet. First compare Evig's admin
  (`bitbaum/evig`, live at evig.orangecat.ch, 30+ sections including people
  and workshops) with the portal. Sort each part into: shared, Evig-only, or
  drop. HR is a likely shared module.

## What is built (metrics kit, `lib/kits/metrics/`)

The data flows one way: facts → `compute.ts` (`computeReport`) →
`readout.ts`. Every figure gets one of four statuses: measured, few, refused or
not connected. Figures that can't be tracked are refused, never guessed.

| Piece | Files | What it does |
|---|---|---|
| Catalog | `catalog.ts` | Every figure's definition. `DEPARTURES` lists where we differ from common usage. Definitions are versioned (`DEFINITIONS_VERSION`, `DEFINITION_CHANGES`). |
| Lenses | `lenses.ts` | Which figures each reader sees: operate, seed, seriesA, growth, lender, grantor, everything. |
| Board | `board.tsx`, `view.tsx` | The owner's screen: `/manage/money/metrics`. |
| Benchmarks | `benchmarks.ts` | 68 published benchmarks for 37 figures, each with source, date, sample and fit (same, close or differs). Marks are only the source's own thresholds, never money, and never shown on a "differs" entry. |
| Costs | `costs.ts` | The costs form: `/manage/money/costs`. |
| Explain | `explain.ts` | "Explain this month". |
| Covenants | `covenants.ts` | minCash, minRunwayMonths and minMrr tests, with the working shown. A test that can't run is listed with the reason. |
| Ties | `ties.ts` | Checks before sending: recomputes figures from the statements and compares them. Covers ARR = 12×MRR, each month's MRR bridge and carry, P&L lines, cost totals, and runway. |
| Pack | `pack.tsx`, `pack-words.ts` | One printable pack per reader: `/manage/money/metrics/pack`. Order: ties, headline, covenants (for the lender view), statements, definitions. |
| Definitions page | uses `Definitions` from `pack.tsx` | `/manage/money/metrics/definitions` |
| Feed (API) | `feed.ts`, `app/api/metrics/v1/route.ts` | JSON for banks and investors. Carries figures, benchmarks, departures, definitions, ties, and covenants (lender lenses only). |
| Investor update text | `export.ts` | `investorUpdate`: a fixed-wording markdown update built only from the report's figures. A starting point for item 5. |

Tests sit next to the code (`*.test.ts`), plus the house tests below.

## What else is built (2026-12-16 to 2026-12-17, all live)

| What | Where | Code |
|---|---|---|
| AI costs: today against the teaser ceiling, cost per sign-up and per payer, use by feature, every allowance with its setting | `/manage/money/ai` | `lib/domain/admin/ai-costs.ts` (#549) |
| How often the first model answered, by feature, plan and model (a lower bound) | `/manage/money/ai` | `lib/domain/owner/product-metrics.ts`, `fallbackReport` (#556) |
| Spending safety: can anything cost money today, what payers fund, and what is left before people can pay | `/manage/money/safety` | `lib/domain/admin/spend-safety.ts` (#550, #551) |
| The Overview raises a path that can cost money, and model cost past what payers fund | `/manage` | `spendAlarm`, the `spending` provider in `lib/domain/operator/provide.ts` (#554) |
| Ask a question: the figure, its chart and formula; words first, a free model only to pick among ids, never for the number | `/manage/money/metrics` | `askMetric` of `@bitbaum/adminkit/metrics`, `lib/domain/owner/ask.ts` (#553) |
| The funnel from the first warm-up to paid, per course, beside the 30 days before (counts of events, not people) | `/manage/money/funnel` | `funnelReport` (#556) |
| Sign-ups are accounts made; activity is a saved message or a day on `activity_days` | the metrics board | `lib/domain/owner/metrics-source.ts` (#552, #556) |
| Sales workbench: market, segments, call list, replies | `/manage/growth` | `docs/product/sales-workbench-2026-12-17.md` |

The three product tables the funnel, the fallback rate and activity read are
described in `docs/engineering/product-metrics.md`; the product writes them,
the portal only reads them.

## Build list (from the research doc)

Done:

1. Definitions sheet.
2. Pack per reader, with covenant workings for lenders.
3. Ties-out check.

Also done (merged):

- Rest of item 2 and item 9: a reporting duty per loan, owner-entered
  deadlines (each with an optional source), one calendar with a "sent on"
  log: `lib/kits/deadlines`, `/manage/money/deadlines`, "Due next" on the
  overview. No legal presets: none was read from a source.
4. Plan against actual: `plan.ts`, `/manage/money/plan`, in the pack.
5. One-step monthly update, insider and outsider: `update.ts`,
   `/manage/money/update`. Free models only, asked only on the owner's press,
   the token ceiling shown first, every number checked; one mail per
   address, only when the owner presses send. No timer.
6. Excel/CSV export of the statements: `sheet.ts`, `zip.ts`,
   `/manage/money/metrics/export`.
7. Foundation final report in the Göhner form: `lib/kits/foundation`
   (`goehner.ts` quotes the leaflet with its URL), `/manage/money/foundation`;
   due six months after the project end, in the calendar. Hirnli can reuse
   the kit: it imports nothing from Heidi.
8. A customer counted once across payment methods: `identity.ts`,
   `/manage/money/customers`.

## House rules

- **Nothing made up.** Every fact comes from a page you actually opened; mark
  anything unverified. Figures come only from the deterministic kit; AI writes
  drafts, never numbers.
- **No timers that spend money.** Nothing scheduled or in the background that
  calls a model. Everything runs on demand, and the cost is shown first.
- **The free tier never costs the owner.** It uses free models only. Don't add
  Gemini back to the free chain.
- **Checks before a push**: the focused tests of what changed, `tsc`, and
  eslint on the changed files; CI runs the full suite on the pull request
  (owner, 2026-12-16: no 25-minute verify per push). Don't edit files that
  tests import while a full verify runs: that once caused a false failure.
- **House tests to know:**
  - `lib/variety/leak.test.ts` bans place and language words outside the
    packs. It has an EXEMPT list; any entry needs a reason.
  - `dates.test.ts` allows `Intl.DateTimeFormat` only in `dates.ts`.
  - ESLint flags functions named `use*`.
- **Finished work ships.** A pull request with auto-merge (squash); it goes
  live by itself once the checks pass. Every branch ends merged or deleted
  the same day. `account / lifecycle` (the shared fleet account workflow)
  fails now and then on `fetch failed` / `ECONNRESET`; it is not required.
  Never send the owner to GitHub settings.
- **Exact steps for the owner.** Anything the owner must do comes with exact
  links and copy-paste commands.

## Open questions for the owner

- **Product name.** The portal needs one. Use the naming skill, which checks
  that the .com and .ch domains are free.
- **Loki.** Should Heidi ask Loki to make calls with the owner's stored keys?
  Unanswered. Don't dispatch it without a yes.
- **Owner to-dos.** Set `HEIDI_USD_CHF`, set `HEIDI_METER_USD_PER_M`, and
  record vendor limits. The adminkit npm trust is done (2026-12-18).
- **Payment-provider fees.** Read them automatically: not built.
- **The article.** Where to publish it: not decided.
