# How Heidi is built, and why (December 2026)

Written 2026-12-14 in answer to the owner's request: evaluate multiplayer and
other language games, the situations, the vocabulary and the hardest parts of
Zurich German; walk the path of somebody from an organisation; explain how
apps like this are sold and why Heidi is built the way it is, and how each
choice moves the numbers that matter.

Rule of this document, as of the repo: every fact names its source. A source
marked **[unverified]** was seen only in a search snippet or behind a page
that refused us; it is not used to decide anything.

---

## 1. The chain we build for

```
learns faster  ─┐
                ├─> keeps coming back ─> organisations renew and add seats ─> revenue
has a good time ┘                                                      cost per learner held down ─> company value
```

What each link is, and how we see it in the product today:

| Link | What we measure | Where | Status |
|---|---|---|---|
| Learns faster | Before/after check: 10 questions at the start, 10 parallel ones at the end, held out of practice (`lib/domain/check/forms.ts`) | Org admin page, as an average from 3 people | Built for **care** and **everyday**; other sectors lack enough questions |
| Learns faster | Situations mastered, words right over time | Learner's progress, team share (opt-in) | Built |
| Good time | Comes back the next day / the next week; sittings finished | Usage counters (`/api/usage`) | Counted; no retention report yet |
| Good time | Plays together: challenges posted, live rounds hosted per team | Group page ("this week") | Built 2026-12-13 |
| Revenue | Seats × price per seat × months | Org accounts (`organisations.seats`) | Seats built; **no price set** (owner's decision, §8) |
| Cost | Model calls per learner (chat, voice) | Spend gate (`lib/domain/spend/gate.ts`) | Built |

The hypothesis "faster learning and more fun drive revenue" cannot yet be
checked with our own numbers: nobody has paid. The first pilot is where the
two learner numbers and the renewal decision meet for the first time, which
is why the pilot measures exactly those (§7).

---

## 2. Multiplayer

### What exists

- **Live round** (`/play/host`): one person hosts, up to 50 join with a code,
  3/5/10 questions, 20 s each, a board after each question and a podium.
- **Challenge** (asynchronous): 10 questions, a link, anybody plays when they
  like; ranked by right answers, then time.
- **Play together in a team** (group page): post a challenge to the team's
  chat (5 a day), start a live round on the team's focus area, see the week's
  players and the latest board.

### What changed today, and why

| Change | Why | Evidence |
|---|---|---|
| Every question is **explained** after it is answered: in the live round (player and host screen) and in a challenge's results, the same explanation practice shows (rule, the line in its scene, the word with its forms) | Feedback that explains is what turns a quiz into learning; right/wrong alone teaches about half as much | Wisniewski, Zierer & Hattie 2020: high-information feedback d = 0.99, corrective only d = 0.46. Rowland 2014: retrieval with feedback g = 0.73, without 0.39 |
| **Accuracy first** in live scoring: a right answer is 800 points plus up to 200 for speed (was 500–1000) | Under the old rule the slowest right answer was worth half the fastest: racing paid, reading did not | Wang & Tahir 2020 (Kahoot, 93 studies): "stressful time-pressure", guessing "without thinking"; Rowland 2014: low-accuracy retrieval without feedback g = 0.03 |
| No «Stimmt das?» in games | Two buttons in a race is a coin toss, and the game has no "fix it" step | Same as above |

Measured: play tests 26/26; a full round of three right answers in 2 s now
scores 3 × 980.

### Games people play with language, and what we take from each

| Format | What makes it fun | What it trains | Evidence | For Heidi |
|---|---|---|---|---|
| Kahoot (what we have) | Race, board, music | Recognition | Wang & Tahir 2020: 70% of studies with tests found a gain; time pressure and guessing are the complaints | Kept, with the two fixes above |
| **Quizlet Live** | Teams; the options are split across teammates' phones, so they must talk; a wrong answer resets the team | Recognition + talking | Vendor material only (Quizlet press release 2016) | **Next build** (see below) |
| Gimkit | Earn and spend in-game cash; a wrong answer costs | Repeated retrieval; errors cost | Third-party guide | Later: "a wrong answer costs" fits accuracy-first |
| Blooket Gold Quest | Chance chests keep weaker players in | Little | **[unverified]** (help page 403) | No: luck dilutes the signal of learning |
| Duolingo Friends Quests | Shared weekly goal with a friend | Consistency | Duolingo 2022: friends-followers 5.6× likelier to finish (correlational) | **Next build**: a weekly team goal |
| Duolingo Friend Streaks | A streak two people keep together | Daily return | Duolingo 2024: +22% daily lesson completion | **Next build**, inside the team goal |
| Duolingo Leagues | Weekly tiers with similar learners | Time spent | Duolingo, via Mazal 2023: +17% learning time | Later, once there are enough learners per course |
| Fishbowl / Taboo | Describe a word without saying it | Talking around a missing word (circumlocution) | Literacy Minnesota (adult ESL) | Later: a speaking round in live play |
| Wordle-style daily | Same puzzle for everyone, shareable grid without answers | Daily return; sharing | Wikipedia: 90 to 2 million players in about two months | Later: a daily challenge with a shareable grid |

**Why team mode is next.** The meta-analysis of gamification found
competition *combined* with collaboration the most effective arrangement
(Sailer & Homner 2020: cognitive g = .49). Our teams are 5–15 colleagues on
one ward: a format that makes them talk to each other about Zurich German is
practice in itself, and the split options mean nobody can carry the team
alone. Metric: time practised together and next-week return of the team.

**Why a weekly team goal and a next-day recap.** Return is the "good time"
number buyers see on their admin page; shared goals and shared streaks are
the strongest return mechanics with numbers behind them (Duolingo's, all
correlational or company-reported). The recap ("the three questions we
missed yesterday") is spaced, delayed feedback, which beat immediate
feedback on a later test (Butler, Karpicke & Roediger 2007).

---

## 3. «Stimmt das?» (true/false) is back, changed

The owner cut it on 2026-12-05 («Am Sunntig wird nöd gwäsche.» shown as «Am
Sonntag wird gewaschen.»: "this question is useless") and relaxed the rule on
2026-12-14. Audit of why it was weak, and the fixes:

| Fault | Fix (commit 7c57708) | Measured |
|---|---|---|
| A claim was true exactly where no false version could be made, so the *shape* of the line gave the answer | A line that can be turned is asked true or false by a hash of its id; a true claim is asked alone only on such a line | Asked alone: 78 (36 true, 42 false). Answering always "false" scores 54% |
| "False" ended at "false" | After a correct «Stimmt nicht», the learner taps the wrong word of the claim, then sees the true meaning; words the claim dropped are in bold | 29 of 42 false claims have a word to tap; the other 13 dropped one (usually «nicht»), shown in bold |
| Not in games | — | Two buttons are a coin toss in a race |

Evidence: judging false statements improves memory of related content too
(Brabec, Pan, Bjork & Bjork 2021); correcting statements marked false helps,
but only with feedback (Uner, Tekin & Roediger 2022, **[partly unverified]**);
feedback that restates the correct fact cut later false memories from 19% to
4% (James & Storm 2025). The one word most claims turn on — nöd, törf, scho —
is exactly the word learners miss (§5, items 11–12), so the tap is the lesson.

---

## 4. Situations and vocabulary: enough? correct?

### Situations

56 scenes, 1,162 lines. Everyday 26, care 14, and hospitals, employers,
schools and relocation 4 own scenes each; language schools have no own pack
(audit 2026-12-13). Every line passes the dialect gate (Zurich forms,
spellings, the pack's sound rules) and is **machine-checked, not yet read by
native speakers**: that is said on every sector page, and reading them is the
first step of a pilot.

- **Enough for care:** 14 scenes cover the day (handover, medication round,
  meals, pain, night round, relatives on the phone). A care pilot can start.
- **Thin elsewhere:** 4 own scenes for a hospital or an employer are a
  sample, not a course. Their sector pages borrow everyday scenes (7–10 shown).
  They should grow to about 10 each *with* a pilot partner, because which
  conversations happen on their floor is the question we cannot answer alone
  (each sector page says so under «What we would have to ask you»).
- **Correct?** The only test that matters is a Zurich speaker reading them.
  Until then: the gate, the review of every guided-run question (`run.test.ts`,
  no question that is a bare claim since 01dd5a9), and corrections such as
  «mag-ufstah», whose old question was wrong and was rewritten.

### Vocabulary

The pack holds **301 entries**. They carry a thematic group, not a word
class: the audit of 2026-12-13 could only infer one (about 107 nouns from
their article, 95 verbs from their forms, the rest unclassified), so nothing
tells a learner which adjectives, adverbs or prepositions exist. 223 entries
name their own source (the rest inherit the Idiotikon); 82 carry five or more
forms.

- **Not enough as a dictionary.** A learner meets far more than 301 words;
  the practice bank compensates (4,802 questions are asked, most about whole
  lines), but the word list a learner can browse is small, and it cannot
  answer "which adjectives / prepositions do I need?".
- **Plan:** add a word-class field for adjectives, adverbs, prepositions, numbers
  and particles; grow the list from the words already said in the 1,162 lines
  (every one of them is attested in our own content, and checkable against
  the Idiotikon) before adding words from outside. Target: every word said in
  a care scene has an entry. Metric: share of words in a line a learner can
  tap and look up.

---

## 5. The hardest things in Zurich German, and whether we test them

Ranked by the research (sources §10: Wikipedia articles on Zurich and Swiss
German; SRF Mundart articles; fide 2012; Schorn's learner grammar; Lötscher
via Schlatter Gappisch 2011). "Questions" = questions practice asks today that
contain the feature (counted 2026-12-14 over 4,802 asked questions).

| # | Feature | Example | Questions | Verdict |
|---|---|---|---|---|
| 1 | Run-together speech | *hämmer, gömmer, Wo bisch?* | 159 | Covered |
| 2–3 | Vowels; ch for k | *Huus, Ziit, Chind* | throughout | Covered by every line; a listening drill would be better once voices exist |
| 4 | Different everyday words | *luege, poschte, schaffe* | in vocabulary | Covered |
| 5 | False friends | *springe* = rennen, *schmöcke* = riechen, *Eschtrich* | 112 | Covered; the word page now links the Idiotikon entry |
| 6 | Perfect only (gsi, gha) | *Ich bi scho gsi* | 93 | Covered; double perfect (*gha gha*) not taught |
| 7 | Short verbs, one plural | *händ, mir/ihr/si mached* | in verb forms | Covered (82 entries with forms); unified plural thin (7 items) |
| 8 | *wo*-relative | *de Maa, wo …* | 41 | Thin |
| 9 | Verb doubling | *ich gang go poschte* | 40 | Thin |
| 10 | Genitive replaced | *em Vater sis Huus* | few | Gap |
| 11 | Shrunken articles, *kei/kä* | *Ich ha kä Hunger* | 69 | Covered |
| 12 | *nöd/nüd/nid* | — | 224 | Covered; and now the tap in «Stimmt das?» |
| 15 | Particles | *gäll, dänk, ächt, oder?* | 67 | Covered |
| 16 | *-li* | *Büsi, Chäschüechli* | many | Covered |
| 17 | French loans | *Perron, Billett, merci* | 170 | Covered |
| 18 | Numbers and times | *zwee/zwo/zwäi, halbi drü* | 35 / 38 | **Thin, and matters most for medication and shifts** |

Next content, in this order: numbers and times (care priority), go/cho
doubling, *wo*-relatives, double perfect, genitive replacements. Each new
line goes through the same gate and is marked as not yet native-read.

---

## 6. Explanations: actionable enough to dig deeper?

What a learner sees after a question: the rule (where the question carries a
lesson or a grammar topic), the line in its scene with the lines before and
after, the word with its forms and an example, the other situations the word
is said in, and links to practise the topic, scene or word.

- **Gap:** 4,603 of 4,802 asked questions carry no lesson of their own, so for
  most the explanation is the word and the scene, not a rule.
- **Fixed today (758667e):** every explanation with a word now links to the
  word's own page, and the word page names where the word is attested (the
  Idiotikon for most entries) with a link to the Idiotikon article where the
  entry quotes it. That is the "research deeper" path the owner asked for.
- **Next:** attach the matching grammar topic to every question whose line
  carries one (lines already name their topic), which turns most "word only"
  explanations into "rule + example".

---

## 7. The path of somebody from an organisation

A Heimleiterin or an HR person, sent the link or searching.

| Step | Before today | Now | Why |
|---|---|---|---|
| 1. Home page | «Für Pflegeheime, Spitäler und Teams» 825 px down a 664 px phone screen; in the menu elsewhere | **«Für Organisationen» in the header of every page**, on phones from 360 px (f79d5b7) | The buyer must not scroll past the learner's pitch to find their door |
| 2. /organisations | Cards per sector | Same | Works: the sector is one tap |
| 3. Sector page, first screen | Story, photo; no call to action before the photo on a phone | **«Pilot anfragen» and «Erst eine Situation ansehen» in the header, terms in one line** (4 weeks · free · no app) | One primary action and one low-commitment one, as competitors pair demo with trial |
| 4. Sector page, body | ~12,000 px; the form was the last section | **Form follows the pilot description: 3,141 px down** (care, phone); a second call to action after the FAQ | Fewer screens between interest and request |
| 5. The form | 6 fields incl. role and a free-text box | **4 fields in sight**, free text folded | HubSpot's analysis of 40,000+ landing pages: fewer fields, and text boxes above all, go with more requests |
| 6. Copy | «bis zu zehn Mitarbeitende», «je einen Code», «Was es kostet» (meaning the cost of misunderstanding) | The current offer: org account, join link, before/after check (care), averages from three people; heading «Was ein Missverständnis kostet» | The page must describe what we deliver, word for word as the pilot agreement |

What happens after the form:

1. We answer within two working days, with questions (where the moment
   happens, whether staff may hold a phone).
2. The owner creates the organisation in /manage/orgs and gets two links:
   the **admin link** (first signed-in person to open it becomes admin; the
   link is then spent) and the **join link** for staff.
3. The admin sees seats, the join link (copy, replace), who joined, who did
   each check, results as averages from three people up, and creates teams
   (one per ward or site), each with its own group page, chat and play.
4. Staff open the join link on their own phone: no store app, no work email.
   Joining takes a seat and gives the pass for the pilot's length; the join
   page says what the admin will and will not see *before* they join.
5. Week 0 and week 4: the check. End: a report and a 30-minute talk; the
   agreement and the data-processing agreement are drafted in
   `docs/product/paperwork/`.

---

## 8. How apps like this are sold, and why ours is built this way

Pages of eleven offers read on 2026-12-14 (Babbel for Business, Busuu,
Duolingo for Schools, Speexx, Lingoda, Preply Business, goFLUENT, Rosetta
Stone, Klubschule Migros, inlingua, Flying Teachers). Patterns:

- **Account shape:** organisation → admin(s) → teams → seats is universal.
  SSO and LMS links are for large accounts (Busuu, Preply, goFLUENT).
- **Price:** all but Babbel hide it behind "demo / quote"; Babbel sells seats
  openly (€90.65 per seat for 12 months on its shop that day). Speexx
  typically starts at 50 users, Preply at 5 learners.
- **Pilots:** Preply runs paid pilots of 1–3 months with success criteria
  agreed up front; Speexx offers pilots.
- **Turnover:** Lingoda credits and Rosetta Stone licences move between
  people; Preply turns a leaver's account into a personal one.
- **Placement first:** Preply starts with a spoken assessment; Rosetta Stone,
  Klubschule and Lingoda place learners.
- **Health care:** Lingoda runs a separate healthcare site, goFLUENT leads
  with patient safety; Busuu has no healthcare page. Nobody sells Swiss
  German for care work; Klubschule's Swiss German course requires B1/B2.
- **Privacy:** no competitor page says what an employer may *not* see about a
  learner.

Our choices, each against that background:

| Choice | Instead of | Why | Metric it serves |
|---|---|---|---|
| Join by **link**, own phone, no work email | Email invites, SSO | Care staff often have no company email; Duolingo for Schools also uses links/codes | Activation (share of invited who start) |
| **Seats** counted by members, admin not counted; a leaver frees the seat | Named licences | Turnover in care is high; Lingoda/Rosetta Stone/Preply all handle it | Seats in use → revenue |
| **Teams** inside the organisation, each a group with chat and play | One flat list | A ward is where people practise together; team play is the return mechanic (§2) | Return, time practised |
| Admin sees **participation, not performance**; scores only as averages from 3 | A per-person dashboard | Staff join more readily when practice is not surveillance; no competitor offers this, so it sells | Activation; trust in the sale |
| **Before/after check** as the pilot's success measure | Usage only | It is the only number that says people *learned*; Preply-style "criteria up front" | Learning speed; the renewal argument |
| **Free 4-week pilot**, 10–15 staff | Paid pilot | Nobody has paid yet; first a result, then a price. Revisit after the first pilot | Pilots started |
| **No price on the page** (yet) | Sample prices | We have never charged; an invented number would break the repo rule. Research (NN/g) says buyers shortlist on rough cost: **the owner should set a seat price and two sample cases** | Requests from small homes |

---

## 9. What needs people, and what does not

**Needs the owner:**
- A price per seat and two sample cases for the sector pages (§8).
- A Zurich speaker to read the care lines (pilot step one), and voices to record them.
- A first pilot partner. Outreach one to one, never bulk (BAKOM).
- A lawyer to read the pilot agreement and the data-processing agreement
  (`docs/product/paperwork/`), and a DPA with the AI vendors (open point).
- The real Heidi conversations, to read: paste them, or grant access.

**Can be built without anybody** (in this order):
1. Team mode in live play (options split across phones).
2. A weekly team goal with a team streak, and a next-day recap of missed questions.
3. Numbers and times content (care priority), then go/cho, *wo*-relatives.
4. Grammar topics attached to every question whose line has one.
5. Word classes and a larger word list from our own lines.
6. Before/after checks for hospitals, employers and schools (needs about 8
   more questions per sector).

---

## 10. Sources

Opened by the research on 2026-12-13/14 unless marked.

Learning and games:
- Rowland 2014, *Psychological Bulletin*: https://courseware.epfl.ch/assets/courseware/v1/fdde2f0aa590bf3b1324077a6bf1540c/asset-v1%3AEPFL%2BDEMO%2B2020%2Btype%40asset%2Bblock/Rowland2014-meta-analysis.pdf
- Wisniewski, Zierer & Hattie 2020: https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03087/full
- Butler, Karpicke & Roediger 2007: https://learninglab.psych.purdue.edu/downloads/2007/2007_Butler_Karpicke_Roediger_JEPA.pdf
- Cepeda et al. 2006 (abstract page): https://escholarship.org/uc/item/3rr6q10c
- Sailer & Homner 2020: https://opus.bibliothek.uni-augsburg.de/opus4/frontdoor/index/index/docId/109056
- Wang & Tahir 2020: https://research.gold.ac.uk/id/eprint/39435/1/1-s2.0-S0360131520300208-main.pdf
- Adkins-Jablonsky et al.: https://par.nsf.gov/servlets/purl/10284492
- Brabec, Pan, Bjork & Bjork 2021: https://ifp.nyu.edu/?p=1485389
- Uner, Tekin & Roediger 2022: **[partly unverified]** (abstract via search)
- James & Storm 2025: https://pmc.ncbi.nlm.nih.gov/articles/12383057/
- Duolingo: https://blog.duolingo.com/friends-quests/ · https://blog.duolingo.com/friend-streak/ · https://blog.duolingo.com/duolingo-streak-research/ · https://blog.duolingo.com/duolingo-leagues-leaderboards/ · https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth
- Quizlet Live: https://prnewswire.com/news-releases/quizlet-brings-user-powered-learning-into-the-classroom-with-the-launch-of-quizlet-live-300249687.html · https://ditchthattextbook.com/how-to-start-a-quizlet-live-game-in-60-seconds-tips-and-tricks/
- Gimkit: https://climbtheladder.com/how-does-gimkit-work-modes-setup-free-vs-pro/
- Fishbowl: https://www.literacymn.org/fishbowl-for-circumlocution-fun
- Wordle: https://en.wikipedia.org/wiki/Wordle

Zurich German:
- https://en.wikipedia.org/wiki/Zurich_German · https://en.wikipedia.org/wiki/Swiss_German · https://de.wikipedia.org/wiki/Zürichdeutsch · https://de.wikipedia.org/wiki/Schweizerdeutsch · https://de.wikipedia.org/wiki/Liste_von_Helvetismen
- SRF Mundart: https://www.srf.ch/radio-srf-1/mundart/schweizerdeutsche-grammatik-de-maa-dae-ich-gseh-ha-ist-das-noch-schweizerdeutsch · https://www.srf.ch/kultur/gesellschaft-religion/mundart-im-wandel-steht-das-schweizerdeutsch-vor-einer-neuen-vergangenheit · https://www.srf.ch/radio-srf-1/mundart/germanische-sprachen-schweizerdeutsch-und-englisch-aehnlicher-als-sie-denken · https://www.srf.ch/news/schweiz/dialekt-sprachkurs-haeppere-und-gugge-spital-freiburg-foerdert-seislertuetsch
- fide 2012: https://fide-info.ch/doc/576/fideDE_Dialektgebrauch.pdf
- Schlatter Gappisch 2011 (Lötscher): https://bop.unibe.ch/linguistik-online/article/download/387/605/1243
- Schorn 2021 (excerpt): https://content.e-bookshelf.de/media/reading/L-17459470-54f8defe20.pdf

Selling to organisations:
- Babbel for Business shop: https://shop.babbelforbusiness.com/
- Busuu: https://business.busuu.com/product · https://business.busuu.com/industries
- Speexx: https://www.speexx.com/pricing/
- Lingoda: https://www.business.lingoda.com/solutions-and-prices · https://healthcare.lingoda.com/
- Preply Business: https://preply.com/en/business/pricing
- goFLUENT: https://www.gofluent.com/us-en/industries/healthcare-language-training-assessment/
- Rosetta Stone: https://www.rosettastone.com/business · https://www.rosettastone.com/business/request-pricing
- Klubschule: https://www.klubschule.ch/firmenkurse-vorschlag/ · https://www.klubschule.ch/sprachen/deutschkurse/schweizerdeutsch/
- Flying Teachers: https://www.flyingteachers.com/de/firmen/offerte-anfordern
- HubSpot (Zarrella), form fields: https://blog.hubspot.com/blog/tabid/6307/bid/6746/which-types-of-form-fields-lower-landing-page-conversions.aspx
- Unbounce benchmark: https://unbounce.com/conversion-benchmark-report/saas-conversion-rate/
- NN/g, prices for common scenarios: https://www.nngroup.com/articles/show-prices-for-common-scenarios/
