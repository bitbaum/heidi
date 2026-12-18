# Heidi's learners and buyers: six personas

Written 16 December 2026 for the owner. **These people are composites, not interviews.** Each one is built from figures we have sourced (`docs/product/b2b-strategy.md` §2–3, with links there) and from the learners the PRD says we must serve (`heidi-product-requirements.md` §1). Anything marked **[unverified]** still has to be checked. The first two pilot learners and the first training lead we talk to should replace these with real people.

For each person: what they need, what Heidi already gives them (checked against the code on branch `claude/overnight`, re-checked against `main` and fragheidi.ch on 18 December 2026), what is missing, and what would make them pay and come back.

---

## 1. Ana, care assistant in a Zurich nursing home (B2B learner)

- **Who.** 34, from Portugal, Pflegehelferin SRK, on the early shift in a home in the canton of Zurich. Her Standard German is B1 to B2. She reads the care plans fine.
- **The pain.** The Rapport, her colleagues and above all the residents speak Zurich German. A resident with dementia has lost her second languages and only has the dialect of her childhood left. Ana nods and hopes. (Sourced context: 34,000 assistant-level staff work in Zurich homes. About 45% of Pflegehelfer trainees learn outside their first language. Foreign staff understand dialect, but only 57% say they can speak it. Misunderstood words like «blaase» have led to the wrong examination.)
- **What Heidi gives her today.**
  - The care path and its scenes (handover, night check, residents).
  - Guided lessons: read, practise, test, next.
  - Spaced review of what is shaky.
  - Chat for "what did she just say?"
  - Practice that fits a break between rounds.
- **What is missing.**
  - **Real voices.** The listening check stays closed until 18 recordings exist (0 approved).
  - A Spitex pack for home care.
  - Five-minute sessions shaped around shifts, with reminders at her break time.
  - Offline use in a home's cellar station room **[need unverified]**.
- **Who pays.** Her employer, per seat. Ana pays nothing and would not pay on her own.
- **Why she comes back.** She understands Frau Meier tomorrow morning. And a challenge from a colleague on the same ward («Wer versteht de Rapport besser?»).

## 2. Beatrice, training lead at that home (B2B buyer)

- **Who.** Bildungsverantwortliche Pflege for one home or a small group. She signs off on courses and reports to the Pflegedienstleitung.
- **The pain.** She hires people who cannot yet follow the Rapport, because nursing is the most advertised job in the country (8,623 open posts on 15.11.2024). Classroom dialect courses cost CHF 650 to 2,205 per person and sit outside shift hours.
- **What Heidi gives her today.**
  - The `/organisations` sector pages.
  - The care content her staff will use.
  - The admin "Needs people" page for recordings and line checks.
- **What is missing (the first invoice depends on it).**
  1. **Seats and an invoice.** Organisation pricing (CHF 20/seat planned) is not built.
  2. **A cohort view she may see**: activity and progress in aggregate, never anyone's messages.
  3. **Pilot measures**: before and after on understanding the Rapport. This is the pilot's whole point; the b2b strategy §5 explains why.
  4. A one-page PDF for her own boss.
- **Why she pays.** Safety, faster onboarding and retention. Every carer who stays saves an agency placement.

## 3. Raj, engineer in Zurich (B2C, pays himself)

- **Who.** 31, software engineer, English at work, German A2 to B1. Lives in Zurich with his partner and wants the C permit, then citizenship.
- **The pain.** Courses teach Standard German, but the team lunch, the football club and the neighbours are in dialect. The permit and naturalisation need certified German levels (as far as we know: A2 spoken and A1 written for a C permit, B1 spoken and A2 written for naturalisation **[unverified: check sem.admin.ch before any copy uses it]**), usually via fide.
- **What Heidi gives him today.**
  - Zurich German with Standard German as the bridge.
  - The Swiss Standard German course with writing lessons for forms, e-mails and letters. Written, registered as *building* and hidden: only an admin's preview pass opens it on the live site until people who speak it have read the lines.
  - A fide path (building).
  - Chat for "what does this letter from the Gemeinde mean?"
  - Challenges to send to friends.
- **What is missing.**
  - **A way to pay.** Heidi Plus says "coming soon". This is the single biggest commercial gap. The buyer path has had a dry run (17 December, `docs/payments.md`); the Stripe account and switching sales on are the owner's steps.
  - A fide mock test with a result he trusts.
  - Speaking practice with feedback.
  - Practice tied to his own goal and date: "fide in March".
- **What he would pay.** Plus at about CHF 12/month or 99/year (planned prices). He pays when the fide test date is close and Heidi shows he is ready.
- **Why he comes back.** A daily round that is visibly about *his* next goal. Stammtisch on football.

## 4. Claire, moving to Lausanne (B2C, a new language region)

- **Who.** 40, from Zurich or from abroad, starting a job in Romandie. School French, long forgotten. (The owner is this person.)
- **The pain.** Generic French apps don't teach septante, nonante, the commune office, the health insurer's letter or how Switzerland writes francs and times.
- **What Heidi gives her today.**
  - The Swiss French course: 21 scenes, five paths and words from the Federal Chancellery's instructions. It is registered as *building* and hidden.
  - The engine to switch courses per learner, off by default for visitors; an admin's preview pass opens every course on the live site (`docs/engineering/multi-course.md`).
  - A French voice for the course's lines: pre-rendered with an open synthetic voice (SIWIS), labelled as a machine voice (`public/audio/fr-ch/`).
- **What is missing.**
  - A native reader for every line (none reviewed yet).
  - Recorded human voices.
  - Opening the course to everybody, once the lines are read.
  - Interface text that still says Zurich in places.
- **Will she pay.** Yes, if it is clearly about life in Switzerland and not another generic French app. The same Plus as Raj.
- **Why she comes back.** The commune letter in her hand: chat explains it, then a lesson turns it into practice.

## 5. Olena, newcomer with children (B2C or B2B2C, from zero)

- **Who.** 38, from Ukraine, status S, in a Zurich municipality. Two children at school. Russian and Ukrainian; German from zero.
- **The pain.** Letters from the school, the Gemeinde and the doctor. The parent–teacher talk. Classes are full or at the wrong times.
- **What Heidi gives her today.**
  - A Russian interface.
  - The Swiss Standard German course from zero, including the parent–teacher talk, an appointment e-mail and the residents' office.
  - Chat for letters.
  - The family path.
- **What is missing.**
  - **A Ukrainian interface.** There is a Ukrainian *pack* but no Ukrainian locale. Serving her only in Russian is a real risk.
  - Audio for absolute beginners.
  - A free tier that a social service can hand out (an AOZ-style organisation pass, PRD AI07).
- **Who pays.** Usually the municipality, the canton or a social organisation, not Olena.
- **Why she comes back.** Her child's teacher understood her reply.

## 6. Sofia, here for people (B2C, social)

- **Who.** 29, from Spain, works in hospitality, German B1. She is lonely and wants friends more than grammar. Football and art.
- **The pain.** Language classes are not a place to meet people, and Tinder is not a tandem.
- **What Heidi gives her today.**
  - Stammtisch matching by shared interests: the profile's 14 interests already drive it.
  - Challenges with a leaderboard, and a "disagree" button that notifies the maker.
  - Reading and listening "for you" by interest.
  - Since 16 December, on the live site: Stammtisch suggestions by topic with the day's debate card, debate cards (`/play/debate`), challenges by topic, live rounds on everyone's own phone, and practice rounds that lean toward her interests (`lib/domain/practice/lean.ts`).
- **What is missing.**
  - Two real learners at one topic table: not tried yet (PRD I02).
  - Real-world meetups **[idea, not a commitment]**.
- **Will she pay.** For the social layer, yes: Plus unlocks hosting rooms and unlimited challenges **[pricing idea]**.
- **Why she comes back.** People. A table on Thursday evening.

---

## What all six need, ranked by money and use

1. **A way to pay** (Raj, Claire, Sofia), and **seats with an invoice** (Beatrice). Without them nobody can pay us, however good the product is.
2. **Smart practice: every round chosen for this learner.** Heidi already knows a lot about them:
   - From the profile: reasons, interests, level, focus (understand or respond), difficulty, known words.
   - From their progress: the path and lesson, what is due and what is shaky.
   - From the immediate need: an appointment, a call or a letter coming up.

   Built on branch `claude/smart-practice` (16 December 2026), on the live site since:
   - **Rounds use interests, reasons, work and goal.** A round on everything or on the learner's own situations orders its new questions toward them (`lib/domain/practice/lean.ts`); reviews are untouched. Measured with sport and work: 7.1% of seats matched before, 21.6% after (first sitting 5.0% to 38.8%).
   - **A goal with a date** (exam, start, event) in the profile: rounds lean toward the paths a course marks for it (de-ch's fide path for an exam), the path is recommended, and the next step counts the weeks.
   - **The work they do** (care, hospitality, office, construction, health, school, other), used like interests.
   - **«Why this round».** The start points say where a round comes from and what it leans toward; the session screen says the counted line ("8 questions from your situations: 2 you got wrong last time, 1 to review, 5 new, all about care and work").

   Still missing: practice by skill for a goal (a fide-style speaking or writing task), and lean material for construction, which no course has yet.
3. **Chat that converts.** A guest gets one more reply, then a sign-up that keeps the conversation. Shareable answers bring in new people for free. Both are built and on `main`; the guest limit is live, and share pages sit behind `HEIDI_SHARE_PAGES=1`, off on the live site (`/api/share` answers 404 there, 18 December).
4. **Real voices and native readers** for every course. This needs people, not code. The `/manage/help` page makes asking easy.
5. **Games people return to.** Topic Stammtisch, debate cards, live rounds and challenges by topic (PRD §12, I01–I05).
6. **A Ukrainian interface** before any outreach to newcomer organisations.

## What we did tonight that these people will feel

- **Fewer, clearer first screens:**
  - One next step instead of three.
  - Plain words instead of "lines".
  - A guided path with one button per lesson.
  - A bottom bar with **Practise, Play and Ask Heidi on every page**. Practise stays one tap away everywhere, even where the page's own button is the guided next step.
- **Four more courses built** (Swiss Standard German, Swiss French, Swiss Italian, Romansh), and one engine that can serve each learner their own. All of them are hidden until people have read the lines.
- **Writing lessons** for forms, e-mails and letters (Raj, Olena).
- **The challenge loop** with disagreement and notifications (Sofia, Ana's ward).
