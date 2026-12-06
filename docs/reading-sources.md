# Reading sources: what may be retold

The list in code is `lib/server/news/sources.ts` (the news plumbing; its
interface is in `lib/server/news/README.md`). This page records what each
source's terms say, the page read and the date, and in which class each
source is. **Default deny:** an unknown source is refused.

Three classes (`use` in code):

- **verbatim**: the source's own text may be stored and shown, under a
  licence on its allow-list. Only Wikipedia (CC BY-SA 4.0). The page shows
  Heidi's retelling, the article as a link, a note that it was changed, and
  the licence with its link.
- **retell-own-words**: the owner's decision of 2026-12-06. For the outlets
  below only the headline and the teaser (at most 300 characters) are read,
  as the **topic**. Heidi writes her own short story about it in Zurich German
  (5 to 8 sentences, at the learner's level), and the page names the outlet
  and links the original. No sentence of the outlet is shown or stored as
  reading text, the full original is never fetched or republished, and a
  retelling that repeats six words in a row of the headline or teaser is
  thrown away (`copiesSource`). This class is **not** a licence: these
  sources' allow-lists stay empty, so verbatim use and full-text
  republication are still refused, and the terms found below still apply to
  anything beyond a topic.
- **none**: nothing is read.

No source is republished in full.

All pages below were read on **2026-12-06**.

## Adopted

| Source (id) | Feed | Licence | Terms read | Finding |
|---|---|---|---|---|
| Wikipedia, Artikel des Tages (`wikipedia-de-featured`) | `https://de.wikipedia.org/w/api.php?action=featuredfeed&feed=featured&feedformat=rss` (checked: RSS 2.0, 7 items) | CC BY-SA 4.0 | <https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use> | Text is available under CC BY-SA 4.0 (and GFDL). Re-use and modification are allowed; a modified text must say it was modified, credit the source (a link to the page is accepted) and carry CC BY-SA 4.0 or later. The retelling page does all three. |
| Wikipedia, Was geschah am …? (`wikipedia-de-onthisday`) | `https://de.wikipedia.org/w/api.php?action=featuredfeed&feed=onthisday&feedformat=rss` (checked: RSS 2.0) | CC BY-SA 4.0 | same | As above. |
| Alemannic Wikipedia (already on the shelf, `lib/variety/packs/reading/gsw-zh-sourced.ts`) | none (harvested by hand, `scripts/reading-harvest.ts`) | CC BY-SA 4.0 | same | Shown verbatim with attribution, as before; not part of the ingest. The article footer could not be fetched on 2026-12-06 (HTTP 404 for the page tried), so the licence line rests on the Terms of Use above. |

## Retold in own words (`retell-own-words`)

Feeds checked on 2026-12-06 (HTTP 200, items present). The terms lines are
the ones found when the sources were first judged; they are why these stay
out of the verbatim class.

| Source (id) | Feed | Topic | Terms found |
|---|---|---|---|
| SRF News (`srf-news`) <a id="srg"></a> | `https://www.srf.ch/news/bnf/rss/1646` | politics | SRG-wide text, <https://www.swissinfo.ch/eng/about-us/rights-to-content-and-liability/48761632>: «The contents may not be modified, transmitted, distributed, stored, copied or republished without the consent of SRG.» |
| SRF Sport (`srf-sport`) | `https://www.srf.ch/sport/bnf/rss/718` | sport | as SRF News |
| SRF Kultur (`srf-kultur`) | `https://www.srf.ch/kultur/bnf/rss/454` | culture | as SRF News |
| 20 Minuten (`20min`) <a id="20min"></a> | `https://partner-feeds.20min.ch/rss/20minuten` | everyday | No open licence found; terms page not located. |
| NZZ, city (`nzz-local`) <a id="nzz"></a> | `https://www.nzz.ch/zuerich.rss` | everyday | No open licence found; terms page not located. |
| NZZ Feuilleton (`nzz-feuilleton`) | `https://www.nzz.ch/feuilleton.rss` | culture | as NZZ |
| Tages-Anzeiger, city (`tagi-local`) <a id="tagi"></a> | `https://www.tagesanzeiger.ch/zuerich/rss.html` | everyday | No open licence found; terms page not located. |
| Tages-Anzeiger Sport (`tagi-sport`) | `https://www.tagesanzeiger.ch/sport/rss.html` | sport | as Tages-Anzeiger |
| watson, fun (`watson-fun`) <a id="watson"></a> | `https://www.watson.ch/api/2.0/rss/index.xml?tag=Spass` (Atom; the entry carries the whole article, of which only the lead is read) | comedy | No open licence found; terms page not read. |
| watson, food (`watson-food`) | `https://www.watson.ch/api/2.0/rss/index.xml?tag=Food` | food | as watson |
| SWI swissinfo.ch (`swi`) <a id="swi"></a> | none working: `https://www.swissinfo.ch/ger/rss/alle-news` 404, `https://www.swissinfo.ch/ger/rss` 410 | | <https://www.swissinfo.ch/eng/about-us/terms-of-use/44141966>: «All rights reserved.» In the class, but nothing is read until a feed is found. |

The existing «Retell the news of the day» button (`/api/reading/write`,
`NEWS_FEED`, one SRF headline and teaser, on request) works as before.

## Allowed but not read

| Source (id) | Licence | Terms read | Finding |
|---|---|---|---|
| Wikinews, German (`wikinews-de`) | CC BY 2.5 | <https://de.wikinews.org/wiki/Wikinews:Lizenzbestimmungen> | «Die Texte stehen (mit Ausnahme der vor dem 25. September 2005 geschriebenen Artikel) unter der CC-BY-Lizenz 2.5.» Adaptations and commercial use are allowed; the author or «de.wikinews.org» must be named. But Wikinews was closed and made read-only on 2026-05-04, and its new-pages Atom feed returns no entries, so there is nothing new to read. English Wikinews is closed too (text after 2024-12-16 is CC BY 4.0; older text was not verified). |

## Refused

| Source (id) | Terms read | Finding |
|---|---|---|
| Federal administration, admin.ch press releases (`admin-ch`) | <https://www.admin.ch/gov/de/start/rechtliches.html>, <https://www.admin.ch/gov/en/start/terms-and-conditions.html> | «Für die Reproduktion jeglicher Elemente ist die schriftliche Zustimmung der Urheberrechtsträger im Voraus einzuholen.» No open licence for texts. The press-release feed exists (`https://www.newsd.admin.ch/newsd/feeds/rss?lang=de&org-nr=1&offer-nr=`) and carries no licence. Refused until written permission. |
| City of Zurich, stadt-zuerich.ch news (`stadt-zuerich`) | <https://www.stadt-zuerich.ch/de/service/rechtliche-hinweise.html> (version 2.2.5, 31 March 2026) | Web content may only be viewed, downloaded and printed for own use; «Jede weitere Verwendung … ist nur mit Einverständnis der Rechtsinhabenden gestattet.» The open-data portal (<https://data.stadt-zuerich.ch>) allows free re-use of **datasets**, not news texts; no licence identifier was stated on the page read. |
| opendata.swiss | <https://opendata.swiss/de/terms-of-use> | Could not be read (HTTP 403). Its terms are per dataset; no news texts. Not used. |
| Project Gutenberg (`gutenberg`) | <https://www.gutenberg.org/policy/robot_access.html>, <https://www.gutenberg.org/policy/terms_of_use.html> | «The Project Gutenberg website is intended for human users only.» Automated access leads to an IP block. Not used. |
| Wikisource (German) | <https://de.wikisource.org/wiki/Wikisource:Lizenzbestimmungen> (revision of 2009) | Public-domain texts may be used freely, other texts carry a free licence named on each text's page. No feed and a per-text licence: not ingested. A hand-picked public-domain text could be added the way the Alemannic Wikipedia passages were. |

## How a retold article is stored

`reading_articles` keeps title, link, source, licence (or
`retell-own-words`), licence URL (for own words: the outlet's article), the
time it was read and a SHA-256 of what was read, so the same story is never
stored twice. `excerpt` is what the retelling is made from: for Wikipedia, the
source text (CC BY-SA allows it); for an outlet, its teaser and nothing more.
It is never shown as the reading text.
`reading_retellings` caches one retelling per article and level, with the
3 to 5 questions the model wrote in the same call (`questions`, migration
`0040_reading_questions`). Everybody reads the same cached retellings: nothing
is generated per reader.

The cron route `POST /api/cron/reading` (bearer `CRON_SECRET`, once a day)
reads the feeds and stores new stories with no model, then tells **one daily
batch**: `READING_RETELL_PER_DAY` retellings (default 6, `0` turns it off,
at most 12), at two levels per story (easy first for every story), one
source after the other for variety. Free model chain only. It stops as soon
as a vendor's own counter shows the day's free allowance at half or less, or
any counter empty (`poolLow`, the fleet rule that the free pool is for people
first), and at the first refused call.
