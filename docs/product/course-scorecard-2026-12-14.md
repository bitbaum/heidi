Last verified: 2026-12-14

# How far each course is: the scorecard

Asked by the owner on 2026-12-14: how do we measure how complete Heidi is
for each dialect and language, objectively, so we know how far along we are.

## How it is measured

`pnpm run course:scorecard` (`lib/course/scorecard.ts`, tested in
`scorecard.test.ts`). It counts what the repository holds; nothing is
estimated. No network and no model call, so it costs nothing to rerun after
every change.

Three things are reported per subject, because "complete" means three
different things:

1. **Course content, Zurich = 100 %.** Twelve parts a learner uses (enrolment,
   scenes, lines in the taught language, vocabulary, grammar, the rules that
   check answers, exercise templates, guided lessons, reading texts, word
   fields, measured AI models, measured speech recognition). Each part is
   `min(have / Zurich's count, 1)`; the score is their plain average. Equal
   weights on purpose: any other weighting would be a judgement nobody can
   check. Zurich is 100 % by definition, so this says how far a course is
   from what we have already built once, not from what we want.
2. **Evidence gates**, yes or no, taken from the product requirements
   (`heidi-product-requirements.md`: A07–A12, S02, L10). These measure the
   distance to what we want, and even Zurich does not pass all of them.
3. **Groundwork**: what exists for the subject that is not course content yet
   (atlas data, dialect facts, research, an interface in that language,
   bridge material). Listed, not scored.

## Result on 2026-12-14

| Subject | Course content (Zurich = 100 %) | Evidence gates passed | Groundwork that exists |
|---|---|---|---|
| Zurich German | 100 % | 3 of 5 | the interface is translated into it; 64 dialect atlas maps for its area; 2 sourced facts on its dialect page |
| Bernese German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 3 sourced facts on its dialect page |
| Valais German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 3 sourced facts on its dialect page |
| Basel German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 1 sourced fact on its dialect page |
| Central Swiss German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 1 sourced fact on its dialect page |
| Eastern Swiss German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 2 sourced facts on its dialect page |
| Aargau German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 1 sourced fact on its dialect page |
| Glarus German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 1 sourced fact on its dialect page |
| Solothurn German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 2 sourced facts on its dialect page |
| Sense German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 2 sourced facts on its dialect page |
| Graubünden German | 0 % | 0 of 5 | 64 dialect atlas maps for its area; 3 sourced facts on its dialect page |
| Liechtenstein German | 0 % | 0 of 5 | sourced research: docs/research/liechtenstein-german-2026-12-14.md |
| Swiss Standard German | 0 % | 0 of 5 | in the course catalogue (building); the interface is translated into it; 14 register ladders; 1162 Standard German lines, written as the bridge of the Zurich course |
| Swiss French | 0 % | 0 of 5 | in the course catalogue (planned); the interface is translated into it; 4 register ladders |
| Swiss Italian | 0 % | 0 of 5 | in the course catalogue (planned); the interface is translated into it |
| Romansh | 0 % | 0 of 5 | in the course catalogue (planned); the interface is translated into it |
| English | 0 % | 0 of 5 | the interface is translated into it |
| Russian | 0 % | 0 of 5 | the interface is translated into it |

Parts counted (Zurich's count is the reference):

| Part | Zurich |
|---|---|
| a learner can enrol | 1 |
| real-life scenes (care, work, everyday …) | 56 |
| lines written in the taught language | 1162 |
| vocabulary entries | 301 |
| grammar notes and verb tables | 30 |
| rules that check and correct answers | 183 |
| authored exercise templates | 251 |
| guided paths, lessons and checkpoints | 32 |
| sourced reading texts | 8 |
| word fields for practice | 76 |
| AI models measured on this language | 1 |
| speech recognition measured | 1 |

Evidence gates for Zurich:

- yes — Course can be served to learners
- yes — Guided path with checkpoints a beginner can follow
- no — Speech recognition measured against reviewed audio of this variety (only published figures (STT4SG-350), no audio of our own)
- no — A reviewed voice (recorded or labelled synthetic) for teaching examples
- yes — Text models measured on this language
- ? — Lines reviewed by a native speaker (lives in the database, not the repository)
- ? — Learner pilot: independent use observed (PRD first milestone) (an observation, not in the repository)

The two gates marked `?` are outside the repository. What other documents
say about them: none of the 1162 Zurich lines had been reviewed by a native
speaker as of 2026-12-14 (`model-evaluation-2026-12-14.md`, "What it does
not say"). On 2026-12-09, no requirement had every acceptance criterion
verified in production, and the first learner pilot had not been run
(`heidi-product-requirements.md`, delivery status).

## What it says

- **Heidi teaches one course.** Zurich German is the only course with any
  course content. Every other dialect and language is at 0 %: no lines,
  words, checks or lessons in it.
- **The other subjects differ only in groundwork.**
  - Bern, Valais and the other eight Swiss German areas each have 64
    dialect-atlas maps and 1–3 sourced facts, which feed the dialect pages
    rather than a course.
  - Swiss Standard German has the most groundwork. All 1162 Zurich lines
    carry a Standard German version, there are 14 register ladders, and the
    interface is in German.
  - French has 4 register ladders and the interface.
  - Italian, Romansh, English and Russian have the interface only.
  - Liechtenstein has a research note.
- **Zurich passes 3 of 5 gates the repository can see.** It fails our own
  measurement of speech recognition (only published figures) and a reviewed
  teaching voice. Native review and a learner pilot are also not done
  (see above).
- **Why every other course is at 0 %:** four content modules still read
  Zurich directly (scale audit blocker #2). Until they read whichever pack is
  active, a second course cannot be served even with content written. That
  is the next piece of work.
