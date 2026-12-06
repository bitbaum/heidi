/** The news ingest plumbing. Interface: README.md in this folder. No imports from app code. */
export { LICENCES, LICENCE_NAMES, isLicence, type Licence } from "./licences.ts";
export { NEWS, NEWS_SOURCES, createRegistry, type NewsSource, type Registry, type SourceUse, type LicenceDecision, type RetellDecision } from "./sources.ts";
export { parseFeed, fetchFeed, plainText, decodeEntities, contentHash, EXCERPT_CHARS, TEASER_CHARS, ITEMS_PER_FEED, type Candidate } from "./feed.ts";
export { copiesSource, varied, perDay, poolLow, COPY_RUN, POOL_FLOOR, type QuotaLike } from "./rules.ts";
export { runNews, LOOK_AT, type NewsStore, type Teller, type RunReport } from "./runner.ts";
