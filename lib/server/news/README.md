# lib/server/news: news ingest plumbing

Reads news feeds, applies each source's rules, stores every story once, and runs one small daily batch that tells stories through a model while the shared free pool allows. The app supplies the storage and the telling; this folder supplies the order, the rules and the limits.

It imports nothing but its own files and `node:` built-ins, so it can later move into a kit without changes. `news.test.ts` checks that.

## Interface (`index.ts`)

| Export | What it is |
|---|---|
| `NewsSource`, `SourceUse` | One source: `id`, `name`, `feed`, `use`, `licence`, `allow`, `republish`, `terms`, `read`, `why`, and an optional `topic` (a string in the app's own topic words). |
| `NEWS_SOURCES`, `NEWS` | The source list, and its rules bound as a `Registry`. |
| `createRegistry(sources)` | The same rules over another list. Returns `{ sources, sourceOf, licenceDecision, retellDecision, republishAllowed, readable }`. |
| `parseFeed(xml, source, registry, now)` | The newest `ITEMS_PER_FEED` items of an RSS or Atom feed, as `Candidate`s: id, source, title, link, licence, licence URL, retrieved-at, content hash and excerpt. Deterministic. |
| `fetchFeed(url, fetchImpl?, timeoutMs?)` | A feed's text or `null`. The app passes its own fetch (Heidi passes its public-address-only fetch). |
| `runNews({ registry, sources?, fetchText, store, teller, perDay, poolLow?, levelsPerStory?, now })` | One run (below). Returns `{ read, stored, refused, retold, gated, failed, skipped? }`. |
| `NewsStore<A, L>` | Implemented by the app: `hasHash`, `saveArticle`, `unretold(limit)` (stories lacking a level, newest first, easiest level first), and optionally `retoldSince(since)`. |
| `Teller<A, L>` | Implemented by the app: `tell(article, level)` returns `{ lines, save }`, or `null` when the app's own checks refuse the text. It throws when the model call fails. |
| `perDay(raw, { fallback, cap })` | The day's batch from an env value: unset gives the fallback, `0` turns it off, and it never exceeds the cap. |
| `poolLow(readings)`, `POOL_FLOOR` | True when a vendor's day counter is at half or less, or any counter is empty. Pass it the readings that `@bitbaum/ai-kit`'s `onQuota` reports. |
| `copiesSource(lines, source)`, `COPY_RUN` | True when any 6 words in a row of the outlet's headline and teaser appear again in one line. |
| `varied(items)` | Orders a batch one story per source in turn. |
| `LICENCES`, `LICENCE_NAMES`, `isLicence` | Licence ids, their pages, and how attribution lines name them. |

## Source classes (`use`)

- **`verbatim`**: the source's own text may be stored and shown under a licence on its `allow` list (Wikipedia, CC BY-SA 4.0). A licence that is missing, unknown or not on the list is refused.
- **`retell-own-words`**: only the headline and teaser are read, as the topic (`TEASER_CHARS`). The app writes its own short text about it and names and links the outlet. `allow` stays empty, so verbatim use and full-text republication are still refused. A telling that copies the outlet's wording is dropped (`copiesSource`). This class rests on the owner's decision of 2026-12-06, not on a licence.
- **`none`**: nothing is read. The source stays listed so the reason is not forgotten.

Default deny: an unknown source is refused.

## What one run does

1. Reads each readable feed and stores every new candidate once, deduplicated by content hash. No model is called in this step.
2. If there is a teller and `perDay > 0`: computes the budget as `perDay` minus `retoldSince(UTC midnight)`, and takes up to 40 unretold stories in `varied` order. It tells every story at its first missing level before any story gets a second (at most `levelsPerStory`).
3. Before each telling it checks `poolLow()` and stops if true. The first telling that throws stops the run. An own-words telling that copies the outlet is counted as gated and not saved.

## What stays in the app

The prompt, the levels, the questions, the gate and the pages. For Heidi, the Züridütsch teller is `lib/domain/reading/ingest.ts`, the Postgres `NewsStore` is `lib/domain/reading/article-store.ts` (it uses the app's schema), the cron route is `app/api/cron/reading/route.ts`, and the terms of every source are in `docs/reading-sources.md`.
