# How hard a question is

Every practice question has a level for each way it can be answered: **Easy**, **Medium** or **Hard**. The level is not chosen by whoever wrote the question. It is computed from what the screen asks of the learner, by one pure function: `lib/domain/mastery/difficulty.ts` (`featuresOf` → `tierOf`). This page and that file use the same numbers, and `difficulty.test.ts` fails when they differ.

Two other things in the code are also called «difficulty». They are unrelated to these levels:

- `lib/domain/practice/difficulty.ts`: the **learner's** setting (easier / fit / harder), on top of where they start. They say how much of the language they follow (`startLevelOf`, the profile), their answers move it from there (`frontierOf`), and what is under where they start is not asked as new (`withoutBasics`).
- `lib/domain/vocabulary/distance.ts`: how far a **word** is from its German (levels 1, 2, 3). Level 3 («different») is the *dialect-only* feature below.

## The features

| Feature | What it means | Read from |
|---|---|---|
| way | how the answer is given: `choose` an option, turn a `card` and mark yourself, `tap` tiles that are on the screen, `type` it with nothing to pick from | the views (`waysOf`) |
| support | the meaning of the answer is on the screen while answering | the kind's view |
| length | words in what has to be understood or produced | the question's text |
| dialect-only | nothing in German leads to the Zurich word (distance level 3) | `source.level` |
| forms required | only the right verb form or article counts | the kind; a typed sentence |
| close distractors | a wrong option is one or two letters from the right one (de / d / s, gaht / gaat) | the options |
| decoys | meanings on a matching board that belong to no word: 0, 2 or 4 (`practice/match-decoys.ts`) | the board as shown |

## The points

- way: choose 0 · card 0 · tap 2 · type 4
- support: −1 when the meaning is shown
- length: +1 from 4 words, +2 from 8
- dialect-only: +1
- forms required: +1
- close distractors: +1
- decoys: +2 when a matching board has meanings left over, +3 from four

A matching board is shown with 0, 2 or 4 extra meanings by the learner's own setting (easier, just right, harder). The extra meanings are chosen when the board is generated, hardest first: the same field of meaning, a word that sounds alike, a meaning that looks alike, the wrong form of a right meaning. In the points a board is still chosen, so `tierOf` never calls it Hard, and that is what an answer on it counts for in mastery. Its **badge** says the level the board was built at instead (`lib/domain/mastery/badge.ts`, `badgeTier`): no extra meanings Easy, two Medium, four Hard. So on «harder» a board is badged Hard, the same word the board's own levels use, and the badge's panel lists the extra meanings as the reason.

The badge on a question opens a short list of why it has its level (`reasonsOf`): the same inputs as the points, plus what the learner's record says about the question (new to them, or missed last time), which is why it is asked the way it is.

## The levels

- Hard: typed and 5 points or more
- Medium: 2 points or more
- Easy: the rest

**Hard needs typing.** A question that can be answered by picking cannot be Hard, however close its options: choosing tops out at 0 + 2 + 1 + 1 + 1 = 5 points and is still Medium. Typing alone is not Hard either: a common word with its meaning shown is 4 − 1 = 3, Medium. It takes one more real demand on top of writing it yourself: a sentence, a dialect-only word, or a verb form or article that must be right.

So, in the words of the brief:

| Level | What it is |
|---|---|
| Easy | recognition with a choice, the meaning (Standard German or the learner's language) shown, short, frequent words |
| Medium | a choice among close variants, tiles, short sentences built from tiles, some dialect-only words |
| Hard | typed with no options and no gloss, full sentences, conjugation and articles must be right, dialect-only words |

Speaking is marked like typing. No practice question records speech yet, and listening has one speed (the recording), so «listening at natural speed» is not a feature here yet.

## Which way is asked

No screen offers a choice of way any more (G, 2026-12-06). Heidi picks it per question from the learner's record (`ladder.ts`, `docs/method/direction.md`): recognise, choose the Zurich word, build from tiles, type. Every question card carries a translated chip with its level for the way it is asked (`question-card.tsx`, `data-difficulty`): `badgeTier` of the question as shown.

## Ways per question

| Kind | Ways |
|---|---|
| translate (sentence, or a word's example sentence) | tap, type |
| form (conjugation drill: gah, si, ha, cho, müesse, chönne, wele, tue, gseh) | choose, tap, type |
| form (other verbs) | choose |
| build, gaptext | tap |
| card, recall, cloze | card |
| article (step 2 writes the article just chosen, so the choice decides it) | choose |
| everything else | choose |

## The audit

`difficulty.test.ts` tags every generated question (`tagged`) in every way it can be answered and checks that each kind × way falls in its expected range: typed sentences and typed verb forms are Hard; tiles are Medium; choosing and cards are Easy or Medium, never Hard. It prints the counts per kind × way. Mastery (`docs/mastery.md`) reads the same levels: 100 % needs the hardest level of every kind a topic has.

## Wrong options

A choice is only as hard as its wrong options. Since 2026-12-06 every wrong option of a word question (`meaning`, `pick`) is a word of the same small field of meaning: meals with meals, weekdays with weekdays, ways of moving with ways of moving (`lib/variety/packs/gsw-zh-semantic.ts`, read through `kinds/field.ts`). The one exception is the confusion the pack names on purpose: a false friend's assumed meaning, a homograph's other sense. A word in no field, or whose field leaves fewer than three fair wrong options, gets no meaning question; it is still asked as a card, in its sentence and in the grid. `kinds/distractors.test.ts` checks every generated question against its field.

Audit of the bank on 2026-12-06: 124 of 135 meaning questions had at least one wrong option from outside the word's field (311 options), and all 143 gap questions offered the same few small words whatever the gap. After: 101 meaning questions and 125 gap questions, every wrong option in the word's field (the four «outside» options left are the named homograph or false-friend traps).

Tighter, the same day: a field is one kind of thing a reader could really hesitate between. «things» (a comb, slippers, a bag), «home», «places», «spans», «people», «body», «transport», «money», «work», «moving» and «telling» were split into sub-fields: containers, footwear, toiletries, rooms, parts of a building, vehicles, the street, papers, jobs, ailments, dayparts and so on. A sub-field too small to fill three wrong options from the course gets **decoys** (`ZURICH_FIELD_DECOYS`): more things of the same kind, written in the bridge language and glossed in every reader language (`glosses/gsw-zh.*.ts`, `authored`). They are offered only as a wrong meaning in the gsw → reader direction, never as a Zurich word, so they claim no Zurich form and need no source. None of them is a meaning of a word in its field. «Säckli» is now asked among «Korb», «Dose», «Kiste» (basket, tin, crate). Measured against the new sub-fields, 48 of the 93 gsw → reader option sets before this change had a wrong option from another kind of thing (112 options). After: 98 meaning questions (94 gsw → reader, 4 from German), none outside the sub-field. 34 of them use decoys (55 options). Gap questions: still 125.
