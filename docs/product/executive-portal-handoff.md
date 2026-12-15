# Executive portal: handoff (2026-12-14)

The executive portal lets one person run a whole company with AI. It covers:

- metrics for lenders, investors and funders;
- sales and marketing;
- presentations;
- the rest of the back office.

It will become its own product. For now it lives in Heidi, on branch
`claude/multilang-and-marketing` of `github.com/bitbaum/heidi`.

To get the branch in a checkout that doesn't have it:

```
git fetch origin claude/multilang-and-marketing
git switch claude/multilang-and-marketing
```

If `origin` points at the git.orangecat.ch mirror, the mirror may lag GitHub.
Check that `git log -1` shows this file.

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
- When to extract: when a second app uses a kit. The first likely case is the
  foundation report for Hirnli (build item 7). Then lift `lib/kits/metrics`
  into its own package or repo.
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

## Build list (from the research doc)

Done:

1. Definitions sheet.
2. Pack per reader, with covenant workings for lenders.
3. Ties-out check.

Done on branch `claude/heidi-admin-portal-4-9` (one combined PR):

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
- **Full verify before every push.** `pnpm -s verify` takes about 25 minutes,
  so run it in the background with a log. Don't edit files that tests import
  while it runs: that once caused a false failure.
- **House tests to know:**
  - `lib/variety/leak.test.ts` bans place and language words outside the
    packs. It has an EXEMPT list; any entry needs a reason.
  - `dates.test.ts` allows `Intl.DateTimeFormat` only in `dates.ts`.
  - ESLint flags functions named `use*`.
- **No PR unless the owner asks.** Merging goes through the forge merge
  bridge. Never send the owner to GitHub settings: the bitbaum org is flagged.
- **Exact steps for the owner.** Anything the owner must do comes with exact
  links and copy-paste commands.

## Open questions for the owner

- **Product name.** The portal needs one. Use the naming skill, which checks
  that the .com and .ch domains are free.
- **Loki.** Should Heidi ask Loki to make calls with the owner's stored keys?
  Unanswered. Don't dispatch it without a yes.
- **Owner to-dos.** Set `HEIDI_USD_CHF`, set `HEIDI_METER_USD_PER_M`, and
  record vendor limits.
- **Payment-provider fees.** Read them automatically: not built.
- **The article.** Where to publish it: not decided.
