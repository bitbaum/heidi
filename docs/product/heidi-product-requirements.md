Last verified: 2026-12-18 (status columns against `main` at `ff061c4` and fragheidi.ch; the 9 December text below the status is kept as written)

# Heidi product requirements and delivery plan

Heidi helps adults learn Zürich German through a personal path, solve a real language problem when it arises and practise with other people. A beginner can follow lessons without writing a prompt. Someone preparing for work can rehearse a conversation. Someone looking for a tandem can go straight to language exchange. Each learner controls what they share.

## Delivery status on 18 December 2026

| Evidence | What a learner or maintainer can rely on |
|---|---|
| Serving revision | Production health reports `ff061c4`, the head of `main`. Every branch of the 9–18 December work has landed or been closed (`docs/engineering/branch-cleanup-2026-12-18.md`). |
| Courses | On 18 December Zürich German (`gsw-zh`) was the one course visitors could learn. Since 24 December Swiss Standard German, Swiss French and English are open too; Swiss Italian and Romansh are written, registered as `building` and hidden; an admin's preview pass opens them on the live site (`lib/course/preview-pass.ts`, `docs/engineering/multi-course.md`). No line of the four is native-reviewed. |
| Audio | Course lines are read from files rendered once with open synthetic voices (`public/audio/<course>/`, `lib/config/voices.ts`), labelled as machine voices; Zürich German files carry the Standard German meaning, never the dialect line. Romansh has no open voice. |
| Money | Sales are off; the buyer path had a dry run on 17 December (`docs/payments.md`). Guests and free accounts run on free models only; a billed call needs a paying person and two switches (`docs/engineering/ai-costs.md`). |
| What no row has | Acceptance with real learners. «Built» below means the code is on `main` with tests; it does not mean the acceptance column was observed. |

### As written on 9 December 2026

**First pilot question.** After two learners take different paths and practise together, what can each now do in Zürich German without Heidi’s help?

There are **61 requirements**. Sixteen have documented implementation or delivery work. The other 45 have open acceptance criteria and need implementation, assessment of existing features, or both. **Zero have every acceptance criterion verified in production.** Each requirement below carries its current evidence alongside the intended behaviour.

| Evidence | What a learner or maintainer can rely on |
|---|---|
| Serving revision | Production health reported `538a467`. The short Zürich workplace, everyday and care paths ship in this revision. One taught course is active. |
| Implemented on a branch | PR 513 contains contextual correspondence actions, a Zürich German reply-continuation fix, an appointment regression and a link from a partner conversation to the quiz creator. It was open at revision `16090268`. Its changes await production verification. |
| Documents and public copy | PR 512 contains this plan and public-page edits. The private workshop record and article drafts exist. The articles await owner review before publication. |
| First outstanding milestone | Two learners shape different three-lesson Zürich paths, see progress, resume and practise with a partner. A separate portability milestone exercises the same system with one reviewed lesson in a second variety. The detailed learner observation appears under guided learning. |

[Production health](https://fragheidi.ch/api/health) · [Path release](https://github.com/bitbaum/heidi/pull/511) · [Product plan and public copy](https://github.com/bitbaum/heidi/pull/512) · [Implementation history and handoff](../handoffs/2026-12-09-heidi-prd-implementation.md)

## What changed since the original 56 requirements

- **Four games requirements, G01–G04.** Connect lessons to games, offer several ways to play, show absolute and opt-in relative performance, and track progress across comparable attempts. The exchange quiz link is the first implementation in this group.
- **One paired-learning requirement, A13.** Offer Zürich German and Swiss Standard German together when reviewed courses support both. Pairing is optional and reversible. Both histories survive switching it off. Home keeps one suggested activity.
- **Personalisation clarified.** Shaping Heidi means influencing the path through goals, preferences and demonstrated skills. The first milestone requires distinct paths and partner practice for both learners. Solo practice is an additional fallback.
- **Social learning clarified.** Reciprocal exchange is a primary reason to open Heidi. Either partner can start from exchange or a lesson, and each gets to practise their own target language.
- **Scope clarified.** A1–C2 is a long-term progression ambition. AOZ is an example organisational pilot. Shared provider access, model economics and recorded calls still require validation.

## 1. Product promise

Our ambition is to make Heidi the most social way to learn a language. Progress should answer a practical question: can I now do something that used to be difficult? Reading an appointment change, asking for clarification and confirming a new time with another person is one such outcome. Learning paths, conversation with Heidi and partner activities should all help a learner get there.

### Learners we must serve

| Learner | Starting point | What Heidi should do |
|---|---|---|
| New to the language | No usable vocabulary or grammar | Offer a first lesson and a coherent course. Provide examples and explanations before asking for production. |
| B2 Hochdeutsch speaker learning Zürich German | Can read and speak the bridge language, struggles with dialect speech | Start with useful contrasts, listening and short replies. Use Hochdeutsch as support where helpful. |
| Heritage or receptive learner | Understands conversation and hesitates to speak | Establish what they understand, then offer supported replies and conversation with progressively fewer hints. |
| A2 French learner aiming for B2 | Has some usable skills, with uneven strengths | Place by skill, build a progression toward stated outcomes and check independent performance in unfamiliar tasks. French progression is planned. |
| Learner with an immediate need | Has an email, screenshot, call, text or article in front of them | Complete the current task first. Offer a short optional practice activity drawn from the skill involved. |
| Learner seeking conversation | Wants to talk or meet a partner | Open free chat or a purposeful social activity directly. Make solo practice available when nobody joins. |
| Organisations and younger learners | Need distinct access, privacy, pedagogy or safety | Start with organisational pilots for adults. Design a separate child experience before any child-facing release. |

### Baseline and limits

PR #511 shipped the short Zürich workplace, everyday conversation and care paths in revision `538a467`. The deployed code has one active taught course. Local browser checks showed different first lessons for two profiles on the workplace path, choice persistence after reload and an editable checkpoint prompt. Those checks leave independent mastery and a complete two-person spoken journey open.

Chat includes translation and everyday correspondence routing, image validation and vision-aware routing. Listening, channels, reading, culture, text-based Stammtisch, exchange and tutor entry pages exist. Swiss German speech capture exists, and the speaking route deliberately avoids dialect form assessment when transcription fails to preserve the spoken variety. BYOK in Heidi is origin-local and separate from OrangeCat and Loki. On 9 December the public release had no multi-course chooser, validated French A2-to-B2 path, established live audio-room journey or confirmed cross-app provider grant. On 18 December the chooser exists behind `HEIDI_MULTI_COURSE` and an admin's preview pass, private audio calls are built (T05), and the French path and the provider grant are still open.

## 2. Guided learning and progress

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| L01 | Give Home and Practice one clear next action with the capability, approximate effort and reason for the suggestion. Keep free conversation one action away. | A first-time learner can start, and a returning learner can explain what the suggested lesson will help them do. | Live · path recommendation. Assess whether both learners can explain the next action. |
| L02 | Offer a skippable placement flow for taught-language and bridge-language skills, immediate goals, interests and preferences. Keep comprehension and production distinct. | Two people wanting the same workplace outcome receive different sensible starting points. A learner can override them. | Open · acceptance outstanding. Assess existing placement and override behaviour. |
| L03 | Use authored prerequisites and lesson stages: example, explanation, guided practice, independent transfer. Show a short visible path with a stable destination. | A learner can explain why lesson B follows lesson A. A prerequisite can be practised without trapping someone who already knows it. | Built · authored prerequisites with a «why this follows» line and «Skip, I know this» (`lib/domain/paths/guided-plan.ts`, `after`/`why` in the course's guided content). Acceptance with learners outstanding. |
| L04 | Use existing evidence before adding more questions or scores. Give explicit learner focus priority; use skill evidence only with enough observations. | Thin evidence does not reroute a path. Missing evidence yields a sensible default. Learner choices survive reload. | Live · saved preference. Assess whether changing a preference changes the recommendation after reload. |
| L05 | Resume the actual unfinished lesson or practice session if it can be reconstructed. Preserve progress when the recommendation or lesson ordering changes. | Leave midway, return later and resume at the saved point. A stale session opens a fresh practice route with understandable wording. | Built · a sitting resumes where it was left; one that cannot be rebuilt starts fresh and says why (`restore`, `restoreMiss` in `lib/domain/practice/resume.ts`). Acceptance with learners outstanding. |
| L06 | Offer workplace, everyday and care paths as connected sequences. Grow into study, additional occupations and situations such as calls, offices, school and appointments through reusable skills. | The same clarification skill can appear in two professions with distinct vocabulary and realistic exchanges. | Live · three Zürich sequences. Assess the two selected sequences end to end. |
| L07 | Support presentation preferences for session length, correction style, structure, and informal, workplace, youth or literary register where reviewed material exists. | A preference visibly changes the lesson or feedback. The appropriate setting for an expression is explained. | Partial · session length and correction style in settings (`_components/session/preferences.tsx`); the correction style goes with every chat message. Register preferences outstanding. |
| L08 | Record independent performance separately from tapping the right answer, assisted production and model feedback. Give concrete progress statements. | A supported exercise cannot create an independent mastery claim. A learner can see why a review is recommended. | Open · acceptance outstanding. Assess whether the progress view distinguishes assisted and independent attempts. |
| L09 | Let learners bring an upcoming event and later reflect on what they understood or needed. Keep notes private by default and extract practice objectives only by choice. | Preparing for a meeting results in an activity; the learner can decline retention and still get help. | Built · `/prepare` keeps an upcoming event on the device and turns it into practice (`lib/domain/prepare/`). Acceptance outstanding. |
| L10 | Build complete level bands for full courses with placement and exit checks across relevant skills. Use capability descriptions for Zürich until broader claims are validated. | A new learner can follow a course without improvising prompts. A1 through C2 is a long-term progression goal for applicable courses, with each band released on its own evidence. A published A1 or B2 claim has defined content and independently assessed outcomes. | Open · acceptance outstanding |

### First evidence milestone

Recruit two consenting adult learners with a reason to handle appointment changes in Zürich German. Use fictional appointments. Record each learner’s starting point and results separately.

1. **Establish a baseline.** Give each learner an unfamiliar appointment change and a calendar constraint. Observe whether they understand the proposed time, suggest a workable alternative and confirm the final agreement. Record each action as independent, assisted or incomplete. If both already do all three unaided, choose a harder comparable baseline before teaching.
2. **Follow two paths.** Each learner shapes a different three-lesson Zürich path. Ask them to revisit a goal or preference, explain what changed in the recommendation, try an override, leave mid-lesson and resume at the saved point. Have each open their progress and explain what it records. The same-goal placement comparison remains a separate test under L02.
3. **Practise together.** One learner starts from a lesson and the other from exchange. Give them different availability and ask them to find each other, take turns and agree on a time. Observe where either needs help. Separately try the solo fallback with no partner available.
4. **Test independent use.** Give each learner a fresh appointment change of comparable difficulty, with different times and constraints. Have a partner respond without coaching. Use the same three baseline actions and record any hint, generated draft or facilitator intervention.

**Pilot decision.** Proceed to the portability milestone when both learners complete the path and partner journey, and each independently understands the new time, proposes a feasible alternative and confirms the agreement. If navigation or resuming breaks, repair that step and rerun it. If a learner still needs help with an action, revise the relevant lesson or partner activity and retest with a fresh appointment. Compare each outcome with its baseline. These two observations guide the next iteration. A broader learning claim requires further learner evidence.

## 3. Everyday AI and useful conversation

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| C01 | Recognise explanation, translation, reply, composition, revision, free conversation and role-play. Keep explicit Translate and conversation controls. | A pasted letter can be explained without drafting agreement. A translation request translates the intended material. An explicit mode wins. | Existing · correspondence and translation routing |
| C02 | Preserve source material, recipient and sender roles, decisions, links and commitments through revisions. Ask a short question when a real decision is missing. | In a multi-turn email fixture, “make it shorter” preserves agreed facts. An unspecified acceptance prompts for the learner’s choice. | Branch · appointment and reply continuation |
| C03 | Set interface locale, explanation language and requested output language independently. Repair language drift and keep corrections across turns. | A German question asking for a French email gets a French draft with the requested explanation language. | Open · acceptance outstanding |
| C04 | Offer follow-ups based on the current exchange and the next useful action. Suppress suggestions when there is no useful action. | A scheduling message offers a confirmation or alternative time. Static generic buttons do not appear by default. | Branch · task-specific actions |
| C05 | Validate screenshots and route only to an eligible vision model. Explain unreadable or unavailable input and preserve copyable text alternatives. | A screenshot can be explained and used to draft a response through an eligible managed or BYOK route. A failing route offers a useful way forward. | Existing · image validation and vision routing |
| C06 | Support texts, emails, longer writing, articles and register feedback. Prototype editing guidance in chat before promising a standalone publishing editor. | A learner can ask why an edit helps, accept it or revise their own text. Sending and publication remain learner decisions. | Open · acceptance outstanding |
| C07 | Let a learner turn an everyday skill into a clean practice example. Keep the original message private unless they explicitly choose to share it. | After a landlord reply, Heidi can offer a fresh clarification exercise with no personal names or copied private detail. | Open · acceptance outstanding |
| C08 | Ground live questions such as “what’s on in Zürich tonight?” in a retrieval route with date, timezone and source links. Render the verified result in the chosen language. | Each event links to its listing and has a time on the requested local date. If results cannot be verified, the answer says so. | Open · acceptance outstanding |
| C09 | Test difficult real-world conversations with sanitised fixtures, response attribution and multi-turn assertions. Measure task completion, language correctness, preservation and relevant follow-ups separately. | The recurring English drift, generic buttons and lost correspondence context become executable regression cases. | Branch · scripted appointment regression |
| C10 | Preserve conversation context during guided role-play, with learner-driven hints and a no-hints transfer activity. | Heidi starts in character, lets the learner make a turn, and gives feedback when requested or at the agreed end. | Open · acceptance outstanding |

## 4. Speech, listening, video, reading and culture

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| S01 | Keep recording, speech recognition, response generation and synthesis separate. Evaluate them with Zürich and Hochdeutsch recordings, including learner speech, short takes and pauses. | The result reports whether speech was captured, transcribed faithfully, rendered into another variety or was uncertain. | Existing · recording flow |
| S02 | Compare available dialect recognition and synthesis through the shared speech interfaces. Record evidence separately for Zürich, Bernese and Standard German. | A recogniser is measured against reviewed audio before it is used to judge dialect forms. A synthetic voice is labelled and reviewed before becoming a teaching example. | Open · acceptance outstanding |
| S03 | Make feedback actionable: playback, what was understood, one concrete adjustment and an immediate retry. When a transcript is wrong, let learners correct it. | A weak or translated transcript can support a meaning check, but does not produce a dialect-form or pronunciation verdict. | Open · acceptance outstanding |
| S04 | Put reviewed audio into guided lessons. Provide replay, transcripts or glosses on demand, and a question about meaning before revealing the answer. | One learner can complete the activity with audio. Another can complete it with text support. | Partial · course lines play from pre-rendered open-voice files (`lib/voice/audio-files.ts`). Reviewed human audio outstanding. |
| S05 | Use existing channels and timed transcripts for short clip lessons. Preserve publisher, automatic, pasted and Standard German rendering provenance. | A learner can replay the relevant line and distinguish what was said from a rendering. | Open · acceptance outstanding |
| S06 | Build reading and news comprehension around a source, a short passage, a task and a learner response. Distinguish retellings from the source. | Learners can open the original, answer a comprehension question and summarise the core point. A recency claim is grounded in a dated source. | Open · acceptance outstanding |
| S07 | Create one culture lesson around a rights-cleared exchange with regional and register labels. Identify the two creators or clips mentioned in the workshop before adapting them. | Content records the source, reuse permission, region, context and editorial review. A learner can recognise when an expression is appropriate. | Open · acceptance outstanding |
| S08 | Evaluate a turn-taking voice conversation after short recorded practice works. Support interrupting, replaying and recovering from misunderstood audio. | A learner can make and correct a spoken turn without losing their task or getting a false score. | Built · a spoken turn loop inside a situation run's speak step (`lib/domain/situations/turn-loop.ts`). Acceptance outstanding. |

## 5. Social learning and audio

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| T01 | Verify the existing signed-in Stammtisch, tandem, tutor, group and challenge journeys separately from public page availability. | Two approved test actors can join, exchange, leave and regain access where intended. Tutor availability and booking claims match production behaviour. | Existing · social entry points. Assess the signed-in journey with both learners. |
| T02 | Attach authored activities with distinct roles, objectives, stage and optional solo fallback. Support one or two practice languages and explicit switching. | A pair can start an activity directly from exchange or from a lesson, agree which language to use first, swap speaker roles and practise both target languages. A learner can rehearse alone whenever a partner is unavailable. | Live · authored pair activities with two roles, rounds, a language plan and a solo situation (`lib/domain/exchange/activity.ts`); the Zürich appointment activity is in the course's content and reachable from exchange and from a lesson (`lib/domain/exchange/appointment.test.ts`). Not yet tried by two real learners. |
| T03 | Make sharing explicit for invitations, drafts, progress, recordings and transcripts. Support sensible membership, block/report and moderation rules. | A lesson link alone shares the activity. Learner answers and records stay private unless separately chosen. | Open · acceptance outstanding |
| T04 | Add async voice notes using shared capture and playback, with optional labelled transcription or translation. Define access, retention and deletion before storing audio. | Partner receives the intended audio, can replay it and can tell which text is a machine interpretation. Removing access or deleting a note behaves as described. | Built · voice notes in exchange conversations (`lib/domain/exchange/voice-note.ts`). Acceptance outstanding. |
| T05 | Evaluate private partner calls before public live rooms. Reuse membership, activity and languages. Treat media transport, reconnects, mute and moderation as separate work. | Two participants can join, mute, leave and recover a dropped connection. Recording requires a separate explicit choice from the participants. | Built · private partner calls, audio only, never recorded (`lib/domain/exchange/call.ts`, `calls.ts`). Acceptance outstanding. |

## 6. Course and variety architecture

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| A01 | Keep stable course, taught variety, interface locale, explanation language and bridge language as separate fields. Resolve the course server-side and carry it through the request. | Change the interface or explanation language without changing taught forms or progress. Missing or invalid course selectors resolve predictably. | Live · the course of a request is resolved on the server (`lib/course/request.ts`, `route.ts`). |
| A02 | Make course identity authoritative for question IDs, source media and accepted-answer rules. Preserve legacy Zürich IDs. | Injecting the wrong pack, question or audio fixture yields a mismatch and no cross-course activity. Existing Zürich records remain readable. | Built · line reviews and recordings carry their course (`drizzle/0060_course_lines.sql`, `lib/course/identity.test.ts`). |
| A03 | Extend synced progress uniqueness to course-scoped device records with an explicit rolling-deploy migration plan. Preserve deliberately global learner settings. | Two courses can record the same kind of progress for one device independently. Old records and old-to-new deployment transitions are tested. | Built · synced progress keyed by course, with the rolling-deploy plan (`drizzle/0065_course_keys.sql`, `docs/plumbing-architecture.md`). |
| A04 | Put taught forms, accepted alternatives, regional comparisons and feedback constraints in reviewed course material. Avoid hard-coded Zürich assumptions in shared scoring. | A shared regional form can be accepted by both courses when authored as such. A comparison never silently enters the first course’s answer bank. | Built · shared regional forms as course data (`lib/variety/regional.ts`). |
| A05 | Manage speech, orthography, script direction and entry progression as course capabilities. Add tokenisation or script UI when a course proves the need. | The same task works with a sibling dialect and with a from-scratch, non-German fixture, with no special cases in the ordinary screen. | Open · acceptance outstanding |
| A06 | Add a simple course selector only once multiple courses can be learned without contaminating progress. Keep one course active per lesson view. | A learner can switch courses and return to the correct progress. The home screen still has one next action. | Built, behind `HEIDI_MULTI_COURSE` (off for visitors) · course choice in the header, the phone menu and settings; an admin's preview pass (`docs/engineering/multi-course.md`). |

### Course release order

| ID | Release | Evidence required | Current evidence |
|---|---|---|---|
| A07 | **Zürich depth** | Reviewed workplace and everyday situations, varied regional voices, a useful speaking loop, and the independent-use milestone. | Open · acceptance outstanding |
| A08 | **Bernese recognition lesson** | Sourced audio, two speaker-reviewed contextual exchanges, labelled regional differences and appropriate variants. Use the same engine and prove its boundary before enrolling in a full Bernese course. | Open · needs sourced Bernese audio and two Bernese reviewers. An empty lesson type (2026-12-15) had no content and no consumer and was removed on 18 December (`docs/engineering/branch-cleanup-2026-12-18.md`). |
| A09 | **Schweizer Hochdeutsch** | A real from-scratch beginner path and practical Swiss tasks. Can be studied independently or used as a bridge. Validate the first complete level band before advertising it. | Building, hidden · 16 scenes, 7 guided paths, 126 sourced words, writing lessons (16 Dec 2026); lines read by an open synthetic voice. Admin preview only. Not native-reviewed. |
| A10 | **French and Italian** | Reviewed material and voices, independent course progress and learner pilots. French A2 to B2 is an intermediate end-to-end design target. Italian includes use cases and review relevant to Ticino. | Building · Swiss French 21 scenes / 5 paths, Swiss Italian 17 scenes / 4 paths, each with sourced words and Federal Chancellery writing conventions (16 Dec 2026); lines read by open synthetic voices. Hidden; admin preview only. No line native-reviewed yet. |
| A11 | **Romansh** | Decide the idiom or written standard with a teaching/community partner, establish rights and editorial review, and investigate grant eligibility with a concrete pilot. | Building · Rumantsch Grischun scaffold: 5 scenes, 160 words from the Pledari Grond, one path (16 Dec 2026). Hidden; admin preview only; no open voice exists for it. The idiom question stays open; a Romansh speaker must read every line. |
| A12 | **Other languages** | Danish, English, Spanish, Ukrainian, Russian and others follow committed testers and review capacity. Each needs its own progression, media, answers and script support where applicable. | Open · acceptance outstanding |

### Learning two varieties together

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| A13 | Pilot an optional paired path for Zürich German and Swiss Standard German. Let the learner pursue both as learning goals. Someone using Standard German only for explanations can keep a single Zürich course. | In one appointment scenario the learner reads a Swiss Standard German confirmation and practises a spoken response in Zürich German. Each activity labels its target and uses that course’s reviewed content, accepted forms and progress record. The learner can see progress in each variety, pause either one and resume it independently. | Built, behind `HEIDI_MULTI_COURSE` · the optional paired path, on–off–on keeping both histories (`lib/course/choice.ts`, `choice.test.ts`). Acceptance outstanding. |

Start with one course by default. In learning-path settings, offer “Learn another language alongside this one” once a supported pair is available. Keep the choice out of required onboarding. Turning it on adds the chosen second target to recommendations. Turning it off immediately returns recommendations to the retained course and preserves progress in both. Turning it on again resumes from the saved positions. Test the on–off–on sequence across reloads. Home shows one suggested next activity in either mode. Ask pilot learners whether they want to understand both varieties, actively use both, or focus on a particular combination of skills. Use their answer to choose activities. Validate the paired path after the second course has suitable reviewed material.

## 7. AI infrastructure, plans and billing

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| AI01 | Use a shared, explicitly authorised provider connection across apps. Keep Heidi’s existing local BYOK path available during migration. | Add a connection once, grant Heidi access and revoke it. Heidi can neither see a raw key from another app nor call a revoked connection. | Open · acceptance outstanding |
| AI02 | Keep one learner-facing chat picker with an advanced view for enabled provider, model and payer. Explain why a managed fallback answered. | A real test switches between authorised Anthropic and xAI BYOK models and shows the provider that served each turn. Managed routes continue to follow the configured provider allowlist. | Open · acceptance outstanding |
| AI03 | Separate automatic task intent from automatic model routing and speech model choices. Route vision and audio only through capable services. | A text task, screenshot and spoken turn each use a suitable path. A user understands what “Auto” decides. | Open · acceptance outstanding |
| AI04 | Decide payer per request. Managed use charges Heidi; BYOK uses the learner’s authorised provider. Enforce entitlement and budgets on the server. | A failed BYOK call does not silently charge Heidi. A managed call records its debit and handles insufficient capacity visibly. | Open · acceptance outstanding |
| AI05 | Extend existing metering to billable retries, images, transcription and synthesis as those services launch. Reserve worst-case cost and reconcile actual provider usage. | Concurrent requests respect the account and global caps. Metering tests cover an abandoned response, retry and failed request. | Built · a global cap across all accounts and organisation pools, locked in the reserve transaction (`lib/domain/spend/pools.ts`, `global-cap.test.ts`). |
| AI06 | Sell a learning product with included managed usage and sensible fallback. Keep provider names contingent on actual access. Measure plan economics before changing caps or pricing. | Learners understand what Plus and Max include without learning token pricing. Monthly analysis records median and heavy usage, fees, support and contribution after variable costs. | Built · per-plan economics on the owner's money board (`lib/domain/owner/plan-economics.ts`); the money rule in `docs/engineering/ai-costs.md`. Monthly analysis needs paying learners. |
| AI07 | Extend organisational entitlements to explicit course lists and usage controls. Keep access, consent and administrative visibility limited to what the pilot needs. | A newly launched course does not silently expand a legacy pass. An organisation such as AOZ can offer access to learners or staff. A pilot can see aggregate activity without gaining inappropriate visibility into personal messages. | Built · passes name their courses, organisations' explicit course lists (`lib/pay/courses.ts`). |

## 8. Children, communications and release operations

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| X01 | Design the children’s experience separately with age-appropriate pedagogy, privacy, consent, safeguarding and isolation from adult social surfaces. | Adult community entry points and discovery cannot be reached by a child profile. Review and pilot requirements are met before launch. | Partial · a child profile closes the adult social surfaces (`lib/domain/social/child.ts`); the separate children's experience is a design (`docs/product/children.md`). |
| X02 | Align Home, About, Method, Technology, Whitepaper, Roadmap and Organisations with the evidence above. Review remaining translations. Treat Plans, Privacy, Legal and Investors as separate claim owners. | Every strengthened claim has a supporting live flow, test or documented limitation. Copy agrees in the languages edited. | Live · the claims register ties each strengthened claim to a flow, test or limitation, and fails when its sentence or an evidence file is gone. Since 2026-12-28 the register is `lib/config/claims.json`, read by the shared check (`bip-claims check` from `@bitbaum/bip-kit`, `check:claims` in verify); `lib/config/claims.test.ts` keeps what only this product has. |
| X03 | Maintain a public OrangeCat explanation, a shareable repository PRD and a private transcript. Keep personal examples and unpublished operational evidence out of the public article. | The draft is reviewed before publication. Future agents can find this PRD from `HEIDI.md` and the workshop handoff. | Partial · PRD, transcript and drafts |
| X04 | Use one forge verification queue for the exact committed candidate. Reuse a valid receipt only on the matching tree and runner. Validate serving commit and a user action after deploy. | No duplicate full local runs for the same candidate. Merge approval comes from the forge. Deployment evidence includes the served revision and changed journey. | Partial · the smoke check fails unless `/api/health` serves the expected commit (`scripts/smoke.sh`). |

## 9. Sequencing, evidence and open decisions

### Sequence

1. **Zürich reliability and learner evidence.** L01–L05, L08, C01–C05, C09, S01–S03, T01 and one authored appointment activity from T02 identify the largest workflow gaps. Run short focused tests while editing and record two real learner sessions before expanding the catalogue.
2. **Complete the useful daily loop.** L06–L09, C06–C10, S04–S08 and the remaining T02–T04 work. Deliver one purpose-built workplace exchange that connects listening, correspondence, speaking and partner practice. Lookup and voice providers are bounded experiments until measured.
3. **Prove portability.** After the Zürich pilot, run one reviewed lesson in a second Swiss German variety through the same systems. Then test A01–A09 across a Bernese contrast and Swiss Standard German beginner path. Validate legacy storage and paid access before exposing a switcher. Continue AI01–AI07 in the shared stack as needed, without delaying the Zürich learner test on credential work.
4. **Expand through evidence.** A10–A12 and X01 once suitable reviewers, learner demand and access controls exist. T05 depends on demonstrated demand for live practice. Run X02–X04 throughout.

### Measures

- **Getting started:** time to first useful activity, fraction of learners who find the next step, and where people abandon placement.
- **Learning:** completion and resume, supported versus independent success, retention in a later task, and whether learners can explain what they can do now.
- **Everyday help:** successful draft or translation, number of corrections required, reply-language accuracy, grounding for live claims and relevance of follow-ups.
- **Speech and social:** recoverable recordings, faithful transcript rates by variety, usefulness of a retry, consented activity completion and safe fallback when a partner is absent.
- **Operating cost:** provider/model and modality costs, retries, heavy usage percentiles, learner-visible limits, and deployment check duration and queue time.

### Inputs still needed

Native speakers to review and record the Bernese contrasts; the original creator clips or links; consenting learners for the Zürich and later French pilots; editorial decisions and partners for Romansh; speech evaluation recordings with permission; and measured programme costs before changing allowances. Verify the connected-provider owner and entitlement policy upstream before implementing credential reuse or expanding access. An open item is a concrete dependency, not a reason to delay independent Zürich fixes.

## 10. Learn and play

**The more you learn, the more you play.** Use this as the working motto. “Learn hard, play hard” is an alternative for campaign copy. A learner who practises asking for directions can use those phrases in a game the same day and return a week later to see what stuck.

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| G01 | Connect lessons to games through the same reviewed skills, course, variety and accepted answers. Start by locating and replaying the existing Kahoot-style quiz reported in the workshop. | After a Zürich lesson, a learner can start a relevant round. One course’s distractors and answer rules stay within its own question bank. | Open · acceptance outstanding |
| G02 | Offer distinct ways to play. Pilot a hosted quiz, an asynchronous listening challenge and a cooperative dialogue game. Provide solo practice when a partner is unavailable. | Two learners can play a comparable challenge at different times. A solo learner can practise the same skill and retry missed items with feedback. | Built · asynchronous challenges, live rounds led on one screen and played on each person's phone (`/play/host`) and a two-person dialogue game (`/play/duo`). |
| G03 | Show absolute performance and optional relative performance separately. Report independent correct answers out of attempts. Compare players only within a comparable challenge, scoring rule and assistance setting. | A result can show “8 of 10 unaided” alongside a shared rank in an opted-in group. Ties are visible. Untimed practice is available. Private play produces no public ranking. Apply the children’s social rules before offering group comparisons to children. | Built · opt-in boards, visible ties and «unaided» counts (`lib/domain/play/service.ts`). Acceptance outstanding. |
| G04 | Show change over time by skill. Compare first attempts on comparable fresh items across dated sessions, with sample sizes and a separate delayed retention check. | A learner can see that listening accuracy moved from 5/10 to 8/10 over three weeks, inspect the underlying sessions and practise the missed skill. Repeated items, hints and changing difficulty cannot silently inflate the trend. With insufficient comparable evidence, show the recorded results and defer the rate estimate. | Open · acceptance outstanding |

Pilot with the first two Zürich learners. Observe whether each can find a relevant game, understand their score and name one thing to practise next. Record enjoyment alongside later independent performance.

## 11. Growth: shareable answers

**Growth idea (G, 9 December 2026).** Let people share Heidi’s answers so the link unfurls as a beautiful, legit card. Example: someone answers a Facebook post asking “How do you say Good morning in Swiss German?” with a Heidi link that looks great and invites a tap. The card leads to a public phrase page, and that page invites the visitor to ask Heidi their own question. Public copy names the dialect Züridütsch.

**Delivery.** Build after the current correspondence release has shipped, as one batched release. Acceptance includes a phone (320 and 390) and desktop (1280) walk, plus screenshots of the preview on each platform listed in SH05.

Status on 18 December: phrase pages, the share button with its preview and the server-made card are built (`app/[locale]/sag/[slug]`, `app/api/share`, `lib/domain/share/`), behind `HEIDI_SHARE_PAGES`, which is off on the live site. The rows below were not re-assessed one by one.

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| SH01 | Publish public phrase pages, for example `/de/sag/<slug>` and the same path under each locale. Each page shows the Züridütsch phrase large, the Zürich and Bernese forms where a reviewed Bernese form exists, the meaning in the page language, audio play and one obvious primary button, “Ask Heidi your own”. Generate a per-answer OG image on our own server showing the big phrase, the Zürich and Bernese forms, the meaning and the Heidi brand. | On a 320-wide phone, `/de/sag/guten-morgen` shows the phrase, its meaning and the “Ask Heidi your own” button with no competing primary action. Audio plays from one tap. The OG image is 1200×630 PNG or JPEG, legible at thumbnail size and names the dialect Züridütsch. A missing Bernese form is left out, never invented. | Open · acceptance outstanding |
| SH02 | Add a Share button on chat answers. Sharing creates a public page only for phrase or explanation answers. It never creates a page from a private received message, a pasted letter or a correspondence draft, in line with C07. The sharer sees a preview of the public page and confirms before anything is published. | Share appears on a “How do you say X?” answer and is absent on an answer about a received private message. Nothing is published without confirmation. Names and personal detail in a shared phrase are stripped or the share is refused. On a phone, the link opens the native share sheet; on desktop it copies. | Open · acceptance outstanding |
| SH03 | Make phrase pages indexable so they build up into a Swiss German phrasebook: one canonical URL per phrase, sitemap entries, hreflang between locale versions and a phrasebook index by topic. Apply a moderation and quality gate before indexing. Thin, duplicate, unreviewed or failed pages carry `noindex` and stay out of the sitemap. | The same phrase shared twice resolves to one canonical page. Every indexed page appears in `sitemap.xml`, has a self-referencing canonical and hreflang alternates, and has passed the gate. A newly shared page stays `noindex` until it passes. The phrasebook index links every indexed page. | Open · acceptance outstanding |
| SH04 | Offer a challenge link from each phrase page, reusing the G02 asynchronous challenge. | From a phrase page, one tap starts a short challenge on that phrase or sends a challenge link. A friend can play it at a different time, as in G02. A solo visitor can try it alone. | Open · acceptance outstanding |
| SH05 | Make link previews render on WhatsApp, Telegram, Facebook, X and LinkedIn: `og:title`, `og:description`, `og:url`, `og:image` with width, height and type, and `twitter:card=summary_large_image` with `twitter:image`. The image is PNG or JPEG, 1200×630, within each platform’s size limit. A changed card gets a new image URL through a version parameter or content hash. | The page HTML carries all these tags with absolute HTTPS URLs. Screenshots of the unfurled card on all five platforms show the per-answer image, title and description and are attached to the release walk. After a card changes, a re-scrape shows the new image. | Open · acceptance outstanding |
| SH06 | Keep public pages free of user identity. A phrase page shows only the phrase, its forms, meaning and Heidi content: no handle, name, avatar or account of the sharer or anyone in the chat, and no transcript. | The page HTML, OG image and metadata contain no user identifier. Deleting an account leaves no personal data on public pages. The privacy page states what sharing publishes. | Open · acceptance outstanding |
| SH07 | Handle abuse: report a page, unpublish on a confirmed report, rate-limit page creation per user and refuse rude, hateful or spam content before publishing. | A visitor can report a phrase page. An unpublished page returns 404 or 410 and leaves the sitemap. A user over the creation limit gets a clear refusal. A rude phrase is refused at the gate. | Open · acceptance outstanding |
| SH08 | Keep the cost at CHF 0. Render OG images on our server, for example with Next.js `ImageResponse`, and cache them. Use no paid image, font or preview service. Fonts in the image are self-hosted and licence-cleared. | No paid dependency or external image service appears in the code or environment. Repeated requests for the same card are served from cache. | Open · acceptance outstanding |

## 12. Interests: play and talk about what you care about

**Owner's direction (16 December 2026).** The learner's interests decide what they play and talk about: football, politics, business, dogs, cats, art, and others they name. Profiles feed Stammtisch matching, writing games and dialogues. Keep the spirit of Heidi: warm, local, a little cheeky, never childish. Each item reuses the course's reviewed lines and question standard (every question tests something real and says why a wrong answer is wrong).

| ID | Required change | Acceptance | Current evidence |
|---|---|---|---|
| I01 | Ask for interests in the profile: up to five topics chosen from a short list, plus an optional free one. Never required to start. | A learner can pick, change and clear interests. With none chosen, every screen still works. | Live · interests in the profile (`_components/profile/interest-tiles.tsx`). |
| I02 | Stammtisch by topic. Group text rounds by shared interest and level, with a prompt card that opens the talk ("Who wins the Cup?", "Should dogs be allowed on the tram?"). | Two learners with a shared interest are offered the same table. A table with nobody else gives a solo version with Heidi. | Live since 16 December · the lobby groups suggestions by the learner's interests, each with the day's debate card as prompt; a topic with nobody else offers the card with Heidi. Not yet tried by two real learners. |
| I03 | Debate cards. One statement on a topic and two sides. The learner picks a side and writes or says two sentences; Heidi answers from the other side, in the course's language and level. | A round fits on a phone screen, takes about three minutes and ends with one phrase to keep. No politics card takes a side in its own wording. | Live since 16 December · `/play/debate`: 36 cards (6 topics × 6) in the Zurich pack, answer by voice or two taps, Heidi answers with the card's other-side reason (no model call), one phrase to keep. Lines pass the dialect gate; no native review yet. |
| I04 | Write-it games. Short writing tasks on the learner's interests (a match report in three sentences, an ad for a lost cat, a note to the neighbour about the dog), checked against the course's writing conventions. | Feedback names what to fix and why, with the convention cited. The task never requires typing on a phone when speaking is available. | Open · acceptance outstanding |
| I05 | Challenge by topic. Reuse the challenge loop (made challenges, disagreement, maker notified) with interest-tagged question sets. | A learner can send a "football" challenge; the friend plays it and can disagree with an answer; the maker is notified. | Live since 16 December · topic subjects (`topic:sport` …) drawn from the pack's interest fields for challenges, live rounds and one-tap solo rounds. The «football» case is «Sport»: the register has no football-only field. |

**Order.** I01, then I05 (it reuses what is live), then I02 and I03 together, then I04 after the writing path has learners.
