Last verified: 2026-12-09

# Heidi product requirements and delivery plan

**Status:** Working PRD derived from the 9 December Heidi Learning Product Workshop. Public commitments and dates require separate confirmation.  
**Related:** [Workshop handoff and transcript location](../handoffs/2026-12-09-heidi-learning-product-workshop.md) · [Engineering architecture](../plumbing-architecture.md) · [Public roadmap source](../../lib/config/roadmap.ts).

## 1. Product promise

Heidi helps someone learn a language from a clear starting point, use it for something that matters today, and try it with another person. The first product is Zürich German for adults. The wider product is one learning system that supports distinct courses, regional varieties and entry levels. A person can start a lesson, bring a message, or practise with a partner. Each route should make sense on its own and lead naturally into the other two.

Our ambition is to make Heidi the most social way to learn a language. Language exchange is a core use of Heidi alongside guided study and everyday assistance. Someone coming specifically for a tandem or Stammtisch should be able to start there. A beginner can first rehearse a line with Heidi and then use it with a person. Both learners should get a turn in the language they came to practise.

The unit of learner value is a capability such as following an instruction, asking for clarification or replying to an appointment change. Lessons and AI turns are means to that outcome. A successful learner leaves with an answer they can use today and, if they choose to practise, a better chance of doing the task themselves next time.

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

Chat includes translation and everyday correspondence routing, image validation and vision-aware routing. Listening, channels, reading, culture, text-based Stammtisch, exchange and tutor entry pages exist. Swiss German speech capture exists, and the speaking route deliberately avoids dialect form assessment when transcription fails to preserve the spoken variety. BYOK in Heidi is origin-local and separate from OrangeCat and Loki. The public release has no multi-course chooser, validated French A2-to-B2 path, established live audio-room journey or confirmed cross-app provider grant.

## 2. Guided learning and progress

| ID | Required change | Acceptance |
|---|---|---|
| L01 | Give Home and Practice one clear next action with the capability, approximate effort and reason for the suggestion. Keep free conversation one action away. | A first-time learner can start, and a returning learner can explain what the suggested lesson will help them do. |
| L02 | Offer a skippable placement flow for taught-language and bridge-language skills, immediate goals, interests and preferences. Keep comprehension and production distinct. | Two people wanting the same workplace outcome receive different sensible starting points. A learner can override them. |
| L03 | Use authored prerequisites and lesson stages: example, explanation, guided practice, independent transfer. Show a short visible path with a stable destination. | A learner can explain why lesson B follows lesson A. A prerequisite can be practised without trapping someone who already knows it. |
| L04 | Use existing evidence before adding more questions or scores. Give explicit learner focus priority; use skill evidence only with enough observations. | Thin evidence does not reroute a path. Missing evidence yields a sensible default. Learner choices survive reload. |
| L05 | Resume the actual unfinished lesson or practice session if it can be reconstructed. Preserve progress when the recommendation or lesson ordering changes. | Leave midway, return later and resume at the saved point. A stale session opens a fresh practice route with understandable wording. |
| L06 | Offer workplace, everyday and care paths as connected sequences. Grow into study, additional occupations and situations such as calls, offices, school and appointments through reusable skills. | The same clarification skill can appear in two professions with distinct vocabulary and realistic exchanges. |
| L07 | Support presentation preferences for session length, correction style, structure, and informal, workplace, youth or literary register where reviewed material exists. | A preference visibly changes the lesson or feedback. The appropriate setting for an expression is explained. |
| L08 | Record independent performance separately from tapping the right answer, assisted production and model feedback. Give concrete progress statements. | A supported exercise cannot create an independent mastery claim. A learner can see why a review is recommended. |
| L09 | Let learners bring an upcoming event and later reflect on what they understood or needed. Keep notes private by default and extract practice objectives only by choice. | Preparing for a meeting results in an activity; the learner can decline retention and still get help. |
| L10 | Build complete level bands for full courses with placement and exit checks across relevant skills. Use capability descriptions for Zürich until broader claims are validated. | A new learner can follow a course without improvising prompts. A1 through C2 is a long-term progression goal for applicable courses, with each band released on its own evidence. A published A1 or B2 claim has defined content and independently assessed outcomes. |

### First evidence milestone

Two learners follow different three-lesson Zürich paths. Each helps shape their Heidi, sees their progress, leaves a lesson and resumes at the saved point. Each can practise a relevant activity with someone else. Also test the solo fallback when a partner is unavailable. Then run one reviewed lesson in a second Swiss German variety through the same systems. Record the learner’s choices, what changed and what each could do independently. The same-goal workplace comparison is a separate placement test under L02.

For this milestone, shaping Heidi means shaping the learning path. Each learner can revisit their goals and preferences, see how those choices and observed strengths or difficulties affect the next lesson, and override the recommendation.

## 3. Everyday AI and useful conversation

| ID | Required change | Acceptance |
|---|---|---|
| C01 | Recognise explanation, translation, reply, composition, revision, free conversation and role-play. Keep explicit Translate and conversation controls. | A pasted letter can be explained without drafting agreement. A translation request translates the intended material. An explicit mode wins. |
| C02 | Preserve source material, recipient and sender roles, decisions, links and commitments through revisions. Ask a short question when a real decision is missing. | In a multi-turn email fixture, “make it shorter” preserves agreed facts. An unspecified acceptance prompts for the learner’s choice. |
| C03 | Set interface locale, explanation language and requested output language independently. Repair language drift and keep corrections across turns. | A German question asking for a French email gets a French draft with the requested explanation language. |
| C04 | Offer follow-ups based on the current exchange and the next useful action. Suppress suggestions when there is no useful action. | A scheduling message offers a confirmation or alternative time. Static generic buttons do not appear by default. |
| C05 | Validate screenshots and route only to an eligible vision model. Explain unreadable or unavailable input and preserve copyable text alternatives. | A screenshot can be explained and used to draft a response through an eligible managed or BYOK route. A failing route offers a useful way forward. |
| C06 | Support texts, emails, longer writing, articles and register feedback. Prototype editing guidance in chat before promising a standalone publishing editor. | A learner can ask why an edit helps, accept it or revise their own text. Sending and publication remain learner decisions. |
| C07 | Let a learner turn an everyday skill into a clean practice example. Keep the original message private unless they explicitly choose to share it. | After a landlord reply, Heidi can offer a fresh clarification exercise with no personal names or copied private detail. |
| C08 | Ground live questions such as “what’s on in Zürich tonight?” in a retrieval route with date, timezone and source links. Render the verified result in the chosen language. | Each event links to its listing and has a time on the requested local date. If results cannot be verified, the answer says so. |
| C09 | Test difficult real-world conversations with sanitised fixtures, response attribution and multi-turn assertions. Measure task completion, language correctness, preservation and relevant follow-ups separately. | The recurring English drift, generic buttons and lost correspondence context become executable regression cases. |
| C10 | Preserve conversation context during guided role-play, with learner-driven hints and a no-hints transfer activity. | Heidi starts in character, lets the learner make a turn, and gives feedback when requested or at the agreed end. |

## 4. Speech, listening, video, reading and culture

| ID | Required change | Acceptance |
|---|---|---|
| S01 | Keep recording, speech recognition, response generation and synthesis separate. Evaluate them with Zürich and Hochdeutsch recordings, including learner speech, short takes and pauses. | The result reports whether speech was captured, transcribed faithfully, rendered into another variety or was uncertain. |
| S02 | Compare available dialect recognition and synthesis through the shared speech interfaces. Record evidence separately for Zürich, Bernese and Standard German. | A recogniser is measured against reviewed audio before it is used to judge dialect forms. A synthetic voice is labelled and reviewed before becoming a teaching example. |
| S03 | Make feedback actionable: playback, what was understood, one concrete adjustment and an immediate retry. When a transcript is wrong, let learners correct it. | A weak or translated transcript can support a meaning check, but does not produce a dialect-form or pronunciation verdict. |
| S04 | Put reviewed audio into guided lessons. Provide replay, transcripts or glosses on demand, and a question about meaning before revealing the answer. | One learner can complete the activity with audio. Another can complete it with text support. |
| S05 | Use existing channels and timed transcripts for short clip lessons. Preserve publisher, automatic, pasted and Standard German rendering provenance. | A learner can replay the relevant line and distinguish what was said from a rendering. |
| S06 | Build reading and news comprehension around a source, a short passage, a task and a learner response. Distinguish retellings from the source. | Learners can open the original, answer a comprehension question and summarise the core point. A recency claim is grounded in a dated source. |
| S07 | Create one culture lesson around a rights-cleared exchange with regional and register labels. Identify the two creators or clips mentioned in the workshop before adapting them. | Content records the source, reuse permission, region, context and editorial review. A learner can recognise when an expression is appropriate. |
| S08 | Evaluate a turn-taking voice conversation after short recorded practice works. Support interrupting, replaying and recovering from misunderstood audio. | A learner can make and correct a spoken turn without losing their task or getting a false score. |

## 5. Social learning and audio

| ID | Required change | Acceptance |
|---|---|---|
| T01 | Verify the existing signed-in Stammtisch, tandem, tutor, group and challenge journeys separately from public page availability. | Two approved test actors can join, exchange, leave and regain access where intended. Tutor availability and booking claims match production behaviour. |
| T02 | Attach authored activities with distinct roles, objectives, stage and optional solo fallback. Support one or two practice languages and explicit switching. | A pair can start an activity directly from exchange or from a lesson, agree which language to use first, swap speaker roles and practise both target languages. A learner can rehearse alone whenever a partner is unavailable. |
| T03 | Make sharing explicit for invitations, drafts, progress, recordings and transcripts. Support sensible membership, block/report and moderation rules. | A lesson link alone shares the activity. Learner answers and records stay private unless separately chosen. |
| T04 | Add async voice notes using shared capture and playback, with optional labelled transcription or translation. Define access, retention and deletion before storing audio. | Partner receives the intended audio, can replay it and can tell which text is a machine interpretation. Removing access or deleting a note behaves as described. |
| T05 | Evaluate private partner calls before public live rooms. Reuse membership, activity and languages. Treat media transport, reconnects, mute and moderation as separate work. | Two participants can join, mute, leave and recover a dropped connection. Recording requires a separate explicit choice from the participants. |

## 6. Course and variety architecture

| ID | Required change | Acceptance |
|---|---|---|
| A01 | Keep stable course, taught variety, interface locale, explanation language and bridge language as separate fields. Resolve the course server-side and carry it through the request. | Change the interface or explanation language without changing taught forms or progress. Missing or invalid course selectors resolve predictably. |
| A02 | Make course identity authoritative for question IDs, source media and accepted-answer rules. Preserve legacy Zürich IDs. | Injecting the wrong pack, question or audio fixture yields a mismatch and no cross-course activity. Existing Zürich records remain readable. |
| A03 | Extend synced progress uniqueness to course-scoped device records with an explicit rolling-deploy migration plan. Preserve deliberately global learner settings. | Two courses can record the same kind of progress for one device independently. Old records and old-to-new deployment transitions are tested. |
| A04 | Put taught forms, accepted alternatives, regional comparisons and feedback constraints in reviewed course material. Avoid hard-coded Zürich assumptions in shared scoring. | A shared regional form can be accepted by both courses when authored as such. A comparison never silently enters the first course’s answer bank. |
| A05 | Manage speech, orthography, script direction and entry progression as course capabilities. Add tokenisation or script UI when a course proves the need. | The same task works with a sibling dialect and with a from-scratch, non-German fixture, with no special cases in the ordinary screen. |
| A06 | Add a simple course selector only once multiple courses can be learned without contaminating progress. Keep one course active per lesson view. | A learner can switch courses and return to the correct progress. The home screen still has one next action. |

### Course release order

| ID | Release | Evidence required |
|---|---|---|
| A07 | **Zürich depth** | Reviewed workplace and everyday situations, varied regional voices, a useful speaking loop, and the independent-use milestone. |
| A08 | **Bernese recognition lesson** | Sourced audio, two speaker-reviewed contextual exchanges, labelled regional differences and appropriate variants. Use the same engine and prove its boundary before enrolling in a full Bernese course. |
| A09 | **Schweizer Hochdeutsch** | A real from-scratch beginner path and practical Swiss tasks. Can be studied independently or used as a bridge. Validate the first complete level band before advertising it. |
| A10 | **French and Italian** | Reviewed material and voices, independent course progress and learner pilots. French A2 to B2 is an intermediate end-to-end design target. Italian includes use cases and review relevant to Ticino. |
| A11 | **Romansh** | Decide the idiom or written standard with a teaching/community partner, establish rights and editorial review, and investigate grant eligibility with a concrete pilot. |
| A12 | **Other languages** | Danish, English, Spanish, Ukrainian, Russian and others follow committed testers and review capacity. Each needs its own progression, media, answers and script support where applicable. |

### Learning two varieties together

| ID | Required change | Acceptance |
|---|---|---|
| A13 | Pilot an optional paired path for Zürich German and Swiss Standard German. Let the learner pursue both as learning goals. Someone using Standard German only for explanations can keep a single Zürich course. | In one appointment scenario the learner reads a Swiss Standard German confirmation and practises a spoken response in Zürich German. Each activity labels its target and uses that course’s reviewed content, accepted forms and progress record. The learner can see progress in each variety, pause either one and resume it independently. |

Start with one course by default. In learning-path settings, offer “Learn another language alongside this one” once a supported pair is available. Keep the choice out of required onboarding. Turning it on adds the chosen second target to recommendations. Turning it off immediately returns recommendations to the retained course and preserves progress in both. Turning it on again resumes from the saved positions. Test the on–off–on sequence across reloads. Home shows one suggested next activity in either mode. Ask pilot learners whether they want to understand both varieties, actively use both, or focus on a particular combination of skills. Use their answer to choose activities. Validate the paired path after the second course has suitable reviewed material.

## 7. AI infrastructure, plans and billing

| ID | Required change | Acceptance |
|---|---|---|
| AI01 | Use a shared, explicitly authorised provider connection across apps. Keep Heidi’s existing local BYOK path available during migration. | Add a connection once, grant Heidi access and revoke it. Heidi can neither see a raw key from another app nor call a revoked connection. |
| AI02 | Keep one learner-facing chat picker with an advanced view for enabled provider, model and payer. Explain why a managed fallback answered. | A real test switches between authorised Anthropic and xAI BYOK models and shows the provider that served each turn. Managed routes continue to follow the configured provider allowlist. |
| AI03 | Separate automatic task intent from automatic model routing and speech model choices. Route vision and audio only through capable services. | A text task, screenshot and spoken turn each use a suitable path. A user understands what “Auto” decides. |
| AI04 | Decide payer per request. Managed use charges Heidi; BYOK uses the learner’s authorised provider. Enforce entitlement and budgets on the server. | A failed BYOK call does not silently charge Heidi. A managed call records its debit and handles insufficient capacity visibly. |
| AI05 | Extend existing metering to billable retries, images, transcription and synthesis as those services launch. Reserve worst-case cost and reconcile actual provider usage. | Concurrent requests respect the account and global caps. Metering tests cover an abandoned response, retry and failed request. |
| AI06 | Sell a learning product with included managed usage and sensible fallback. Keep provider names contingent on actual access. Measure plan economics before changing caps or pricing. | Learners understand what Plus and Max include without learning token pricing. Monthly analysis records median and heavy usage, fees, support and contribution after variable costs. |
| AI07 | Extend organisational entitlements to explicit course lists and usage controls. Keep access, consent and administrative visibility limited to what the pilot needs. | A newly launched course does not silently expand a legacy pass. An organisation such as AOZ can offer access to learners or staff. A pilot can see aggregate activity without gaining inappropriate visibility into personal messages. |

## 8. Children, communications and release operations

| ID | Required change | Acceptance |
|---|---|---|
| X01 | Design the children’s experience separately with age-appropriate pedagogy, privacy, consent, safeguarding and isolation from adult social surfaces. | Adult community entry points and discovery cannot be reached by a child profile. Review and pilot requirements are met before launch. |
| X02 | Align Home, About, Method, Technology, Whitepaper, Roadmap and Organisations with the evidence above. Review remaining translations. Treat Plans, Privacy, Legal and Investors as separate claim owners. | Every strengthened claim has a supporting live flow, test or documented limitation. Copy agrees in the languages edited. |
| X03 | Maintain a public OrangeCat explanation, a shareable repository PRD and a private transcript. Keep personal examples and unpublished operational evidence out of the public article. | The draft is reviewed before publication. Future agents can find this PRD from `HEIDI.md` and the workshop handoff. |
| X04 | Use one forge verification queue for the exact committed candidate. Reuse a valid receipt only on the matching tree and runner. Validate serving commit and a user action after deploy. | No duplicate full local runs for the same candidate. Merge approval comes from the forge. Deployment evidence includes the served revision and changed journey. |

## 9. Sequencing, evidence and open decisions

### Sequence

1. **Zürich reliability and learner evidence.** L01–L05, L08, C01–C05, C09, S01–S03 and T01 identify the largest workflow gaps. Run short focused tests while editing and record two real learner sessions before expanding the catalogue.
2. **Complete the useful daily loop.** L06–L09, C06–C10, S04–S08 and T02–T04. Deliver one purpose-built workplace exchange that connects listening, correspondence, speaking and partner practice. Lookup and voice providers are bounded experiments until measured.
3. **Prove portability.** A01–A09 across a Bernese contrast and Swiss Standard German beginner path. Validate legacy storage and paid access before exposing a switcher. Continue AI01–AI07 in the shared stack as needed, without delaying the Zürich learner test on credential work.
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

| ID | Required change | Acceptance |
|---|---|---|
| G01 | Connect lessons to games through the same reviewed skills, course, variety and accepted answers. Start by locating and replaying the existing Kahoot-style quiz reported in the workshop. | After a Zürich lesson, a learner can start a relevant round. One course’s distractors and answer rules stay within its own question bank. |
| G02 | Offer distinct ways to play. Pilot a hosted quiz, an asynchronous listening challenge and a cooperative dialogue game. Provide solo practice when a partner is unavailable. | Two learners can play a comparable challenge at different times. A solo learner can practise the same skill and retry missed items with feedback. |
| G03 | Show absolute performance and optional relative performance separately. Report independent correct answers out of attempts. Compare players only within a comparable challenge, scoring rule and assistance setting. | A result can show “8 of 10 unaided” alongside a shared rank in an opted-in group. Ties are visible. Untimed practice is available. Private play produces no public ranking. Apply the children’s social rules before offering group comparisons to children. |
| G04 | Show change over time by skill. Compare first attempts on comparable fresh items across dated sessions, with sample sizes and a separate delayed retention check. | A learner can see that listening accuracy moved from 5/10 to 8/10 over three weeks, inspect the underlying sessions and practise the missed skill. Repeated items, hints and changing difficulty cannot silently inflate the trend. With insufficient comparable evidence, show the recorded results and defer the rate estimate. |

Pilot with the first two Zürich learners. Observe whether each can find a relevant game, understand their score and name one thing to practise next. Record enjoyment alongside later independent performance.
