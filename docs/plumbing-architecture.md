Last verified: 2026-12-09

# Modular plumbing: any language, profession, register or path

Heidi launches on Zurich German (`gsw-zh`) for adults in Switzerland. Its
engineering goal is broader: keep the **plumbing** (engine, storage, checks,
learning loops, passes) independent of the **liquid** (the taught language,
workplace domains, register and guided paths), so adding Swiss Standard German
(`de-CH`), the other Swiss national languages (`fr-CH`, `it-CH`, `rm`) or global
languages (such as Danish, English, Spanish, Arabic, Hebrew, Ukrainian, Polish,
Russian, Portuguese, Chinese or Japanese) never forces a rewrite.

For cloning this repository into a standalone sibling app today, see
[clone-a-language-app.md](./clone-a-language-app.md). This document records the
multi-axis seams that keep one engine reusable across courses and audiences.

## 1. The five orthogonal axes

| Axis | Owned by | What changes per product or course |
| --- | --- | --- |
| **Course & variety** | `lib/course/registry.ts`, `lib/variety/pack.ts` | `entry: "sibling"` (dialect from a close language) or `entry: "zero"` (from scratch with CEFR `DeclaredLevel`), rules, leaks, vocabulary, speech profile |
| **Script & direction** | `Orthography` in `lib/variety/pack.ts`, `DISPLAY.dir` in `lib/variety/display.ts`, `localeDirection` in `lib/i18n/locales.ts`, `app/[locale]/layout.tsx` | `direction` (`"ltr"` \| `"rtl"`) stamped on `<html dir>` and target display projections; `wordSeparation` (`"space"` \| `"none"`) so CJK packs do not assume space-delimited words |
| **Professions & life contexts** | `lib/situations/pack.ts` (`SituationPack`, `REASONS`), `lib/situations/packs/` | Workplace and life scenes (`care`, `hospital`, `school`, `work`, `moving`, `everyday`, plus future sectors such as gastronomy, IT, retail or arts) added as data without touching UI code |
| **Register & guided paths** | `Situation` / `Phrase` (`register`), `lib/domain/practice/`, `lib/domain/profile/course-map.ts` | Future register tags (`youth`, `workplace`, `literary`) and ordered path blueprints chain the existing primitives (listen → situation → drill → speaking/chat checkpoint) rather than building parallel apps |
| **Audience safety boundary** | Future `audience` gate (`adult` \| `teen` \| `child`) | *Not a UI skin.* A child mode needs a review of applicable consent and privacy rules, isolation from adult social surfaces (Stammtisch, open exchange, direct messages), and strict content guardrails. Deferred until adult and organisational courses are validated |

## 2. Expansion order (without diluting launch focus)

1. **Zurich German (`gsw-zh`, active today)**: prove comprehension, everyday
   Swiss correspondence, and organisational pass codes (`pass_codes`).
2. **Swiss German regional varieties**: deepen coverage with reviewed regional audio, vocabulary and contrast exercises.
3. **Swiss Standard German (`de-CH`, Course #2, `entry: "zero"`)**: already
   modelled as a `roof` bridge in `lib/variety/pack.ts`. Promoting it to its own
   work-and-daily-life course unlocks Swiss employers and integration courses
   (beyond exam-only prep) while reusing `SituationPack` and everyday chat.
4. **Other Swiss national languages (`fr-CH`, `it-CH`, `rm`)**: reuse the same
   workplace and daily-life situation blueprints across Switzerland's language
   regions.
5. **Global languages (`da`, `en`, `es`, `uk`, `pl`, `ru`, `pt`, `ar`, `he`,
   `zh`, `ja`, …)**: pour new `VarietyPack` + `SituationPack` data through the
   same engine, adding ruby/transliteration and non-space tokenisation when the
   first CJK pack lands.

The production practice bank accepts a course, its variety pack and situation
packs. It rejects a mismatched variety, filters scenes to the taught variety
and uses course-specific item IDs. The Ukrainian fixture exercises this same
builder without enrolling anyone in a Ukrainian course. Zürich IDs retain
their existing format. Each question bank uses its own variety rules, bridge vocabulary and claim
balance. The German class and suffix heuristics apply only to German bridges.

## 3. Remaining seams before a second course shares one deployment

These are tracked explicitly so nobody discovers them late (and deliberately
left unbuilt until Course #2 starts, keeping the schema and UI free of unused
code):

1. **Composite primary key on `progress_devices`** (`lib/db/schema.ts`): include
   `course` in the primary key in its own additive migration.
2. **Course switcher & runtime course resolution**: replace the single
   compile-time `ACTIVE_COURSE` constant (`lib/course/registry.ts`) with a
   route/session-resolved course while preserving bare IDs for `DEFAULT_COURSE`.
3. **Org & bundle passes**: define which courses each purchased bundle covers
   before wiring course-level access. Adding a course must not silently expand
   an existing grant.
4. **Logical CSS for RTL**: use logical spacing/alignment properties
   (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`) in new shared components so
   RTL locales and packs render cleanly once `<html dir>` flips to `"rtl"`.
5. **Course-agnostic shell copy**: avoid adding new Zurich-specific nouns into
   shared dictionary chrome; read `DISPLAY.endonym` or course metadata instead.

## Guided learning and editorial rollout

Start with Zürich German and deepen Swiss German coverage before widening the
catalogue. Review each regional variety with speakers. Label where a recording
or expression comes from, and teach learners to recognise variants without
grading another dialect as a mistake. Then expand to Swiss Standard German,
French, Italian and Romansh. English, Russian, Danish, Ukrainian and other
languages follow as reviewed courses.

Each path should give learners numbered lessons, a clear next lesson, and a
checkpoint that shows what they can do independently. Start with a short
Zürich workplace path. Lesson 1 practises hearing and understanding an
instruction. Lesson 2 practises asking for clarification. Lesson 3 puts both
skills into a conversation. The path should point to existing exercises by
stable IDs so revisions do not erase completed lessons.

Keep the existing social surfaces. Offer a relevant tandem, tutor or group
practice prompt after a lesson, with a solo route available for learners who
cannot find a partner. Let learners choose what they share. Keep private
progress private by default. Use the same situations to give partners something
specific to practise together, then let the learner record what they can now do.

The initial Zürich path uses the learner's saved path choice, reasons and
interests to choose a setting. Within that path, self-reported comprehension
and a learner-set priority choose whether understanding or replying comes
first. Existing scene evidence advances the recommendation, and a matching
unfinished practice session takes precedence while it is resumable. The
dashboard and practice page display the same recommendation. Turn-taking
prompts can be opened as editable drafts in Heidi's existing conversation
mode. Each path offers an unfamiliar checkpoint as a draft for a conversation with Heidi. Its feedback is conversational and does not set a mastery state.

The first regional review candidate is a Bernese listening lesson on «äuä».
A public-domain [recording](https://commons.wikimedia.org/?curid=483760)
demonstrates the sound. [The dialect dictionary](https://www.berndeutsch.ch/words/13194)
and [the linguistic analysis](https://www.swarthmore.edu/sites/default/files/assets/images/linguistics/MasonHartley.pdf)
document why the learner needs a situation before choosing a meaning. The
isolated clip can introduce recognition. Before publication, review two
original contrasting exchanges with a Bernese speaker and record those
exchanges with their reuse permission. A single isolated token cannot
demonstrate how tone and context change the meaning.
