# Many courses in one deployment

Last verified: 2026-12-31

Heidi serves several courses from one build: Zurich German (`gsw-zh`, the
deployment's own), Swiss Standard German, Swiss French, Swiss Italian,
Romansh and English, all offered (`lib/course/registry.ts`). This page says how a request gets its
course, how to add a course, and what each test guards. Product rules for
courses are in HEIDI.md §4; the stored-progress contract is in
[plumbing-architecture.md](../plumbing-architecture.md).

## How a request gets its course

With `HEIDI_MULTI_COURSE` off (it is on unless set to `0`, `false` or `off`) every request is in the
deployment's own course, `ACTIVE_COURSE`, and the `heidi-course` cookie
decides nothing. Everything below is what happens with it on, or on a device
that holds an admin's preview pass («The preview pass» below).

1. **The choice.** The learner picks a course in the header (from 640px), in
   the phone menu's first row, in settings, or once in the «Which language do
   you want to learn?» sheet, which opens only on a learning page
   (`lib/course/ask.ts`). `switchCourse` stores the choice on the device and in
   the `heidi-course` cookie, then reloads the page (`lib/course/choice.ts`).
2. **The server reads it.** A page calls `pageCourseData()` and
   `pageDictionary(locale)` (`lib/course/request.ts`). Both go through
   `requestCourse()`, which reads the cookie once per request and accepts only
   a course the request may choose (`requestAccess()`, `courseAccess` in
   `lib/course/choice.ts`): a live one, a `building` one named in
   `HEIDI_COURSES_PREVIEW`, or any registered one with a valid preview pass.
   Anything else is the deployment's own course. An API route does the same
   from its own `Cookie` header: `routeCourse(request)` (`lib/course/route.ts`,
   which reads `routeAccess(request)`), then `courseData(course.id)` for the data.
3. **The layout hands it down.** The root layout writes the course id on
   `<html data-heidi-course>` and into `CourseProvider`. A client component
   reads `useCourse()`, `useDisplay()`, `useScenes()` or `useDomains()`
   (`app/[locale]/_components/course/`), so the server's render and the
   browser's are the same course. Code in the browser that no component hands
   a course (the course-keyed stores, the sync runner) reads the attribute
   through `currentCourse()` (`lib/course/current.ts`).
4. **A stored record keeps its course.** A challenge, a live round or a
   Stammtisch table is made in the request's course, which is written on its
   row. A challenge and a round are then read in THAT course for everybody
   (`servedCourseData`, `lib/course/data.ts`): a challenge made in Swiss
   French plays, is marked and is heard in Swiss French for whoever opens the
   link, and the page wraps it in a `CourseProvider` of that course. A row
   whose course the deployment does not serve reads as gone. A Stammtisch
   table is mediated in its course's pack, so a request from another course
   finds it gone rather than mediated in the wrong language. A screen that
   shows such a record asks the API for that course by name
   (`namedCourse`, `lib/course/route.ts`: voices, «I don't agree»).
5. **Code that awaits.** A chat turn awaits a model and keeps reading the
   pack after; its route runs inside `withRequestPack(pack, …)`
   (`lib/variety/request-pack.ts`), and `packInScope()` anywhere below it
   reads that course's pack. A synchronous build of another course's data
   runs inside `inPack(pack, …)` (`lib/variety/scope.ts`).

### The preview pass

An admin learns in a course still being written, on the live site, while
nobody else sees anything change. In Settings, «Courses», an admin (and only
an admin: `users.role = 'admin'`) sees «Preview courses being written».
Turning it on posts to `/api/course/preview`, which checks the role from the
session and sets the `heidi-preview` cookie: HttpOnly, SameSite=Lax, Secure
on https, 30 days. Its value is an HMAC over the user id and the expiry, made
with the session secret (`lib/course/preview-pass.ts`). A request that
carries a valid one is multi-course with every registered course
(`courseAccess(true)`): the header's switcher, the settings choice, the
course question and progress sync for those courses. Checking it is one hash,
no database read. A forged, altered or expired pass is no pass. Turning the
switch off, or signing out, clears the cookie; a pass whose role was taken
away lasts until it expires or the session secret changes. The pages it
previews stay `noindex` and the sitemap does not change.

Not covered: a challenge or live round made in a previewed course reads as
gone, for the admin too (`servedCourseData` answers for everybody, and a
stored record is read without the request's pass).

### One course's data, built once

`courseData(id)` (`lib/course/data.ts`) is the only way to a course's data.
It is memoised per course for the life of the process (`coursesBuilt()` says
which), and builds nothing for a course nobody asks for. The pack, its
situations and its page-safe projection (`display`) are made when the course
is first asked for; the heavy parts are made the first time they are read:

Its questions and situation runs are worked out once per release:
`pnpm run build` and `pnpm run test` run `scripts/prepare-courses.mjs` first,
and production reads its files (`lib/course/prepared.ts`). In development they
are worked out from the source on first use. A new course needs nothing for
this: the script goes through the registry.

| Field | What | Lazy |
| --- | --- | --- |
| `display` | the page-safe projection (`displayFor`, `lib/variety/display.ts`) | no (milliseconds) |
| `domains`, `scenes` | the situations as a page sees them (`domainsFor`, `scenesFor`) | yes |
| `bank` | questions, sector checks, listening checks, «say» items | yes |
| `runScenes`, `outlines` | guided runs | yes |
| `pool`, `mastery` | what a sitting draws on, mastery subjects | yes |
| `reading` | the reading shelf through the course's gate (`shelfOf`) | yes |
| `guided` | guided paths | yes |

The projections are client-safe and shared: `displayFor(course)` is the same
object whether a page reads `courseData(id).display` or a component calls
`useDisplay()`. For the deployment's own course every field IS the old
module constant (`DISPLAY`, `SCENES`, `PACK_ITEMS`, …), so with the switch off
nothing is built twice and nothing changes.

Measured 2026-12-17 against the overnight branch before this change
(`fa2e232`), median of three fresh processes each, heap after two full GCs
(«Measurements» below):

| | before | after |
| --- | --- | --- |
| loading the engine (it builds the default course's bank at import) | 14.4–15.4 s, 19.4 MB | 15.4–15.8 s, 20.4 MB |
| building `gsw-zh` (the default) and reading every field | 221 ms, +0.1 MB | 33 ms, +0.0 MB |
| building `fr-ch` and reading every field (now with its reading shelf) | 919 ms, +0.7 MB | 816 ms, +0.9 MB |
| building `rm` and reading every field | 265 ms, +0.2 MB | 251 ms, +0.1 MB |
| asking for a built course again | under 0.01 ms | under 0.01 ms |

The default course got cheaper because its projection is now the module
constant itself (`displayFor` returns `DISPLAY`) instead of a second copy.
The machine was shared with other builds, so differences under a second in
loading are noise. What dominates is the default bank built at import: the
next step for scale is to make that lazy too.

### The interface's words

`getDictionary(locale, course)` (`lib/i18n/index.ts`) lays the course's own
sentences over the shared ones, then fills `{variety}` and its forms
(`lib/i18n/course-words.ts`). The shared dictionaries make no claim that is
true of one course only. Where a course needs one («Zurich German has no
official spelling … no forms from Bern, Basel or Valais»), it lives in
`lib/i18n/dictionaries/course-text.ts` under that course, in all seven
locales, and every other course reads the shared sentence with its own name.

## Adding a course

1. **The pack.** `lib/variety/packs/<id>.ts`, listed in `SHIPPED_PACKS`
   (`lib/variety/active.ts`). Its sources, as every pack's.
2. **Its situations.** Its lines for the shared moments
   (`lib/situations/scripts/<id>/`, `situations.md`): written new, or as the
   translation of another course's scripts (`lib/situations/scripts/translated.ts`, Romansh
   from Swiss Italian), which brings that course's meanings along. Its own
   scenes in `lib/situations/packs/<id>*.ts`, listed in
   `ALL_SITUATION_PACKS` (`lib/situations/active.ts`). A scene whose shared
   title does not fit carries its own `words`.
3. **Its content beyond the pack.** `lib/variety/packs/<id>-content.ts`,
   listed in `SHIPPED_CONTENT` (`lib/variety/content.ts`): guided paths,
   authored questions, reading, interest fields, culture, bands, debate cards.
   Each is optional; a page without it shows less, never another course's.
4. **The registry.** An entry in `COURSES` (`lib/course/registry.ts`) with
   `status: "building"`, its names in all seven locales, and every form the
   locales' strings use (Italian `theVariety`, `ofTheVariety`; Russian
   `varietyGen`, `varietyDat`, `varietyPrep`, `varietyIns`).
5. **Its places.** An entry in `COURSE_PHOTOS` (`lib/config/photos.ts`):
   where its scenes, domains and situations page open, each photograph in
   `PHOTOS` with its author and licence read on its Commons page. Without
   one, its pages open on Switzerland's lakes and Alps, never on Zurich.
6. **Its own sentences**, only where a shared one is not true of it:
   `lib/i18n/dictionaries/course-text.ts`, all seven locales. A Swiss German
   dialect course takes `dialectCourse(…)` there, which lays what every
   dialect course says (`course-text-dialect.ts`) under its own.
7. **Its voice.** Where an open voice whose model and data allow commercial
   use exists for its language, an entry in `VOICES` and `COURSE_VOICES`
   (`lib/config/voices.ts`), then
   `node --experimental-strip-types scripts/media/build-audio.ts <id>`, which
   writes `public/audio/<id>/` and its `index.json`. Without one (Romansh
   today) its lines are read by the device's voice.
8. **Look at it.** `HEIDI_MULTI_COURSE=1 HEIDI_COURSES_PREVIEW=<id>`, choose
   it in the header, and walk grammar, reading, listen, a check, the writing
   path, the warm-up and a situation at 360px. A preview course is never
   indexed (`noindex` in the layout).
9. **The tests below**, then remove `status` to offer it.

## What each test guards

| Test | Fails when |
| --- | --- |
| `lib/course/default-constants.test.ts` | a page, component or route under `app/` imports a constant of the default course. The constants are found by following what each module-level value in `lib/` is computed from back to `ACTIVE_COURSE` (58 by the walk), not from a kept list; a file allowed to is listed with its reason, and a stale entry fails too |
| `lib/course/data.test.ts` | asking for one course builds another, or builds its heavy fields before they are read; a page and a component see different projections; a course's bank or runs hold another course's lines |
| `lib/course/identity.test.ts` | a verdict, recording or saved sitting of one course is read in another |
| `lib/course/stored.test.ts` | a stored record type or table does not name its course |
| `lib/course/ask.test.ts` | the course question can open on a sign-in, sign-up, legal, shared-phrase or organisations page, or on the public home |
| `lib/course/choice.test.ts` | the cookie decides the course with the switch off, or a course the deployment does not offer is served |
| `lib/course/preview-pass.test.ts` | a forged, altered, expired or foreign pass reads as a pass, or the cookie loses HttpOnly, SameSite=Lax or its 30 days |
| `lib/course/preview-access.test.ts` | the `heidi-course` cookie alone reaches a building course on a route (`/api/check`) or in progress sync; a non-admin gets a pass; a page or route reads the switches itself instead of `requestAccess`/`routeAccess` |
| `lib/i18n/course-text.test.ts` | a course's own sentence replaces no shared string, is missing in a locale, or the shared sentence it replaces still names Zurich |
| `lib/i18n/course-words.test.ts` | an interface string names a course instead of `{variety}`, or a course lacks a form a locale uses |
| `lib/i18n/dialect-text.test.ts` | a course whose pack is no dialect (no `family`) reads a dialect-only sentence (`course-text-dialect.ts`) or one that names dialect or Zurich, a register label lacks the pack's pronouns (`Orthography.address`), or the Swiss German the other courses read fails the gate |
| `lib/course/offers.test.ts` | the menu offers grammar or customs to a course that has none, or the default course's menu changes |
| `lib/listening/course.test.ts` | a course lists or suggests a listening row in a language it neither teaches nor reads |
| `lib/domain/chat/everyday-course.test.ts` | the chat reads a letter with another course's greetings |
| `lib/variety/leak.test.ts` | engine code names a variety |
| `lib/config/photos.test.ts` | the default course opens on another picture than it did, another course opens on one of its places, or a course's pictures name a scene or domain it does not have |
| `lib/variety/display.test.ts` | a component imports the full pack, or prose meant for maintainers reaches the projection |

The default course must not change: the practice bank, checks, listening
sets, guided runs and «say» items hash the same with the switch off before and
after a change to the engine, and every locale's dictionary for it is
identical («Measurements» below).

## What is still one course

Listed so nobody takes it for done. Each is a file on the allowlist in
`default-constants.test.ts` or a function that reads the default course.

- The dialect atlas and the culture pages: only the default course has
  dialect areas, a word grid and culture records. A course without culture
  records has no customs page (404) and no link to one; a course without
  dialect areas has no dialect picker on the word list, no dialect row in the
  wide menu and no «which dialect?» question in its profile.
- The warm-up's ladder is the course's content (`PackContent.warmup`, ids of
  its own bank): only the default course has one yet. The others link to no
  warm-up (home page, practice, profile), and `/warmup` says so and offers
  practice.
- Grammar topics are the pack's (`VarietyPack.grammar`): Zurich German,
  Swiss Standard German, Swiss French, Swiss Italian, Romansh and English have
  them. A course without any has no grammar entry in the menu or footer, and
  `/grammar` says so and offers the article and verb-form drills its bank has
  (`lib/course/offers.ts` decides every such door).
- Listening sources (`lib/listening/sources.ts`) are Swiss German media. A
  row serves a course when every language heard in it (`HEARD`) is the one
  the course teaches or its sibling (`lib/listening/course.ts`): the default
  course lists all of them, Swiss Standard German the rows marked Standard
  German, and Swiss French, Swiss Italian and Romansh none, so `/listen` says
  so there and offers channels instead. RTS, RSI and RTR rows need someone to
  open and check each one.
- The language exchange's list of languages is the same for every course
  (`lib/domain/exchange/languages.ts`): it is about people. Only the order
  and the first «I learn» follow the page's course (`learnLangsFor`).
- Meanings in a reader's own language are one file per course and language
  (`lib/variety/packs/glosses/<course>.<locale>.ts`), registered in
  `glosses/index.ts`; `glosses.test.ts` names every text still missing, for
  every course. As of 2026-12-31 Swiss Italian en, de, fr, ru and Romansh en, de, fr, it, ru, and as of 2026-12-24: Zurich German en, fr, it, ru; Swiss French
  de; Swiss Standard German fr, it, ru (its bridge is English); English fr, it
  (its bridge is German). A Swiss German page reads the German set (`READ_IN`). Wrong meanings
  that are MADE by turning a sentence are made in the reader's language, with
  the tables of `near-miss-tables.ts` (de, en, and `near-miss-readers.ts` for
  fr, it, ru); a language without tables is not asked «Is that right?». What no
  table can turn in a guided situation is written by hand
  (`heard-misses-*.ts`). Before a new language's tables go in, read every
  sentence they make: French «neuf» is also «new», Russian declines.
- Retold news articles carry no course (`api/cron/reading`).
- A reading text must end on a word question. A text no practised «meaning»
  question can end asks one of the course's other meaning questions
  (`Shelf.fallbackMeanings`: the same questions practice builds from its
  glossed words, distractors of the word's own field). Shelves, 2026-12-17,
  before → after: `fr-ch` 14 → 18 of 21, `it-ch` 4 → 11 of 17, `rm` 3 → 4 of 5,
  the default 61 of 64 unchanged. `de-ch` went from 0 to 16 of 16 when its
  pack got word fields (`de-ch-semantic.ts`) and the English gloss bridge.
- A course entered from zero levels its texts by the CEFR band its writer
  declared on each line (`declaredLevel`, `reading/text.ts`); a course entered
  from a sibling, by distance, as its exercises are. Swiss Italian and
  Romansh everyday scenes declare no band yet, so their texts all stay at the
  last level and are ordered by length.
- A sector check needs ten pairs of «pick», «spot» and «reply» questions on
  distinct lines (`check/forms.ts`). As of 2026-12-24 Zurich German has
  everyday life and care; Swiss Standard German and Swiss French have
  relocation, employers, schools, care and hospitals; English has employers.
  `/check/<sector>` answers 404 where a course has none.
  Each of these sectors has a listening check as well (`check/listening.ts`):
  the wrong meanings are written by hand in `packs/heard-misses-*.ts`, keyed
  by the meaning, so courses that share a meaning share the question. A
  machine voice reads them where it speaks the course's language; Zurich
  German waits for recordings by people.
- Sectors for organisations are built on the default course's situations.
- Usage totals for a run scene are keyed by scene id without the course
  (`api/usage`): two courses with a scene of the same id add to one total.
  Question totals are apart (another course's ids carry its prefix).
- A video keeps one set of questions, for the last course that asked
  (`channels/store.ts`, `videoById`).

## Measurements

The identity check hashes, with the switch off, `PACK_ITEMS`, `ASKED_ITEMS`,
`CHECKS`, `LISTENING`, `SAY_ITEMS` and `RUN_SCENES` from
`lib/domain/practice/published.ts` and `lib/domain/situations/scenes.ts` on
the base and on the change; the dictionary check dumps
`getDictionary(locale, course)` for every course and locale and compares
them. The data measurement imports `lib/course/data.ts` in a fresh process,
then builds one course and reads every field.
