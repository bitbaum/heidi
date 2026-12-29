# Changelog

What changed, and when. `HEIDI.md` is the present tense — what the product IS,
and it must never contradict itself. This file is the past tense, which is a
different job: it is the only place that can say a thing used to be otherwise.

One file, still. §"One file, not four" in `HEIDI.md` is about the DEFINITION
not being spread across four documents that drift; a dated log of changes
cannot drift from a definition because it is not making claims about the
present.

**Derived from the merge history, not written from memory.** Every entry below
corresponds to a merged pull request, and the numbers are those PRs. Where an
entry says something did not work, that is because a later entry fixed it — the
record of being wrong is the part worth keeping.

**This file is the copy the fleet map reads.** `loki.orangecat.ch/api/fleet/map`
ingests it (one `## YYYY-MM-DD` heading per entry, bullets under it); the
bilingual `lib/config/changelog.ts` the site renders from changes in the same
PR. Prose under a heading is for the human reader; only the bullets travel.

---

## 2026-12-29

- On a phone, a tapped button of the bar at the bottom is drawn as the current one at once, until its screen arrives. The five buttons took between 0.3 and 1.7 seconds to answer on the live site and showed nothing meanwhile, which reads as a tap that missed. The behaviour is the site package's (`@bitbaum/sitekit` 0.18.0, raised from 0.16.1), so every product with such a bar has it; nothing in between touches a part this product uses.
- The chat's microphone listens for the language being practised, and its button says which. It always listened for the language of the site, so a learner who spoke the language they are learning got nonsense back. Tried on the live site with the course's own recordings: a French sentence sent from the Russian site came back as «2. Вакансы. Возвращайте мне ваши dates до конца.», and the same recording heard as French came back word for word; a Zurich German sentence came back as Russian words too. In «Talk with Heidi» and in a scene's role play it now listens for the course's language (German for Zurich German, which no recogniser writes down); in an ordinary chat for the reader's own.
- On a phone, the bar above the page is the page's colour. No bar colour was ever sent and the app's manifest named white, which gives the installed app a white bar over a page that is black for every reader whose phone is dark (read from what the page sends; not seen on a phone). The bar now follows the device and a reader's own choice of theme, and the manifest's one colour, shown before the first page, is the dark page's instead of white.
- No field makes an iPhone zoom into the page. Three drop-down lists (the two of the learning path, the scene list of the vocabulary) were seen with text under 16px on the live site; two more fields were written small and four took their size from whatever stood around them. All nine now say their own size, a test reads the rule from the source, and the layout audit measures the drawn fields.
- In the chat, no line under an answer is in a language nobody chose. Seen on the live site in Russian with the Zurich German course: the answer in Zurich German, what it means in Russian, and under them a note in English. The note and the line about the sender's tone are now shown only in the language being learned or the reader's own, and the line in the reader's language only when it is in theirs; the prompt names the language of both lines.

## 2026-12-28

- A learner chooses two things and no third: what to learn, and the language to read the site in. Heidi explains in that language: buttons, meanings, a lesson's goal, grammar rules and the chat. The profile row «Meanings in» is gone: it promised a third language and moved the exercises to another site language instead.
- Every main screen says which course is being learned. On a phone it stands at the top of the five screens with the way to another course; before, a phone showed it in Settings only. A laptop-wide window, whose header has no room for it, shows it in a row under the header.
- A course that is not written in the reader's language says so where it is chosen, on Practice, on the grammar page and where a lesson starts, names the one language it is explained in and offers the site in the languages it is written in. Before, the English course on the Russian site showed English rules beside German translations and said nothing.
- The front page of the English, French and Standard German courses no longer speaks of Zurich German: the dialect check, the sound rules, the moments when German is not enough and the care home's argument stand on the Zurich German course only, and the browser tab names the course being learned.
- Grammar rules: Standard German now also in Italian and Russian, English in French and Italian. «Start now» beside Züridütsch on the languages page starts that course from any other, and the French page no longer says there is no course.

- Every button that asks a model for one answer says what the answer is for and whether somebody is waiting. A model that has just told the chat to try again later is no longer asked again by a button a moment later, and the other way round. The daily retelling of the news, which nobody waits for, steps back while the free models are short.

- The owner calls an organisation with a guide open: what to say, what the other person may answer and what to say then, for seven kinds of customer. It ends in one small next step, and the result is noted in the same place. Before, a model wrote a script at the press of a button, and it was one block of text.
- Whoever was promised a mail on the phone gets it: it is written when the call is noted, stays at the top of the organisation's page until it is sent, and a few days later the organisation is on the call list again.
- «So verkaufst du» in the back office shows everything a customer gets and sees, in order, with the real mails and links to the real pages.
- The growth page starts with the one next thing to do: call somebody, get a list with numbers while there is nobody to call, or write to a customer. For half an hour its button for the list led to a page that does not exist.
- A team plays together: ten questions of its course, each person once on their own phone, and the team's average counts, from three players up. Any other team that opens the same link plays against it. It starts from the course page or the lead's page, lasts a week, and nobody sees a single person's result, the lead included. The same place links the live round for a team meeting. Before, a team had no game of its own.
- A team has a goal for the week that everybody adds to. The course page shows the sum once three people have practised, never who practised how often, and whoever runs the pilot does not see it.

- Somebody with a seat from their organisation sees «Heidi Team», whose team it is and until when, with nothing to buy. Their account said «Heidi Pass» with an Upgrade button.
- Whoever runs a pilot has the full version as well, for the same days, without taking a seat. They decided about something they could only use as a free visitor.
- The home page of somebody with a seat starts with their course's next step. It was a line above a general suggestion.
- After a week the team is asked two questions: does it help at work, and do they want to go on. Whoever runs the pilot sees totals from three answers up, and has a ready text with the result for their management.
- The back office shows how far pilots get, from the request to «wants to go on», and how many days pass until a team's first number.

- Starting a pilot takes one button. The link in the mail proves the address, so it opens the team's page and makes the account; it used to send people to the learners' sign-up page to type the address again and choose a password. An address that already has an account signs in as before.
- Whoever runs a pilot gets the message for their team as a mail at once, hears when the first person joins, and sees the team's first average as soon as three people have taken the check. The first news used to come in the fourth week. Six mails at most, and one reminder if the link was never opened.
- The team's page says «Sie», shows the way from the invitation to the result, and shares the message with one press. Asking for an offer to go on, and asking us anything, are forms on it; the answers are kept there.
- The back office shows for each pilot where it stands, what happened, what goes out by itself next and who waits for an answer, and answers from there. The owner is told whenever somebody starts a pilot, also one the owner opened.
- The second check opens three weeks after the first at the latest. Somebody who had not practised eight situations followed the message to a page without it.
- The links in a pilot's mails ask a signed-out reader to sign in. They showed «page not found».

- One press opens a pilot for a request from a private address, and its link goes out in the same mail everybody else gets. The owner used to fill in a form and copy the link into a letter by hand.
- Trying a situation from an organisation's page is no longer covered by the question which language to learn, and its end leads back to the pilot. The end only offered the next part.
- Whoever asks for a pilot after a mail from us gets no reminder of that mail. The request was not noted on their file.
- The first mail to an organisation is shorter, in paragraphs, signed properly, with a short link. It told people their own job and place.
- An organisation that asks for a pilot with its work address opens its team page itself, from the link in one mail: up to twelve people, free. It used to wait up to two days for an answer. The owner gets a mail and can stop the pilot.
- A whole team can sign up on one Wi-Fi: forty people an hour from one network. After five, the sixth was refused.
- Whoever runs such a pilot gets at most three mails: when nobody has joined, when the second check is due, and when the result is there. They can turn them off.
- The pages for organisations have a message to pass on to whoever decides, and somebody who comes from one of our mails is first offered a situation to try.
- Somebody whose organisation gave them a seat has a page «Dein Kurs»: first check, eight situations of their choice, second check, and a confirmation to print. It always shows the one next step, and «Heute» and «Ich» lead to it.
- The person who runs the pilot sees what is next first, with a message ready to send to the team. Removing somebody or replacing the link asks first, and the AI settings are folded away at the end.
- An organisation's invitation can be taken up with every way to sign in. The only button was «Continue with OrangeCat», which nobody in a care team has.
- The second check opens two weeks after the first. It used to be offered in the same minute, and only the first sitting counts.
- In a course from an organisation, the check says what the organisation really sees: whether it was done, not the result.
- Somebody with a seat is not asked which language they want to learn. Their organisation chose it, and a wrong tap put them in another course.
- `/organisations/demo` shows both pages with an invented team, for anybody who wants to look before asking.
- The owner sets up a pilot from the request itself, gets the letter for the contact person, and can extend everybody's access or change the seats.
- Opening your own invitation as the person who runs the pilot no longer costs you that role.
- The page for organisations says that situations written for one team are open to every learner. It called them the team's own.
- In its last three days, a plan that was paid once says in the chat that it ends, on which day, and that nothing is charged, with a button to extend it. Until now only the account menu showed the date.
- The gift page shows no price while gifts are not on sale. It named CHF 12 for 30 days, more than Plus itself costs.
- The sign-in buttons read «Weiter mit Google» and «Weiter mit GitHub». They said a choice follows, and none does any more.

## 2026-12-26

- Giving money back ends the plan. On «Käufe» the owner presses a button after sending it: the days from that purchase go, other bought days stay, and the amount leaves the figures.
- Money has a page «Käufe»: every payment, whether that person's plan runs, and the orders nobody has paid yet. Until now a purchase was only a number in a total.
- A plan paid once on OrangeCat is counted as one-time revenue. It was counted as recurring, which would have made the figures for investors too good.
- Time bought early has its own payment behind it when it begins. Both payments used to count for the first 30 days, and none for the added ones.
- «Zahlungen» shows the price that is charged when a field is empty, and says what the sales switch really does.
- Heidi Plus gives 900 dictations per 30 days, and Heidi Max 2,700. Plus had 300, which is no more than the 10 a day everybody has for free.
- The plans page tells everybody the same: Plus and Max are paid once, for 30 days or a year, and nothing renews. Until now visitors read «Cancel anytime» and an offer of a separate pass that cost more for the same thing.
- Somebody you reported in the language exchange can be shown again. «Mein Profil» › «Gemeldet oder blockiert» has one button for them, «Wieder anzeigen»: they are back among your partners and in your conversations, and you can write to each other. The report stays with the team, and the list says so. Until now, unblocking a person you had also reported let them see you while you still could not see them, with no way back.
- A new exchange profile starts with «I speak» set to the language you read the site in, not always German, so two newcomers with different languages can find each other. «I am learning» still starts with the course's language; both can be changed before saving.
- Heidi Plus and Heidi Max can be bought on OrangeCat, without a card provider. The button on the plans page makes an order for your account and leads to OrangeCat; when it is paid, the plan starts here by itself. Paid once, for 30 days or a year: nothing renews, time you already have is counted in, and changing between Plus and Max loses no day. Open to the owner now, and to everybody when sales are switched on.

- When the free answers are all taken, the card says when to try again («in 40 seconds», «in about 12 minutes») if a vendor named the wait, in all seven languages; «later» only when nobody said, or it is more than an hour. It said «try again later» every time. The rule for seconds and minutes is the chat package's (`turnFailureMessage`), the time comes from the turn (`backAt`).
- While an answer runs, the box said «Queue a message…» in English in every language. It is in Heidi's words now, as are a failed recording's «try again» and the header of a code block. A test names every label of the chat package that Heidi does not give, so the next one cannot arrive in English unnoticed.
- An answer that takes longer than eight seconds says so («Still on it. This answer is taking longer than usual.», in all seven languages) instead of showing the same three dots until it arrives. From the chat package (`@bitbaum/chatkit` 0.64.0), which also draws «many people are asking» as a calm notice, not in red.
- The chat package is at its newest (`@bitbaum/chatkit` 0.63.0, from 0.58.0): pinned chats, a page for one conversation, messages there at the first paint, titles named by what was wanted.
- The speech recogniser's vendor and models, and the address of the paid model row, come from `@bitbaum/ai-kit` instead of being written here a second time. Nothing changes for a learner.

## 2026-12-25

- Feedback after a role play waits up to 15 seconds for the model that may correct, when it is only briefly busy. Twice in a row Zurich German feedback had come without corrections because that model had said «try again in 6 seconds».
- Feedback after a role play says when your sentences could not be checked, instead of only praising. In Zurich German only a model that passed our test may correct; when it is busy, the feedback used to arrive without corrections and without a word about it.
- Which model is asked first, for how long, and what is remembered about one that just failed now comes from the shared AI package (`@bitbaum/ai-kit` 1.43.0, `planTurn`, `walkWithBudget`, `TurnMemory`). It was written here; it moved so every product gets the same fixes. Nothing changes for a learner. One label is now right: a model that did not answer in time is shown as «timeout» on the models page, not «error».
- Correction to the entry below on OpenRouter's free requests: the account allows 1,000 a day, not 50. The fix stands (a spent day costs one request, not one per model and message); the free models there are simply overcrowded.
- Only a model that passed our own Zurich German test may correct a learner's Zurich German, in the chat and in speaking feedback (`mayCorrect`). A weaker one turned «geschter» into «gschter» and left the real mistake. When the good one is busy, Heidi says so instead of guessing.
- Speaking feedback, the coach and the tables ask the quick models first: feedback took 17 seconds, 15 of them waiting for a slow backup.
- In a conversation the quick models are asked first. When the main one was at its minute limit, a role play waited up to 20 seconds on a slow backup that then failed, while two smaller models answer in a second or two (`talkStanding`). Translations and explanations keep the rated order.
- Heidi no longer corrects Zurich German that is right. «Ich chume mit» was changed to «Ich chum mit» and put into the learner's review, against the course's own table. In a variety with no standard spelling, a word only written another way, or written so by the course itself, is the learner's to keep (`keepRightWords` in `lib/variety/purity.ts`).
- In a role play a colleague greets you as a colleague, not as a shop assistant, and nobody asks «anything else?» after you have paid.
- Speaking feedback, the coach and the other short answers work on the free backup models: these think first, and 120 tokens was all thinking and no answer (`@bitbaum/ai-kit` 1.42).

## 2026-12-24

- The chat no longer uses up the free allowance by asking for it. OpenRouter counts refused requests against the day's 50 for all our products, and every message on a full day asked four models there, twice. A spent day is now left alone until it turns, a busy free model until it is back (`lib/domain/model/free-pool.ts`).
- The chat gets answers from the free OpenRouter models. On a day Groq's allowance was gone it answered nobody: one free model had been retired (`@bitbaum/ai-kit` 1.40.2 has the current list), and the others spent the whole answer thinking. They now have room and time for both (`link-caps.ts`, `turn-walk.ts`).
- In a role play Heidi opens as the other person. The scene is written to the learner («Check in at a hotel»), and she read it as her own part and asked for a room herself (found on the live site); the instructions now say who is who (`roleplay.ts`).
- The printable figures fit a phone: a wide table scrolls in its own section (`@bitbaum/adminkit` 0.9.1).
- A role play that finds every free model taken offers the same situation as a guided run, which needs no model, instead of practice in general. Found on the live site, where the free answers were used up in all four courses.
- **Every answer in one language.** For readers with their own meanings, a guided run printed the right answer in the course's bridge language and the wrong ones in the reader's: the language gave the answer away (found on the live site). All of them are the reader's now, and so are true and false statements, whatever the reader said about their German. The test had asked for the mistake; it now asks for one language.
- A newcomer's first question shows what it means. Over 150 first sittings per course, 48 to 58 opened on a screen with no word in the learner's language; now none.
- Paths, lessons and role plays exist in every language a course is explained in: the English course in French and Italian, 28 Swiss Standard German role plays in Russian. `guided-texts.test.ts` holds every open course to it.
- The back office opens everywhere: metrics and sharing answered 500, because a server page handed words with functions to the browser (`client-words.test.ts` now finds that); «What AI may cost» was black on black; the content screen counts any offered course, not only Zurich German; on a phone a sub-page says its title once.
- Every question type read in all four courses: twelve wrong answers of the English course that nobody would say are rewritten («Muss ich Ihren Pass sehen?» at passport control), and the politeness questions start at B1 in a course from zero.
- Organisation pages read their explanation languages from the course (`course/explained.ts`) instead of saying «in English» of all, show the module before the form, and no longer offer the care course for use in the corridor.
- **More languages explain the courses.** Swiss Standard German in French, Italian and Russian (1,762 texts each), English in French and Italian (693 each), as files under `lib/variety/packs/glosses/`; machine drafts, marked so. «Is that right?» is asked in fr, it and ru (`near-miss-readers.ts`), with as many false claims as the course has: where a language can turn too few sentences, true ones are left out. Fixed on the way: a turned French sentence lost the space before «!», «1er» became «2er», and a telephone number's «01» became «2».
- **English is a course** (`en`, offered): thirteen scenes at work, on the way and among people, ten grammar topics on what German speakers get wrong, four guided paths, «Which reply fits?». The first course explained in German (`german-gloss.ts`), written as content on the same engine; British spelling after the Federal Chancellery's style guide (`en-conventions.ts`).
- A course whose bridge only explains no longer asks for polite words of the bridge language (`laddersFor`), and a language with one «you» reads no register from its translation (`registerMarks`).
- **Swiss Standard German is offered** (`de-ch` no longer `building`, owner's decision: ship what is written and review while people learn). The course menu is on by default (`HEIDI_MULTI_COURSE`: on unless `0`/`false`/`off`). `/languages` lists Hochdeutsch as available and its row starts that course (`course/course-row-link.tsx`). **Swiss French is offered too** (`fr-ch`: 21 scenes, 1,105 questions, 5 paths, 21 role plays, counted 2026-12-24); `/languages/fr` starts the course instead of taking a wish. Italian and Romansh stay `building`; the tests that needed a closed course use Italian now.
- Grammar for the two new courses: ten topics each for Swiss Standard German and Swiss French, with rule, examples and twelve practice sentences per topic. A course's grammar is now content only (`lib/variety/drill-kit.ts`, `lib/i18n/dictionaries/course-topics.ts`), held to one shape by `lib/course/grammar.test.ts`.
- Pages that still said only Zurich German is offered now name the three open courses.
- Care homes in the two new courses: four scenes each (`de-ch-care.ts`, `fr-ch-care.ts`) under the sector id every course shares, with titles, goals, role plays and the checkpoint written once (`care-titles.ts`, `care-guided.ts`).
- Organisations: the owner picks the courses on /manage/orgs, and the join page starts each member in them (`lib/domain/orgs/start.ts`); before, every organisation was Zurich German. The workplace check is counted and opened per course (`checksPerCourse`).
- «Which reply fits» in the two new courses: 17 questions for Swiss Standard German, 24 for Swiss French (`lib/variety/packs/authored/{de-ch,fr-ch}/reply.ts`). Every line is one the scenes already say; none can be answered by length, by likeness or by matching a word.
- The care check before and after, in Swiss Standard German and Swiss French: two forms of ten from 25 readings of the care scenes (`lib/variety/packs/authored/care-gist.ts`). A course without «find the German word» asks what is meant instead (`MEANING_CAP`); Zurich German's check is unchanged.
- The organisation pages name every open course and count what each holds for a sector (`lib/domain/orgs/sector-courses.ts`). White paper: how a question is kept from giving its answer away, and what the check does not show. Roadmap and investor page brought up to date with three open courses.
- Feedback after a role play gives corrected lines and no grammar rules: asked to explain, the free models made rules up. It goes through each line the learner said (`asLinesToJudge`, `roleplay.ts`); before, a small model judged the message that ended the scene and named no mistake. The market in the back office has the count of care homes in French-speaking Switzerland.
- Hospital scenes in Swiss Standard German and Swiss French: emergency, arriving on the ward, going home, the team. Four scenes per course with their own learning path (`hospital-guided.ts`) and a check before and after from 21 readings (`hospital-gist.ts`).
- School scenes for parents in Swiss Standard German and Swiss French: the pickup, the parents' evening, the playground, calling in a sick child. They join the family path each course had (`school-guided.ts`). A school can check before and after, from 27 readings (`school-gist.ts`).
- The first weeks in a new flat, in Swiss Standard German and Swiss French: the handover, the health insurer, something broken, a family doctor. They join the housing path each course had (`relocation-guided.ts`). A relocation service can check before and after, from 28 readings (`relocation-gist.ts`).
- The office in Swiss Standard German (coffee break, phone, meeting) and the yearly review in Swiss Standard German and Swiss French, on the work path each course had (`office-guided.ts`). An employer can check before and after, from 21 readings (`employers-gist.ts`).
- After a release the app opens each course's pages itself (`lib/server/warm-courses.ts`): the first visitor in a course waited up to 12 seconds while its questions were built.
- A course's questions are built about five times faster, and are the same ones (`text/look-alike.ts`, `variety/lookalike.ts`), so the first visits after a release wait less.
- A visitor without an account can play one role play to its end, feedback included, beside the two answers (`scene_turns`, `lib/domain/chat/guest.ts`; owner's decision). Free models only; the sign-up card comes under the feedback.

## 2026-12-23

- The path is drawn (`lessons/path-steps.tsx`): a mark per lesson on Today (also for a returning guest) from the lesson names alone (`lessons/home-path.tsx`; the whole path section there stalled the server under load, and `audit:overlays` now names the requests a page is stuck on), on the lesson and when it is passed. A passed lesson is an `Ending` in the session frame (next lesson, role play, a challenge, the answers explained) instead of a line on a page; a test not passed says «Not yet» with the way back (`lesson.notYet`), not the score as a verdict; the ending's height follows its frame (`100cqh`), so its words are never behind a two-row action bar.
- Deploy: `accept-shorter-page-until` (loki `selfhost-deploy.yml`) says the shorter phone home page is on purpose; #573 was rolled back for it. Remove the line after 2026-12-30.
- One situation, three ways (`situations/scene-flow.tsx`): the run, a round on its lines and the role play with Heidi (`/chat?lesson=<scene>`, now with its own start screen and a way back) link to each other from every ending. The filled button after a sitting is the learner's next step; «Challenge a friend» is a link. «Start» on an ending opens the next run directly, except for a scene with a safety note.
- The phone version is an app (`lib/phone/frame.ts`, `shell/phone-frame.tsx`): below 48rem the site header, menu, footer and launcher give way to five buttons (sitekit's `SiteTabBar`) and a way back. New screens: /me, /me/words, /me/habits, /together, /practice/path. Situations and Settings are rows that open. The back office and a team's page have their own buttons (/manage/more, /org/<id>/progress, /org/<id>/invite). From 48rem nothing changes.
- /investors is a presentation now, up to date and readable on a phone; «Save as PDF» prints one landscape page per part (`lib/config/investors.ts`, `app/[locale]/investors/presentation.tsx`).
- The presentation also runs as full-screen slides, and each reader's link opens a second page with the numbers: what is left of a subscription, what use costs, and a 24-month calculator (`lib/config/investor-model.ts`). They replace private documents kept outside the site.
- New admin page /manage/investors: a personal link to the presentation per person, without a password, with an end date, a count of openings and a way to close it (`lib/domain/owner/investor-links.ts`, table `investor_links`). The owner's own words (who is behind it, what they look for) are kept in the database.
- Admin: the overview says what each screen is for, and Money sorts its sixteen pages under four headings.
- New page /help: the questions that come up most, with the address for the rest, linked from the footer (`lib/config/help.ts`, German and English).
- /contribute: «Read our lines» leads to the checking page (`/situations/review`) instead of the list of situations, where nothing could be checked.
- /plans names only what exists: no «coming» lines on the Plus and Max cards, and no comparison row for a model or recordings that are not there.
- The preview picture of a shared link carries its title in the language of the page (#567).
- The chat has its own state for «the free models are all taken» (`crowded`), with the way to practice and to a key of one's own, instead of «could not answer». Our own example lines are answered once and kept for a day (`lib/domain/chat/starter-answers.ts`).
- A link to a page of your own, opened signed out, only said the page does not exist. It now also offers to sign in and takes you on to that page. In the back office, the form for what AI may cost comes first and keeps what was typed when a number has to be corrected.

## 2026-12-17

- Four more courses written; a clearer first visit (#542, #543). Courses in Swiss Standard German, Swiss French, Swiss Italian and Romansh are written on the same engine as Zurich German. They stay closed until people who speak them have checked the lines. Zurich German plays exactly as before.
- Swiss Standard German: 16 situations and 7 guided paths, one of them for the fide test. Swiss French: 21 situations and 5 paths. Swiss Italian: 17 situations and 4 paths. Romansh (Rumantsch Grischun): 5 situations and 160 words from the Pledari Grond. No line has been read by a native speaker yet, and each course says so.
- Home shows one next step instead of three, and a bar with Practise, Play and Ask Heidi sits at the foot of every page.
- Practice rounds lean toward your interests, your work and a goal with a date, and each round says why it was chosen. Reviews are never pushed out. New profile questions: a goal with a date, and where you work.
- Play opens on «Play now»: one tap, no typing. Challenges by topic, debate cards that never take a side, and Stammtisch tables by topic.
- Without an account the chat gives two answers, then offers a free account that keeps the conversation.
- Organisations: /organisations says what a pilot is on its first screen and has one form to ask for one; /plans has a section for teams; /organisations/brief is a printable one-page brief.
- Guided paths are written in French, Italian, Romansh and Russian too.

## 2026-12-16

- Guided lessons, writing the Swiss way, and challenges as a loop (#534, #537, #538, #539). A lesson is now four steps: a warm-up, the words to read, practice, and a test of six fresh questions where five right passes. Passing moves the path on.
- A lesson you already know can be tested out of; nothing is locked. A failed test offers the situation again and a retake with new questions.
- Practice → «Writing the Swiss way»: four lessons on how Switzerland writes (ss, numbers, times, dates, letters, and Swiss words at work, on the road and at home), each with its source at the Federal Chancellery.
- Challenges: «I don't agree» under every wrong answer sends a reason to the people who write Heidi; the maker of a challenge learns who played; «Challenge back» starts a rematch on the same subject.
- Questions that someone with no Zurich German could answer by counting shared words or picking the odd option out were removed or rebuilt, measured with blind solvers before and after. The warm-up was rebuilt from the questions that pass.
- The listening check with real voices is built and stays closed until 18 care lines have approved recordings. Today there are none, and the page says so.
- Swiss Standard German: 50 more everyday Swiss words (Billett, Perron, Glace, Poulet, Abwart …) with their source.

## 2026-12-08

- Ask Heidi keeps track of a message and its reply (#510). When you paste a message or an e-mail and ask for a reply, Heidi keeps the original message and what you asked for earlier, and no longer swaps sender and recipient.
- Explaining, translating and drafting are chosen from your current request.
- Before writing a reply that needs your decision, Heidi asks what you want to say instead of inventing it.

## 2026-12-05

- Heidi always answers in Zurich German (DHE-22), whatever language the learner writes in; this reverses the reply-language rule of #466/#469. `reply-language.ts`: `replyLanguage()` is the variety, `learnerLanguage()` (the old detector) only feeds Translate, the meaning check and refusals. Replies are pitched at a level from the practice difficulty setting (`level.ts`). Civic questions get a checked fact table (`config/civic-facts.ts`, from the Federal Constitution Arts. 53, 139–142) instead of the invented cantonal veto seen live. `tone`, `toneNote` and `note` are dropped outside mode understand and meta sentences are cut (`meta.ts`), also from stored rows. Suggested replies are asked for in the variety.
- Chat reliability and speed on the page's own path (DHE-19). Measured live on 0806475 with `scripts/ui-turns-soak.mjs`: turns lost, 65-80 s waits. A turn now walks the chain with a clock (`lib/domain/model/turn-walk.ts`): ~10 s a link, the last link standing gets what is left of a 40 s budget, the client waits 75 s. Links that answered empty, timed out or errored sit out a while, rate-limited links stay out for the window their refusal named, the quickest link goes first (`link-health.ts`); the 404 `nemotron-3-super…:free` link is gone. «Try again» re-runs the stored message on the server instead of storing it twice, and hands back an answer that landed late. The history sent to the model is 8 messages, not 12.
- Create account: the code field now appears after «send me a link». The wrapper that listens for `{ code: true }` ignored the real auth client (a proxy over functions, `typeof` is "function"), so no code was ever announced; `sign-up-code.test.ts` now runs against the real client, and `scripts/audit/sign-up-code.mjs` checks the page in a browser.

## 2026-12-04

- Chat: a German question or instruction from the learner («Wie frage ich höflich nach der Rechnung?», «Und wie sage ich das höflicher?», «Was bedeutet Znüni?») is explained in German on every interface language; only a pasted line to decode (the variety, or a bare Standard German statement with no ask) still falls back to the history, then the interface (`GERMAN_ASKING` is now: a question mark, a question word, a request verb or a first-person ask, on top of two German words). The answer carries the language it was explained in (`Answer.explainedIn`, inside the stored answer, no migration) and the chat's footer line reads it, falling back to the interface language on old rows (`lib/i18n/explained-in.ts`). A first try that failed because every free model answered «busy» without saying for how long is retried once after three seconds, before any text was shown; timeouts are not retried.
- Stammtisch: a filtered line (mouth or ears) reaches the reader as a neutral «Heidi filtered something here.» with the filtered mark, no longer as a line of the topic in the sender's place; the sender sees their own words marked as filtered with «Heidi did not pass this on.» (`lineFor`, all seven dictionaries). `safety.onFlag` stays in the rulebook and no longer changes what a reader sees. Leaving a table and being silent past the presence window are covered by tests: the other person's next poll shows the seat gone, or away. Layout at 390 and 1366 px: the filters sit above the composer in the flow, the composer is sticky at the dock's edge (`--dock-room`), and the newest line scrolls to above both (`table-layout.test.ts`).
- Chat: «say it in Zurich German» answers always carry a short explanation in the reader's language (prompt says `text` is never empty in produce; when a model still sends only the variety line, `parseAnswer` takes the suggestion's «english» or the first gloss's meaning). When the reader's language is a written standard (German on /de, /en...), `text`, notes and «english» fields are that standard, not Zurich German prose; the variety lines stay in the variety. The chat footer's language label is read from each site dictionary's `chat.explanationsIn` (no second copy). The answer prompt is about a fifth smaller (typical turn 4490 → 3502 tokens by `scripts/measure-chat-prompt.mjs`: the forbidden-forms list is cut to its first 14, the rest of the prompt is said once and tighter) so the free tier answers 429 less. `/api/auth/delete-user` works for a signed-in person: the session cookie is the site's own (`heidi.session_token`, `__Secure-heidi.session_token` in production), not better-auth's default name; `accounts.test.ts` pins both names, the wrong-name 401 and a real deletion.
- Sign-in: the code in the sign-in mail is wired end to end (the link request answers `{ code: true }`, the page offers the field, `/sign-in/email-otp` opens a session); `lib/auth/sign-in-code.test.ts` pins it and the words for the field in every language, so the mail and the page cannot disagree again.
- Chat: Heidi explains in the language of the learner's latest message, not the interface's (`lib/domain/chat/reply-language.ts`, words in `lib/config/reply-language-words.ts`). Latest message first; when it cannot say (ok, a name, a number, one word that is itself the thing asked, a line of the variety or Standard German pasted to be understood) the earlier learner messages, then the interface. The taught variety stays as it is. One place computes it for every prompt and for the out-of-scope decline. Trimmed per turn: the history sent is 12 messages (was 20) and an earlier answer of Heidi's goes back at 600 characters at most. `scripts/measure-chat-prompt.mjs` prints the prompt sizes.
- Stammtisch review: two people sitting down at the same instant could be given one seat number (a unique index on the seat now refuses it and `sit` asks again); a block no longer lets the blocked person in by a table's link; a line Heidi could not read no longer costs one of the day's messages; a person kept out for a day can no longer carry on at a table they already sat at; erasing an account also removes Heidi's lines that were only for them; a free person's table talk never reaches the paid fallback. Tests with several people at once (`multi-user.test.ts`, `cost.test.ts`, `permissions.test.ts`).
- The Stammtisch (`lib/domain/stammtisch/`, `/stammtisch`, migration 0037): signed-in adults talk in pairs or groups about a learned situation or a topic of their own. A waiting open table is the queue; Heidi sits down with somebody waiting alone (on their poll, no timer). One pipeline per message (`decide.ts`: read with the deterministic gate, plan, one model call that screens and renders, decide, per-reader view); a rendering is used only after the gate passed or repaired it. Mouth and ears filters per person, the ears win, threats and hate always filtered; a flagged line is replaced for readers by a line of the topic and marked as filtered, its sender sees their own words; repeated flags move the sender away, then keep the account out. Learned situations (read from the browser's own record) decide topics, own topics, group tables and messages a day (`unlock.ts`). Every rule is data (`rulebook.ts`), edited on `/manage/stammtisch` in an editor drawn from `RULE_FIELDS`, with a dry run of a message against unsaved rules. Metrics on the same screen (`metrics.ts`): good tables a week as the one number, four drivers, four guardrails, each with a target and the rules that move it, counted from events without text. Privacy flow `stammtisch`.
- Fix: the chat's situation suggestion never appeared with a real model answer (seen live). The `situation` field was described only in a note appended to the prompt; it is now part of the answer format itself (`systemPrompt` and `translatePrompt` take the situations on offer, `lib/variety/prompt.ts`), with a test that fails without it. Without anything on offer the prompts are byte for byte what they were. Fix: the side-language line showed right after a wrong answer, because the card under a verdict is still the one from before it; `sideReady` takes the answer just given.
- Remaining pages about Heidi: `PathSteps` (`shared/path-steps.tsx`) is the one shape for ordered steps (home and method loop, how a pilot starts); each sector page opens with a `HeaderPhoto`; about shows the counted course (`StatStrip`); privacy counts its rows by place before listing them; the legal notice shows each credited photograph; models draws clean rates as bars; the blog index gets a photograph. Header: `NavCard narrow` stacks icon over label in a five-card panel below `xl`, where «Gepflogenheiten» was clipped at 1024 px.

## 2026-12-03

- Marketing pages: white paper gets a counted stat strip and six figures (`_components/paper/figures.tsx`, words in `lib/config/paper-figures.ts`); its data section is corrected (account sync, the one Zurich German recording sent on a tap). Home gets the loop as a five-stop path and the care recording; method gets the rules in columns, the loop as a path and a closing action; technology gets error-rate bars; roadmap drops «Heidi Pro» (shipped as Plus) and says practising together exists. `HeaderPhoto` (`shared/scene.tsx`) puts a credited photograph beside the title of six pages.
- `/culture` («Was hier üblich ist», in the menu under the material, after the situations): one door to what a line means beyond its words. It lists each convention with its sources and the lines that carry it, the six situations where the meaning is the hard part (`lib/config/culture.ts`), three words that differ from place to place read from the dialect register, the essays, and the way in for speakers of the variety. The page states nothing of its own: every sentence about behaviour is a sourced convention or a scene's own words, and every regional form is a register cell.
- A native speaker says a line and sends it (`lib/domain/review/recordings.ts`, `line_recordings`, `/api/review/recording`): on `/situations/<scene>/review`, a line the reader accepted («that is how we say it» or «fine, but I say it differently») offers «say it once». Record, listen to the take, send; the sentence about what sending allows stands beside the send button, and nothing leaves the device before it. No account: the same random browser id as the verdicts. A recording is `new` until a person has listened in the back office (`/manage/quality`, «Recordings») and approved it; only approved ones are served, and one of a wording corrected since is not offered under the new line. The reader takes theirs back on the same page, which deletes row and bytes. Approved voices play on the scene's list of lines (`/api/review/voices`, `line-voices.tsx`), one button per speaker. Up to 20 s and 400 kB per take, stored in the row. `pnpm run audit:recording` walks the reader's path in a real browser with a fake microphone.
- Conventions on situation lines (`lib/situations/conventions.ts`, `Phrase.convention`): a line may name what it does beyond its words, as an id whose sentence is in the seven dictionaries. Shown after a heard line is answered in a run, above a line the learner builds, and on the scene's list of lines with its sources linked. Two conventions on four lines to begin with: a polite question from whoever hands out the work is the assignment (`at-work`), and an order is put as a wish, «Ich hett gärn …», where «Ich krieg …» is normal in Germany and sounds brusque here (`bakery`, `restaurant`). Each names sources opened for it (Ackermann 2021; swissinfo 2011; SonntagsZeitung 2023), and the contract suite refuses an unknown id, a convention on a line of the other direction, one without a source and one no line carries. The convention that «mer luegt dänn» is usually a no has no entry: no opened source says it of refusals.
- Fixed: sign-in from fragheidi.ch. The site address was still heidi.orangecat.ch, so «Weiter mit OrangeCat» started on fragheidi.ch came back on the other host (and before #457 every sign-in there was refused as an unknown origin, which also used up the ten attempts per 15 minutes). A page opened on the other known host is now forwarded to the same page on the site address (`mainAddressFor`, `proxy.ts`); `/api/*` is not. OrangeCat does not yet accept the fragheidi.ch callback, which the move needs first (`docs/site-address.md`).
- Heidi Max next to Heidi Plus (owner, 2026-12-03), on `@bitbaum/paykit` 0.7.0. One tier answer (`lib/pay/tier.ts`: free | plus | max from the entitlement's plan id; the one-time pass counts as plus) read by the caps (`capsFor`, Max = 3× Plus unless `HEIDI_CAP_MAX_DAILY` / `_VOICE_SECONDS` / `_DICTATION` are set; every paid allowance is at least the tier below: Plus daily now defaults to 3× free = 300, was 60 < free 100; Plus dictation per 30 days at least free's daily × 30), the model route (`chainFor`: `HEIDI_MAX_MODELS` first, else exactly the Plus route) and the Rückblick (`REVIEW_EVERY_DAYS_BY_TIER`: max 7, plus and free 30). Max prices `HEIDI_MAX_*` like Plus's; native-speaker recordings and the Max model show «bald» until they exist; both paid cards list their allowances from the same caps (questions/day, voice minutes, dictations per 30 days, Rückblick rhythm). The owner sets the eight prices, sales and the Stripe key in the back office, «Geld» → «Zahlungen» (`/manage/money/payments`, `pay_settings`, migration 0035; secrets sealed, shown only as set / last four / test or live; stored value over env over off); «Stripe einrichten» makes or finds the Products and Prices, the customer-portal configuration (cancel, card, switch Plus/Max) and the webhook endpoint, storing its signing secret. Portal switches are read from the subscription's Price (`withPlanFromPrice`). Without payment switched on the review says so instead of a pay button; a TEST key shows «Testmodus».
- Call-to-action buttons are imperatives addressed to the learner (owner, 2026-12-03), so the brand phrase, the domain and the buttons say the same thing: «Frag Heidi» (was «Heidi fragen»), «Frag Heidi, warum», «Entdecke die Situationen», «Fang an», «Probier es aus», «Erstell dein Gratis-Konto», and the practice, warm-up, play, plans and organisations doors alike; du/tu/ты forms in fr, it, rm, ru, Sie-form kept on the German organisations page. Swiss German changes only to imperatives with a source: «Frög d Heidi» (Wiktionary's City of Zürich conjugation of «fröge»: imperative «frög»; the owner's choice over «frag», which the same source also lists), «Lueg … aa» and «Mach …» (pack imperative topic).
- Question standard (owner, 2026-12-03: "does it help learn, understand or remember?"): `standardBank` (`lib/domain/questions/standard.ts`) keeps only questions whose answer proves a meaning or a Zurich form; `ASKED_ITEMS` is what sittings, drills and the inventory count (4472 of 5539). A form from another region is `close` (`lookalikeVerdict`), shown with its origin and rated FSRS «hard», not a miss. Wrong answers name their rule (`ruleOf`). Fixed: the `, wo` relative cue misread «Ah, wo dänn?».
- Plans: «Heidi Pass» (one-time) becomes «Heidi Plus» (Stripe subscription: monthly with an optional intro price, yearly with the saving computed, never written), built on `@bitbaum/paykit` 0.6.0 `PlanPicker`/`PlanReview` so every app's plans page has one shape. Tiers Free | Plus | own AI key (BYOK, `settings#model`, no daily limit) | Organisations (contact). Review step requires the renewal box (server checks it too); webhook events handled once by id (`pay_events`); `pay_subscriptions` (migration 0034) extends the same entitlement a pass uses; «Abo verwalten» opens Stripe's portal; account deletion cancels first. Prices only in env (`HEIDI_PLUS_*`); without them Plus reads «Bald verfügbar». The pass stays as «Lieber einmal zahlen?».
- Exercises revamp (owner, from a phone, 2026-12-03: "ridiculously easy", repeats, no time to read). Wrong options are look-alikes of the right line (`lib/variety/lookalike.ts`: one Standard German word, a form the pack places elsewhere, an article the noun never takes), never a house-style or real Zurich variant («hesch», «Wann»); each wrong option says why, an article names its noun. Measured with a "most like the prompt" solver (`scripts/audit/options.ts`): say-it-in-Zurich 99%→32%, verify 96%→64%, meaning 50%→19%. New kind «Find the German word» (`spot`). Options laid out afresh each sitting.
- The answer moment: a right answer drains a bar inside «Weiter» for `min(6s, 1.3s + 45ms × chars)`; a touch or «Anhalten» holds it; a wrong answer never moves on; «Von selbst weiter» setting (device store, privacy flow `moveOn`). Tap-the-words tiles on every typed question with real course words as decoys; habit «Wählen | Antippen | Tippen»; a right typed answer is FSRS «easy», a tap is not.
- Choose what to practise: «Was willst du üben?» on /practice and the personal page; `module=` area scope; `goal=nail` («Bis es sitzt»: twice right, spaced, harder form); `order=hard` by `hardness.ts`; `arrange` replaces `interleave`; nothing right today asked again today unless also wrong (`knownToday`), across practice and situation runs. Simulated: five Apéro sittings in a day went from 10.3 repeats to 0.
- «Was du kannst» (/progress): a knowledge map (`lib/visual/knowledge-map/`) and «Was sitzt, was fehlt» on the personal page.
- Play together: challenge by link and live rounds with a code (`/play`, migration 0033, limitkit); test kinds only, same layout for every player.
- Situation runs ask in the practice question's own line (`ASK_TEXT`) and share its answer moment and tiles.
- Citizen-side emergency scenes in the everyday pack: `police-stop` (15 lines), `emergency-call` (14) and `emergency-patient` (20, the hospital pack's `emergency` line for line with the directions reversed, so no new lexis). `Situation.safety` marks them; the scene page then shows a note above the lines while no native speaker has read them. Six words new to the course, five checked in the Idiotikon register on 2026-12-03 (Polizī 4,1184; Nōtfall 1,742; Antwort 16,1693; ātmeⁿ 1,588; Telefōn 12,1438), «Ambulanz» not in it. Glosses for the 24 new lines in en, fr, it, ru. Professional packs are not built.
- Rude material is opt-in (`lib/domain/practice/register.ts`, profile row «Derbe Wörter», `rude` on the profile record): questions about the six words the pack marks `rude` are held back from sittings and the words from the list until switched on. A slang row says where the word fits (`vocabulary.registerNote`).
- Side language (`lib/domain/meaning/side.ts`, profile row «Nebenbei», `side` on the profile record): one more language picked up along the way, its word shown as an extra line under a word's meaning after an answer, only where the question's card has an FSRS stability of at least `SIDE_AFTER_DAYS` (7: a first right answer gives about 3 days, so it came back after a gap and was answered right again, or was typed). Generic: the glossary of language X beside the meaning; which languages may be one is `sideLocales` (fr and it for Zurich German; rm when it has a set). `use-meaning.ts` now holds several loaded glossaries at once (`useGlossary`).
- Vocabulary growth from the situation lines (`lib/variety/packs/gsw-zh-from-lines.ts`): 32 words promoted, 269 to 301 headwords; with the three new scenes the asked set goes from 4,472 to 4,658 questions (`pnpm run inventory`, counted on main and on this change). The lines said 794 distinct words that were neither a headword nor a form of one; a word is promoted only if at least three lines say it and translate it the way the entry does (`lib/variety/from-lines.test.ts`), only if German does not already give it away, and not if it would make existing lines impure («nume») or is the dialect register's («hei»). Glosses for the 32 added in en, fr, it, ru (machine drafts, as the sets say). 25 untagged scene lines now name the grammar topic they turn on: subjunctive 9 to 48 questions, pronoun-clitics 11 to 36. Participles, perfect-auxiliary and verb-order are unchanged: every line with a perfect is already tagged `no-preterite`, and a line names one topic.
- Drills: a `skill` practice scope (`?skill=forms`, `articles`, `sounds`; `lib/domain/practice/scope.ts`), every question that tests one thing across all words and situations. Offered on the practice page with counts, first in the focus panel when that kind keeps going wrong, and by «Heidis Rückblick» from 8 answers with 30% missed. The review's reading replaces ß with ss.
- The chat reads the profile on request (`lib/domain/chat/learner.ts`): with the profile row «Im Chat» on (off until switched on; `chat` on the profile record), a chat turn carries the reasons, the chosen situations and the German level as ids, validated on the server and put before the model as a short note. In the same answer the model may name one situation of the course the pasted message belongs to and the learner has not chosen (`Answer.situation`, kept only if it was among the ids offered); the page asks «Add «…» to your situations?» and writes «Meine Situationen» only on a tap. No extra model call. New privacy flow `chatProfile`.
- Need weights: on the learner's own situations, `planSession` takes `needOf` (`lib/domain/practice/needs.ts`: a scene line belongs to the first reason given that its scene serves, a hand-picked scene to `own`), and a new seat goes to the need seated least so far among questions equally urgent and on the same level. Simulated over twelve daily sittings and five seeds, on the reworked sitting order, for every pair of reasons: work+moving 33/73 new questions before, 54/53 after; family+moving 33/74 before, 55/51 after; no pair ends more than a quarter apart; words the scenes say are dealt as before. No change for a learner with fewer than two reasons.
- Just-in-time questions (`sittingAsk` in `lib/domain/profile/profile.ts`, `come-back.tsx`): at the end of a sitting, once each and closable, the weekly goal (inline, `WeekGoalChoice`, shared with the profile row) and then the email reminder (only for an account with reminders off; it used to be offered after every sitting). Never on the first finished sitting, which opens the setup. Rule-based; `asked` on the profile record holds what was shown.
- Content inventory (`lib/domain/inventory/`, `pnpm run inventory`, `/manage/content`): the course counted from its own material in one place. Questions by kind, by what they test, by source and by distance from German; the word list by group with forms, articles and traps; questions per grammar topic; situations by domain; thin places named. `investors.ts` and `paper.ts` read their figures from it.
- Explanation language apart from interface language: `explainIn` in `lib/domain/meaning/meaning.ts` picks the language a gloss is shown in (the learner's choice where the course has glosses in it, else the page's, else none), `explain` on the profile record holds the choice, and the profile row «Bedeutungen auf» sets it. `useMeaning` and the German-level question follow it, so a reader of the gsw, de or rm interface can have meanings in en, fr, it or ru. Choosing a language while the German level is «good» moves it to «some». Nothing changes while nothing is chosen.
- Known languages in the word-distance engine: `knowing` in `lib/domain/vocabulary/distance.ts` takes a word's kin (`KinRegister` on the pack, `lib/variety/packs/gsw-zh-kin.ts`: 15 rows over 12 words for fr, it, en, each read in that language's Wiktionary entry) and the languages the learner ticked in the new profile row «Weitere Sprachen» (`known` on the profile record). A word they have from a known language is level 1 for them in a sitting (`tailorToKnown`), joins the guessable block of the vocabulary list (`rankKnowing`) and is named under the answer and in the list; a known word that misleads (fr «perron», en «pepperoni») is level 3 with a warning. Nothing changes for a learner who ticks nothing. Three sources added and cited on /practice (de Groot & Keijzer 2000; Rothman 2015; Bardel & Falk 2007); two whose abstracts could not be opened are not cited.
- «Heidis Rückblick» (`lib/domain/coach/review.ts`, `/api/coach`, the panel on the personal page): a review of the learner's own practice record, started by the learner only and at most once in seven days. Facts are counted by plain code from the learner model; proposals are a closed list (a grammar topic by itself, a situation again, the due reviews, one step easier or harder); one model call on free models or the learner's own key returns two or three sentences and an order, and cannot add to the list. Counted per week for an account (`usage_meter`, kind `coach-reviews`). Without a model the same proposals show with a dictionary sentence.
- Profile: reasons are a set (`reasons`, a stored single `reason` is read as a list of one), and the setup is four questions at most instead of seven: reasons, their situations, German level, warm-up. The situations question shows the scenes serving the reasons given and folds the rest under «Weitere Situationen»; giving or dropping a reason moves exactly its scenes (`situationsAfter`). Weekly goal, reminders and interests are rows of the profile, not screens. The summary's rows open their question in place (`EditableProfileRows`, shared with the card).

## 2026-12-02

- Chat, speaking, warm-up and sign-in, nine faults: «Was heisst Chunnsch au no verbi?» keeps its «too» on every model path (the showcase's stretch is known whole, `ground-examples.test.ts` pins every path); «No foreign dialect forms found» only when dialect was read (`checkClaim`); speaking says which language to speak; the warm-up opener asks in «du» and its English-gloss link switches off again; sign-in asks the session before `/api/progress`; «Create an account» is a 44px target; the shared sign-in button says a choice follows; `/listen` no longer repeats its first heading. Heidi PR #421 (organisation pages) is carried in, changelogs kept as a union.
- Not-found pages answer in the site's language: `/en/…` (and every other locale) showed «Diese Seite gibt es nicht» under its own header, with a button to `/de`. The words now come from the locale layout (`ShellWords`), the button goes to that locale's start page; a test pins all seven.
- Warm-up: a quiet one-tap «Also show the answers in English» under each line (French, Italian, Russian likewise) answers the bridge-level question with «some», so each German reading gets the gloss it already had. The Zurich line stays unglossed. A test holds every warm-up reading to a gloss in every glossed language.
- Chat: the showcase line, its meaning and its words count as material in the grounding (`ground.ts`), after `/en/chat` answered «Chunnsch au no verbi?» with "Do you also still verb?": the line is in no situation and «verbi» in no word list, so nothing was known about it. A test pins what the model is told for the showcase, the small words and every dialect example the chat offers.
- Situations: «Start» no longer moves under the pointer. Scene words fade instead of rising 14px, and the «Start over» row is always reserved.
- Situation runs stop claiming hearing where nothing plays: «Listening» → «Understand», «You hear» → «The reply», in all seven languages, with a test that fails if a step starts playing audio (then the words may say hear again).

## 2026-12-01

- **Questions come back by memory, not by calendar** (practice plan step 4). Every question walked the same ladder (1, 3, 7, 16, 35 days); now each carries an FSRS-5 memory state (stability, difficulty; formulas and default weights from ts-fsrs 6.0.1) and comes back when the chance of recalling it falls to 90%, at most half a year apart. A miss is «again», a right answer chosen «good», a right answer typed «easy». Cards stored before keep their day: their stability is read from the interval they were given. A day asks at most 24 reviews (ours: three sittings of eight), the dashboard shows that number instead of the whole pile («Heute 35 zum Wiederholen»), and a sitting takes fewer new questions while the pile is over a day's cap, none at two days'. Simulated over twelve weeks (80% right, up to three sittings a day): the pile at the end of each week was 35 → 917 on the ladder, 20 → 56 now, at most 69 (`lib/domain/practice/schedule.test.ts`). The level now moves to keep first-try success between 70% and 90%, aimed at 80% — a starting target taken from a model result (Wilson et al. 2019, about 85% for gradient-descent learners), not from a study of people.
- **Interests lead to practice, not only to podcasts.** The profile offers five more (food and cooking, family, work, nature and weather, games and anime) beside the nine it had. Each interest has a field of the course's own words and scenes, a hand list in the pack (`lib/variety/packs/gsw-zh-fields.ts`) held by a test to the vocabulary and the situations; a field under twelve words says it is still small. On the reading page, «Zu deinen Themen» shows the field, practises it, and on a press asks Heidi for a text of five to eight sentences on the topic or retelling the news of the day from SRF's public feed (headline and link shown, the article not copied). Every text goes through the chat's gate with one retry and is not shown if it still fails; it is labelled «Von Heidi geschrieben, nicht von Menschen gelesen» and counts against the same daily allowance as the chat. The back office counts how many passed and how many were refused.
- **Wrong answers that make you think** (practice plan step 3). The owner, the same day: "vagina or Regierung, that's a bad question". Measured first: a solver that knows no Zurich German and picks the option that looks most like the word (shared letter pairs, `lookAlike`) answered 71% of the 256 meaning questions right, with four options (chance 25%). The wrong options were other glosses of the same group chosen by position in the list. Now (`meaningItems` in `kinds/question.ts`) they are ranked by how much they look like the word (same kind of word, the same group preferred), and a question whose answer still out-resembles every wrong option by a clear margin is not asked: «dört» is «dort». That leaves 176 meaning questions, and the solver gets 21% of them, at chance; `question.test.ts` holds it under 35%. The words no longer asked here stay in the cards and the grid; a sourced reading text still asks the word its editor named, in its sentence (`MEANING_ITEMS` in `reading/shelf.ts`). What the solver cannot catch is a wrong option ruled out by sense alone; that needs meanings grouped by field, which the vocabulary does not have yet. Also: a guest who finishes the warm-up is told their progress is in this browser only, with the way to an account.
- **Choose or type, on every practice question** (practice plan step 2). The owner: "typing it … or picking the right answer. And that should be easy switch." A switch «Wählen | Tippen» above each question in a sitting, remembered (`heidi.practice.habit.v2`, on the privacy page). It decides, for each word that has both, which of its two questions is asked: «what does it mean?» (`meaning:<word>`, chosen) or «write its sentence in Zurich German» (`translate:word:<word>`, typed, compared by the learner and never graded, §6). A flip swaps the questions still ahead one for one (`withHabit` in `lib/domain/practice/habit.ts`), so the sitting keeps its length; the page sends each word's other form with the sitting (`counterpartsOf`). With «Tippen» the typed questions are no longer held back for the first 16 answers. Only a word with a course sentence of its own has a typed form (122 of the 256 word questions today); the rest stay a choice. The store's decoder reads the JSON the course store hands it (a test writes and reads one back), so «Tippen» holds after a reload, checked in a browser at 390 px. The wider ladder of the plan (recognise the Zurich form, recall the meaning typed) is not built yet: the Zurich-form question needs wrong forms the course can vouch for, and none are written.
- **Every practice answer is now recorded per word and line** (`lib/domain/practice/stats.ts`): how often it was asked, how often right, how often typed rather than chosen, how long the answers took, and the last wrong answer given. Written in the one answer recorder (`record.ts`, a new rule 5: the first answer to a taught question and every test answer, never a requeued one), kept in the browser and, with an account, synced as one more record of the progress sync, summed across devices. A word's page now shows it once the word has been asked: «7 Mal gesehen, 5 richtig, 2 Mal getippt · zuletzt falsch: «Rechnung»». Declared on the privacy page and deletable with the rest. Step 1 of the practice plan; the scheduler and the new personal page build on it.
- **The organisation pages answer what a manager asks, and say «Sie».** Read as the director of a care home would, the pages said «du», showed «0 von Muttersprachlern gelesen» and «0 aufgenommen» as their first hard numbers, and had no price, no proof and nothing about data, time or who is behind it. Now: German organisation and sector copy says «Sie» (the one named exception to «du», held both ways by `address.test.ts` and `sectors.test.ts`); the two zeros are said in words as the first step of a pilot and appear as numbers once they are not 0; «Was eine Leitung wissen will» (`DECISION_FAQ`, on the hub and every sector page) answers cost, time, what a manager sees, where the data is, who is behind it and what if it does not help, each from a fact held elsewhere in the code (hosting from `HOSTING`, vendors from `VENDOR_PLACES`, the team share's wording, the Impressum), and a test holds the hosting answer to `HOSTING`. The care page shows a 65-second screen recording of the real app (`public/videos/care-shift.mp4`, 329 KB, recorded from heidi.orangecat.ch with Playwright, sped up 1.5×, captioned as such): the handover practised with right answers, then a colleague's message pasted into the chat and translated. Sign-up lists what an account gives (saved conversations, progress on every device, a reminder if wanted, certificates), in seven languages. Checked at 320, 390 and 1024 px in de/fr/ru: 78 checks, no overflow, no broken words.
- The meaning check names a slip in the reader's language. Replayed live: on a German page it named «Wär» correctly (it means "who", the text said "whose") but explained it in English; the instruction now says which language the two glosses are in, plainly and twice.
- **The relocation module has situations of its own** (`lib/situations/packs/gsw-zh-moving.ts`): the apartment viewing, the apartment handover, the health insurer on the phone, finding a family doctor. Four, 80 lines, sourced and gated as the others. A learner who says «I am new here» now has them as their own. The viewing's first line became a statement: it was the only question heard in its half, so a guided run could offer no wrong answers of the same kind.
- **The organisations hub starts with the choice.** It opened with three cards (teams, passes, review) and listed the sectors below them, under a heading that repeated its own eyebrow. Now: «Heidi für Organisationen», then «Welcher Bereich ist deiner?» with the six sectors, each saying where its module stands («Eigenes Modul» or «Mit Alltagssituationen», its situations and lines) and linked by its name; then «So arbeitet ihr mit Heidi» with the three ways of working side by side on a wide screen. Checked at 320, 390 and 1024 px in de/fr/ru: no overflow, no broken words.
- **The schools module has situations of its own**, from the parents' side (`lib/situations/packs/gsw-zh-school.ts`): picking up from kindergarten, the parents' evening, calling in a sick child, other parents at the playground. Four, 80 lines, sourced and gated as the others. A learner who learns «for family and friends» now has them as their own. «Nehmen Sie Platz.» was glossed twice with two wordings (a practice question and a line); one wording now.
- **The employers module has situations of its own.** Four, 80 lines (`lib/situations/packs/gsw-zh-work.ts`): the team meeting that slides into dialect, the coffee break, the office phone, the yearly review. Sourced and gated as the hospital's; the modern loans the register does not hold (Projekt, Team, Kurs, Konkurränz, Apero) named on each scene. A learner who learns «for work» now has the everyday office scenes and these four as their own. One line was reworded because it taught the leak guard a word a speech recogniser's hallucination also contains.
- **The hospital module has situations of its own.** Four, 80 lines (`lib/situations/packs/gsw-zh-hospital.ts`): the emergency department, admission to the ward, going home, and between colleagues (swapping a day, the rota, a coffee, the bell again). Written as the care lines were: the job's ordinary sentences, the house spelling, the pack's own words; every word the course had not written before looked up in the Idiotikon register (volume and column on each scene; the four modern loans it does not hold, «Handy», «allergisch», «Kontrolle», «Pause», named as such); every line through the gate and the purity check. Not yet read by a native speaker, and the pages say so. Meanings in English, French, Italian and Russian. The hospital page lists them first, before what it shares with care. The reason a learner gives, «for work in care», now reads «in care or a hospital» in every language, and opens the care home's situations, then the hospital's.
- **Heidi for organisations is its own path.** The owner, 2026-12-01: "there's a Heidi which is directly B2C, and there should be Heidi for organisations". It was a row under «Über Heidi», between the blog and the imprint. Now the bar has «Für Organisationen» beside «Über Heidi» (measured: no overflow at 1024 and 1280 px in all seven languages), and the phone menu has its own section listing the six kinds of organisation. Each sector page is a **module** (`lib/domain/situations/module.ts`): its situations, the lines its people will hear, the words in them, and how far it has come on the way every line goes, written, read by native speakers, recorded by a real voice. The figures are read from the packs: care has 14 situations of its own; the other five borrow everyday situations until theirs are written, and the page says so; nothing is recorded yet, and a test holds the page to that. The hub shows each module's figures at a glance.
- **Languages on the fleet package.** `lib/i18n/locales.ts` takes the list, the names, the BCP-47 tags and the Accept-Language guess from `@bitbaum/langkit` (0.2.0); the switcher groups, the order, the short labels and what the assistant explains in stay Heidi's own. Nothing a visitor sees changed (`lib/i18n/langkit.test.ts` pins the names and tags to what they were and compares the guess with the old one on nineteen real headers), except two fixes in the guess: a header with a space before `q=` («it; q=0.9», as HTTP allows) matched no language and showed German, and a language marked `q=0` («not this one») could be chosen. The same test runs langkit's check over the seven dictionaries: 2,435 messages each, every placeholder the same as German's, no ß in German or Swiss German.
- **A chat line is held to the course's own gate, and what it cannot vouch for is named.** Replayed live after #412: a free model translated «vague» as «räumlich» (spatial) and wrote «Wii isch d'Idee … Namä findä», and the chat's check said «no foreign dialect forms found». The chat's check only knew the forms the pack lists as wrong; the stricter gate the course's own lines pass (`variety/purity.ts`) found ten problems in that line. Now (`lib/domain/chat/doubt.ts`): every purity problem with a one-word replacement or a rule's own fix is put right («Namä» → «Name», «d'Idee» → «d Idee»: the house-article rule carries its fix as data, `VarietyRule.fix`); a line still doubtful (problems left, or three or more words, and 8% of them, the course has never written) is asked for once more, naming those words, if no second request was spent already; what stays doubtful is shown under the line as words worth checking; and a translation still doubtful gets one question about meaning, which names a word that says something else («räumlich» rather means "spatial"; the text says "vague") and never rewrites it. Thresholds measured, not guessed: each of the 793 course lines checked against the other situations only had at most two unseen words and no purity problem, and a test holds every line to that.
- **The full-screen chat shows the mode too.** `/chat` draws its thread with chatkit's `ChatApp`, which had no place between turns: chatkit 0.49.0 added `renderBefore` and `ThreadDivider`, and 0.50.0 lets `thread.after` be worked out from the messages, so «Ab hier: Gespräch» appears there between the two modes and under the last turn as soon as the switch is flipped, like the dock and the home card. Checked at 390 px with a recorded answer: the divider in place, no sideways overflow.
- **The chat follows an instruction about what it just did.** Seen the same morning, in Translate: after a text was carried into Zurich German, «shd bitte» came back translated as «Bitte schauen», and «schweitzer hochdeutsch» as «Schwiizer Hochdütsch». Switched to Talk, «be helpful with what I am asking you to do» was declined as research, because the model read the first TEXT (a question about who decided something at a newspaper) as the reader's request to it. Now a short message made only of instruction words («auf Hochdeutsch», «in English», «kürzer», «förmlicher», in any spelling the list in `lib/i18n/dictionaries/retarget.ts` holds) or a chip's own message is read as an instruction about the previous text (`lib/domain/chat/follow-up.ts`): the earlier text is translated again, into Swiss Standard German (with the bridge's certain fixes applied, «ß» → «ss», `repairBridge`), into another language, or said differently. A chip's question («Wie antworte ich darauf?») in Translate is answered as Talk would. In the history the model reads, a text the reader had translated is marked as a text, never a request (`TEXT_MARK` in `thread.ts`), and Talk after Translate is told what that mark means. **The transcript shows the mode:** a quiet divider («Ab hier: Gespräch») where the switch changed between two messages, and at the bottom as soon as it is flipped. Each answer records the switch it was sent with (`Answer.sentIn`). The full-screen chat gets the same divider once chatkit 0.49.0 (`renderBefore`, `ThreadDivider`) is released.

## 2026-11-30

- The check now catches the variety's own form of the wrong person after a pronoun. Seen live the same day: asked to decline an invitation, the chat wrote «Ich chunnsch leider nöd» (the «du» form after «ich») and the check said «no foreign dialect forms found». `conjugation-leaks.ts` now reads the pack's verb tables for this too, for the pairs the pack names (Zurich German: «du» forms after «ich», which all end in -sch and cannot be another word), and the repair puts «chume» in. A wider rule (every other person's form after «ich» and «du») was tried and was wrong on Heidi's own texts: «wo du verpasst häsch» (a participle), «was du bi de Heidi lernsch» (a preposition), «Bim Du staht …» (the word «Du»). Investor figures re-counted (387 merged pull requests, 2462 tests in 270 files, the 29 November benchmark), and the back office's Overview lists the pitch: deck, application draft, financial model, cost per user (`lib/config/pitch.ts`). Those pages are private until shared, so none is linked from a public page, and the OrangeCat room takes the deck only once it is marked shared.
- The back office's access rules moved to the package: `lib/domain/admin/people.ts` and `access.ts` now call `@bitbaum/accountkit/auth/managers` (accountkit 0.34.0) for roles, invitations, removal, the first admin and the access history, and the two tables are the package's `createManagerTables()`. **Nothing changes for anybody:** the same screens, the same 404 for everybody else, the same tables with no migration; Heidi keeps only its rule for who the first admin is (the env-named owner or the mailed owner link). **One real fix comes with it:** the last admin stays also when two admins remove each other at the same moment. The package locks the managers' rows before it counts the admins; Heidi's own statement counted without a lock, and on a real database on 2026-11-30 two overlapping removals both went through and left no admin (accountkit `CHANGELOG.md`, 0.34.0).
- Back office, second batch. **Team, Geld, Qualität and the invitation page** take their text from the German/English catalogue, in plain words (roles, what each test shows and what it uses up, review standing as sentences). **Access history:** every invitation made, accepted or withdrawn, every removal and every new admin is one row of `admin_events`, written in the same statement as the change, and shown on Team under «Wer wann Zugang bekommen oder verloren hat» (migration 0030). **A weekly mail to admins:** Mondays, 06:00–06:59 UTC, what is prepared and the four numbers, with a link that turns only this mail off (`mail_preferences.digest`). No model call; outside that hour the hourly sweep makes no query at all; one mail per admin and week (idempotency key). An admin who signs in through OrangeCat has no address here, so theirs goes to the owner mailbox the server names.
- The back office prepares the work instead of listing what is wrong (the owner, 2026-11-30: "one person should be able to run any organisation … the thing would be proactive"). **Overview:** each item says what happened and carries the next step already done: a pilot request arrives with its reply written, «nobody has checked the lines» with the message to send, «only you can manage Heidi» with the invitation one tap away (`lib/domain/admin/actions.ts` is the contract every product will fill; `lib/domain/operator/provide.ts` is Heidi's). Under it, four numbers for the last seven days against the seven before; the table of sixteen visitor counts moved to Quality. **Requests:** the reply is sent from inside Heidi, from a field with the microphone, kept with the request, and closes it (`reply_text`, `replied_at`, migration 0029); it used to open a mail program and leave a box to tick. The draft is a template, not a model call: it costs nothing and says only what the product does. **Health** opens with one sentence («Everything works» / «1 thing is not working») and plain rows; version and raw errors are under «Details for support». **The way in** (`/owner`, the confirmation page and the mail) is in German and English, in plain words, and the mail uses the site's own template. The screens are German for German readers; People, Money and Quality still have English body text. Navigation is one row that scrolls, no longer pills wrapping into a box.
- Security review of the back office, before it becomes a package (three reviewers read the code; the plan is fleet's "The back office"). Fixed: **opening a link no longer grants anything.** The owner link made its account an admin while the page rendered, so a mail program that opens links to scan them would have made whoever pressed «Send the link» an admin with nobody tapping; and anybody signed in could press it. The page now names the account that asked and a button grants; the mail names the account; the link lasts twenty minutes; five owner mails an hour per account. An invitation likewise asks «Accept as …?» first, so the admin who opens their own link to test it does not use it up. **Removal sticks:** an env-named or mail-linked owner counted as admin on every visit, so a removed one was back on their next page view; those two ways in now count only while no admin exists. **Invitations die with their inviter** and can be cancelled from People. **The last admin** is protected in the update statement itself, not only in a check before it. The header's who-may-manage check no longer writes.
- The owner page became a back office, `/manage`, built to the fleet's new contract (fleet AGENTS.md, "The back office"). **Who gets in:** the account's role (`admin` or `staff` in `users`), no longer a line in the server's env; the two older ways in (an env-named owner, the mailed owner link) still work and are turned into the role the first time they are seen. **How:** whoever may manage sees «Verwalten» in the account menu; everybody else gets 404. **People:** an admin makes a single-use invitation link (a week, a role; only its hash is stored) and can remove anybody but themselves; the last admin stays. **Screens:** Overview (what needs you today, then the visitor path), Inbox (pilot requests, open ones first, reply by mail, mark done), People, Health (version, database, mail, models, recent errors), Money, and Heidi's own Quality (native speakers, the two tests). The four links to raw JSON are gone. `/owner` is now only the way in for an account that is not a manager yet.
- The owner link was refused the minute it was opened (from the owner's phone), and no reminder mail has ever been sent: both read the session secret as `BETTER_AUTH_SECRET` alone, and the live server names it `AUTH_SECRET`. The link was signed with nothing and the link page refuses that; the mail kit will not make an unsubscribe link without a secret, so every reminder failed before it left. Sign-in reads both names, which is why it always worked. Both now read the secret the way sign-in does (`lib/auth/secret.ts`), and a test fails any code that reads the one name alone.

## 2026-11-29

- Five real messages put through the live chat found three wrong answers. «mir chömed am Ziischtig … d Heizig flicke» (a repair appointment) came back as Thursday: the course had no weekdays, and only the exact spelling counted as a word. The seven weekdays are in the word list now, as the situations spell them, and where the variety has no standard spelling a long vowel is the same word («Ziischtig» = «Zischtig»). A care handover in Zurich German came back as "Translate the message into Zurich German.": when the detector reads the message as the taught variety, translate mode now says so to the model. The same handover, asked again, came back in German for an English reader: the material note now says the answer is in the reader's language. And «znacht» ("at night") was handed to the model as «Abendessen»: a word the pack knows is spelled like a second word is now given as one meaning that fits only if the sentence does.
- `/api/health`'s «schema: ok» checked a fixed list of tables made before this month, so it could not tell whether a new table's migration had run on the box. The six tables added since (`line_reviews`, `org_requests`, `usage_counts`, `bench_runs`, `understand_runs`, `owner_links`) are on it now.
- The owner page no longer asks anybody to edit a file on the server. Signed in with OrangeCat, the owner got «that is not the owner address set on the server … have this account's id added to OWNER_ACTOR_IDS»: OrangeCat gives Heidi an address of its own making, so `OWNER_EMAILS` can never match, and the only way in was a terminal. Now one button mails a link to the owner address; opening it, on any device, within an hour, makes the signed-in account an owner (`lib/domain/owner/link.ts`, table `owner_links`, deleted with the account). Holding the owner mailbox is what `OWNER_EMAILS` already trusted.
- The chat read «chönd er bitte d Unterlage dürelese?» as "can HE read the documents", and its suggested replies then answered the wrong question (asked live). The pack's table says «chönd» is the plural form and the third person is «cha». When a message uses a verb form, the chat is now told which persons it is for, and for a plural form that it is never the third person singular (`lib/variety/ground.ts`).
- Under a translation the chat told a reader: "If you need a Swiss Standard German version, ask for the 'swiss' axis." A note about the answer's own buttons is now dropped, and the prompt says the note is about the message, never about buttons, moves or axes.
- Owner page: a «Native speakers» block. Where the reading stands (readers, lines read, confirmed, rejected, disputed, too few readers), how many readers each invitation code brought, and four messages ready to copy, each with its own `?via=` code: friends and family, Reddit (r/zurich, r/Switzerland), a Swiss German teacher, somebody in a care home. The messages are the pack's (`reviewInvitations`), and say only what the product keeps: no account, one tap per line, confirmed at two readers.
- Situations, read in English (or French, Italian, Russian, Romansh): the wrong meanings that are almost right («nicht» taken out, a day moved) are made from the right one, so the course has no gloss for them, and the right meaning showed in English beside two wrong ones in German only: the answer gave itself away. That was possible on 119 of the 491 heard lines. When any option has no gloss, every option now shows in German.
- A Standard German verb after «ich»/«du» in a chat line is now repaired in place when the model's second try still has it («ich nehme» → «ich nime»), keeping the capital at the start of a sentence: the finding is the verb alone, found only after the pronoun, so the one-word repair can swap it.
- The end of a practice sitting says what brings you back: how many questions are due tomorrow, now in plain type rather than grey small print, and under it the one step missing for this person. Signed out (nearly everybody): what you answered is kept on this device only, and a free account keeps it and can email you when questions are due («Keep my progress», to sign-up and then the profile). Signed in without reminders: «Remind me», to the profile. Reminders already on: nothing more.
- An answer can be shared: Share under it (phones, where there is a share sheet) sends the explanation and a link to Heidi from the person's own phone, to whom they choose. Nothing is stored and no public page is made of what somebody pasted. An arrival from such a link is counted (`go:home:shared`), and the owner page shows it beside word-page views.
- Every word of the course has a page of its own, `/vocabulary/<word>`, in all seven languages: the question as the title («What does «luege» mean?»), the meaning in the reader's language in the page itself, and the same detail the list opens (a sentence, the forms, where it is said, practise it, see it in a sentence). The list was one client-side filter over 262 rows, which no search engine reads as an answer to "was heisst öppis". The pages are in the sitemap, and a row of the list links to its page.
- Nothing measured whether the chat gets the MEANING of a Zurich German message right: the benchmark checks that it answers and that its Zurich German passes the rule check, the product marking its own homework. The understanding test asks ten lines of the situations (the least German-looking of each, said by the other person), each with that line's meaning held back from what the chat is told, and the same lines go to the same models without Heidi. A model compares both explanations with the course's meaning without knowing which is Heidi's (the order alternates). Every line, both explanations and each verdict are on `/models`. About thirty free-tier calls a run, so it starts only from the owner page (`lib/domain/bench/understand.ts`).
- The chat suggested a reply with «ich nehme mir … vor» and called it clean: the check's word lists only hold words that never occur in Zurich German, and nothing connected them to the verb tables, which say «ich nime». The check now also reads the tables: the Standard German form after «ich» or «du» is caught for every verb the course conjugates (113 forms), and not one of the course's 1,602 Zurich lines trips it (`lib/variety/conjugation-leaks.ts`).
- Practice, first visit: 16% of brand-new learners opened on a card with nothing to press («say it aloud or in your head, then reveal»), measured over 300 first sittings. Their first question is now always one answered with a tap; cards follow.
- Home: «Paste a message and understand it» only scrolled to the chat, and on a phone the box sat under the bottom bar. It now puts the cursor in the box.
- The chat benchmark no longer runs on a timer. Each run spends about thirteen calls of the free model allowance the learners' chat lives on, and the fleet's rule (written beside the box's timer list on 2026-09-25) is that no background job may spend it. It runs when the owner presses «Run the benchmark now» on `/owner`; `/models` says so and shows the runs there are. The hourly call keeps the reminders, which use no model.
- The nightly chat benchmark never ran, and the reminder mails never went out: the box's timer list (loki `install-app-crons.sh`) calls one heidi route, `/api/cron/channels` hourly at :19, and both rode on `/api/cron/reminders`, which it never calls. Both now run after the channels sweep, each deciding for itself whether it is due; the benchmark's very first run no longer waits for 03:00 UTC.
- The chat misread ordinary lines: «Ab zähni isch Nachtrueh» as "a person named Zähni is a night owl", «Chönd Sie ächli ufrucke?» as "come a little earlier", «verbiluege» as "look at a contract" (asked live, 2026-11-29). Each of them is a line of Heidi's own situations, with its meaning. Before every answer the model is now given what the material says about the message (`lib/variety/ground.ts`): situation lines it contains (three in four of their words) and vocabulary words it uses, with their meanings, to be used instead of a guess.
- Home: the chat's second example was «Geschter im Kauz gsi — mega geil! 😍», which the chat explained as a visit to "the market" and which reads oddly to a care-home manager. It is now a line from the care material, «Chasch du hüt Namittag bi ere verbiluege?».
- Reading in English (or French, Italian, Russian, Romansh): the question «How good is your German?», which decides whether meanings show in German, in your language or both, sat on `/practice` alone, and «Practise» and a situation's «Los» go past it, so the answers to choose from were German only. It now comes once, as one tap, in front of the first exercise and the first situation; German and Swiss German readers never see it.

## 2026-11-28 (18)

- Ready-to-demo pass. Crawled 452 pages in German and English on a phone viewport (status, overflow, console errors, soft 404s): none found. Ran the demo paths on the live site: chat understand and translate, a care situation to its ending, the warm-up, native review, a pilot request, the account pages.
- Practice: nobody is asked to type in their first two sittings. Measured: a brand-new learner met a typed translation in 55% of first sittings (first question in 7%); now 0 of 300. Typed questions return after 16 answers, and a sitting scoped to them alone is honoured.
- The paper said "nineteen scenes" and "2,482 practice questions"; its counts now come from the pack. The roadmap is dated today, lists native-speaker review as in progress, and no longer lists «Selbst sagen», which shipped.
- Owner page: a long account address no longer runs off the screen.
- Teams, walked end to end with two test accounts on a real database: «Team erstellen» on the organisations page opened the home page and said nothing; it now leads through sign-up to the «Lerngruppen» section. Opening a group goes straight into it. The invite page names the team and its focus. A team with a focus opens with «Hier fängst du an» and its first situation; a member who had just joined used to see an empty chat.

## 2026-11-28 (17)

- Teams: the invite panel shows the invite as a QR code, and «Plakat zum Aushängen» opens a printable poster for the staff room — the team's name, its focus, three steps and the code; on paper only the sheet prints. Rotating the link retires the poster.
- The visitor's path is counted, as anonymous totals like the rest (`go:<step>`): home page opened, chat tried, answered, asked again; the organisations page and each sector page; a pilot requested; a team invite opened; the review page opened. `/owner` shows the last 28 days as a list; the privacy page says so in every language.
- Content grows without the pages going stale: the care page lists every care scene the pack has (a new one appears by itself, with a test).

## 2026-11-28 (16)

- Owner: `/owner` is the owner's one door and never answers 404. It says where the caller stands (signed out, signed in with another address and that account's id, owner address not yet confirmed, owner) and the one next step — sign in, send the confirmation mail, or the list of every owner page. `/owner/confirm` sent the owner to a 404 because `/api/owner/check` reported `address-not-confirmed` before asking whether the address was the owner's at all; the check now asks that first, and both point at `/owner`.
- Numbers that describe content are counted, not typed: the investor room's practice questions and lines read by a native speaker now come from the pack, and the warm-up's promise («8 Sätze») is checked against the warm-up's length in every language.

## 2026-11-28 (15)

- Organisations: every business type has its own page now, `/organisations/<sector>`, built from one template: the moment, what it costs, what Heidi does today, the situations from the pack that sector's people meet (care: all 14; hospitals, schools, language schools, relocation, employers: the ones that fit), a pilot shaped for that sector (small, free, a few weeks, a question answered together at the end), what we would have to learn from them, and a request form. Old `?sector=` links redirect.
- Pilot requests (`POST /api/organisations/request`, table `org_requests`, migration 0025): name, organisation, address, and optionally role, rough size and a message; kept first, then mailed to the owner; listed at `/api/owner/requests`. Rate-limited, declared on the privacy page, erased with the account that has the same address.
- Home: the line under the title widened to what the product covers («… bei der Arbeit, beim Arzt oder im Schulchat …»), and a second door under the button for organisations.

## 2026-11-28 (14)

- Owner: the owner pages open only for a confirmed owner address, and nothing on the site could confirm one; `/api/owner/check` answered `address-not-confirmed` for the owner's own account. `/de/owner/confirm` sends the confirmation mail to the signed-in account's address, only when it is one of `OWNER_EMAILS` (404 for anybody else), and the check now names that page under `next`.

## 2026-11-28 (13)

- Situations: «Was heisst "si" hier?» under «Si hät d Nacht guet gschlafe» marked «sein» as right; there «si» is «sie». The vocabulary teaches some words with one meaning that are also, spelled the same, another word. The pack now lists them with the German that shows the taught meaning (`homographs`: si, wo, mir, wele, grad, gliich, znacht), and a word question on one is asked only where the line's German shows it. A test walks every question.

## 2026-11-28 (12)

- Home, on a phone: once the chat had answered and opened as a full-screen panel, the sections after it painted over the panel (the trust heading ran across the answer and the composer). The section holding the chat had the scroll-in animation, whose transform made it the containing block of the panel's `position: fixed`. The animation is off that section; a test keeps it off.

## 2026-11-28 (11)

- Home, second pass after an expert review of the first: the opener now shows a real message and its meaning («Chunnsch au no verbi hüt Aabig?» — the pack's showcase line), names who it is for under the title («Für alle, die Deutsch können und am Mittagstisch trotzdem nichts verstehen»), and says «Gratis, ohne Konto» under the button. «Dann schreiben wie jemand von hier» now opens the chat section with one sentence on what follows. Three moments instead of six; the dialect map left the home page (it has its own).

## 2026-11-28 (10)

- Daily chat benchmark (`lib/domain/bench`): every night at 03:00 UTC, riding on the hourly reminder sweep, eight fixed messages go through the real chat turn; the five texts meant to be said in Zurich German also go to the same free models with nothing but "translate this". Both outputs face the same rule check. Kept in `bench_runs` (migration 0024).
- `/models` shows the last seven nights: answered, median time, and "with Heidi: x of y lines with no finding · same models without Heidi: x of y". The owner can start a run at `POST /api/owner/bench` and read every case at `GET /api/owner/bench`.

## 2026-11-28 (9)

- Home page, for the visitors the launch will bring: the one button on the opener is now the chat («Nachricht einfügen und verstehen»), with the two-minute warm-up as the quiet line under it. A new section says why the Zurich German can be trusted (the rule check between the model and the reader, with two words it caught live; native-speaker review; the public models page). Organisations get a real section with the care scenes counted from the pack (14 scenes, 298 lines), team groups and certificates, and the review. Removed: the three-steps list with the cow, and the list of planned languages.
- Investor room: every figure recounted on 28 November 2026 (367 merged pull requests, 2382 tests in 256 files, 37 situations with 793 lines, 4006 questions), the live chat benchmark and zero model cost, zero lines read by a native speaker and zero paying users stated as such, a market section with Federal Statistical Office figures and links, and a "where it stands, plainly" section. Situation and line counts are now computed from the pack.
- The source link pointed at github.com/bitbaum/heidi, which answers 404 to anybody signed out. It now points at the public mirror on git.orangecat.ch (Impressum and investor room).
- Organisations, care homes: the offer named "six scenes, 120 lines"; it now counts the care scenes from the pack and says that the home's own people can check them.

## 2026-11-28 (8)

- Situations, the other direction: «Wie sagt man das auf Züridütsch?» shows the German and three lines of the same scene; the answer is the line that says it. Every question about a heard line went dialect → German until now. It takes the place of most «Stimmt das?», whose false claim was another line's German. Nothing is made up: all options are the scene's own lines.
- Say-aloud step: the instruction now names the language («Sag das auf Züridütsch:» above the meaning in quotes). «Säg: Gut, das mache ich.» read as "say this German sentence".
- Say-aloud step: «Hat mich eine Maschine verstanden?» under the take. On a tap, that one recording is sent once to be written down and is not kept; what comes back is Standard German and is shown as what a machine understood, with whether it is the meaning that was asked for. No mark, no correction of forms, and a link to the technology page for why it is never Zurich German. New row on the privacy page (`spokenLineHeard`).

## 2026-11-28 (7)

- Native-speaker review, as the person who was sent the link meets it: a welcome that says why they got it, what it is for and that there are no wrong answers; the next unanswered line scrolls into view after «so sagt man es»; where the dialect is from is asked after the lines, not before, and written onto the verdicts already given.
- A fourth answer, «Geht, ich sag’s anders» (`other`): the line stands and the reader's wording is a variant. `wrong` is now «Das sagt niemand so». Dialects vary; a reader should not have to call a line wrong to tell us theirs.
- Several readers of one line: `/api/owner/reviews` gives each line a standing — confirmed (two accept, nobody rejects), rejected (two reject and outnumber), disputed (both), thin (one voice) — with variants and corrections kept apart, and readers per invitation.
- Invitations: `?via=<code>` on a review link is stored with each verdict (column `via`, migration 0023), so a care home's readers can be told from a link passed among friends. A reader can pass the link on from the page; the code rides along.

## 2026-11-28 (6)

- Native-speaker review: `/situations/review` lists every scene (care first) and `/situations/<id>/review` shows it line by line with three buttons — that is how we say it, not like this, not sure — and an optional better wording, typed or spoken. No account: a verdict is filed under a random id the browser makes up (`heidi.review.reader.v1`), with where the reader's dialect is from if they say.
- Why: on this date none of the 793 scene lines (298 of them in the 14 care scenes) had been read by a native speaker, and the pages say so. Nothing a reader says changes a page by itself; the owner reads `/api/owner/reviews` (disputed lines first, each beside the line as it reads now) and corrects the pack.
- New table `line_reviews` (migration 0022), `POST /api/review` (rate-limited, only a line that exists, the stored wording is the server's), two rows on the privacy page.
- Organisations page: a third card, «Deine eigenen Leute lesen gegen», linking to the review; the scene's line list links to it beside the unreviewed notice.

## 2026-11-28 (5)

- Situations: «Welcher Satz ist Züridütsch?» The German is the question; the three options are the real line, the same line with a Standard German word left in, and the same line with a form from another dialect. After the answer the screen says why the other two are not it («Grüessech» is said in Bern, Zurich says «Grüezi»). Made only from the pack's own sourced rules read backwards, and every look-alike is one the dialect check refuses. 312 of 491 heard lines have one.
- Measured: questions with unrelated wrong options fell from 96 to 56 in everyday scenes and from 41 to 23 in the care scenes.

## 2026-11-28 (4)

- Anonymous totals: Heidi now counts how often a situation is started and finished, how often a sitting is finished, how often each question is answered right, wrong or skipped, and how often «Selber bauen» is used. A day, a key from a closed list and a number (`usage_counts`): no account, no visitor id, no address. The privacy page says so in all seven languages; the owner's numbers show the totals of 28 days and the questions most often answered wrong.

## 2026-11-28 (3)

- Situations, care scenes first: more lines get near-miss options (already / not yet, twice / three times, slept well / badly, the blue one / the red one, afternoon / morning). Measured: in the care scenes, questions with unrelated wrong options fell from 57 to 41 of 156. All 235 generated options were read; the kinds that broke German or gave themselves away were removed (kein → ein, heute/morgen/gestern, früher/später, einmal), leaving 128.
- Situations, your turn: «Lieber schreiben» under the word tiles. Tapping the words into order stays the default and nothing has to be typed; whoever wants it to stay writes the same line and compares it with the pack's. The choice holds for the run.
- Chat: «Selber bauen» under a Zurich line Heidi wrote for you. The line is hidden, its words are dealt out of order, and you put your own sentence back together by tapping. Only on lines the dialect check passed; nothing is stored.
- Chat: a question that is really asking for a page (how to practise, something to listen to, what it costs) gets a link to that page under the answer.

## 2026-11-28 (2)

- Situations: a right answer moves on by itself after a beat, as it always did in a sitting; touching the answer holds it. One implementation for both (`useAnswered`).
- Situations: a heard line is now asked through the one word a German reader does not get for free («Was heisst "nöd" hier?», four meanings, the word underlined in its sentence), each word once per run, and never a word read off its cognate («scho»). 256 of 491 first-run questions are word questions.
- Where three meanings are offered, the wrong ones are near misses where the sentence allows it: the negation taken out, the day moved, the number changed («Am Sonntag wird gewaschen.» beside «Am Sonntag wird nicht gewaschen.»).
- «Stimmt das?» is the last resort (7 of 491): a true claim was the German read back and a false one another line of the scene, both answered unread. After a true claim the German is no longer printed a second time.
- Chat: a question about practising, listening, grammar or the price is matched to its page (`pagesFor`), ready for the answer row.
- Exercises: a review comes back in another form. A learner practising daily met the identical question again and again (simulated: 52 different questions in 96); now the word or line that is due is asked as a different kind of exercise where the pack has one (83 in 96), and its answer moves the same schedule.
- New questions prefer a word, line or rule not met yet over another form of one already met.

## 2026-11-28

- `/api/owner/check` tells the person asking, about themselves, why the owner pages do or do not open: not signed in, address not confirmed, or not the address named as owner. It never says who the owner is.
- Measured live: 8 of 8 benchmark messages answered, five translations in a row in about a second each on one model (the compact Translate prompt).
- House forms the dialect check lets through are now put right in the finished line without asking a model again: «het» → «hät», «nid» → «nöd», and two new ones seen live, «dr» → «de» and «möglech» → «mögli». Heidi's own Swiss German copy had one («weiss dr Server»), fixed.

## 2026-11-27 (4)

- Chat window: «Nur übersetzen» is offered under the newest answer only, not under every earlier one.
- Translate has a prompt of its own, about a quarter of the full one (4,100 characters against 16,700), and reserves a smaller reply: a free model's per-minute window now holds two or three translations where it held one. The rules about the variety and the dialect check are unchanged.
- Chat window: after three messages a line says the conversation lives only in this browser, with «Behalten» leading to the full chat, where it is saved to the account (or sign-in is offered first).

## 2026-11-27 (3)

- The owner's numbers add what an investor asks first: accounts that chatted per week (exact), retention (of the accounts whose first chat week was N, how many wrote again one and four weeks later), passes sold per week and passes held now. Counts only, from rows already stored; nothing new is collected.

## 2026-11-27 (2)

- A paid fallback model can answer when every free model is busy (`HEIDI_FALLBACK_MODELS`). Off until a model is named, under the same kill switch, opt-in and daily caps as the pass model, placed before the weak routed model, and never offered in the model picker.
- `/api/health` reports how many chat turns were answered and how many ended in the error since the last restart: the chat's reliability as a number, with no test messages sent.

## 2026-11-27

- An answer from the last-resort fallback (`openrouter/free`, which routes to whichever free model OpenRouter picks) now says so under it: every stronger model was busy, check it before sending. Seen live: it translated «Chunnsch au no verbi hüt Abig?» as "Das Kind arbeitet auch noch heute Abend?". Kept rather than dropped, at the owner's choice.
- Measured live after #373: 7 of 8 benchmark messages answered (3 of 8 the day before), most in 1–2 s.
- The dialect repair also fixes the «-ung» ending the pack names («Heizung» → «Heizig», «Wohnungen» → «Wohnige»), seen flagged and left marked in a live translation.
- Chat capacity: chatkit's visual-block instructions (~4,100 characters, about a fifth of every Talk request) are sent only when the message asks for a table, list, comparison, conjugation or overview. Free models allow ~8,000 tokens per model per minute, so a smaller request is more answers.
- Models that just said "busy" are skipped until their own wait is over (ai-kit's cooldown), instead of being asked again on every turn.
- When every model is busy and the first is back within 20 seconds, Heidi waits once and tries again rather than failing in under a second with "try again in a moment".

## 2026-11-26 (6)

- Measured live after #369, 8 messages: 4 answered. Three Talk messages failed in under a second (every free model rate-limited), one Translate was declined by the last fallback. A Heidi request is ~6,300 tokens of system prompt plus history and a 2,400-token reply budget, against 8,000 tokens per model per minute on the free tier.
- Translate leaves out the visual-block instructions (~1,200 tokens it never uses), and hands the reader's message over as a quoted text to translate, so a weak fallback cannot take it for a question.
- Every model skipped on the way to an answer is recorded with why (too slow, rate-limited, empty, error), logged, and shown on `/models` with how often each model answers.
- Fixed: `/models` counted answers under the served id (`groq/openai/gpt-oss-120b`) while listing the chain's (`openai/gpt-oss-120b`), so no answer reached its model's row.

## 2026-11-26 (5)

- Translate: shorter replies (the translation, at most two glosses, no rewordings or reply chips). Measured live after #368: a translation took 2 s, 40 s or failed after 94 s, while the same message on Talk answered in about 2 s every time.
- The gate's one-word repair now runs before the second request: when it makes the line clean, the model is not asked again.

## 2026-11-26 (4)

- A Zurich line still flagged after the second request is repaired where the pack names the exact one-word form («Welches» → «Weles»), and shown as clean only if the repaired line passes the gate. Seen live: the second answer wrote «Welches» again and the line was marked "do not send".
- Dialect check: «welche», «welcher», «welches», «vermeiden», «machen», «gemacht», «zwischen», «keine», «keinen» are now recognised as Standard German in a Zurich line, so Heidi is asked again instead of passing them as clean. Found in a live translation («Welche Instanz …»). Heidi's own Zurich copy had one of them («keine isch gänderet», now «keini»).
- Translate: the model is told to keep the meaning exact rather than swap in a dialect word that only sounds right («verzichte» for "avoid"), and is reminded of the pack's own Standard-German traps.
- A suggestion that only repeats the translation word for word is no longer shown under it.

## 2026-11-26 (3)

- Chat: two pills in the message box, «Übersetzen» and «Gespräch», one tap apart. On Translate, Heidi carries exactly what was written into Züridütsch (or out of it) and never answers it or declines it for its topic. Reported from a phone: four sentences about tariffs, pasted to be translated, were declined as "political analysis".
- Under an answer Heidi gave instead of a translation: «Nur übersetzen» sends the same line again as a translation.
- The dock has the model button now (it had the sheet but no way to open it). The button names the model: the one picked, or the one that wrote the last answer.
- The model sheet's list of free models is a choice: the one picked is asked first, the rest stay behind it.
- New page `/models`: each free model with what it actually did here — answers, how often its dialect passed the check first time, how often it needed a second try, median time.

## 2026-11-26 (2)

- Pay in francs: a pass can be paid in Swiss francs, by card or TWINT on Stripe's payment page, through `@bitbaum/paykit`'s new Stripe provider. Off until a Stripe key and a franc price are set; `/owner/payments` lists what is missing.
- Pass page: one card per pass with a price and a button per way of paying; buying is the one filled button. A failed invoice no longer prints a technical message.
- Chat: a «Model» button at the top for everyone; the model sheet names the free models that answer without a key.
- A daily allowance of 100 free questions (configurable), three times as many with a pass, none with an own key; when used up, the chat links the pass.

## 2026-11-26

- Pass codes: a pass can start from a code. Whoever runs Heidi issues one code per person, each person redeems theirs on the pass page, and a code adds its days to the end of a running pass. The page takes a code whether or not passes are sold for Bitcoin.
- For organisations: a card that says how a team gets passes, with a button that writes to us. No price is printed; none is set for organisations.
- Fixed: a pass tripled the chat allowance only in the chat without saved conversations; in saved conversations the open limit applied. It is now three times as much in both.
- Heidi can answer pass holders with a stronger language model. None is switched on yet; the pass page says so only once one is.

## 2026-11-25

- Design: the home page opens with a picture, one button and the chat as a card; a returning learner sees one greeting card; dark mode is softer; on a phone the header is the name, the account and one menu (#347, #348, #353).
- Navigation: the menu lists what a learner uses, with a line for each page; everything about the project is one entry (#350).
- Listening: a lesson is one clip, asked in one order, with questions that cannot be answered by matching words; machine text of dialect speech gets one question about the whole (#351, #354).
- Speaking: tasks from the situations' own lines, playback of your own take with the pauses drawn, whether the meaning got across, one next step, and "again, shorter"; a take stops after two minutes; a Standard German take is no longer corrected as dialect (#356).
- Practice: half of every round is new while there is anything new, a question not yet due is not asked again, and the learner sets the difficulty, which also moves by itself and says so.
- Meanings can be shown in the learner's language (#355): in English, Russian, French and Italian for all 253 words, 411 scene lines and 459 question texts. Machine drafts, not reviewed. None in Romansh.
- New page: the languages of Switzerland, one available, the rest planned without a date, with a form to be told.
- Heidi addresses the reader informally in every interface language; French, Italian, Romansh and Russian were converted.
- Fixed: the model name under a chat answer (#341), a browser error on every warm-up visit (#342), a word card glossing third person as first (#343), a pay button while no pass is sold (#340).

## 2026-11-15

- Naming a group, proposing a topic (title and one line) and opening a speaking round now have a microphone beside the text: say it, and Heidi's transcription writes it into the field. Enter still sends the form, never mid-recording.

## 2026-11-10

- Shared links show a picture: every page carries the preview image with a full address, including the not-found page, which used to emit it against localhost (#285).
- Every page names its own canonical address and its own translations; /en/practice used to declare /en (#285).
- /favicon.ico and /apple-touch-icon.png exist; both answered 404 (#285).
- New page «Pay Heidi»: one button to Heidi's public page on OrangeCat, where a learner pays Heidi directly in Bitcoin. A pass is not yet granted automatically after a payment, and the page says so (#287).

- Deleting an account now deletes the person. The login went, but a person's synced progress, reminder setting, language, conversations, group memberships, follows, push subscriptions and certificates stayed in the database. They are erased with the account (a wrong password erases nothing); a group they made passes to its longest-standing member, and their group messages stay for the others, unattributed. A test fails when a new table with a person column is not handled.
- A mistyped or outdated link no longer lands on a bare English «404» with no way home. It answers in the language of the URL or the browser and has a button to the start.

- Email, rebuilt on the fleet's one layout. The address check, the sign-in link and the password reset were plain text; they are now laid out (Heidi's red and mark, a heading, one button, the sign-in code to type elsewhere, why it arrived), with dark mode, in all the site's languages. The layout lives in `@bitbaum/mail-kit` 0.3.0 and is shared by every app.
- An optional reminder by email, off until switched on (settings, with progress sync on): one mail in the evening, at most every other day, only from five due questions, never after practising that day, and none after three that went unanswered. It names the count and one real due line, says why it came, and unsubscribes in one tap, from the mail client's own button or the footer link. Worded as a good moment to practise, never as something about to be lost.
- The privacy page lists the mail vendor and the reminder setting.

- Signing up, used end to end. A new account was signed in at once and asked nothing about progress, so a person who made an account to keep their practice on phone and laptop had one that did not — the switch lived only in the settings. The signed-in home now asks once, «Ihren Fortschritt auf jedes Gerät mitnehmen?», with «Einschalten» and «Nur in diesem Browser» side by side; either answer is kept and it is not asked again. Sync stays off until somebody says so.
- «Meine Situationen» now travels with synced progress: a second device takes the situations chosen on the first and does not ask again, and never overrides a choice made on it.
- The confirmation email said it would «finish signing up» for an account that already worked; it now says the account works and what confirming is for — being reachable when a password is forgotten. Sign-in and sign-up promised a one-click OrangeCat sign-in on installations without it; that sentence now appears only beside the button.
- The chat footer named the model as a route id («google/models/gemini-flash-latest»); it names it as a person reads it («Gemini Flash»). A kept word no longer repeats its German meaning twice for a German reader. Chat asks its models for their shortest hidden reasoning, so the first words arrive sooner.
- Writing practice no longer pairs a typed word that matches one of the pack's words with a different one («für – nur»).

## 2026-11-09

- Practice, used end to end and fixed where it read wrong. «Welches Wort fehlt?» showed no field and no options, which looked broken; it now says to give the answer aloud or in your head, then reveal. A word's «Warum?» used to say "remember it in a sentence" about every word; it now says how the word is reached — almost German (`Wätter`), by a sound rule named with the pack's example (`chaufe`: k → ch, as in Kind → Chind), or not at all. A match grid could be four words solved by their shape (`bringe, finde, frage, rede` — add an n); every grid now holds at least two words the German does not give away, and never one meaning twice. A built sentence checked wrong reads as one line with the misplaced words marked. Writing «nid» now says «nid» is understood, and that here one says «nöd» (the pack's own house form). The finish screen listed the German answer as the missed Zurich word («reden» for «rede»); it shows both. «1 kommen nochmals» counts in the reader's grammar.

- Dialect podcasts get questions. An episode in Zurich German with no publisher transcript used to play without any — Heidi writes no transcript of the dialect, because a recogniser turns it into Standard German. It now gets exactly that, called what it is: a Standard German rendering of the opening minutes, «sinngemäss — nicht der Dialekt, wie er klingt», with comprehension questions about content. Episodes refused before are offered again.
- A show followed through its feed or a podcast app is recognised as the register's show by its name on the publisher's domain, so Heidi knows it is dialect however it was followed.

- Every exercise now has a level — how far its Zurich German is from German: like German (`schlafe`, `au` for «auch»), by one of the pack's sound rules (`Chind`, `chaufe`), or different (`nöd`, `öppis`, and false friends like `Estrich`). Measured from spelling and the pack's own rules, one classification for the whole product (it also ranks the vocabulary page). A new learner practises mostly the first level; once it holds, the sittings move up.
- Every kind of question says what it tests — understanding, words, sound rules, verb forms, articles, saying it yourself — in one table. «Was sitzt» on your page counts your answers both ways, with what holds and the level you are working at. Counts, not a score.

- Practice, rebuilt around the moment of answering. The option you tap fills with ink and a tick, or takes a red outline and a cross, with the right one then outlined in ink — in Heidi's own two colours. It used to fill the right answer black whether or not you had picked it. A right answer moves on by itself after a beat («Warum?» holds it); a wrong one stays with its explanation. A phone gives a short pulse. «3 in Folge» appears when it is true.
- Not the same sitting twice: questions that tie on what the learner needs are ordered by a seeded draw instead of the alphabet, and options, word banks and matching columns are laid out afresh every time a question is shown. Due questions and weak areas still come first.
- Two new kinds of question: «Satz bauen» — the Zurich words of a sentence you say, shuffled with one that does not belong, tapped into order and checked — and «Stimmt das?», a heard line with a meaning beside it, right or not, one tap.
- A line is recognised before it is produced: until you recognise it reliably it comes as «Stimmt das?», the gist or a word's meaning; after that it comes back to be built or translated.

- «Wofür brauchen Sie Schweizerdeutsch?» — a new learner picks the situations they actually face (the doctor, the Kindsgi, the lunch table at work …) and every «practise» button then draws from those. Practice was already spaced repetition over a per-learner model; nothing had asked what somebody needs it for.
- The end of a sitting is a moment: the check draws itself and the day just earned lands in the week's goal. Still no score.
- The home page is a third shorter on a phone: the personal moments stay, without the paragraph under each; society's moments moved to «For organisations». Somebody who has practised here before, signed out, is welcomed back with their next step above the introduction.
- Read-aloud works on a device with no German voice installed: the server reads the line with a German Gemini voice, labelled as German like the device's own. Declared on the privacy page.
- «Sign in to keep it» keeps the conversation: after signing in, nobody is asked a second time.
- Inter and IBM Plex Mono, self-hosted from @bitbaum/design-tokens: the same letters on every device, where before only Apple devices had the intended typeface.
- Your email address no longer appears where other people can see it. Sign-up asks for no name, so nearly every account showed its email as its name on a proposed speaking topic, a round and a study group — and the topics board is readable signed out. It now shows the display name, or a short handle such as «#4F2A»; addresses already stored were replaced by a migration.
- Account emails (confirm your address, sign-in link, password reset) are written in the language of the page the person was on, instead of always in English.
- Sign-in is in every page's header in every build: a build made without the session secret used to serve pages with no sign-in control, and CI's layout audit measured that narrower header. On a phone the floating «Practise | Ask Heidi» no longer covers the sign-in form's buttons.
- Channels and podcasts: the server fetches only public addresses for a feed, its redirects and its audio; one malformed feed no longer stops the hourly refresh for everyone else; a pasted transcript never replaces a publisher's; feeds and synced devices have ceilings.

## 2026-10-27

- The full chat at «/chat» is the fleet's chat app (chatkit's `ChatApp`): your conversations sit in a drawer on a phone and beside the chat on a wide screen, with a search box and Today / Yesterday / Earlier; each has one «…» for Rename and Delete. New: a temporary conversation that is written nowhere, a message written while Heidi is answering waits above the box and goes when she is done, and the conversation you had open comes back after a reload. Signed out, the list is kept in this browser and nothing reaches the database; a conversation from the home box or the floating window carries over. Stop still throws away the half answer (it had not been checked for Zurich forms) and a failure still says why. The chips under an answer («Shorter», «Word by word») and «What does it mean?» on a selected word now put their sentence in the box to send, instead of sending it at once.
- Later the same day, with chatkit 0.19: the chips under an answer and «What does it mean?» send in one tap again. Each failed turn keeps its own reason, even with two in one conversation; Retry sends the pictures again; signed out, «This conversation is only in this browser» and sign-in sit above the list of conversations. Heidi's workarounds for 0.18 are gone: Stop discarding the half answer is now chatkit's `stopKeepsPartial`, the failure reason a per-turn `ChatTurnError`, and the dialect starter carries its language.
- A message you send in a saved conversation is shown once, not twice, and a question Heidi did not answer says so: before, it appeared twice with nothing under it and no way forward; now it gets the usual «try again» bubble with Retry. A double tap on Send no longer sends twice.

## 2026-10-23

- On «The most important words» the button that starts learning the next ten words is on a phone's first screen: it sits above the ten words there, not ten rows below them (on a wide screen it stays under the list).
- Choices that were ragged are now equal cells. In «Settings» the language and appearance choices were pills as wide as their words, wrapping three to a row with one left over; they are an even grid now (language: two columns, the last across; appearance: three equal cells). The footer's language list took half a column on a phone and broke «Schwiizerdütsch» and «Rumantsch» in the middle of the word; it takes the full width now.
- The returning learner's first screens lose what got in the way. On «My area» a learner who has already practised no longer gets the warm-up as a second dark button above «Practise now» (it is a quiet line; newcomers still get the card), and the empty «Continue» heading over «No conversations yet» is gone. On «Exercises» the note about where answers are kept moved below the start button, so «Let's go» is on the first screen of a phone instead of below it, and the warm-up line is not shown to someone who already practises.
- Heidi opens on an empty conversation with the box ready, and the last one is a row away. Nearly everyone who opens Heidi has something new to ask, and until now they landed in last week's conversation and had to find the way out. A conversation you were in less than half an hour ago stays as it was (ask, read a grammar page, come back); anything older is offered as one quiet row, «Your last conversation · date → Continue», never put back over the box and never deleted. Signed in, the row is your most recent saved conversation. One rule for the home page's Heidi box, the floating «Ask Heidi» and `/chat` (`useRestoreDraft`, `STILL_GOING_MS` in `lib/domain/chat/draft.ts`).
- One empty state for all three: the heading asks what you want to understand or say, instead of repeating «Ask Heidi» under a button that said it. The floating window shows the chat's own examples rather than three canned questions of its own, and its header icons are 44 px.
- Talking to Heidi has one name: the header, the dashboard and the floating button all say «Ask Heidi» (the header and dashboard used to say «Quick chat» for the same thing, and the dashboard showed its own button beside the floating one). On a phone the floating button slides away while you scroll down and returns when you scroll up, at the top and at the end of the page, so it stops covering the lines you are reading.
- An empty box has a Paste button: most first messages are a line someone else wrote and you just copied. One tap fills the box (it does not send), it only reads the clipboard when pressed, and it is not drawn where the browser does not allow reading it.

## 2026-10-22

- Your channels (`/channels`): follow YouTube channels you already watch — a channel link, a video link or the `@handle`, or one of the register's rows with what is spoken beside it. Heidi reads each channel's public feed hourly (no API key; loki's app-cron timer calls `/api/cron/channels`) and inline when you open the page, lists what is new since your last visit, and tells your phone about a new video if you turned notifications on (Web Push, per browser, from settings or the channels page). Following rings for the next video, never the back catalogue; nothing here ever reminds you to practise.
- One video (`/channels/<id>`): the listening lab's exercise on real media — a gist question before the first listen, three to five detail questions in Standard German after it, every wrong answer answered with the line that was said and a button that plays that second, then the transcript, tap a line to hear it. A count with its denominator, no score. The transcript is the platform's captions, labelled as the publisher's, as automatic («bei Mundart oft falsch») or as pasted; the questions are written by the model from it once per video, checked against the transcript before anybody sees them, and shared with every follower.
- Podcasts in the same loop: a podcast's RSS is read like a channel's feed, a publisher's page or an Apple Podcasts link resolves to it (Spotify publishes none and the form says so), every podcast and YouTube row on `/listen` has «Folgen», and an episode plays in the browser's own audio player with back-five-seconds and 0.75×. Its transcript is the publisher's where the feed links one; otherwise Heidi transcribes the opening minutes herself with the bridge recogniser, labelled as automatic with how far it reaches — never for a source the register calls dialect, where the recogniser would translate rather than transcribe.
- The house rule that nothing outside the packs names the variety now has a gate: `lib/variety/leak.test.ts` pins the count of such string literals per file to a baseline that may only fall. French is recorded as the next product, Ukrainian after it, with the six-step recipe in HEIDI.md §4.
- Fixed, found by the signed-in walkthrough: every signed-in page drew the signed-out state. `@bitbaum/accountkit`'s `getSession()` returned a user without the `actorId` the pages key on, while the API routes, going through `requireUser()`, had it — so the dashboard and «Your channels» asked you to sign in while the follow itself worked. Fixed in accountkit 0.5.2 (bitbaum/accountkit#11), one reader for both; this release carries the pin.
- Said plainly where it bites: YouTube often refuses a server the captions. The screen then shows the three steps to copy the transcript from YouTube's own panel and paste it, and the result is labelled as pasted. What you answered stays in your browser (`heidi.videos.v1`); the follow is the one thing on the server, and all of it is on `/privacy`.

## 2026-10-15

- Heidi has its own accounts on `@bitbaum/accountkit/auth` (better-auth): email and password, passkeys and two-step codes, with «Continue with OrangeCat» as one option rather than the only way in. People whose first way in was OrangeCat keep the OrangeCat actor id as their id (`legacyIdentityProvider`), so every existing group, conversation and certificate stays theirs without a data migration. next-auth is gone; existing sessions end once.

## 2026-10-12

- The vocabulary search runs on `@bitbaum/searchkit`, the fleet's one search, instead of a hand-rolled substring match: one slip forgiven from four letters, two from eight, the start of a word while typing, accents and umlauts folded, both the dialect word and its German meaning searched. Results come best match first (the learning order breaks ties) with what matched marked; the «guessable» heading is not drawn while a query reorders the list.
- The dialect spelling rule stays ours, as searchkit's `normalize`: `ie` read as `i`, doubled letters as one (`lib/domain/vocabulary/search.ts`). On another writer's spelling plus one slip (`schribe` for `schriibe`, slipped) it is the difference between 0.24 and 0.91 found first. `search.test.ts` runs every generated one-slip misspelling of every word (~9,700) and holds success@1 ≥ 0.90, success@3 ≥ 0.96; the misses are short words the rule leaves at three letters (`vill` → `vil`) and slips that land on another listed word (`cho` for `scho`).

## 2026-10-09

- One row of buttons under an answer instead of three: suggested replies first, then the «What now?» moves and the «Learn from this» chips, de-duplicated and capped at five (`lib/domain/chat/row.ts`). The grammar link — the one button that opens a page instead of sending a message — keeps its place when the replies fill the row. Styled as chatkit's reply buttons; one `role="group"` named by `chat.moves.title`.
- Suggested replies: when Heidi asks something back or the next step is obvious, two to four replies sit under the latest answer, written by the model in the reader's language; one tap sends it like the composer. From `@bitbaum/chatkit` 0.6 (`REPLIES_INSTRUCTION`, `extractReplies`, `ChatReplies`). The block rides after the JSON answer and is taken out server-side, so it never reaches the stream, storage, copy or speech. Not in groups, where there is no one person whose voice a reply would be.
- A new scene under «Alltag i Züri»: «Mit einem Bünzli» — the word, and the neighbour it names. Fifteen lines you hear (the rule, the precedent, the warning, and what people say about a Bünzli) and seven you say back, in the order that actually ends the exchange: thank them, ask where it is written, say it will not happen again. Every line passes the Zurich gate; no native speaker has read it yet, and the page says so.
- «Bünzli» is in the vocabulary as casual slang, with its register, so a learner finds out it is affectionate about a third party and an insult to somebody's face.

## 2026-10-08

- The investor page is the door to Heidi's investor room on OrangeCat: the password leads into the room, where each investor can also have a link of their own. Its text and numbers are still written, and checked, in `investors.ts`, and the room is filled from it.

## 2026-10-07

- The home page has a «What Heidi solves» section: concrete moments for one person (group chat, lunch table, kindergarten, doctor, Gemeinde, the indirect no) and for a city (the switch to Standard German, care homes, workplaces, media, learners who cannot check what they are taught), each with what Heidi does today and a link to the page that does it.
- Every card's link is a route or a scene id, never a string; `lib/config/problems.test.ts` fails on a link to a page that does not exist or on copy missing in any of the seven languages.

## 2026-10-06

- Heidi's Zurich German is checked end to end: on the Swiss German site the explanation is judged too, not only the line to send.
- A refused answer is retried once with the refused forms named, and the cleaner answer is kept; a line that still fails is never offered as sendable and has no Copy button.
- The gate knows «stöh» and «göh» (Bern's plurals; Zurich says stönd, gönd) and double articles such as «d'Le Bilan».
- The model named under an answer is the one that served it, not the first link in the chain.
- Words from the learner's own question are no longer handed back as vocabulary.
- Heidi asks Gemini first for Zurich German, measured on Heidi's own prompts against the previous first model.

## 2026-10-01

- **Practice asks «isch or hät?»** A new question kind sorts four verbs by their auxiliary in the past («er [isch | hät] gange»), with a new grammar topic «isch gange, hät gmacht» in all seven languages. The trap it targets: sitting and standing take «si» («Ich bi ghocket»), where German in Germany says «hat gesessen». Ten boards, each mixing both auxiliaries; the investor page now says sixteen kinds of question.
- **Pages say what is true today.** Recounted on 1 October and corrected: investors (156 merged PRs not 119; 1047 tests in 130 files not 842 in 103; 2,482 practice questions not 1,876; 261 words not 226; streaks, weekly goal, Teams, certificates and sync moved from "next" to built), white paper (2,482 questions in both languages — EN said 1,761, DE 1876; 261 words and 20 grammar topics, not 226 and 19; the refusal register lives in the tests, not on the roadmap), organisations (care scenes hold 120 lines, not "around sixty"), contribute (390 lines, not 140), and settings/portal/about (what an account does now; saved words sync; images are free). Dead copy in `lib/config/landing.ts` and two unrendered dictionary keys removed.
- **Every verb has its forms, and the modal verbs have a topic.** Only 4 of 48 verbs had forms. Now 87 verbs (35 new: fahre, wohne, wele, wärde, iistiige, chündige…) show a table: ich, du, er, one plural row for mir/ihr/si, and the past with its auxiliary («isch gange», «hät gmacht»), each beside the German form. Every form passes the dialect check. New grammar topic «cha, mues, wott» for the modal verbs, in all seven languages, with its own test. Form questions went from 13 to 348, and the question pool from 2,028 to 2,482.
- **The dialect check catches Standard German.** It only knew other dialects' forms, so plain Standard German passed («Ich habe heute keine Zeit»). A `leaks` list in the Zurich pack now names about 100 Standard German words Zurich German never uses, plus the `-ung` ending, each with the Zurich form. It found and we fixed leaks on the site itself: «Sit wenn» → «Sit wänn», «Bis morn denn» → «dänn», «drei» → «drüü», «viel» → «vill», «neu» → «nöi». Words that are also Zurich (`will` = weil, `gern`, `Achtung`) stay allowed; German quoted in «…» in grammar notes is exempt.
- **Every word has an example sentence.** 121 of the 226 words opened with no sentence at all; each now has a short one written for Heidi, with its German, passed by the Zurich dialect check. The false friends get sentences that rule out the misleading reading («Mir müend springe, s Tram chunt»). The sentences also feed practice: the pool grows from 1,876 to 2,028 questions (119 more translations, 33 more «pick the sentence»).
- **Listening lab designed (HEIDI.md), not built.** Swiss German audio with a dialect transcript exists only under research or non-commercial licences, or behind learner podcasts' paywalls. The design records the sources, the watch-then-answer flow and the data model, and names what unblocks it: recordings by a native Zurich speaker of dialogues written from the scenes.
- **«Learn these 10 words» now asks all ten.** The session held eight questions balanced by kind, so two of the ten named words never came up. A session on named words now seats each word once first and grows to fit (at most 30); the usual mix fills any seats left.
- **The vocabulary page says what to learn next.** It used to print every word with up to seventeen scene links: 23,217 px on a phone, with no hint which word mattered or whether you knew it. It now opens with the ten words that pay off most and one button to practise exactly those, then the full list in the same order, at 5,532 px on a phone.
  - The order is measured: words you hear most in the scenes and cannot work out from German come first; words that sound almost like German (after the sound rules) go last; false friends lead among equals.
  - Each word shows whether it is new, being learned or known, read from your practice answers and kept words, with nothing new stored.
  - Rows open on demand: an example sentence, forms, where it comes up, «practise just this word» and «show it in a sentence». Search ignores accents and spelling (hardopfel finds Härdöpfel).
  - Practice gains a words scope (`?words=…`, at most 30), used by «learn the next ten», each row and the group button.

## 2026-09-30

- **Tests for 17 of the 19 grammar topics.** Before, only «Kein Präteritum» had enough markable questions for a test. 107 new «which sentence says exactly this?» questions cover the subjunctive, short pronouns, participles, verb order, direction words, articles before names, «wo» clauses, possession, the imperative and the indefinite article, each with its own lesson where the existing ones did not fit (wish, clitic, modal-past, direction, name-role). The practice pool grows from 1,761 to 1,876 questions.
  - A topic's sitting now also includes the questions the pack says it explains: every «which article?» counts for articles, every time of day for clock-time.
  - «Which article?» gains eight nouns whose gender differs from German: d Glace, s Güetzi, s Rüebli, s Trottoir, de Anke, de Härdöpfel, d Stange, s Zvieri.
  - Modal particles and diminutive -li stay practice-only: what they add is nuance, and wrong answers must differ in meaning.
- **Ask Heidi why, from any question.** Under each answer in practice and the warm-up, «Heidi fragen, warum» sends the question, the right answer and your own when it differed, and opens the chat over the exercise. Before, the only buttons there were about the word in general, and asking about your answer meant leaving the exercise.
  - Writing: a word typed as a different form is now named next to the pack's («Anders als im Pack: schlof – schlaft»). Respellings are still never named. «D'Chatz» is read as two words, so «Chatz» is no longer reported missing.
- **Fixed: questions that needed no Zurich German, and a card in English.** «Which article?» is now asked only where the Zurich article differs from the German one (s Tram, s Billett, s Grosi, s Säckli, d Chilbi); for «s Ässe» it was enough to know «das Essen». The practice pool shrinks from 1,793 to 1,761 questions accordingly.
  - A kept word came back over the sentence it was kept from, which could be your English request: «däm» above «after this set i will go home sleep». A kept word's sentence is now always one that contains it, also for words kept before.
- **Fixed: white in dark mode.** The floating «Üben | Heidi fragen» pill and the header avatar were white slabs on dark pages, and the dimming behind dialogs, sheets and open menus was a white haze. They stay dark now, and the overlay audit fails on any light fixed element in dark mode.
- **Fixed: menus did not show over the chat.** On `/chat` the header's menus opened below the bottom of the screen and behind the conversation list, on a computer, in light and dark. A stylesheet rule made the header `position: static` there, which switched its z-index off and anchored its menus to the page; and its layer (30) tied with the conversation list, which comes later in the page. The header is positioned again, sits on its own layer (45) above anything a page uses, and a source test holds the scale. A new overlay audit opens every expandable control on six pages at two widths in light and dark and fails if a panel is missing, empty, covered or see-through; CI runs it after the build.
  - The language switcher sits left of the account menu, which keeps the corner. Its panel hangs from the header row like the account menu's, so it stays on a 320px screen.
- **«Mein Bereich» starts with what today asks of you.** A «Heute» panel on top: the streak, how many questions and kept words are due, «Jetzt üben» and «Mit Heidi chatten», and the weekly goal. It replaces the streak card, the due count further down and the chat button at the end of the page.
  - Progress panels (what to work on, situations, what you can do, patterns) appear only once they have something to show. A new account used to see six empty boxes.
  - Kept words are one section (the one due, then the list). Conversations and groups sit side by side on a wide screen. The jump strip is gone: on a page this short it only ever pointed at the empty parts.
  - The page is about a third shorter: 3541 to 2374 pixels on a desktop for a new account.
- **Questions come back before you forget them.** Every question now has its own date to return: tomorrow after a first right answer, then after 3, 7, 16 and 35 days, and back to tomorrow after a miss. A sitting starts with the questions that are due, then brings new ones; a question you answered recently waits its turn. Before, a question answered right once never came back on purpose, and only the words you kept had a schedule.
  - The practice page says how many questions are due today, and the end of a sitting how many come back tomorrow.
  - Practice and the warm-up count; the test does not (it only measures). Only the first answer in a sitting counts, as before.
  - Stored in the browser, listed on the privacy page, deletable in the settings, and synced with your other devices when sync is on.
- **Practise in one tap, from any page.** Bottom right, next to "Heidi fragen", there is now "Üben". One tap opens practice for the page you are on: on a situation its sentences and words, on a grammar topic that topic, anywhere else everything mixed. Closing goes back to the same page at the same scroll position. It used to take two taps and two scrolls: the button under a situation, then "Losgehen" below the fold on the practice page.
  - What and how you practise is changed inside the exercise: its name at the top opens a sheet with the scope, practice or test, and the mode. Choosing keeps the way back.
  - A situation's sitting now also asks the vocabulary said in it (about 40 to 90 questions per situation), not only its sentences.
  - Every "practise" link on the site opens the exercise directly. Under an explanation, a link to the sitting already open is no longer shown; tapping it did nothing.
  - The footer has room at the bottom so its last line is not hidden behind the floating buttons.
- **Fixed: a "test" of two questions.** A test on «Bsitz andersume» had two questions, whatever the timer said, because the topic has only two that can be marked. A scope now offers a test only with at least ten; below that it is practised. The situations and "everything" keep their tests.
- **Fixed: questions you could answer without Zurich German.** For «Annas Schwester kommt auch noch», the wrong answers named another person, dropped the sister or said "nicht", so matching the German found the right one. They now keep Anna and her sister and differ only in who comes, which is what «de Anna ihri» says. The same for «Herrn Meiers Zimmer» and the two «wo» questions, whose wrong answers now read «wo» as "where". The explanation for possession no longer talks about «wo» relative clauses; that is its own lesson now.
- **Exercises get their own screen, like an app.** Practice, the test and the warm-up no longer run as a box in the middle of a page. "Losgehen" opens a screen with only the exercise: a close button and a progress bar on top, the question in the middle, and the answer buttons in a bar at the bottom where the thumb is. No header, no footer, and nothing above the question that can push it around. The test's clock sits in the top bar.
  - Close it half way and your place is kept: opening the same sitting within 12 hours carries on where you stopped, and the button on the practice page says so ("Weitermachen — Frage 4 von 8"). Stored only in the browser.
  - The practice page is now where you choose what to practise; the warm-up page explains the warm-up and starts it. Links from grammar topics, situations and word groups open the same sittings as before.
  - The same screen on a computer, centred, with the buttons along the bottom.
  - Fixed: "Gewusst" on a card skipped the next question. A card reported its answer twice, so it was counted twice and the sitting jumped two places; one tap is one answer now.
- **Fixed: on a phone the page jumped after every answer.** The next question landed somewhere else on the screen and you had to scroll back. Above the question, the streak card and "What to work on" grew with each answer, and iOS Safari has no scroll anchoring, so the whole page moved. Practice, the test, the warm-up and the home-page chat now run full screen on a phone, like an app, and each new question starts at the top. "Minimise" puts the task back into the page with its answers or conversation intact; "Continue full screen" reopens it.
  - The chat's message box sits at the bottom of the full-screen view. A conversation restored from storage stays in the page until you write, instead of covering the home page on arrival.
  - On a computer everything stays in the page; a new question that begins above the viewport is scrolled to.
  - The language switcher shows "CH" for Swiss German instead of "GSW", the ISO code from the URL, which read as an unexplained abbreviation in the header.
- **Warm-up: how much Zurich German do you already understand?** Eight lines from the everyday situations in two minutes, with no grade and no level. The lines get harder while you keep up and easier after a miss, and after each answer you see the word the line turns on. The result names the situations you already follow and the one worth starting with, and your answers feed practice so the first session starts at the gaps. A reader who also gets the between-the-lines questions is offered the site in Swiss German, once. Offered on the home page, on the dashboard until done and on the practice page; stored only in the browser.
- **Heidi answers what you wrote last.** After three answers about «Le Bilan», someone asked «Pire» and got a fourth «Le Bilan» sentence, twice: the model was handed the whole conversation as one list with nothing marking the question. The newest message now stands apart from the history, a lone word is a question about that word, and Heidi's past turns carry the sentence she actually wrote. Against the live model: 4 of 6 runs wrong before, none after.
  - The model sees the last 20 messages on every surface; saved conversations used to send all of them.
  - A stored answer in mode «answer» no longer comes back as «understand» after a reload.
- **«New conversation» where you need it.** On a phone it sits in a toolbar right above the chat instead of only inside the side menu; in the floating chat it is an icon beside expand and close instead of an underlined link that wrapped. The side menu now closes with Escape.
- **Fixed: the phone keyboard pushed the chat's header off the screen.** Both chats now size themselves to what the keyboard leaves visible, and the full-screen chat no longer opens the keyboard by itself on a phone.
- **Swiss German, all the way through.** Schwiizerdütsch is now first in the language menu, the footer and settings. With the site in Swiss German, Heidi explains in Züridütsch in saved conversations too. They used to keep the language they were started in, so a thread begun in German kept German explanations under «Erklärige uf Züridütsch». Suggestion labels («Wärmer», «Chürzer») and tones now come from the dictionary instead of appearing as the model's English («warmer», «shorter», «bridge»). The translation under a suggestion is in the reader's language, and a Swiss German reader gets none under a dialect line. Against the live model: English translations in 2 of 2 answers that carried translations before, in none of 4 after.
  - Signed in, the chosen language follows you to every device: picking one saves it to the account, and signing in opens the page in the language you last picked. German stays the default for everyone else; signed out, nothing is stored.
- **Fixed: «Chat» showed the conversation you had just left.** Signed in, the first message moves the address to the saved conversation without reloading, and the menu's «Chat» link then re-rendered that same page — the next message went into the old conversation. «Chat» now always opens an empty one.

## 2026-09-26

- **Five new kinds of question — and a reason after every answer.** Practice now also asks what somebody means, which reply fits, which sentence says exactly the German, what time or price was said, and what a word means in its sentence. The pool grew from 1,451 questions to 1,793, the objectively marked ones from 246 to 588. After each of these: the word the answer turned on, and one sentence on why — in all seven languages. (#143)
  - "Which reply fits?" — 40 questions from the situations. "What is meant?" — 34 heard lines with four readings. "Which sentence says exactly this?" — 25 questions where every wrong answer is correct Zurich German that says something else. Times and prices — 30 questions. "What does the word mean here?" — 213 words in their own sentence.
  - Fixed: a mixed session over everything drew question types in alphabetical order, and with more types than seats, writing in Zurich German was never asked at all. Now the type asked least recently goes first.
- **A home page you can read in a minute.** The home page now says what Heidi is in two columns — with a cow in front of the Alps beside it — and leads in through three steps: situations, practice, chat. About 250 words instead of 440. The menu opens on a click, shows every page with one line about it, and closes with Escape or a click outside; on a phone it opens as a full page with large tiles and the chat at the top. (#141)
- **More grammar, more words — and a real rule for the -li.** Seven new grammar topics, 62 new words (164 → 226 entries), and the -li topic now says how the form is built instead of that it "often means nothing small". Every new example passes the same Zurich check as the rest; practice has 1451 questions instead of 1233. (#142)
- **The strongest model your key can use.** Bring your own API key: paste it, Heidi checks it at once and lists the models it can reach, with the strongest preselected. Ten providers instead of five; the check no longer costs anything; when it fails you see what the provider says. The key stays only in your browser, as before.
- **The dialects, documented from the literature.** Every dialect page now shows forms that identify the region — each with its source — and links the region's grammars and dictionaries. Corrected: «het», «nid», «goht» and «stoht» are not markers of other regions; the atlas records them inside the canton of Zurich too. The «Which one is Zurich?» exercise now only asks about forms that are certainly not Zurich German.

## 2026-09-25

- **A say belongs to Solon.** The open votes and comments on the roadmap and changelog are gone again. A voice is a right someone holds — it comes through Solon, with an account and a seat in Heidi's organisation. The roadmap and the changelog are for reading again; pointing at anything on any page still goes through the feedback widget. What was submitted so far stays stored and is listed on the privacy page.
- **Heidi for Teams.** A group can now be a team: whoever created it chooses the focus and sees who is secure in which situations. Every member decides for themselves whether to show their progress, and can take it back at any time; what is shown is the standing per situation and the number of certificates — never which lines, or what anyone got wrong.
- **Your progress on every device, and a certificate per situation.** Signed in, you can switch on «Progress on every device» in settings: practice, streak and saved words are then the same on phone and laptop. Switched off — the default — everything stays in your browser. Whoever understands a situation securely can have a certificate issued for it, on its own page anyone with the link can check — without your name.
- **Five new situations, and every one deeper.** At the doctor's, at the municipal office, in the laundry room, at an apéro — and when «no» does not mean no. 19 situations with 390 lines in all, up from 14 with 140. Every translation is now also checked for Swiss Standard German: «das Velo», not «das Fahrrad».
- **Have your say on the roadmap and on every change.** Every roadmap item could be marked as needed or not and commented on, with no account needed; only what you wrote was stored, with a random key your browser kept. Withdrawn the same day — see «A say belongs to Solon» above.
- **Where is this message from?** On the dialect page you can paste a message you received. Heidi shows which forms come from where, what Zurich says instead, and what the words mean. Too little text says so — Heidi does not guess. Corrected: «nid» was labelled an eastern Swiss form; it is Bernese and central Swiss.
- **Streaks and a weekly goal.** Your area now shows how many days in a row you have practised, your best run, and a weekly goal you choose (1 to 7 days, 3 by default). One missed day is bridged automatically. All of it stays in your browser.

## 2026-09-22

- **Two new exercise kinds, and typing that is deliberately not marked.**

`pick` — a real pack sentence with one word cut out and four real words
offered. It exists because of a measurement rather than a hunch: the
twenty-six function words produced six questions between them, since they
carry no article and no paradigm and only the matching grid could see them.
They are the words the vocabulary page argues buy the most comprehension.
Function-word questions went 6 → 32; the pool went 195 → 221.

What makes it markable is the German printed underneath: several options
produce a grammatical sentence, and exactly one makes it mean that. The
distractors are filtered so no candidate's own gloss appears in the bridge —
without that rule the generator offers `nüme` against a line containing "nicht
mehr" and marks a defensible answer wrong.

- **Typing, in the two self-marked kinds.** The reveal button used to be the only control, so the retrieval could be skipped entirely. There is now an optional field to write the answer in first, and nothing compares it to the pack's — the two are shown one above the other with no verdict. Grading typed dialect would mean judging spelling in a variety that has none.

A bug found by the new tests rather than by looking: `pick` located its word
case-insensitively and then asked `blank()` to remove it, which matched
case-sensitively — so `mir` was found in «Mir händ …», reported present, and
left standing in an item that claimed to have a gap. Blanking now folds case,
which is also right on its own terms: a word at the start of a sentence is the
same word.


- **The reference section became navigable, and practice became addressable.** `/grammar` was one document four screens long with every topic expanded; it is now an index grouped into two bands — the topics a sentence does not survive, and the ones it survives while you do not — with a page per topic at `/grammar/<topic>`. Each topic page carries what a section could not: a practice session about that topic alone, the scene lines where it actually occurs, and previous/next within its band. `/vocabulary` gained a filter over both languages, jump links, a scoped session per group, and the scenes each word is said in. Every scene now practises itself.

The mechanism under all three is one thing: `?topic=`, `?scene=` and `?group=`
on `/practice`, filtering the existing pool. Nothing new is generated. It works
because `ItemSource` already recorded where each question came from — the field
built to make a wrong answer traceable turned out to make a pool addressable.

- **Two new exercise kinds.** `match` (four words, four meanings) and `gaptext` (a four-line passage from a scene with three words lifted out and offered back). The word bank is what makes a passage objectively markable in a variety with no settled spelling: the learner chooses rather than spells. A word-order exercise was considered and refused — this variety tolerates more than one order, and calling a valid alternative wrong would be the §6 failure in a new place.

- **The system now knows what you keep getting wrong.** A learner model in the browser, beside the kept words: a miss rate per topic, scene, word group and rule, which reorders every sitting so the weak half leads and names the two or three areas worth going back to. No number is ever shown — no percentage, no level, no streak. The diagnosis points at the material, never at the person. It is declared on `/privacy` and deletable from `/settings`, along with the seen-history, which had been undeclared since the exercises shipped.

The first smoothing was wrong and a test caught it: `missed/(asked+1)` let one
wrong answer out of one outrank a topic missed nine times out of twenty. The
rate is now shrunk by sample size instead.

- **Exercise kinds became modules.** `lib/domain/practice/kinds/`, one file per kind plus a registry. Adding `match` had touched five places, one of which was a bug shipped in the same commit as the feature. The registry's contract test immediately found a second: two cloze items generated from one topic could share an id, so answering one marked the other asked and one of the two was never served again.

- **And enough material that the questions stop repeating**, which was the complaint and was arithmetic rather than scheduling. A second situations domain (`everyday`), the short words no correspondence rescues, and paradigms for `si`, `gah` and `cho` — each built only from forms the packs already publish. Practice items 67 → 195, scenes 6 → 14, lines 60 → 140, vocabulary 48 → 83, grammar topics 8 → 11. Article questions went 3 → 24.

Two smaller corrections found on the way: the pack spelled `Chunnsch` in its
showcase and `Chunsch` in a grammar example, which is exactly what the
orthography note promises not to do; and four places still linked
`/grammar#<topic>` after topics became pages — including the chat's own grammar
button, the product's main loop.

## 2026-09-21

- **Situations, and the sales claim that had nothing behind it.** `/situations` is a third axis beside the variety and the locale: domain — where you need this. The first pack is care and nursing homes, six scenes from a shift (handover, the morning, pain, meals, the evening, visitors) with sixty lines, each carrying its Standard German, a direction (`hear` or `say`) and the grammar topic it turns on. Twenty-seven of them became practice items and the pack's question count went from forty to sixty-seven.

The reason it was built now is a fault rather than a plan. `/organisations` had
been telling care homes that Heidi "practises the sentences that are actually
said on your ward" since the page shipped, while the product held forty-eight
words and none of them was said on a ward. That is a claim with nothing behind
it, on a live page, which is the one thing `sectors.ts` says in its own header
it must never do. The sentence has been replaced with what is actually there,
and the row now links to the scenes so a reader can judge them directly — a
sector with proof links to it, one without shows no link, and the asymmetry is
deliberate.

Three things hold the content honest. Every line passes the deterministic
variety gate at the generation threshold, so a Bernese form fails the build
rather than reaching a learner who could not detect it — and that gate was
proven by mutating a line to `güet` and watching it fail, not by the suite
being green. Every line names the source that vouches for its lexis, while the
arrangement stays ours, because example sentences have to be written for this
product rather than lifted from resources that are non-commercial. And a pack
declares whether a native speaker has read it: `care` says **no**, and the
pages print that above the lines rather than below them. It flips when a named
person has read every line.

`lib/situations/display.ts` is very nearly the identity function and exists
anyway, for the reason `lib/variety/display.ts` exists: the pull request that
adds an English `note` to a scene is a reasonable pull request, and this is
what stops it rendering in Russian.

## 2026-09-20

- **Practice got a second attempt, and the page now argues for itself.** A missed question used to reveal its answer and move on — a test with feedback, and never a second chance to produce the thing. It now comes back three questions later, once, labelled as the second attempt. Rawson & Dunlosky (2011) is the reason: the durable gain comes from retrieving something correctly more than once, not from having seen it; Butler & Roediger (2008) is the sharper case for the three multiple-choice item kinds, where choosing a lure can leave the learner holding it unless something corrects them. The gap of three questions is ours, and is written down as a judgement rather than a finding.

The schedule hears the FIRST answer only. A word got right a minute after
being revealed has not been retrieved, and grading it twice would advance the
very interval the spacing exists to protect.

The first version of the guard was wrong in a way reading it did not show: it
refused to requeue an item already in the QUEUE, but a requeued item leaves
the queue to become the current question, so a second miss put it back again.
Found by driving a whole session wrong on purpose — eight questions became
thirteen and would have kept going. The rule is now stated on what decides it,
and a test pins the worst case at exactly twice the session size.

- **`/practice` explains its own design, with the papers.** Seven claims, each linking to the study behind it, on the page the design belongs to rather than on `/method` — the person reading has just been told they got something wrong and is entitled to know whether the thing telling them knows anything. The interleaving row states the meta-analysis's moderator instead of suppressing it, and the row about the three-question gap says the number is ours. Every citation carries the same guarantee the research page already had: a test refuses a row that cites nothing, and refuses a locale that cites something different for the same sentence.

- **The dialect pages gained the structure they were describing.** Three branches of Alemannic, each carrying the pair of forms that draws its line — `Kind` inside Low Alemannic, `Chind` outside — with the two areas that genuinely straddle a line carrying no branch at all rather than a tidier falsehood. The area pages also list where each dialect can be heard, from a register whose rows have carried an atlas id since the first commit without any page following the join.

- **Essays**, because the question people actually arrive with — why a country this small has this many dialects, and why the big neighbour lost its own — is an argument with sources rather than a form or a map. Typed blocks rather than Markdown, so a page cannot render a type size the design system does not have, and translation is explicitly not required: an essay exists in the languages somebody wrote it in, a reader in another is told which one they are getting, and the sitemap's hreflang names only real translations.

- **Every page is now measured for overflow rather than screenshotted.** `pnpm run audit:responsive` drives every route in every language at four phone widths in both themes, with a browser that has been used, and fails on an element that leaves the viewport or whose content is wider than itself. It was written after the third report of a page scrolling sideways on a phone, each of which had been fixed one page at a time. `/portal` with eleven ordinary kept words measured 516px wide in a 360px viewport.

---

## 2026-09-18

- **Somewhere to open your mouth.** Record yourself and see what the recording actually shows: time spent speaking, where the pauses were, and which words came from another dialect. No score for pronunciation — nobody can measure that honestly today, and a number would be a claim about a person. In Zurich German nothing is transcribed, on purpose: no system writes this dialect down reliably.

## 2026-09-17

- **The spoken channel.** Heidi reads an answer aloud, and says what she is speaking with every time: no browser anywhere ships a Zurich voice, `de-CH` is Swiss Standard German, and `lib/voice/variety.ts` refuses to report any synthesiser as dialect at all. The variety gate, which has judged generated text since #52, now judges sound.

- **Corrections became a setting**, with three rules above it that no setting can switch on: never spelling (Zurich German has no correct one), never pronunciation (the correction path receives no audio, so a score would be invented), and never the forms in a transcript — recognition writes Standard German whatever was said, so flagging them corrects the machine and bills it to the learner.

- **Where to hear it** (`/listen`): fifty Swiss podcasts, stations, channels, programmes, series and films, each labelled with what is actually spoken and what that label rests on. Half of Swiss broadcasting is Standard German by format, which is the trap a learner cannot see. Kept alive by a link sweep with three verdicts, because a Cloudflare challenge is not a dead link.

- **The explanation arrives as it is written** (#67) — the answer streams rather than appearing whole.

## 2026-09-15

- Heidi is on every page, with an account menu; the reference pages became
  places that hand work to the assistant rather than pages to read; `/technology`
  published what the field can actually do with this language, with the numbers
  (#66)
- The chat box got one accessible name, and a test that checks (#65)
- Dictation moved onto a chain through `transcribe()` in `@bitbaum/ai-kit`
  rather than one `fetch` at one vendor with one key (#63, #64)
- Signed in, the locale root IS the dashboard (#61); the reference pages folded
  into one panel (#60)
- The vocabulary that actually blocks a sentence (#59); what Swiss German is,
  and a page per dialect area (#58); every dialect area on a map that says
  which claim it is making (#57)
- A kept word comes back in a sentence it was not found in (#56)
- A middleware rewrite behind Caddy dialled TLS at an http socket and took the
  site down for signed-in visitors with every test green (#55)
- Grammar got a place an answer can link to (#54); any word became askable, not
  just the ones Heidi chose to gloss (#53)
- **Swiss Standard German became an output with its own gate** (#52) — the
  product had only ever produced the spoken half, which quietly set people up
  to send a chat message to an insurance company
- The answer proposes what to do next (#51); the dashboard asks you something
  rather than showing you a list (#50)
- Start means start (#49); the chat got a room of its own (#48)
- A shared group link can be opened by the person it was sent to (#47)

## 2026-09-14

- One renderer for every surface — groups had been storing full answers and
  rendering them as plain paragraphs since the day they shipped (#45)
- One label per control, not a visible one and a hidden twin (#46)
- The home fold became the tool rather than a picture of it (#44)
- ai-kit `^0.15.0` → `^1.8.0`, and the cast that was waiting on it deleted (#42)
- The evidence became the argument rather than a page beside it (#40);
  citations you can follow (#39)
- The headline promises an order in every language, not just four (#38)
- MIT licence (#37); five things the site said that a person would not (#36)

## 2026-09-13

- FleetCrown renamed to Loki (#35)
- A hero that demonstrates instead of claiming (#34)
- The checker was a page nobody could use, and stopped being one (#33)
- Prefetch on intent rather than on arrival (#32); the page stopped competing
  with itself on a slow connection (#31)
- Groups: humans and Heidi in one thread, on a real database (#29)
- A personal space, rather than a document about one (#28)

## 2026-09-12

- Heidi got a face, and the tool got the first screen (#27)
- **Dictation, five times.** It never started and said "listening" forever
  (#15); it did not actually dictate (#17); silence came back as a sentence
  somebody never said (#21); it fell back only when the recogniser went quiet
  and not when it errored (#24); and a browser that cannot dictate now says so
  once rather than every time (#26)
- Every public endpoint had been running with no rate limit (#16)
- Bring your own model, and Heidi can read a screenshot (#14)
- A produce turn with no dialect line left nothing to send (#13)
- **A conversation, not a form with a mode switch** (#12) — the switch was the
  bug: people arrive with a problem, not with a decision about which of our
  tools to use
- The seventh dictionary was missing a key and main was red (#19)

## 2026-09-11

- Sign in with OrangeCat; Heidi keeps no users table of its own (#11)
- Russian, a grouped language menu, and a stated scope for Swiss German (#9)
- A real multilingual portal, German first (#7)
- A truncated model answer is salvaged rather than thrown away (#6)
- **The taught language became data, not code** (#5) — the variety pack, which
  is why everything since has been a pack edit rather than a rewrite
- CI is never cancelled on main, because the deploy gate reads it (#10)

## 2026-09-10

- Scaffolded; the scaffold could not install as shipped, and was fixed (#1)
- Landing page, bespoke design tokens, the Zurich purity validator, a health
  route (#2)
- Sitemap, robots, OG image, full metadata (#3)
- An interactive Zurich-purity check page (#4)
