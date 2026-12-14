Last verified: 2026-12-14

# Who works on Swiss German and Liechtenstein dialects, and on what terms

Research pass of 2026-12-14 (an agent opened every page cited unless marked
UNVERIFIED; nobody was contacted). Asked by the owner: which groups, data
and routes could make Heidi deeper and correct, in Switzerland as well as
Liechtenstein. Companion to `liechtenstein-german-2026-12-14.md` §7–8.

## Findings that change Heidi's sourcing

1. **SDS data on dialektkarten.ch is not openly licensed.** The viewer credits
   "Sprachatlas der deutschen Schweiz, © Francke-Verlag Bern, 1962-1997"; the
   SADS "Universität Zürich, 2000-2019"; digitisation Yves Scherrer, Sandra
   Kellerhals, Roy Weiss (https://dialektkarten.ch/dmviewer/swg/index.en.html).
   No licence on the site. Heidi ships this geojson (word atlas, dialect pages,
   Wortschatz dialect pages): **written permission is needed** (already flagged in
   `docs/product/dialects-and-scale-2026-12.md`: "Ask sprachatlas.ch / UZH
   before shipping data").
2. **Dialäktatlas (Bern, 2024) is CC BY-NC-ND**: "This work is licensed under a
   creative commons license CC BY-NC-ND" (https://www.dialektatlas.ch); PDFs at
   /downloads. Citable; maps and audio not reusable without permission.
3. **Idiotikon**: a JSON endpoint `https://digital.idiotikon.ch/api/lemmata?query=…`
   (found in the site's own JavaScript, undocumented), footer "Copyright ©",
   no licence; contact named in CLARIN.SI: Tobias Roth. Treat as all rights
   reserved.

## Groups and people

- **Adrian Leemann, Uni Bern**: SDATS (SNSF 2019–24, 1.6M CHF, >1000 speakers),
  "Sequels of Sounds" (SNSF 2025–29), an SNSF Agora outreach grant 2026–28;
  Dialäktatlas (500+ maps, 166 phenomena), contact kontakt@dialektatlas.ch.
  Shares data per paper via OSF.
- **Kevin Negele (Uni Bern), Liechtensteiner Dialektatlas**: SRF: "Er befragt
  112 Personen in 14 Liechtensteiner Dörfern… und will daraus einen
  Dialektatlas erstellen"; guest lecture Uni Basel 24 Nov 2026. UNVERIFIED
  (search snippets): co-authors Alessia Wüst, Stefan Leins; 120 phenomena;
  published by the Historischer Verein; launch 18 Dec 2026; "open-access
  edition under CC BY". If true, the best Liechtenstein source there is.
- **Uni Liechtenstein** (Pilz, Schneider): see the Liechtenstein note §8.
- **UZH**: ArchiMob (CC BY-NC-SA); nöis gschmöis app (Prof. Anja Hasse), data
  published on a blog; Language and Space programme (UNVERIFIED end date).
- **Schweizerisches Idiotikon**: head Christoph Landolt; Schweizerdeutsches
  Mundartkorpus "über 36 Mio. Textwörter", a copyright-free subcorpus as zip
  (https://chmk.ch/de/info_all).
- **FHNW I4DS** (Manfred Vogel): Swiss German ASR; "to discuss potential
  collaboration opportunities, please contact us" (daniel.perruchoud@fhnw.ch).
- **SwissNLP / SwissText**, **ETH SwissDial** (research community, on request),
  **Phonogrammarchiv UZH** (field recording advice; reuse terms not stated).

## Data and licences

| Resource | Terms | Commercial |
|---|---|---|
| STT4SG-350, SDS-200 (audio) | ResearchUsageOnly; "also available for commercial purposes. Please get in touch" | negotiated |
| STT4SG-350-ASR transcripts | CC BY 3.0 CH | yes |
| ArchiMob | CC BY-NC-SA 4.0 | no |
| Swisscom/UZH Swiss German Dictionary (11,248 words, per-variety pronunciations) | CC BY-NC-SA 4.0 on request | no |
| SwissCrawl | CC BY-NC 4.0 | no |
| NOAH annotations | CC BY 4.0 (texts: authors') | annotations |
| Wiktionary | CC BY-SA / GFDL | yes, share-alike |
| DiRes (UZH dialect didactics) | CC BY 4.0 | yes |
| Dialäktatlas | CC BY-NC-ND | no |
| SDS via dialektkarten.ch | © Francke | permission |
| Idiotikon | none stated | ask |

## Learners, communities, funding

- No learner product cites a source per dialect form across regions; research
  apps collect, tutor apps do not cite. Mundartforum recommends Dieth spelling.
- Innosuisse Innovation Cheque (up to CHF 15,000 for a research partner's
  work, applied for by the company); SNSF Agora (researcher applies, Heidi as
  partner); Zurich integration projects (non-profit applicants); Kulturstiftung
  Liechtenstein Werkbeitrag ("frühzeitig mit der Geschäftsstelle Kontakt
  aufzunehmen").
