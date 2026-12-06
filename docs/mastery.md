# What «100 %» means

> "When a person has 100% result on a topic, it means they consistently make no mistakes in exercises, know all the relevant vocabulary, do exercises of any difficulty." (G, 2026-12-05)

A topic (a situation, a grammar topic, a group of the word list, the whole course) has one percentage. It is computed in one place, `lib/domain/mastery/mastery.ts` (`masteryOf`), from the learner's own records in their browser. The situation page, Home («Wo stehe ich?»), the vocabulary page and the grammar page all call that function, so one topic shows one number wherever it appears. No model is asked and nothing is estimated.

## The four parts

Each part runs from 0 to 1.

| Part | Weight | Complete when |
|---|---|---|
| **words** | 0.3 | every word of the topic is **known** (asked at least 4 times, at most a fifth missed: `mastered.ts`, **and** answered right at least once at Medium or harder) **and steady**: its review schedule has reached 21 days of stability (`STABLE_DAYS`, FSRS) **and** it was answered right at the hardest level its questions have, Hard for most words. Known counts half, steady the other half. |
| **sentences** | 0.3 | every sentence the topic's questions are about is **understood** (asked at least twice, at most a third missed) **and has come back and held** (three times). Half each. |
| **clean** | 0.2 | the last **3** sittings (`CLEAN_SESSIONS`), on **different days**, had **no mistake**. A sitting is a day with at least 5 first answers in the topic (`SESSION_MIN`). |
| **levels** | 0.2 | the **hardest level** of every kind of question the topic has (`docs/difficulty.md`) has been answered right. For most topics that means typed sentences and typed verb forms, at Hard. |

The percentage is the weighted mean of the parts the topic has (a grammar topic with no vocabulary leaves the words part out), rounded down. **100 needs all of them complete.** Anything short of that is at most 99.

## Easy counts towards Easy

G, 2026-12-06. A right answer counts at the level it was asked at (`evidence.ts` keeps the hardest level answered right per kind, per topic and per word). A word recognised among four options any number of times is recognised, not known: «known» needs a right answer at Medium (tiles, close forms), «steady» the word's hardest level (typed, for most words), and the levels part needs the hardest level of every kind. So 100 % needs Hard.

## Not one lucky run

One day is one sitting at most, so in a single day `clean` reaches a third and no further. With every other part full, that is 0.3 + 0.3 + 0.2 × ⅓ + 0.2 = 86 %. «Steady» words also need the review schedule to have stretched to three weeks, which takes answers over several days. `mastery.test.ts` answers every question of four situations right, the hardest way, three times in one day, and checks the result stays below 100. It also checks that 100 can be reached: everything right, the hardest way, in sittings spread over about eleven weeks.

## It decays

- A word or sentence whose review is **overdue by more than 2 days** (`GRACE_DAYS`) stops counting until it is answered again.
- A sitting older than **90 days** (`RECENT_DAYS`) no longer counts as clean. A quarter rather than a month, because a topic that holds is reviewed rarely, and knowing it well must not look like having stopped.
- A **mistake** in one of the last three sittings makes that sitting not clean.

## What the panel shows

The situation page's panel (`app/[locale]/_components/mastery/mastery-panel.tsx`), at the top:

- the percentage;
- words known out of the total, with their Zurich article (`s Velo`);
- sentences understood out of the total;
- the grammar points the situation uses, each new / learning / holds;
- recent accuracy: right first answers out of all first answers in the last 14 days;
- the hardest level passed, against the hardest the situation asks;
- what is weak: the words, sentences and kinds of question still missing;
- **one** button, «Bis es sitzt», which practises the weakest part first (sentences or words, whichever is lower; then the kinds whose hardest level is still missing; when only the clean sittings are missing, the questions missed lately).

Two languages at most: the Zurich words and the reader's own language.

## Where the evidence lives

The learner model (`model.ts`) and the review schedule (`memory.ts`) already existed. Mastery needs two things they do not keep: which days a topic was practised and whether those sittings were clean, and the hardest level each kind of question has been answered right at. Both are kept per area in one browser store, `heidi.practice.evidence.v2` (`lib/domain/mastery/evidence.ts`), written by the same call that writes every answer (`lib/browser/record-answer.ts`). It is listed on the privacy page. It does not leave the device, and it is not synced between devices yet, so a second device starts its clean sittings and levels from zero.
