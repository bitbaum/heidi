/**
 * Where retold articles may come from, and under what licence. One list, and
 * the only place a source is let in (`docs/reading-sources.md` has what each
 * source's terms say, with the page and the date they were read).
 *
 * DEFAULT DENY. A source is used only when its terms clearly allow what the
 * ingest does: store the text it is given, retell it in simple sentences
 * (an adaptation), and show the retelling with attribution and a link. A
 * source whose terms reserve its rights, ask for written consent, or forbid
 * automated access is listed with an EMPTY allow-list, so the filter refuses
 * every item from it and the reason is written down here, not forgotten.
 *
 * THE LICENCE FILTER (`licenceDecision`) decides what is stored and shown:
 *
 *   unknown source                          refused
 *   item with no licence, or one not named  refused
 *   licence not on the source's allow-list  refused
 *   otherwise                               stored, retold, shown with attribution
 *
 * `republish` says whether the original text may be shown in full beside the
 * retelling. None does today: the retelling and a link to the original are
 * shown, never the original text.
 */

/** Licence identifiers, SPDX where there is one. */
export const LICENCES = {
  "CC-BY-SA-4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC-BY-2.5": "https://creativecommons.org/licenses/by/2.5/",
  "CC-BY-4.0": "https://creativecommons.org/licenses/by/4.0/",
} as const;
export type Licence = keyof typeof LICENCES;

/** How a licence is named in an attribution line. */
export const LICENCE_NAMES: Readonly<Record<Licence, string>> = { "CC-BY-SA-4.0": "CC BY-SA 4.0", "CC-BY-2.5": "CC BY 2.5", "CC-BY-4.0": "CC BY 4.0" };

export function isLicence(value: unknown): value is Licence {
  return typeof value === "string" && Object.hasOwn(LICENCES, value);
}

export type ReadingSource = {
  id: string;
  /** Shown in the attribution line. */
  name: string;
  /** The feed the ingest reads; null where nothing is read. */
  feed: string | null;
  /** The licence every item of the feed is under, as its terms state it; null where none is granted. */
  licence: Licence | null;
  /** The licences that may be stored and shown from this source. Empty: refused. */
  allow: readonly Licence[];
  /** Whether the original may be shown in full. */
  republish: boolean;
  /** The terms page read (or, where its address cannot be named in code, the line of `docs/reading-sources.md` that names it), and when. */
  terms: string;
  read: string;
  /** Why, in one line. */
  why: string;
};

export const READING_SOURCES: readonly ReadingSource[] = [
  {
    id: "wikipedia-de-featured",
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
    id: "srg-srf",
    name: "SRF / SRG",
    feed: null,
    licence: null,
    allow: [],
    republish: false,
    // The SRG-wide rights page, published on its international site (docs/reading-sources.md).
    terms: "docs/reading-sources.md#srg",
    read: "2026-12-06",
    why: "SRG content may not be modified, stored, copied or republished without its consent.",
  },
  {
    id: "swi",
    name: "SWI (SRG international service)",
    feed: null,
    licence: null,
    allow: [],
    republish: false,
    terms: "docs/reading-sources.md#swi",
    read: "2026-12-06",
    why: "All rights reserved, private use only; modification and copying need prior written consent.",
  },
  {
    id: "gutenberg",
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

export function sourceOf(id: string): ReadingSource | undefined {
  return READING_SOURCES.find((s) => s.id === id);
}

export type LicenceDecision = { store: true; licence: Licence; licenceUrl: string } | { store: false; reason: "unknown-source" | "no-licence" | "not-allowed" };

/** Whether an item from this source, under this licence, may be stored and shown. */
export function licenceDecision(sourceId: string, licence: unknown): LicenceDecision {
  const source = sourceOf(sourceId);
  if (!source) return { store: false, reason: "unknown-source" };
  if (!isLicence(licence)) return { store: false, reason: "no-licence" };
  if (!source.allow.includes(licence)) return { store: false, reason: "not-allowed" };
  return { store: true, licence, licenceUrl: LICENCES[licence] };
}

/** The sources the ingest reads: a feed, and a licence the source itself allows. */
export function readableSources(): ReadingSource[] {
  return READING_SOURCES.filter((s) => s.feed && s.licence && s.allow.includes(s.licence));
}
