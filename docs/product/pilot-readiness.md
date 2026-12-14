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
   practice. Never «Stimmt das?». `lib/domain/check/`.
2. **Team lead's view and printable report** — done 2026-12-13. Team means
   from three sharing members, no names. `app/[locale]/groups/[id]/report/`.
3. **Care guided path: 14 situations in shift order** — done 2026-12-13.
4. **No bare «Stimmt das?» in guided situations.** A line that could only be
   asked as a true-or-false claim is shown with its German instead. 61 of 413
   asked lines on a first pass (measured 2026-12-14), e.g. «Grüezi mitenand.»
   = «Guten Tag zusammen.»? true.
5. **Real questions for care lines** («what is meant?», «which reply fits»),
   each passing the standard's readers who know no Zurich German. Ongoing;
   ten written 2026-12-13/14, four rejected by the standard as giveaways.
6. **Organisations as customers.** An organisation account with seats, an
   admin (the lead), its teams, join codes tied to it, and one report across
   its teams. Today a team is a study group of at most 12, and codes are not
   linked to anything. **blocks a pilot of more than 12 people.**
7. **Social and game layer, for everybody (organisations and private
   learners alike).**
   - a weekly team goal everybody adds to (collective, never a ranking of
     colleagues);
   - team challenges: the play challenge (ten questions behind a link) made
     from the team's own situations and posted into the team's chat;
   - a team live round started from the team page;
   - recognition that names effort, not rank.
8. **Difficulty you can see, and that follows the learner.** Every question
   has a hardness from 0 to 1 (`lib/domain/practice/hardness.ts`); it orders
   «Harder» sittings and the expert drill, but a learner sees no level, and
   sittings do not adapt to how the learner is doing.
9. **Checks for hospitals, employers, schools, relocation.** Their scenes
   have only «Stimmt das?» claims, so no check can be drawn. They need
   «what is meant?» and «which reply fits» questions first.
10. **Recorded voices in practice.** Native recordings by link exist
    (`lib/domain/review/recordings.ts`); approved ones should play wherever
    their line is shown, not only on the scene's lines page.
11. **Paperwork drafts.** Pilot agreement, data-processing agreement
    (Auftragsverarbeitung, Swiss revDSG), and an invoice with a Swiss QR-bill.
    Drafted here; not usable until list B items 1–2 are done.

## B. Needs other people (reach out)

| # | Who | What we ask | Blocks |
|---|-----|-------------|--------|
| 1 | A Swiss lawyer (data protection, contracts) | Review the pilot agreement and the data-processing agreement drafts (A11) | paid contract |
| 2 | Owner | Bank account (IBAN, QR-IBAN or not), billing name and address, VAT status, a price per person | invoice |
| 3 | Native Zurich German speakers | Read the care lines (`/situations/<id>/lines`) and record them by link | recorded voices; "reviewed" mark |
| 4 | A nurse or care trainer | Read the 14 care situations for whether they happen like that on a ward | credibility of the care module |
| 5 | Pilot organisations, in the order of `b2b-strategy.md`: PUK Bildung Pflege, SRK Zürich Bildung, Tertianum (one site), Spitex Zürich (after a Spitex pack), Stadt Zürich GFA | One team lead and 5–12 learners for four weeks; the check at the start and end | the first pilot |
| 6 | Readers of French, Italian, Russian, Romansh | Check the machine-drafted glosses and screens (marked unreviewed in the files) | quality in those languages |

Outreach is one-to-one (BAKOM: no bulk mail).
