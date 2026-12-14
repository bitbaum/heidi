Last verified: 2026-12-14

# Can the AI that writes Heidi's content write the dialects? Measured

Asked by the owner on 2026-12-14: content will be written by the same AI that
builds Heidi, so how good is it per dialect? This is the measurement, run in
the session, with no model API call and no cost beyond the session.

## Zurich German: the 40 lines of the model evaluation

The same 40 lines `pnpm run model:eval` asks every model
(`lib/domain/bench/models.ts`, `samplePairs(…, 40)`), Standard German side
only; Heidi's Zurich lines were not looked at before writing. Scored with the
same `evaluate` and `summarize` as the models. Answers:
`docs/product/dialect-writing-test/zurich-40.json`.

| | Best free model (gpt-oss-120b) | This AI |
|---|---|---|
| Write chrF against Heidi's line | 69.2 | **88.0** |
| Rule-clean (Heidi's gate) | 85% | **100%** |
| Clean and nothing left untranslated | 65% | **87.5%** (35 of 40) |

The 5 flagged: «sie» where Zurich says «si», «darf» where Heidi has «törf»,
«hoch» where Heidi has «höch» (three real slips); «dringend» and «Nachttisch»
(Heidi's line words it differently; arguably not wrong).

## Bernese and Valais German: the atlas's words from memory

The 59 whole-word maps of the Linguistic Atlas of German-speaking Switzerland
(SDS) that the dialect pages use, written from memory for Bern and Valais,
then compared with the atlas's forms for that area (`cellShows`: any form the
atlas records for at least 15% of the area's places, any spelling).
Words whose atlas forms had already been on screen in the session were left
out (Bern 6, Valais 9). Answers:
`docs/product/dialect-writing-test/bern-valais-atlas.json`.

| Dialect | Matches the atlas |
|---|---|
| Bernese (Bärndütsch) | **36 of 53 (68%)** |
| Valais (Wallisertitsch) | **18 of 50 (36%)** |

Not every miss is an error: the atlas is from 1939–58, and some answers are
today's forms (Bernese «Näbu» for Nebel) or spelling variants («Wiehnacht»
against «Wienacht»). Many are real errors: Valais has its own words where this
AI wrote Bernese or general ones («daa» for dort, «embruf» for hinauf,
«büeze» for flicken, «esie» for jeweils). For Bern it missed «albe» for
jeweils (and gave «albe» to Valais instead) and «Hebi» for Hefe.

## Every Swiss area, and a smaller model for comparison

The same 59 atlas words for the eight areas this AI had not seen in the
session (answers: `dialect-writing-test/eight-areas-atlas.json`), and the
whole test, Zurich lines and all eleven areas, given closed-book to a
smaller model (Sonnet; no tools, one reply; answers:
`dialect-writing-test/sonnet-closed-book.json`). Same scoring.

| | This AI | Smaller model |
|---|---|---|
| Zurich 40 lines: clean, nothing untranslated | **87.5%** | 82.5% |
| Zurich 40 lines: chrF | **88.0** | 73.2 |
| Eastern Switzerland | **76%** | 66% |
| Central Switzerland | **69%** | 49% |
| Bern | **68%** (of 53) | 56% |
| Glarus | **68%** | 46% |
| Solothurn | **66%** | 58% |
| Basel | **63%** | 54% |
| Aargau | 63% | 64% |
| Sense | **44%** | 36% |
| Graubünden | **44%** | 34% |
| Valais | **36%** (of 50) | 19% |

The smaller model is cheaper per token, but the whole closed-book test
cost it about 75,000 tokens: writing is cheap for either. It is worse on
ten of eleven measures, often by 10 to 20 points, so content is written
by the stronger model. Both know the central lowland dialects best and the
Alpine and border dialects (Sense, Graubünden, Valais) worst; Liechtenstein
is expected to be in that weak group.

## Liechtenstein

Not measured: Liechtenstein is not in the SDS, and the only sourced forms
(the research note's tables) had been read before a blind test could be
set up. Its written evidence is thin (about 20 sourced words, 21 sound
features).

## What follows for content

- Zurich: this AI writes, every line marked as not yet checked by speakers;
  readers and learners correct it («Not right?» everywhere).
- Central lowland dialects where this AI scored about two in three or better
  (Eastern Switzerland, Central Switzerland, Bern, Glarus, Solothurn, Basel,
  Aargau): drafts, marked as not yet checked, compared with the atlas
  wherever it has the word.
- Sense, Graubünden, Valais and Liechtenstein: nothing from memory. Only
  forms a published source gives, with the source named.
- The learner-facing page `/dialect/how-we-know` states these numbers.

## Raw results
```
{
 "model": "me",
 "answered": 40,
 "asked": 40,
 "writeChrf": 87.99836365439668,
 "understandChrf": null,
 "writeClean": 1,
 "writeNoLeak": 0.875,
 "medianMs": 0
}
NOT CLEAN at-work.2 | Das isch bis am Friitig dringend. | rule findings: 0 | untranslated: ["dringend"]
NOT CLEAN badi.14 | Da darf mer nöd inegumpe. | rule findings: 0 | untranslated: ["darf"]
NOT CLEAN morning-care.19 | Si liit uf em Nachttisch. | rule findings: 0 | untranslated: ["nachttisch"]
NOT CLEAN visitors.17 | Wer isch hüt für sie zueständig? | rule findings: 0 | untranslated: ["sie"]
NOT CLEAN admission.9 | Isch er z hoch? | rule findings: 0 | untranslated: ["hoch"]

baerndueuetsch: 36 of 53 match the atlas (68%), 0 with no atlas answer
als: mine «weder» · atlas wo 68% / wa 33%
ein wenig: mine «es bitzli» · atlas e chli, chlii, chlee 79% / e chlei 23%
nicht mehr: mine «nümm» · atlas nüme, nümme 21% / nitmee, nipmee 19% / nütmee, nüpmee 18% / nümee, nümmee 16%
Christkind: mine «Chrischtchindli» · atlas Wienechindli 61% / Wienacht(s)chindli 36%
Christbaum: mine «Wiehnachtsboum» · atlas Wienacht(s)baum 93%
Weihnachten: mine «Wiehnachte» · atlas Wienacht, Wienächt, Wienecht, Wienicht, Wiecht 59% / Wienachte, Wienächte, Wienacht(e)n 42%
Gruss: mine «Gruess» · atlas grüessech 96%
Grussformen: mine «Grüessech» · atlas guete Tag/Morge / grüezi / grüezi / guete Abe 95%
oft: mine «oft» · atlas mängisch(t) [6/023] 98% / mängsmal [6/023] 33%
jeweils: mine «jewile» · atlas albe 99%
donnern: mine «donnere» · atlas tonnere, tunnere, tannere 70% / tondere, tundere, tandere 29%
Wolke: mine «Wulche» · atlas Wulch(e), Wulhe 50% / Wolk(e), Wolgge 37% / Wolch(e), Wolhe 18%
Nebel: mine «Näbu» · atlas Nä(ä)bel, Nä(ä)fel 99%
herauf: mine «ufe» · atlas ueche 28% / uehe 26%
hinauf: mine «ufe» · atlas ueche 32% / uehi 32%
annähen: mine «aanääie» · atlas aanääje 89%
Hefe: mine «Hefe» · atlas Hebi 91%

wallisertitsch: 18 of 50 match the atlas (36%), 0 with no atlas answer
noch: mine «no» · atlas noch 41% / nuch 24% / nu 21%
nur: mine «nummu» · atlas nume, numme 84% / nur 32%
sonst: mine «süscht» · atlas susch 62% / süsch 21% / suschter 18%
wieder: mine «widr» · atlas mum, amum, num, ... 84% / wider 55%
Christkind: mine «Chrischtchindji» · atlas Chrischindli 58% / Chrisch(t)chind 45%
Christbaum: mine «Chrischtboum» · atlas Chrischtbaum 85% / Wienacht(s)baum 15%
Weihnachten: mine «Wiehnacht» · atlas Wienachtu, Wienächtu 58% / Wienacht, Wienächt, Wienecht, Wienicht, Wiecht 24% / Wienachte, Wienächte, Wienacht(e)n 21%
Gruss: mine «Gruess» · atlas guete Tag 100% / guet Tag 18%
Grussformen: mine «Grüess di» · atlas guete Tag/Morge / guete Tag / guete Abe / guete Abe 97%
Anrede: mine «Ier» · atlas iir 97%
oft: mine «oft» · atlas mängisch(t) [6/023] 85% / mängsmal [6/023] 50% / vil [6/022] 24%
jeweils: mine «albe» · atlas esie, sie, esienig 97%
früher: mine «friener» · atlas früejer 97%
regnen: mine «räägnu» · atlas rägne, räggne, rädne, rätne 97%
donnern: mine «dunnru» · atlas tondere, tundere, tandere 52% / tonnere, tunnere, tannere 48%
blitzen: mine «blitzu» · atlas blitze, blitzme, blitzge, blitzle, blitz(e)ne, blitzgne 100%
Wolke: mine «Wolcha» · atlas Wolch(e), Wolhe 48% / Wolk(e), Wolgge 21% / Wulch(e), Wulhe 15% / Wulk(e), Wulgge 15%
Nebel: mine «Näbil» · atlas Nä(ä)bel, Nä(ä)fel 82% / Geifetsch 24% / Biise, Biis 18%
dort: mine «dert» · atlas daa 100%
heraus: mine «üss» · atlas ussa 41% / uusa 31%
hinaus: mine «üss» · atlas uss 42% / uus 39% / uuss 18%
herein: mine «inna» · atlas icha 65%
hinein: mine «inna» · atlas i 82% / ii 15%
herauf: mine «üüf» · atlas embrueche 19% / embruer 19% / embruuf 19% / embruehe 15% / embruf 15%
hinauf: mine «üüf» · atlas embruf 48% / embruuf 42% / uuf 18%
herab: mine «abba» · atlas embriche 70% / apfa 22% / embricher 22%
hinab: mine «abba» · atlas embrii 97%
flicken: mine «blätzu» · atlas büeze 97%
annähen: mine «aaneeju» · atlas aabüeze 100%
schneiden: mine «schniidu» · atlas schääre 67% / schniide 39% / haue 18%
waschen/Wäsche: mine «wäschu» · atlas wäsche / Wäsch 100%
Seife: mine «Seipfa» · atlas Seife, Seefe 100%
```
