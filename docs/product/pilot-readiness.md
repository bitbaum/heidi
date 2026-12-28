# Heidi for organisations: what we build, and what needs other people

Started 2026-12-14. One list of work, in order. "We" means the owner and the
agents working in this repository; anything that needs a person outside that
is in the second list, with what they are asked for.

The pilot is free (`lib/config/sectors.ts`: "The pilot costs nothing. After it
we agree a price per person"). So nothing below blocks a *free* pilot except
what is marked **blocks pilot**.

## A. We build (no one else needed)

Done items keep their date. Each line names where it lives.

1. **Before/after check** — done 2026-12-14. Ten questions at the start, ten
   others after about four weeks, for everyday and care. Tap only, held out of
   practice. Never «Stimmt das?». `lib/domain/check/`. It is a READING
   check: it asks written questions, no audio.
   **Listening check** — built 2026-12-16 for care, not yet open: 9 heard
   lines per set, three or four meanings each (never solvable from the
   options alone), one replay, set A or B first by person, per-line results
   only with consent. It opens when all 18 lines
   have an approved human recording (0 on 2026-12-16; machine voices are
   never dialect, `lib/voice/variety.ts`). `lib/domain/check/listening.ts`.
2. **Team lead's view and printable report** — done 2026-12-13. Team means
   from three sharing members, no names. `app/[locale]/groups/[id]/report/`.
3. **Care guided path: 14 situations in shift order** — done 2026-12-13.
4. **No bare «Stimmt das?» in guided situations** — done 2026-12-14. A line
   that could only be asked as a true-or-false claim is read instead
   (`standardRuns` in `lib/domain/situations/scene.ts`). Of 61 such lines, 6
   got a real question; 55 are read, held as a ceiling by `run.test.ts`
   (each is a question still to write). Why most have none: a choice made from
   their «almost right» meaning is won by «pick the longer one» (taking out
   «nicht» shortens it), so the standard rejects it.
5. **Real questions for care lines** («what is meant?», «which reply fits»),
   each passing the standard's readers who know no Zurich German. Ongoing;
   ten written 2026-12-13/14, four rejected by the standard as giveaways;
   2026-12-14 five more for morning-care, pain and bank. Every scene now asks
   at least three lines.
6. **Organisations as customers.** An organisation account with seats, an
   admin (the lead), its teams, join codes tied to it, and one report across
   its teams — done 2026-12-14 (`lib/domain/orgs/`). The owner creates it in
   /manage/orgs and gets a one-time admin link; the admin's page
   (`/org/<id>`) has seats, a join link, people with check done or not,
   teams of up to 12, and before/after averages from three people up.
   Joining grants the organisation's pass days once.
7. **Social and game layer, for everybody (organisations and private
   learners alike).**
   - done 2026-12-14, «Play together» on every group page
     (`lib/domain/groups/play.ts`): one tap posts a ten-question challenge on
     the group's topic into its chat; a live round opens on the same topic;
     the page shows the group's week (challenges, plays) and the latest
     board;
   - done 2026-12-28, the team's week on everybody's course page
     (`lib/domain/orgs/team-week.ts`): one goal, the sum from three people up,
     never a ranking, not shown to whoever runs the pilot;
   - done 2026-12-28, the team game (`lib/domain/orgs/team-match.ts`): ten
     questions of the team's course, each person once, the team's average
     from three players up, against any other team that plays behind the
     same link; started from the course page or the lead's page, where the
     live round for a team meeting is linked too. The lead plays like
     everybody and sees no single result;
   - still to build: recognition that names effort, not rank.
8. **Difficulty you can see, and that follows the learner** — already there
   (corrected 2026-12-14; an earlier note here said it was not). Every
   question shows a difficulty chip, Easy / Medium / Hard (`levelBadge`,
   `question-card.tsx`); a sitting can be made easier or harder; and it moves
   by itself after a run of right or wrong answers (`autoHarder`,
   `autoEasier` in `use-sitting.ts`).
9. **Checks for hospitals, employers, schools, relocation.** Four situations
   each; besides «find the German word» they have 0–1 fair questions
   (measured 2026-12-14), so no fair check can be drawn. Each needs about
   eight «what is meant?» or «which reply fits» questions first.
10. **Recorded voices in practice.** Native recordings by link exist
    (`lib/domain/review/recordings.ts`); approved ones should play wherever
    their line is shown, not only on the scene's lines page.
11. **Paperwork drafts.** Pilot agreement, data-processing agreement
    (Auftragsbearbeitung, DSG Art. 9) — drafted 2026-12-14 in German,
    `docs/product/paperwork/`. The invoice waits for the owner's bank details.
    Open point for the lawyer: no data-processing agreement exists with the
    AI vendors (`lib/config/privacy.ts`).

**The whole path, one next step for each person** — done 2026-12-28. The rules
are `lib/domain/orgs/journey.ts`: first check, eight situations, second check
from two weeks on, a confirmation without a score or a level
(`me/course/[id]`). The lead's stage and message: `org/[id]`. The owner sets a
pilot up from its request and extends it: `manage/orgs`. To show in a meeting:
`/organisations/demo`, the same components with an invented team.
A team can join together on one Wi-Fi: forty sign-ups an hour from one network
address (`arrivalsPerHour`, `lib/auth/index.ts`); it was five.

**A pilot opens by itself** — done 2026-12-28 (`lib/domain/orgs/self-start.ts`).
Whoever asks with a work address gets a mail; its link opens their team page:
12 seats, 42 days each, at most CHF 20 of AI in thirty days, three pilots per
domain a month. The owner gets a mail and can stop it in `manage/orgs`. An
address anybody can have (Gmail, Bluewin) waits for the owner, as before. The
lead gets at most six mails, one for each step (`mail-kinds.ts`, `lead-mails.ts`);
they can turn them off on their page.
The first mail to an organisation asks for one thing, trying a situation, and
its page has a message to pass on to whoever decides (`pass-on.tsx`).
**Who sees what** — done 2026-12-28. A seat reads «Heidi Team», whose and until
when, with nothing to buy (`lib/pay/plan-badge.ts`); the lead has the same access
without taking a seat. A member's home page starts with the course's next step.
After a week they answer two questions (`voice.ts`); the lead sees totals from
three answers up and has a text with the result for whoever pays.

**What we measure** (`pilot-funnel.ts`, shown in `manage/orgs`): asked, opened,
team has joined, first number, result, wants to go on. The one to watch is the
first number (three first checks), and that it comes within seven days.
**Open:** after the result, what it costs: a price per person, an offer and an
invoice (B1, B2).

## B. Needs other people (reach out)

| # | Who | What we ask | Blocks |
|---|-----|-------------|--------|
| 1 | A Swiss lawyer (data protection, contracts) | Review the pilot agreement and the data-processing agreement drafts (A11), and decide how the team chat's AI vendors are covered | paid contract |
| 2 | Owner | Bank account (IBAN, QR-IBAN or not), billing name and address, VAT status, a price per person | invoice |
| 3 | Native Zurich German speakers | Read the care lines (`/situations/<id>/lines`) and record them by link | recorded voices; "reviewed" mark |
| 4 | A nurse or care trainer | Read the 14 care situations for whether they happen like that on a ward | credibility of the care module |
| 5 | Pilot organisations, in the order of `b2b-strategy.md`: PUK Bildung Pflege, SRK Zürich Bildung, Tertianum (one site), Spitex Zürich (after a Spitex pack), Stadt Zürich GFA | One team lead and 5–12 learners for four weeks; the check at the start and end | the first pilot |
| 6 | Readers of French, Italian, Russian, Romansh | Check the machine-drafted glosses and screens (marked unreviewed in the files), including the new organisation and «Play together» words | quality in those languages |
| 7 | A hospital nurse, an HR person, a teacher, a relocation agent | Say which lines of their four situations matter most, so the eight check questions per sector are about the right things | sector checks (A9) |

Outreach is one-to-one (BAKOM: no bulk mail).
