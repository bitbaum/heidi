Last verified: 2026-12-14

# Heidi: the product track, split from the admin track

## Why two tracks

On 2026-12-14 the owner asked to follow Heidi's development in two separate
chats: one for the **product** (what learners see and use) and one for the
**admin portal** (what the owner sees under `/manage`). The work had drifted
from the product into money and metrics; this file is where the product work
picks up again.

| Track | Owns | Branch |
|---|---|---|
| Product | chat and its turns, exercises and sittings, courses and dialects, lexicon, voice and speaking, reading and listening, learner-facing pages (home, plans as the learner sees them, technology page), the model chain's *quality* (which model, in what order, the Swiss German rating) | `claude/heidi-product`, started from `claude/multilang-and-marketing` at the commit this file arrived in |
| Admin portal | `/manage` and `/owner`: money, revenue, the spend gate and caps, own-key limits, the metrics kit (`lib/kits/metrics`), costs and cash, explain this month, growth, organisations | `claude/multilang-and-marketing` |

Both merge through the usual forge merge bridge. Files both tracks touch
(the dictionaries in `lib/i18n/dictionaries/`, `lib/db/schema.ts` and its
migrations) should change in small commits; a migration number taken by one
track is taken: fetch the other branch before generating one.

## Where the product stands (from the repository, 2026-12-14)

- Dialects: the grid across eleven areas, measured distances from the SDS
  atlas, facts and a guessing game; purity guard; course names are tokens
  (commits `6e1416c`, `5102dcf`, `0e65af0`). Design and expert panel:
  `docs/product/dialects-and-scale-2026-12.md`.
- Models: measured floor per course, and the free chain asks models best to
  worst by our own Swiss German rating (`lib/domain/model/measured.ts`,
  `chain.ts`); evaluation method and numbers:
  `docs/product/model-evaluation-2026-12-14.md`. No established Swiss German
  generation benchmark was found; see that doc's sources.
- Free tier runs on free links only; paying tiers and readers with their own
  key reach paid models (owner rule 2026-12-14).
- Product requirements and acceptance checklist:
  `docs/product/heidi-product-requirements.md` and
  `docs/handoffs/2026-12-09-heidi-prd-implementation.md`.

## Product work that was started and is still open

In the order it was raised; none of it is done. Check each against the code
before starting: some may have moved.

1. **Reading real Heidi conversations** to find what fails learners. Waits on
   the owner granting access; do not read production data without it.
2. **Liechtenstein German course groundwork.** Sourced research exists:
   `docs/research/liechtenstein-german-2026-12-14.md` (every claim quoted,
   unverified items marked). Next: the area, facts and a course pack, under
   the dialect purity rules.
3. **Speech comprehension test** (how well the speech path understands Swiss
   German speakers), measured before and after any change.
4. **Technology page showing the measured models**, and rating more models
   (OpenRouter free models need a key the owner provides).
5. **Dialect pages**: fun facts, history, distance, words.
6. **Bern and Valais pipeline**, and asking the learner's dialect at sign-up.
7. **Lexicon**: concept, form and status model, Bern first.
8. **Language plumbing** for courses in de-CH, fr-CH, it-CH, rm.
9. **Visible difficulty and adaptive sittings**; hospital checks; voices in
   practice; paperwork drafts.
10. **Social and game layer** for teams and everyone.
11. **Hero photos** for the public pages.
12. **Scale audit refactors**: `docs/product/scale-audit-2026-12-14.md` ranks
    them.

## How the owner wants product work done

The owner's standing feedback is in this repository's Claude Code memory
(read it at the start): measure first and again after; think as the learner;
never force typing; every question must test something real and say why an
answer is wrong; nothing made up (every fact from a source that was opened);
anything the owner must do comes with an exact link and copy-paste steps; no
scheduled or background job that spends model tokens, state the cost of any
model call; never add Gemini back to the free chain; no model identifiers in
anything pushed; no pull request unless asked.
