# Heidi for organisations: the strategy

Written 2026-12-13. This document follows the repository's rule that nothing is made up. Every figure links to the page it was read from. **[unverified]** marks anything seen only in a search excerpt or a secondary source, and **[judgement]** marks our own reasoning. Heidi has no customers, pilots or testimonials today (`lib/config/sectors.ts`, `no-clients`), and nothing below claims otherwise.

---

## 1. The verdict on what we have built

Heidi is a good product for one person who wants to understand Zurich German. It is not yet a product an organisation can buy. The learning core is ahead of the buying machinery.

| A buyer needs | What exists today | Gap |
|---|---|---|
| Content for *their* rooms | Care pack: 14 scenes (handover, morning care, washing and dressing, meals, medication round, pain, pain detail, doctor rounds, visitors, relative on the phone, first day, evening unrest, at the door, night check). Hospital pack: 4 scenes (emergency, admission, discharge, shift colleagues). Work pack: 4 scenes. Health path for learners (doctor, pharmacy, emergency). Polite-register ladders for body and health words (this branch). | There is no Spitex pack. The hospital pack is thin. Dementia orientation, falls, the phone call with the GP and end-of-life conversations are missing (see §6). |
| To see that staff are learning | A team lead sees each member's standing per scene, and only with that member's consent (`lib/domain/teams/overview.ts`). Certificates are counted. | No organisation-level report, no CSV or PDF export, and no before-and-after measure. |
| To put 10–50 people on it | Groups, invite codes and bulk pass codes (`passCodes`) exist. | There is no organisation or licence entity and no seat count. An admin cannot invite or remove a list of staff. |
| To sign | Privacy page, impressum. | No Auftragsbearbeitungsvertrag (DPA), no sub-processor list with countries, no German contract, no CHF QR-bill invoicing. |
| To trust the listening | Lines are sourced to the Idiotikon and spoken by server TTS (`lib/voice/server-tts.ts`). | There are no recorded human voices (0 audio files in `public/`). A buyer who knows Zurich will hear the difference. |
| Someone to call | `/organisations` sector pages and the `org_requests` inbox in `/manage`. | No named, German-speaking contact on the offer itself. |

**What this means [judgement]:** we can open conversations now, because the sector pages and a live demo of real care scenes are honest and ready. We cannot sign a paid contract until the five items in §7 exist. We build those items during the free pilot, not before the first meeting.

---

## 2. The market, in figures

- **Canton of Zurich, long-term care:** 212 nursing homes in 2025 with 17,797 beds; 321 Spitex organisations and 267 self-employed nurses serving 73,115 clients ([zh.ch, Zahlen & Fakten Langzeitpflege](https://www.zh.ch/de/gesundheit/heime-spitex/zahlen-fakten-langzeitpflege.html)).
- **Assistant-level care staff in the canton:** 67,600, of whom 34,000 work in homes, 18,900 in Spitex and 14,700 in hospitals. About 45% of trainees on the Pflegehelfer/in SRK course take it outside their first language, and 65% of graduates go on to work in long-term care ([SRK Zürich slides, SBFI](https://www.sbfi.admin.ch/dam/de/sd-web/omp-Q-GSgnx0/1.%20SRK-ZH_DE.pdf)).
- **Foreign-trained nurses:** 30% of tertiary-level nurses in Swiss hospitals and homes, and 22.6% in German-speaking Switzerland (2019, [Obsan report 03/2021](https://www.obsan.admin.ch/sites/default/files/2021-10/Obsan_03_2021_BERICHT_0.pdf)). The cantons' own survey in that report names "die Sprachproblematik sowie kulturelle Unterschiede" as the key issue with foreign-qualified staff.
- **Shortage:** on 15.11.2024 there were 8,623 open nursing posts in Switzerland, the most advertised job in the country, and over 60% of the ads were placed by staffing firms ([Obsan Bulletin 01/2025](https://www.obsan.admin.ch/sites/default/files/2025-08/obsan_bulletin_2025_01_d.pdf)).
- **Sector bodies:** VZK represents 40 institutions with about 44,000 staff ([vzk.ch](https://www.vzk.ch/)). The non-profit Spitex Verband Kanton Zürich covers 5,901 staff ([spitexzh.ch](https://www.spitexzh.ch/)).

---

## 3. The insight that shapes the pitch

**Employers hire on Standard German, but the work happens in dialect.**

- In 77 Zurich healthcare job ads read on jobup.ch (December 2026), 41 ask for German and only 2 mention Swiss German. Both of those are PUK apprenticeship ads: "Sehr gute Deutschkenntnisse (Niveau C1) und gutes Verständnis von Schweizer Mundart". No nursing-home, Spitex or hospital nursing ad in the sample mentions dialect.
- A job board says the same in general terms: "Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch" ([medicjobs.ch, 2026](https://www.medicjobs.ch/blog/schweizerdeutsch-pflege-dialektverstaendnis-auslaendische-pflegekraefte)).
- Formal entry levels are B2 for SRK nurse recognition ([redcross.ch](https://www.redcross.ch/de/srk-dienstleistungen/anerkennung-auslaendischer-ausbildungsabschluesse/diese-sprachkenntnisse)) and B2 for MEBEKO doctors ([BAG](https://www.bag.admin.ch/de/medizinalberufe-meldung-von-sprachkenntnissen)). USZ asks doctors for C1 in its ads. All of these are Standard German levels.
- **Where dialect is used on the job.** A survey of hospital staff in Bern and Thurgau (Späti 2020, [GUPEA](https://gupea.ub.gu.se/handle/2077/64674), 103 answers) found:
  - Swiss staff speak dialect with each other, including in clinical talk.
  - Foreign staff all understand dialect, but only 57% say they can speak it.
  - Foreign staff switch to dialect with *old and seriously ill patients*.
  - Respondents call the two-variety situation a hurdle for safe communication in emergencies and resuscitation.
- **What the cost looks like.** At the Freiburg cantonal hospital, a patient said "Müeh z'blaase" (*blaase* = to breathe) and the team examined the bladder; "Es geht" can hide real pain ([HFR](https://www.h-fr.ch/de/newsroom/medienmitteilungen/das-medizinisch-pflegerische-personal-wird-fuer-senslerdeutsch-sensibilisiert), [SRF 2025](https://www.srf.ch/news/schweiz/dialekt-sprachkurs-haeppere-und-gugge-spital-freiburg-foerdert-seislertuetsch)).

**Why the ads are silent, and why that is not evidence against the need.** Nursing is the most advertised job in the country (§2). An employer that cannot fill its posts does not add a requirement that shrinks the pool further. So a job ad records what an employer can *afford to ask for* in a shortage, not what the job needs. The need shows where the work happens: Späti's respondents, the HFR cases, the medicjobs article. It also shows where training already exists: SRK Zürich's own Swiss German course and the dialect line in its Pflegehelfer admission. The silence in the ads is the opening. Employers hire people who cannot yet follow the Rapport, and somebody has to close that gap after the hire. That somebody is the training lead, and that is whom we sell to (§4).

**The same need is in every language region [judgement, to be checked with each region's first buyer].** Second languages are lost first in dementia (the care sector page; DemCare §2.14 shows a resident negotiating address in his dialect). So a French-speaking resident in Romandie, an Italian-speaking one in Ticino and a Romansh-speaking one in Graubünden want carers who understand *their* language. A carer recruited in another language region needs the region's language for the job, and a carer recruited abroad needs Standard German, French or Italian first. That is why the product is being built as one engine with a course per language (`docs/plumbing-architecture.md`). Swiss Standard German, French and Italian for care work are the next courses, sold to the same buyers through the same pilot.

**So we do not sell "meet the hiring requirement".** We sell three things the buyer already pays for in other ways:

1. **Safety.** Pain, medication and emergencies are misunderstood less. This is the room-level story the care sector page already tells.
2. **Faster onboarding.** New staff understand the Rapport and the residents sooner.
3. **Retention.** Foreign staff who feel at home stay. Agencies place over 60% of nursing ads, so every person who stays saves a placement.

None of these is measured by us yet. The pilot (§5) exists to measure the first two.

**Competition.** No Swiss German offer built for care work was found. Every dialect provider teaches general dialect in a classroom: VOX CHF 2,205 for 24 × 90 minutes; Flying Teachers CHF 650 for 30 × 45 minutes. The closest is **SRK Zürich's own "Schweizerdeutsch in der Pflege": 6 Zoom sessions of 120 minutes** ([srk-zuerich.ch](https://www.srk-zuerich.ch/lernen/pflege-betreuung/schwiizerdueuetsch-verstehen-und-sprechen)). That makes SRK Zürich a partner to approach, not a rival to undercut: Heidi is the daily practice between and after their sessions.

---

## 4. Whom to approach, in order

**The rule [judgement]:** start where dialect pain is acute and the decision is short. That means a mid-sized institution, a named training lead and one ward or home. Large public bodies come third, once we have one reference.

| # | Organisation | Why them | The person (role first) | First ask |
|---|---|---|---|---|
| 1 | **PUK — Psychiatrische Universitätsklinik Zürich** (over 2,500 staff) | The only employer in the sample that writes Mundart into a requirement. Psychiatry runs on conversation. | Bildung Pflege. Manuel Strickler, Bildungsverantwortlicher, is named in the public apprenticeship ad. | A free pilot with one cohort of apprentices or new foreign-trained staff. |
| 2 | **SRK Kanton Zürich, Bildungszentrum** (channel) | Its Pflegehelfer course already lists "Verstehen des Schweizer Dialekts" for admission. It runs a 120-hour German course and its own Swiss German care course, and feeds homes and Spitex. | Leitung Bildung. Susanna Lichtensteiger is named in the SBFI slides; confirm she still holds the role. | Heidi as practice between their sessions, offered free to one course intake. |
| 3 | **A mid-sized private group: Tertianum** (7,000 staff, several canton Zurich sites) | Its ads describe Rapport, Arztvisite and documentation. Central decisions, one site to pilot. | Central HR or Bildung, plus the Leitung Pflege und Betreuung of one Zurich site. | One home, one floor. |
| 4 | **Spitex Zürich**, then the **Spitex Verband Kanton Zürich** | Staff work alone in homes, with relatives and the GP on the phone. The Verband already has a "Spitex für Fremdsprachige" section. | HR or Bildung at Spitex Zürich; the Verband's Geschäftsstelle. | Needs the Spitex pack (§6) first. Approach in month 2. |
| 5 | **Stadt Zürich, Gesundheitszentren für das Alter** (about 3,300 staff **[unverified]**) | The largest elder-care employer in the city, with residents who speak dialect. | Leitung Bildung or HR. Its director changed in 2026 **[unverified]**: confirm names when stadt-zuerich.ch is reachable. | After one reference. |

- **Smaller homes in the canton with current ads** (warm second wave): Heime Uster (asks B2), Alterszentrum Frohmatt (Wädenswil), Sophie Guyer Alterszentrum (Pfäffikon), Pflegezentrum Rotacher (Dietlikon), Spirgarten (Altstetten).
- **Associations that can pool small homes later:** ARTISET Zürich and OdA Gesundheit Zürich, which runs the INVOL G pre-apprenticeship with "Schwerpunkt … auf der sprachlichen Förderung".
- **Removed after checking:** Senesca is in Maienfeld (GR), and we found no Zurich sites for Domicil.

**How to make contact [judgement]:**
1. **First touch is a short German email to the named training lead.** It has one paragraph with their room ("the resident with dementia whose last language is the Zurich German of her childhood"), the link to the matching `/organisations/<sector>` page, and one question from that page's "unknown" field. Never a deck as an attachment.
2. **Ask for 20 minutes to show it on a phone**, in person if possible. The training lead is the champion. The Pflegedienstleitung or HR signs.
3. **Follow up once after a week, with something new**, for example a scene built from their own ad's wording: "Leitung von Fallbesprechungen und Pflegerapporten".

---

## 5. What we show, and how

**The 20-minute meeting:**

1. **Two minutes: their room.** Read the care sector "moment" aloud and ask whether it is right. Listen more than talk. Their correction is the most valuable output of the meeting.
2. **Eight minutes: the app on the phone, in their scenes.** Hand them the phone and play the handover, pain and relative-on-the-phone scenes. Show one wrong answer and why it is wrong, which is the product's strength. Then show the polite-register question: blunt «kotzen» against «sich übergeben» for speaking to a nurse or doctor.
3. **Five minutes: what the lead sees.** Show the team view, with the member's consent made visible: standing per scene, never which answers were wrong. Say the privacy rule out loud. It is a selling point with works councils and staff.
4. **Five minutes: the pilot.** One sheet, signed in the room if possible.

**What we do not show:** a slide claiming outcomes, other customers' logos (there are none), or the general-language features. A buyer evaluates the vendor by the one ward it will be used on.

**The pilot (one page, German):**

| | |
|---|---|
| Who | One ward or home, 10–15 staff, chosen by them. A pilot a home opens by itself holds 12 (`SELF_SEATS`, `lib/domain/orgs/self-start.ts`), which is the number every page gives; more is set by hand in `manage/orgs`. |
| How long | 4 weeks, as the sector pages offer today. Extend to 6 weeks only if they ask; change `sectors.ts` if that becomes the norm. |
| Cost | Free. The price after the pilot is written on the same sheet (below). |
| Week 0 and week 4 | Two checks built from their scenes: the reading check (10 questions, live since 2026-12-14) and the listening check (9 heard lines, fide-style: hear, choose what was meant among three or four, one replay). The listening check is built (2026-12-16) and opens only when people have recorded its 18 lines; until then only the reading check runs, and we say so (§7, item 5). |
| What counts as success | Agreed in the room, for example: 60% of invited staff active in 3 of 4 weeks; the listening check improves; the lead says new staff follow the Rapport sooner. |
| What they get at the end | A report (active staff, practice per week, scenes held, check before and after), a participation certificate per person, and a 30-minute review with us. |

**Price after the pilot [judgement, from the comparison above]:**
- **Seats:** CHF 20 per staff member per month, billed yearly, minimum 10 seats. That is below one classroom course (CHF 650–2,205), near the Swiss German app (CHF 25 per month), and above Babbel (€90.65 per year, no dialect).
- **Site licence for homes and Spitex:** a flat yearly price by staff band.
- **Public bodies:** a services contract below CHF 150,000 can usually be awarded directly ([IVöB annex, Basel-Stadt](https://www.gesetzessammlung.bs.ch/api/annex_document_dictionaries/13847)). Check the Zurich threshold before quoting.
- **Subsidy:** "Einfach besser! … am Arbeitsplatz" pays CHF 15 per lesson per participant plus CHF 3,000 for course development, for 20–40 lessons and 3–12 participants. It funds *courses*, not app licences ([Merkblatt 2025](https://www.einfach-besser.ch/wp-content/uploads/AM_ARBEITSPLATZ_DOC_INFO_DE_2025.pdf)), and its rules change on 1 January 2027. The only plausible route is a blended course with a provider such as SRK, with Heidi as the practice layer. Ask SBFI before promising it to anyone.

---

## 6. Content: built as a system, so the next language reuses it

**Structure.** A situation is a language-neutral skeleton: `{ id, setting, roles, functions, channel, heard/said weight, evidence }`. Each language or variety fills it with lines, register ladders, a glossary and sources. Zurich German is the first fill and Standard German the second. French and Italian for Romandie and Ticino later reuse the same skeletons. Our register ladders (`lib/lexicon/`) already work this way: concepts are shared, forms are per variety, and every form carries its source.

**The inventory to build next.** Sources are the KGL Tätigkeitsliste Langzeitpflege ([PDF](https://www.AR.ch/fileadmin/user_upload/Departement_Gesundheit_Soziales/Amt_fuer_Soziales/APS/Alters-_und_Pflegeheime/Taetigkeitsliste_der_Koordinationsgruppe_Langzeitpflege_Schweiz.pdf)), the telc Pflege topic list, the BAMF concept, fide scenario *titles* (used as a checklist only, because the fide terms forbid commercial adaptation), and the situations named in the job ads.

| Setting | Already have | Add first (highest risk, then most frequent) |
|---|---|---|
| Elder care | handover, morning care, washing and dressing, meals, medication round, pain, doctor rounds, visitors, relative phone, evening unrest, night check | Orientation for a resident with dementia ("it's night"); fall: find, ask, report; phone call with the GP; end of life with the family; Du/Sie with a resident ([DemCare](https://www.bag.admin.ch/dam/de/sd-web/67oPFUHHYxlE/DemCare%20-%20Empfehlungen%20f%C3%BCr%20Langzeitpflege.pdf)) |
| Spitex | none | At the client's door; medication dose and frequency, then checking understanding; phone call with the office (late, schedule change); phone call with the GP; teaching a family carer |
| Hospital ward | emergency, admission, discharge, shift colleagues | Pain with understatement ("Es geht"); doctor's round then explaining it to the patient; mobilisation («lüpfet sie bitte das Bei», Späti 2020); emergency or resuscitation commands |

Each new line follows the pack rules already in force: an Idiotikon citation for every dialect form, lines append-only, and every heard line also asked as a question.

---

## 7. What must exist before the first invoice

Five items, built in this order while the first pilot runs:

1. **Organisation and seats.** An `organisations` table with seats, an admin role, and invite or remove by email list or code. Pass codes and groups are reused, not replaced.
2. **The report.** A monthly CSV/PDF per organisation: active staff, practice minutes, scenes held, and certificates. Built on the consent rule: a member who has not shared appears only as "active, not shared", never with their scores.
3. **Before and after checks.** A reading check of 10 questions (live) and a listening check of 9 heard lines (built 2026-12-16, `lib/domain/check/listening.ts`), per sector, scored the same way at week 0 and week 4. Half the group hears set A first, half set B, so the two sets' difficulty is not read as learning; results only for groups. Care has a listening check; the other sectors do not have enough fair heard lines yet. It is part of the learner's own progress page too, so it is never a test done *to* staff.
4. **Paper.** A German contract template, an Auftragsbearbeitungsvertrag, a sub-processor list with countries and the basis for each transfer under revDSG Art. 16 ([FDPIC](https://www.edoeb.admin.ch/en/cross-border-transfer-of-personal-data)), a deletion statement, and CHF QR-bill invoices on 30 days ([kmu.admin.ch](https://www.kmu.admin.ch/de/abloesung-einzahlungsscheine-am-30092022-jetzt-umstellen-auf-qr-rechnung-oder-ebill)). The product must tell staff never to type resident data into the chat.
5. **Recorded voices** for the pilot scenes, at least for the listening check: 18 care lines (2026-12-16: 0 approved; the check stays closed until all 18 are). TTS is fine for practice, but a training lead from Zurich will judge us on the voice in the first minute.

**Not needed for the first customer:** SSO, SCIM, LMS/SCORM, ISO 27001. These matter for hospitals in year two.

---

## 8. The next four weeks

| Week | Product | Sales |
|---|---|---|
| 1 | Organisation and seats (item 1); German pilot sheet and contract template (item 4). | Emails to PUK Bildung Pflege and SRK Zürich Bildung. Confirm the names first. |
| 2 | Report (item 2); dementia orientation and fall scenes. | Demos. Ask every contact what is wrong with our "moment". |
| 3 | Listening check (item 3); record the voices for it (item 5). | Sign the first pilot sheet. Tertianum, one site. |
| 4 | Spitex pack v1. | Pilot starts. Spitex Zürich approach with the new pack. |

**How we know it works:** one signed pilot sheet by the end of week 3, and one ward using Heidi in week 4. Until then, every hour spent on features a buyer did not ask for is an hour taken from the meetings.

---

## 9. The growth engine in the back office

The outreach and posting above run from `/manage/growth`, not from a spreadsheet. The engine (`lib/domain/growth/`) knows no product, so any bitbaum app can fill it; Heidi's filling is `lib/config/growth.ts`. It works like this:

- **Nothing goes out without the owner.** Each touch is a draft. The owner reads it, edits it, enters the address and presses send, one person at a time. Swiss law asks for consent before mass advertising mail ([BAKOM, "When is mass sending allowed?"](https://www.bakom.admin.ch/en/when-is-mass-sending-allowed)), so there is no bulk path.
- **A positioning record comes first** (audience, pain, promise, what we never write, the offer and the proof link). Every draft reads from it.
- **A signal counts only if it ties to the pain,** and it carries a source and a date. Old signals count half.
- **Four touches at most,** on days 0, 4, 9 and 16. The gaps grow, each touch adds something new, and any answer stops the sequence. Subjects are short, text is plain, each mail has one link and no tracking pixel.
- **Counting happens in one place.** Every link carries the standard `utm_*` parameters, and an organisation's request keeps the campaign it came with (`org_requests.campaign`). Results always show counts beside rates.
- **Posts come from the product's own sourced content** (register ladders and the care scenes). They are built from templates when the page opens: no model, no timer. The owner copies one, posts it, and marks it posted.
- **State is an append-only log** (`growth_events`). A wrong click is undone by the next event.

These rules come from practitioners' open playbooks, read on 2026-12-13: [boring-marketing-skills](https://raw.githubusercontent.com/boringmarketer/boring-marketing-skills/main/SYSTEM-GUIDE.md) ("Nothing publishes, sends, or spends without you"; MIT licence) and Corey Haines' [marketingskills](https://raw.githubusercontent.com/coreyhaines31/marketingskills/main/README.md) ([cold email](https://raw.githubusercontent.com/coreyhaines31/marketingskills/main/skills/cold-email/SKILL.md), [prospecting](https://raw.githubusercontent.com/coreyhaines31/marketingskills/main/skills/prospecting/SKILL.md), [attribution](https://raw.githubusercontent.com/coreyhaines31/marketingskills/main/skills/attribution/SKILL.md); MIT licence). Greg Isenberg is widely credited with popularising "vibe marketing" ([an account of his pipeline](https://postiz.com/blog/the-agentic-marketing-stack-how-greg-isenberg-built-a-full-marketing-pipeline-with-claude-code)) [secondary source, not checked against his own posts]. We took the rules, not the tools: their kits draft with a model, and ours drafts from templates the owner has read.

### Open questions to settle with the first buyers

- Who signs in a Zurich home, the Heimleitung or the Pflegedienstleitung, and which budget pays?
- Do they want a report per person or per team? The consent rule may need a per-organisation default that the member can still turn off.
- Is dialect understanding or dialect speaking the bigger need? Späti 2020 suggests understanding comes first.
- Will SBFI accept a blended course with Heidi as the practice layer?
