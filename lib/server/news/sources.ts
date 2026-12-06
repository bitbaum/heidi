import { LICENCES, isLicence, type Licence } from "./licences.ts";

/**
 * Where stories may come from, and what may be done with each: one list, and
 * the only place a source is let in. What each source's terms say, with the
 * page and the date they were read, is in the app's sources page (for Heidi,
 * `docs/reading-sources.md`).
 *
 * DEFAULT DENY. Three classes (`use`):
 *
 *   verbatim          the source's own text may be stored and shown, under a
 *                     licence on its allow-list (Wikipedia, CC BY-SA). A
 *                     licence that is missing, unknown or not allowed:
 *                     refused (`licenceDecision`).
 *   retell-own-words  only the headline and teaser are read, as the TOPIC.
 *                     The app writes its own short text about it and names
 *                     and links the outlet. Nothing of the outlet's text is
 *                     shown or republished, and a retelling that copies its
 *                     wording is refused (`copiesSource`). An owner's
 *                     decision (2026-12-06), not a licence: `allow` stays
 *                     empty, so verbatim use is still refused.
 *   none              nothing is read. Listed so the reason is not forgotten.
 *
 * `republish` says whether the original may be shown in full. None may today.
 */
export type SourceUse = "verbatim" | "retell-own-words" | "none";

export type NewsSource = {
  id: string;
  use: SourceUse;
  /** What the feed is about, in the app's own words for topics (Heidi: an interest id), so a day's batch has variety. */
  topic?: string;
  /** Shown in the attribution line. */
  name: string;
  /** The feed read; null where nothing is read. */
  feed: string | null;
  /** The licence every item of the feed is under, as its terms state it; null where none is granted. */
  licence: Licence | null;
  /** The licences under which this source's own text may be stored and shown. Empty: never verbatim. */
  allow: readonly Licence[];
  /** Whether the original may be shown in full. */
  republish: boolean;
  /** The terms page read (or the line of the app's sources page that names it), and when. */
  terms: string;
  read: string;
  /** Why, in one line. */
  why: string;
};

export const NEWS_SOURCES: readonly NewsSource[] = [
  {
    id: "wikipedia-de-featured",
    use: "verbatim",
    name: "Wikipedia (Artikel des Tages)",
    feed: "https://de.wikipedia.org/w/api.php?action=featuredfeed&feed=featured&feedformat=rss",
    licence: "CC-BY-SA-4.0",
    allow: ["CC-BY-SA-4.0"],
    republish: false,
    terms: "https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use",
    read: "2026-12-06",
    why: "Text under CC BY-SA 4.0: adaptation allowed with attribution, a link, a modification notice and the same licence.",
  },
  {
    id: "wikipedia-de-onthisday",
    use: "verbatim",
    name: "Wikipedia (Was geschah am …?)",
    feed: "https://de.wikipedia.org/w/api.php?action=featuredfeed&feed=onthisday&feedformat=rss",
    licence: "CC-BY-SA-4.0",
    allow: ["CC-BY-SA-4.0"],
    republish: false,
    terms: "https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use",
    read: "2026-12-06",
    why: "Text under CC BY-SA 4.0, as above.",
  },
  {
    id: "wikinews-de",
    use: "verbatim",
    name: "Wikinews",
    feed: null,
    licence: "CC-BY-2.5",
    allow: ["CC-BY-2.5"],
    republish: false,
    terms: "https://de.wikinews.org/wiki/Wikinews:Lizenzbestimmungen",
    read: "2026-12-06",
    why: "CC BY 2.5 allows adaptation with attribution, but the project was closed on 2026-05-04 and its new-pages feed is empty: nothing to read.",
  },
  {
    id: "admin-ch",
    use: "none",
    name: "Bundesverwaltung (admin.ch)",
    feed: null,
    licence: null,
    allow: [],
    republish: false,
    terms: "https://www.admin.ch/gov/de/start/rechtliches.html",
    read: "2026-12-06",
    why: "Any reproduction needs the prior written consent of the rights holder.",
  },
  {
    id: "stadt-zuerich",
    use: "none",
    name: "stadt-zuerich.ch",
    feed: null,
    licence: null,
    allow: [],
    republish: false,
    terms: "https://www.stadt-zuerich.ch/de/service/rechtliche-hinweise.html",
    read: "2026-12-06",
    why: "Web texts for own use only; any further use needs consent. Its open-data licence covers datasets, not news.",
  },
  {
    id: "srf-news",
    name: "SRF News",
    feed: "https://www.srf.ch/news/bnf/rss/1646",
    topic: "politics",
    terms: "docs/reading-sources.md#srg",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "srf-sport",
    name: "SRF Sport",
    feed: "https://www.srf.ch/sport/bnf/rss/718",
    topic: "sport",
    terms: "docs/reading-sources.md#srg",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "srf-kultur",
    name: "SRF Kultur",
    feed: "https://www.srf.ch/kultur/bnf/rss/454",
    topic: "culture",
    terms: "docs/reading-sources.md#srg",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "20min",
    name: "20 Minuten",
    feed: "https://partner-feeds.20min.ch/rss/20minuten",
    topic: "everyday",
    terms: "docs/reading-sources.md#20min",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "nzz-local",
    name: "NZZ",
    feed: "https://www.nzz.ch/zuerich.rss",
    topic: "everyday",
    terms: "docs/reading-sources.md#nzz",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "nzz-feuilleton",
    name: "NZZ Feuilleton",
    feed: "https://www.nzz.ch/feuilleton.rss",
    topic: "culture",
    terms: "docs/reading-sources.md#nzz",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "tagi-local",
    name: "Tages-Anzeiger",
    feed: "https://www.tagesanzeiger.ch/zuerich/rss.html",
    topic: "everyday",
    terms: "docs/reading-sources.md#tagi",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "tagi-sport",
    name: "Tages-Anzeiger Sport",
    feed: "https://www.tagesanzeiger.ch/sport/rss.html",
    topic: "sport",
    terms: "docs/reading-sources.md#tagi",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "watson-fun",
    name: "watson",
    feed: "https://www.watson.ch/api/2.0/rss/index.xml?tag=Spass",
    topic: "comedy",
    terms: "docs/reading-sources.md#watson",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "watson-food",
    name: "watson",
    feed: "https://www.watson.ch/api/2.0/rss/index.xml?tag=Food",
    topic: "food",
    terms: "docs/reading-sources.md#watson",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Headline and teaser as the topic only; own words, the outlet named and linked. No verbatim text.",
  },
  {
    id: "swi",
    name: "SWI (SRG international service)",
    feed: null,
    terms: "docs/reading-sources.md#swi",
    use: "retell-own-words",
    licence: null,
    allow: [],
    republish: false,
    read: "2026-12-06",
    why: "Would be retold in own words like the others, but no working feed was found (404/410).",
  },
  {
    id: "gutenberg",
    use: "none",
    name: "Project Gutenberg",
    feed: null,
    licence: null,
    allow: [],
    republish: false,
    terms: "https://www.gutenberg.org/policy/robot_access.html",
    read: "2026-12-06",
    why: "«The Project Gutenberg website is intended for human users only.» Automated access is blocked.",
  },
];

export type LicenceDecision = { store: true; licence: Licence; licenceUrl: string } | { store: false; reason: "unknown-source" | "no-licence" | "not-allowed" };

export type RetellDecision =
  | { retell: true; mode: "licence"; licence: Licence; licenceUrl: string }
  | { retell: true; mode: "own-words" }
  | { retell: false; reason: "unknown-source" | "no-licence" | "not-allowed" | "not-used" };

export type Registry = {
  sources: readonly NewsSource[];
  sourceOf(id: string): NewsSource | undefined;
  /** Whether this source's own text, under this licence, may be stored and shown (verbatim). */
  licenceDecision(sourceId: string, licence: unknown): LicenceDecision;
  /** Whether items of this source may be retold: under its licence, or in own words from headline and teaser. */
  retellDecision(sourceId: string, licence: unknown): RetellDecision;
  /** Whether the original may be shown in full: verbatim class, an allowed licence, and `republish`. Never for own words. */
  republishAllowed(sourceId: string, licence: unknown): boolean;
  /** The sources a run reads: a feed, and a retell decision that lets it through. */
  readable(): NewsSource[];
};

/** The rules over a list of sources. An app may bring its own list; `NEWS` is this one. */
export function createRegistry(sources: readonly NewsSource[]): Registry {
  const sourceOf = (id: string) => sources.find((s) => s.id === id);
  const licenceDecision = (sourceId: string, licence: unknown): LicenceDecision => {
    const source = sourceOf(sourceId);
    if (!source) return { store: false, reason: "unknown-source" };
    if (!isLicence(licence)) return { store: false, reason: "no-licence" };
    if (!source.allow.includes(licence)) return { store: false, reason: "not-allowed" };
    return { store: true, licence, licenceUrl: LICENCES[licence] };
  };
  const retellDecision = (sourceId: string, licence: unknown): RetellDecision => {
    const source = sourceOf(sourceId);
    if (!source) return { retell: false, reason: "unknown-source" };
    if (source.use === "retell-own-words") return { retell: true, mode: "own-words" };
    if (source.use === "none") return { retell: false, reason: "not-used" };
    const verbatim = licenceDecision(sourceId, licence);
    return verbatim.store ? { retell: true, mode: "licence", licence: verbatim.licence, licenceUrl: verbatim.licenceUrl } : { retell: false, reason: verbatim.reason };
  };
  return {
    sources,
    sourceOf,
    licenceDecision,
    retellDecision,
    republishAllowed: (sourceId, licence) => {
      const source = sourceOf(sourceId);
      return Boolean(source && source.use === "verbatim" && source.republish && licenceDecision(sourceId, licence).store);
    },
    readable: () => sources.filter((s) => s.feed && retellDecision(s.id, s.licence).retell),
  };
}

export const NEWS: Registry = createRegistry(NEWS_SOURCES);
