# metricskit

The numbers an owner, a finance lead, a lender and an investor ask a software
product for, and the screens that show them, live in the package
`@bitbaum/adminkit` (source `packages/adminkit` in `bitbaum/kits`):

| Import | What |
|---|---|
| `@bitbaum/adminkit/metrics` | the engine: catalog, lenses, readout, ties, covenants, plan, benchmarks, feed, sheets. Pure functions. Its documentation is the package's `METRICS.md` |
| `@bitbaum/adminkit/metrics/react` | the screens: `MetricsBoard`, `Board`, `Pack`, `Definitions`, `PlanTable` and their parts. Server-rendered, inline styles on `--mk-*` variables |

A change to a figure or a screen is made in the package, released, and picked
up here by raising the version in `package.json`.

What stays in Heidi:

- the adapter from Heidi's tables to `Facts`: `lib/domain/owner/metrics-source.ts`;
- the words: `lib/i18n/dictionaries/metrics.ts` (statements and charts) and
  `metrics-board.ts` (the board);
- the colours: the `--mk-*` variables in `app/globals.css`, light and dark;
- the pages under `/manage/money/metrics`, `/manage/money/plan` and the feed
  at `GET /api/metrics/v1`;
- `pack.test.ts`, which runs ties, covenants and the feed on a sample
  business through the package, and `kit.test.ts`, which keeps this folder
  free of imports from the rest of the app.
