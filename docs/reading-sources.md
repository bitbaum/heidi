# Reading sources: what may be retold

The articles the reading feed retells come only from sources whose terms
clearly allow it: storing the text, retelling it in simple sentences (an
adaptation), and showing the retelling with attribution and a link. The list
in code is `lib/domain/reading/sources.ts`; this page records what each
source's terms say, the page read and the date. **Default deny:** a source
whose terms are unclear, reserve all rights, ask for written consent or forbid
automated access is refused, and its allow-list in code is empty.

No source is republished in full: the page shows Heidi's retelling, the
article's title as a link to the original, a note that it was changed, and the
licence with its link.

All pages below were read on **2026-12-06**.

## Adopted

| Source (id) | Feed | Licence | Terms read | Finding |
|---|---|---|---|---|
| Wikipedia, Artikel des Tages (`wikipedia-de-featured`) | `https://de.wikipedia.org/w/api.php?action=featuredfeed&feed=featured&feedformat=rss` (checked: RSS 2.0, 7 items) | CC BY-SA 4.0 | <https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use> | Text is available under CC BY-SA 4.0 (and GFDL). Re-use and modification are allowed; a modified text must say it was modified, credit the source (a link to the page is accepted) and carry CC BY-SA 4.0 or later. The retelling page does all three. |
| Wikipedia, Was geschah am …? (`wikipedia-de-onthisday`) | `https://de.wikipedia.org/w/api.php?action=featuredfeed&feed=onthisday&feedformat=rss` (checked: RSS 2.0) | CC BY-SA 4.0 | same | As above. |
| Alemannic Wikipedia (already on the shelf, `lib/variety/packs/reading/gsw-zh-sourced.ts`) | none (harvested by hand, `scripts/reading-harvest.ts`) | CC BY-SA 4.0 | same | Shown verbatim with attribution, as before; not part of the ingest. The article footer could not be fetched on 2026-12-06 (HTTP 404 for the page tried), so the licence line rests on the Terms of Use above. |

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
| SRF / SRG (`srg-srf`) <a id="srg"></a> | <https://www.swissinfo.ch/eng/about-us/rights-to-content-and-liability/48761632> (SRG-wide text); SRF's own footer links <https://www.srgssr.ch/de/nutzungsbedingungen>, not read | «The contents may not be modified, transmitted, distributed, stored, copied or republished without the consent of SRG.» No open licence. **Note:** the existing on-request «Retell the news of the day» button (`/api/reading/write`, `NEWS_FEED`) sends an SRF headline and teaser to the model and shows the headline and link. That predates this page and was not changed here; it needs a decision (keep headline + link only, or switch the news button to an allowed source). |
| SWI swissinfo.ch (`swi`) <a id="swi"></a> | <https://www.swissinfo.ch/eng/about-us/terms-of-use/44141966> | «All rights reserved.» Private use only; distribution, modification and copying need prior written consent. |
| 20 Minuten, Tages-Anzeiger, NZZ | not found | No open licence found; their terms pages were not located. Not assumed free: not used. |
| Project Gutenberg (`gutenberg`) | <https://www.gutenberg.org/policy/robot_access.html>, <https://www.gutenberg.org/policy/terms_of_use.html> | «The Project Gutenberg website is intended for human users only.» Automated access leads to an IP block. Not used. |
| Wikisource (German) | <https://de.wikisource.org/wiki/Wikisource:Lizenzbestimmungen> (revision of 2009) | Public-domain texts may be used freely, other texts carry a free licence named on each text's page. No feed and a per-text licence: not ingested. A hand-picked public-domain text could be added the way the Alemannic Wikipedia passages were. |

## How a retold article is stored

`reading_articles` keeps title, link, source, licence, licence URL, the time
it was read and a SHA-256 of what was read (the same content is never stored
twice); `excerpt` is the source text the retelling is made from, kept because
CC BY-SA allows it, and never shown as the reading text.
`reading_retellings` caches one retelling per article and level.

The cron route `POST /api/cron/reading` (bearer `CRON_SECRET`) reads the feeds
on every call and stores what the licence filter lets through, with no model.
Retelling uses the free model chain and runs only up to
`READING_RETELL_PER_DAY` retellings a day (default 0: off, per the fleet rule
that background jobs do not spend the shared free AI pool unless the owner
turns it on; capped at 12).
