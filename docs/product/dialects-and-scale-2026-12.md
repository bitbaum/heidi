# From Zurich German to Swiss German, and on to other languages: an evaluation

2026-12-14. Written in answer to the owner's question: how many words we have,
how many dialects they cover, and whether the system is built so that Bern,
Basel and Valais, then French, Italian and Romansh, then Hebrew, Arabic,
Chinese, Japanese and Korean can be added without rebuilding it.

Each finding below was measured in the repository on this date. The command
or file is named. Claims about dialects cite a source that was opened. Section
3 holds them, with links, and anything not opened is marked [unverified].

## 1. Where we stand (measured)

| What | Number | How it was counted |
|---|---|---|
| Headwords in the vocabulary | **301** | `DISPLAY.vocabulary.length` |
| …of them Zurich only | **301** (all) | No entry has a field for another dialect. `VocabularyEntry` has one `target`. |
| …in several dialects | **0** | Same reason. |
| …with a cited source | 223 of 301 | `source` field present |
| Shown to a learner | 295 | 6 rude words hidden unless switched on in the profile |
| Dialect areas mapped, with sources | 11 | `family.areas`, each needs ≥ 5 sources (test) |
| Areas on the roadmap | 6 | `family.planned`: Bern, Basel, Central, East, Aargau, Valais |
| Rules that catch another dialect's form in chat | 51 | `pack.rules` by `origin`: Bern 24, Wallis 9, Basel 6, Innerschweiz 4, Ostschweiz 3, Sense 3, Glarus 1, Graubünden 1 (+11 general) |
| Situation lines (all Zurich) | 544 across 6 situation packs | `lib/situations/packs/gsw-zh-*.ts` |
| Courses the app can serve at once | **1 per deployment** | `ACTIVE_COURSE` from the env var `NEXT_PUBLIC_HEIDI_COURSE` |

So, honestly: today Heidi is a Zurich German product. It knows the other
dialects exist, where they are spoken and how to spot 51 of their forms. It
cannot teach a single Bernese word.

## 2. The expert panel

The same evidence, read from eight seats. Each ends with what to do about it.

### 2.1 Dialectologist

- Swiss German is a continuum of Alemannic dialects, not one language with
  accents. The differences that matter most to a learner are
  **lexical** (different word), **phonological** (same word, systematic sound
  change: Bernese l-vocalisation is the textbook case) and **morphological**
  (verb endings, the plural of verbs differs between regions). Each needs a
  different mechanism: a lexical difference needs a new entry; a sound change
  is better as a rule that predicts many forms, checked by people.
- No dialect has a standard spelling. "The same word" must be matched
  across spelling variants («Härdöpfel», «Herdöpfel») by normalisation, never
  by exact string.
- Speakers themselves usually **speak one dialect and understand the
  others**. That is the realistic goal for a learner too: produce one,
  understand many. The product should follow it (2.6).
- Do: model the dialect as a property of every form, not of the app.

### 2.2 Lexicographer

- The unit should be the **meaning (concept)**, not the Zurich word. «Kartoffel»
  is one concept with a form per dialect; today it can only exist as the Zurich
  headword. Every widely used lexical database (Wiktionary's sense/translation
  model, Wikidata Lexemes) separates the lexeme, its senses and its forms for
  exactly this reason.
- Every form for a dialect needs a **status**: `attested` (a dictionary or
  atlas we opened), `verified` (two native speakers of that dialect agreed),
  `contested`, `unknown`. **Unknown is not "same as Zurich".** The commonest
  error in a multi-dialect dictionary is filling the gap with the
  majority form; the system must make that impossible, not merely discouraged.
- "Test every word with every dialect" becomes a measurable grid: concepts ×
  dialects, each cell with a status. Coverage is a number per dialect, and a
  dialect ships when its core cells are attested or verified.
- Licences (from the research on 2026-12-13): Idiotikon is link-only (no
  licence found); Wiktionary is CC BY-SA; the Swiss German Dictionary
  (Schmidt et al. 2020) is CC BY-NC-SA and needs UZH's permission for
  commercial use; the SDS atlas is copyrighted. **Our own grid,
  native-verified, is the only asset we can fully own.** It is also the moat.

### 2.3 Systems architect

What scales already:

- Variety identity is a proper BCP-47 tag with a Unicode subdivision
  (`gsw-u-sd-chzh`). Bern is `gsw-u-sd-chbe`, Basel-Stadt `…chbs`, Valais
  `…chvs`. No renaming needed.
- The engine never names a language: `VARIETY` is the one seam
  (`lib/variety/active.ts`), and a contract test runs over every pack, with a
  deliberately small Ukrainian pack (`packs/uk.ts`) to keep the engine honest.
- Database rows already carry a `course` column (`lib/db/schema.ts`), so
  progress for a second course does not collide with the first.
- The pack declares writing direction (`ltr`/`rtl`), whether words are
  separated by spaces, whether the orthography is standardised, and the
  bridge relation (`sibling`, `roof`, `gloss`). Arabic diglossia is the same
  shape as Swiss German's (a standard roof above spoken varieties), so the
  model fits it.

What does not scale:

1. **One course per deployment.** A Bernese nurse in a Zurich hospital group
   cannot be given Bernese. The course must be a per-learner (and per-org
   default) choice, with packs loaded per course.
2. **Content is code.** 5,300 lines of TypeScript vocabulary and 2,400 of
   situations. That is right for 300 words by one team. It is wrong for
   2,000 concepts × 10 dialects = 20,000 forms, reviewed by native speakers
   who do not open pull requests.
3. **Situations are written in Zurich.** 544 lines. A Bernese version is a
   native rewrite of every line, not a find-and-replace.
4. **Word boundaries.** 25 places split text on whitespace; only 4 read the
   pack's word-separation flag. Chinese and Japanese would break search,
   answer checking and word counting. Fix with `Intl.Segmenter` behind one
   helper, before any non-spaced language.
5. **Two things called `WORD_CLASSES`.** The grammatical class added today
   (`lib/variety/pack.ts`) and the meaning class of a German gloss used for
   wrong options (`packs/word-class-de.ts`) share a name. They are different
   ideas; rename one before a third appears.

### 2.4 Data engineer

- Source of truth: **a lexicon in Postgres** (tables in 4.1), edited
  through a review screen, **exported at build time to one versioned JSON
  snapshot per dialect.** The app keeps reading static data (fast, cacheable,
  testable, works offline); the tests run on the snapshot; the export is the
  only path from database to app. One source, one direction.
- Migrate in steps, not a big bang: vocabulary first (it is the part that
  multiplies by dialect), situations second, engine config (rules,
  paradigms) stays in code where it belongs.
- Everything is measured per dialect: coverage grid, verification rate,
  disagreements, questions answered, error rate per form, chat leaks caught.

### 2.5 Language-model safety (wrong dialect, made-up forms)

The risk the owner named: Heidi answering in the wrong dialect, or inventing
a form. Three layers, two of which exist:

1. **The gate** (exists): 51 rules catch other dialects' forms in a Zurich
   answer and repair or flag them (`lib/variety/check.ts`, `repair.ts`).
2. **Grounding** (exists for Zurich): answers are checked against the
   vocabulary and scene lines (`lib/variety/ground.ts`).
3. **The cross-dialect lexicon as a detector** (new, comes free with 2.2):
   once every form carries its dialect, a form attested *only* for Bern
   that appears in a Zurich answer is a leak, found by lookup, with no rule
   to write. The 51 hand-written rules become a few thousand automatic ones.
   The same table that teaches the learner guards the model.

Plus a hard rule: a word page, a question or a chat suggestion never shows a
form whose status for that dialect is `unknown`. It says "not yet recorded for
Bern" instead. Measurable: leak rate per 1,000 chat replies, per dialect.

### 2.6 Learning scientist

- Practice should ask **production** only in the learner's own dialect, and
  **recognition** across dialects as an opt-in listening track ("understand
  Bernese colleagues"). Mixing dialects in production practice teaches
  neither.
- Words identical across dialects carry over: learning «Ross» in Zurich
  counts for Bern if the form is the same and attested. Words that differ
  are new items. The concept/form split makes that rule a one-liner.
- Cross-dialect false friends (same form, different meaning) get the same
  treatment as the German false friends today: explicitly taught, with the
  "why".

### 2.7 UX designer

- The dialect is **one choice, made once**, defaulted from the organisation
  (a Bern hospital sets Bernese) or asked in one tap at sign-up, and
  changeable in the profile. Never a filter on every page.
- Your dialect first, everywhere; others one tap away and visibly labelled.
  An unknown form is shown as "not yet recorded", never hidden behind the
  Zurich form.
- Practice stays one tap: the dialect is already known, so no extra choice is
  put before practice. The word-class and situation filters added today
  already work that way.
- Mock-ups: section 5.

### 2.8 Business (B2B, all of Switzerland)

- The market research covered organisations in every German-speaking canton.
  "Zurich German" closes Zurich and the agglomeration; "Swiss German, in your
  dialect" opens Bern (federal administration, Inselspital), Basel (pharma),
  Lucerne and St. Gallen.
- Order by demand × difficulty: **Bern first** (federal administration and large
  hospitals; 24 of our rules already describe Bernese forms; market size
  per canton [unverified], to be taken from our own outreach data),
  then Basel, then Central, East, Aargau; Valais last (hardest, most distinct).
- Sell "Zurich today, Bern from [date]" only when Bern's core grid is
  verified. Not before.

## 3. Cross-dialect examples (sourced)

Researched on 2026-12-14. The main source is the digitised **Sprachatlas der
deutschen Schweiz (SDS)** at dialektkarten.ch, which publishes each map as
JSON with survey points and cantons
(index: https://dialektkarten.ch/static/geojson/swg_v3/featuremaps.json,
viewer: https://dialektkarten.ch/mapviewer/swg/index.en.html). "SDS 5/118" is
volume 5, map 118; numbers in brackets are survey points.

**Caveat that shapes the design:** the SDS records speech of **around 1950**
(Leemann et al. 2016, PLOS ONE,
https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0143060,
which measured how much has since changed). An atlas form is `attested`, not
`verified`: it proves the form existed, not that a 30-year-old nurse in Bern
says it today. That is why the grid needs living native speakers.

### 3.1 One region says something else

| Meaning | Forms by dialect | Source |
|---|---|---|
| look! | lueg nearly everywhere; Valais **lotz** (25 points); Bern also lue, gugg, gschou | SDS 5/118 |
| hello (polite) | grüezi (ZH, SG, GR, TG); **grüessech** (BE, 107); guete Tag (WS, LU, SO); grüessi (BA) | SDS 5/112 |
| polite "you" (Sie) | sii (ZH, AG, BA); **Dir** (BE 73, SO); iir (WS) | SDS 5/117 |
| not | **nöd/nöt** (ZH 41, SG 32); nid/nit (BE, LU, WS, AG); nüd/nüt (GL, AP, SZ) | SDS 4/167 |
| nothing | nüüt (ZH, BE, AG); nünt (TG, SG); **nix** (WS 33) | SDS 4/171 |
| always | immer/allewiil (ZH, AG); eisder (LU); **gäng** (BE); albig (GR) | SDS 6/026 |
| usually, each time | **amig** (ZH 46); albe (BE 105); ame (AG); amel (TG, SG); allig (Central) | SDS 6/027 |
| hiccup | Higg/Hixer (ZH, AG, WS); **Glugger** (BE, SO, BA); Hösch (SG, GL); Jöscher (GR) | SDS 4/071 |
| to sneeze | gniesse (ZH, SG, TG); niese (BE, GR, WS, BA); **pfnuchse** (AG 41) | SDS 4/067 |
| splinter | Spiisse (ZH, SG, TG); Sprisse (BE, AG, SO, BA); **Schine** (WS, BE) | SDS 4/029 |
| fog | Näbel almost everywhere; **Bränte** (GR 32); Geifetsch (WS) | SDS 6/043 |
| Christmas tree | Chrischtbaum (ZH, SG, GR, WS); **Wienachtsbaum** (BE 103, AG, SO, BA) | SDS 5/059 |
| church | **Chile** (ZH, AG, LU); **Chilche** (BE, WS, GR, SO) | SDS 2/110 |
| a little | e chli (most); e chlei (BE); **en bitz** (GR, WS); e weng (SH, TG) | SDS 4/155 |
| onion | **Böle** (East and Zurich); Zibele (Bern canton); Ziibele (Basel) | SRF Kids, srf.ch/kids/schweizer-dialekte-kennst-du-diese-schweizerdeutschen-woerter; Idiotikon «Bölleⁿ» |
| rubbish | **Güsel** (Zurich) vs **Ghüder** (Bern) | de.wikipedia «Schweizerdeutsch» |
| Thursday | Valais **Frontag** | de.wikipedia «Walliserdeutsch» |

### 3.2 Same word, sounds shifted by a rule (one rule, hundreds of words)

| Rule | Examples | Source |
|---|---|---|
| Bernese l → u | Teuer (Teller), Miuch (Milch) | SDS 2/198; de.wikipedia «Berndeutsch» |
| Bernese nd → ng | Ching (Kind), Hung (Hund) | SDS 2/120 |
| Basel keeps k | Kind with [kʰ], not Chind | SDS 2/094 |
| Valais diminutive | -ji instead of -li (26 points) | SDS 3/152 |

These are why a sound rule may *propose* a form but only a person may
confirm it (4.1).

### 3.3 False friends between dialects

- **daa** is "here" in ZH, AG, LU (SDS 6/098) but "there" in Valais
  (SDS 6/101).
- **nüt/nüd** is "not" in GL, AP, SZ (SDS 4/167) but "nothing" at points in
  BA, BE, SG (SDS 4/171).
- **Nääbel** is "cloud" at 7 St. Gallen points (SDS 6/042), "fog" elsewhere.
- **Riis**: one word for rice and giant in Zurich; Bern keeps Rys/Ris apart
  (en.wikipedia «Swiss German»).

### 3.4 What this found in our own Zurich list

Two entries conflict with these sources and go to native review (not
changed silently):

- «Zibele» is our Zurich word for onion, sourced to "idiotikon", which gives
  no region. SRF Kids gives **Böle** for Zurich and Zibele for Bern.
- «ame» (usually) is in our list; the SDS gives **amig** for Zurich and
  «ame» for Aargau (around 1950).

This is the argument for the grid in one line: today we cannot tell which of
our 301 "Zurich" words are Zurich-only, shared, or another region's.

### 3.5 Licences and datasets

| Source | What | Licence |
|---|---|---|
| Idiotikon API (digital.idiotikon.ch/api/docs) | meanings, no machine-readable regions | CC BY-SA 4.0, cite volume and column |
| dialektkarten.ch (SDS) | word → survey point → canton, JSON | **none stated**; © Francke 1962–1997. Ask sprachatlas.ch / UZH before shipping data |
| SwissDial (ETH, arxiv.org/abs/2103.11401) | 8 dialects (AG, BE, BS, GR, LU, SG, VS, ZH), parallel sentences, ~26 h audio | research use on request; no formal licence |
| Leemann et al. 2016 | apparent-time change data | CC BY 4.0 article |
| Dialäktatlas 2024 (dialektatlas.ch) | 500+ maps, audio | open access [unverified] |

Use for us: SDS to **seed** the grid (with permission), Idiotikon to check
meanings and link, SwissDial to test the chat's dialect detection, native
speakers to verify. Asking sprachatlas.ch / UZH is for the owner.


## 4. The design

### 4.1 The lexicon

```
concept       id · word class · semantic field · situations
gloss         concept · language (de, fr, it, en, ru, …) · text
form          id · concept · variety tag · written form · spelling variants
              · article/gender · inflection · register · audio
              · status: attested | verified | contested | unknown
evidence      form · kind (dictionary | atlas | corpus | native speaker)
              · reference · who · date · verdict
relation      form ↔ form · false friend | same form | sound-rule derived
```

Rules the build enforces (tests, like today's `word-class.test.ts`):

- every concept has a cell for every shipped dialect (no silent gaps);
- a form shipped to learners is `attested` or `verified`, with evidence;
- a `verified` form has two native speakers of that dialect;
- a form derived by a sound rule is `unknown` until a person confirms it;
- the exported snapshot is the only way data reaches the app.

### 4.2 Courses per learner

`course = target variety + bridge language`. It is chosen per learner, with
the organisation's default, loaded per request. A learner can hold one
production course and opt into listening tracks for other dialects.
Progress stays keyed by course (already true in the database).

### 4.3 Situations

A situation becomes a **script** (roles, what each line does, the bridge
line) plus a **realisation per dialect**, written or approved by a native
speaker of it. A language model may draft a Bernese realisation from the
Zurich one; it never ships without a native's approval. The gate (2.5)
runs on the draft first.

### 4.4 Languages after the dialects

| Step | Languages | What the engine needs first |
|---|---|---|
| 1 | Swiss German dialects | 4.1–4.3 |
| 2 | French, Italian, Romansh | Romansh has five written idioms plus Rumantsch Grischun: the same concept/form/variety model as the dialects. French and Italian: standard spelling (`standardised: true`), so a variant *is* an error. |
| 3 | English, Russian | Cyrillic and transliteration for learners; Russian cases in the inflection field. |
| 4 | Danish, Swedish, Ukrainian, Dutch, Spanish, Portuguese | Nothing new structurally; content and voices. |
| 5 | Hebrew, Arabic | Right-to-left (declared, needs a UI audit); vowel marks optional; verbs agree with the addressee's gender, so the chat must know it; Arabic's spoken varieties under a standard roof fit the same model as Swiss German. |
| 6 | Chinese, Japanese, Korean | Word segmentation (`Intl.Segmenter`, item 2.3.4); readings (pinyin, furigana); tones (Chinese) and politeness levels (Japanese, Korean) as first-class fields, the way `register` is now. |

## 5. Mock-ups

Five phone screens, before anything is built:
`docs/product/mockups/dialects-2026-12.html`.

1. Choosing your dialect (sign-up, one tap; org default pre-selected).
2. A word page: your dialect first, the other dialects with their status.
3. The vocabulary list with dialect labels and "only words that differ".
4. A chat answer that names its dialect and offers the Bernese version.
5. The native speaker's review queue (internal), which fills the grid.

## 6. Scorecard

| Area | Today | Ready for the next dialect? |
|---|---|---|
| Variety identity (tags) | Standard BCP-47 | Yes |
| Engine/pack separation | One seam, contract-tested | Yes |
| Progress storage | Keyed by course | Yes |
| Dialect areas and evidence | 11 areas, sourced | Yes, as a map |
| Vocabulary model | One form per word, Zurich | **No**: needs concept/form (4.1) |
| Content storage | TypeScript files | **No** at 20,000 forms: needs database + export |
| Courses | One per deployment | **No**: needs per-learner course (4.2) |
| Situations | Zurich lines only | **No**: needs script + realisation (4.3) |
| Chat dialect safety | 51 rules + grounding | Partly: grows automatically with 4.1 |
| Scripts: RTL | Declared | Partly: UI not audited |
| Scripts: no spaces (CJK) | Declared | **No**: 25 whitespace splits |
| Native verification workflow | None | **No**: mock-up 5 |

## 7. Order of work (proposed, awaiting the owner's yes on the mock-ups)

1. Concept/form lexicon tables + export + build rules (4.1). Move the 301
   Zurich words in; nothing visible changes. Measure: same tests pass, same
   pages.
2. Per-learner course and org default (4.2), still only Zurich in it.
3. The review queue (mock-up 5) and a Bern pilot grid: the 301 concepts ×
   Bern, filled from sources, verified by two Bernese speakers.
4. Word pages and list with dialects (mock-ups 2, 3); chat dialect label and
   the lexicon-driven leak detector (2.5).
5. Bernese situations, one sector first (care), written by natives.
6. Segmentation helper, then the first non-Latin script.

## 8. Built on 2026-12-14 (step 1, all areas at once)

- **The grid** (`lib/dialects/grid.ts`): meaning × area → forms with the
  share of the area's surveyed places, status `attested`, map cited;
  `unknown` where the atlas is silent, never the Zurich form. Language-neutral.
- **The seed**: `scripts/atlas-grid.ts` (`pnpm run atlas:grid`) counts the
  SDS per area from dialektkarten.ch into `lib/variety/packs/gsw-atlas.ts`
  (generated, counts only). 289 maps, 64 of them about words, 11 areas.
  18 maps are hand-linked to our headwords (`gsw-atlas-links.ts`).
- **Measured, not asserted**: the distance between every pair of areas.
  Most set apart: Valais (55 % of maps differ from the others on average),
  then Sense (54 %); most central: Aargau (37 %). Bern differs from Zurich on
  64 % of word maps and 46 % of sound maps; its nearest is Solothurn (28 %).
- **Zurich checked against the atlas**: 7 disagreements pinned in a test
  (`no`, `merci`, `ame`, `dört`, `ine`, `ufe`, `flicke`), shown on the word
  pages, for Zurich native speakers to settle.
- **Pages**: word pages show the word in every area (mock-up 2); each area
  page has «Good to know» (21 checked facts in five languages), «Words that
  are different here», and its distance and nearest neighbours; the dialects
  page has «Guess the dialect» (70 rounds) and the «most set apart» ranking.

Not yet: the learner's own dialect (mock-up 1), the review queue (mock-up 5),
practice in Bernese, and the licence question to sprachatlas.ch / UZH.
