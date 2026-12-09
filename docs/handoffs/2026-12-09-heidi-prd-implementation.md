Last verified: 2026-12-09

# Heidi product requirements implementation checkpoint

## Project record

The [Heidi product requirements and delivery plan](https://github.com/bitbaum/heidi/blob/eccefa18/docs/product/heidi-product-requirements.md) identifies each requirement and acceptance check. The [product workshop PR](https://github.com/bitbaum/heidi/pull/512) carries the plan and public-page updates. The private transcript and article drafts stay on the owner's machine under the workshop archive.

## Implementation history

| Agent | PRD item | Work and evidence | Remaining acceptance |
|---|---|---|---|
| Codex | C04, first slice | Suppress unrequested vocabulary and word-by-word shortcuts on received messages, drafts, replies and clarification turns. Keep the existing task-specific action path and preserve language-learning shortcuts on explanation turns. Focused tests cover these cases. | Verify in a browser that the actual chat row retains useful reply and revision actions, and test the rest of C04 against varied real correspondence. |
| Codex | C02, reply continuation | Recognise short Zürich German decisions after Heidi explicitly asks what to say. The regression covers retaining the received email and distinguishing a fresh vocabulary question. | Replay the full appointment and revision journey in chat. |
| Codex | C02/C09, appointment regression | Exercise the response pipeline through receipt, clarification, decision and revision with a scripted model. Check the reply action, zero model calls for clarification, and the original time and replacement time reaching the revision prompt. | Inspect the rendering and model behaviour with a browser and a real authorised provider. |

## Continue here

- The implementation branch is `fix/contextual-chat-learning-actions`. Read its Git status, head and verification result before doing further work.
- Next acceptance action: replay a sanitised correspondence journey with a received appointment change, an explicit reply decision and a revision. Check advice, action rows and the retained time and decision at each step; add a fixture for any misbehaviour found.
- Other chat PRD priorities remain C02/C03/C09, then the speaking, learner and social milestones. Avoid queuing a duplicate full verify for the same tree.
- The Loki project has a companion [model-continuity requirements document](https://github.com/bitbaum/loki/blob/feat/portable-session-handoff/docs/handoffs/2026-12-09-continuing-across-models.md) covering checkpoint preview, ownership transfer, context scopes, evidence, model budgets and delivery history.

## Delivery checklist

Checked 2026-12-09 against production health (538a467), the product plan and draft PRs 512 and 513. Check a box after its linked requirement passes acceptance on the deployed revision. An open item without evidence needs assessment before implementation.

- [ ] L01 · Give Home and Practice one clear next action with the capability, approximate effort and reason for the suggestion. Keep free conversation one action away. — Live path recommendation.
- [ ] L02 · Offer a skippable placement flow for taught-language and bridge-language skills, immediate goals, interests and preferences. Keep comprehension and production distinct. — Acceptance evidence outstanding.
- [ ] L03 · Use authored prerequisites and lesson stages: example, explanation, guided practice, independent transfer. Show a short visible path with a stable destination. — Acceptance evidence outstanding.
- [ ] L04 · Use existing evidence before adding more questions or scores. Give explicit learner focus priority; use skill evidence only with enough observations. — Live saved preference.
- [ ] L05 · Resume the actual unfinished lesson or practice session if it can be reconstructed. Preserve progress when the recommendation or lesson ordering changes. — Acceptance evidence outstanding.
- [ ] L06 · Offer workplace, everyday and care paths as connected sequences. Grow into study, additional occupations and situations such as calls, offices, school and appointments through reusable skills. — Live Zürich path sequences.
- [ ] L07 · Support presentation preferences for session length, correction style, structure, and informal, workplace, youth or literary register where reviewed material exists. — Acceptance evidence outstanding.
- [ ] L08 · Record independent performance separately from tapping the right answer, assisted production and model feedback. Give concrete progress statements. — Acceptance evidence outstanding.
- [ ] L09 · Let learners bring an upcoming event and later reflect on what they understood or needed. Keep notes private by default and extract practice objectives only by choice. — Acceptance evidence outstanding.
- [ ] L10 · Build complete level bands for full courses with placement and exit checks across relevant skills. Use capability descriptions for Zürich until broader claims are validated. — Acceptance evidence outstanding.
- [ ] C01 · Recognise explanation, translation, reply, composition, revision, free conversation and role-play. Keep explicit Translate and conversation controls. — Existing correspondence and translation routing.
- [ ] C02 · Preserve source material, recipient and sender roles, decisions, links and commitments through revisions. Ask a short question when a real decision is missing. — Draft PR 513, appointment test passed.
- [ ] C03 · Set interface locale, explanation language and requested output language independently. Repair language drift and keep corrections across turns. — Acceptance evidence outstanding.
- [ ] C04 · Offer follow-ups based on the current exchange and the next useful action. Suppress suggestions when there is no useful action. — Draft PR 513, contextual action tests passed.
- [ ] C05 · Validate screenshots and route only to an eligible vision model. Explain unreadable or unavailable input and preserve copyable text alternatives. — Vision routing present.
- [ ] C06 · Support texts, emails, longer writing, articles and register feedback. Prototype editing guidance in chat before promising a standalone publishing editor. — Acceptance evidence outstanding.
- [ ] C07 · Let a learner turn an everyday skill into a clean practice example. Keep the original message private unless they explicitly choose to share it. — Acceptance evidence outstanding.
- [ ] C08 · Ground live questions such as “what’s on in Zürich tonight?” in a retrieval route with date, timezone and source links. Render the verified result in the chosen language. — Acceptance evidence outstanding.
- [ ] C09 · Test difficult real-world conversations with sanitised fixtures, response attribution and multi-turn assertions. Measure task completion, language correctness, preservation and relevant follow-ups separately. — Draft PR 513, scripted four-turn regression.
- [ ] C10 · Preserve conversation context during guided role-play, with learner-driven hints and a no-hints transfer activity. — Acceptance evidence outstanding.
- [ ] S01 · Keep recording, speech recognition, response generation and synthesis separate. Evaluate them with Zürich and Hochdeutsch recordings, including learner speech, short takes and pauses. — Existing recording flow.
- [ ] S02 · Compare available dialect recognition and synthesis through the shared speech interfaces. Record evidence separately for Zürich, Bernese and Standard German. — Acceptance evidence outstanding.
- [ ] S03 · Make feedback actionable: playback, what was understood, one concrete adjustment and an immediate retry. When a transcript is wrong, let learners correct it. — Acceptance evidence outstanding.
- [ ] S04 · Put reviewed audio into guided lessons. Provide replay, transcripts or glosses on demand, and a question about meaning before revealing the answer. — Acceptance evidence outstanding.
- [ ] S05 · Use existing channels and timed transcripts for short clip lessons. Preserve publisher, automatic, pasted and Standard German rendering provenance. — Acceptance evidence outstanding.
- [ ] S06 · Build reading and news comprehension around a source, a short passage, a task and a learner response. Distinguish retellings from the source. — Acceptance evidence outstanding.
- [ ] S07 · Create one culture lesson around a rights-cleared exchange with regional and register labels. Identify the two creators or clips mentioned in the workshop before adapting them. — Acceptance evidence outstanding.
- [ ] S08 · Evaluate a turn-taking voice conversation after short recorded practice works. Support interrupting, replaying and recovering from misunderstood audio. — Acceptance evidence outstanding.
- [ ] T01 · Verify the existing signed-in Stammtisch, tandem, tutor, group and challenge journeys separately from public page availability. — Social entry points present.
- [ ] T02 · Attach authored activities with distinct roles, objectives, stage and optional solo fallback. Support one or two practice languages and explicit switching. — Acceptance evidence outstanding.
- [ ] T03 · Make sharing explicit for invitations, drafts, progress, recordings and transcripts. Support sensible membership, block/report and moderation rules. — Acceptance evidence outstanding.
- [ ] T04 · Add async voice notes using shared capture and playback, with optional labelled transcription or translation. Define access, retention and deletion before storing audio. — Acceptance evidence outstanding.
- [ ] T05 · Evaluate private partner calls before public live rooms. Reuse membership, activity and languages. Treat media transport, reconnects, mute and moderation as separate work. — Acceptance evidence outstanding.
- [ ] A01 · Keep stable course, taught variety, interface locale, explanation language and bridge language as separate fields. Resolve the course server-side and carry it through the request. — Single-course foundation live.
- [ ] A02 · Make course identity authoritative for question IDs, source media and accepted-answer rules. Preserve legacy Zürich IDs. — Course boundary partly implemented.
- [ ] A03 · Extend synced progress uniqueness to course-scoped device records with an explicit rolling-deploy migration plan. Preserve deliberately global learner settings. — Acceptance evidence outstanding.
- [ ] A04 · Put taught forms, accepted alternatives, regional comparisons and feedback constraints in reviewed course material. Avoid hard-coded Zürich assumptions in shared scoring. — Acceptance evidence outstanding.
- [ ] A05 · Manage speech, orthography, script direction and entry progression as course capabilities. Add tokenisation or script UI when a course proves the need. — Acceptance evidence outstanding.
- [ ] A06 · Add a simple course selector only once multiple courses can be learned without contaminating progress. Keep one course active per lesson view. — Acceptance evidence outstanding.
- [ ] A07 · **Zürich depth** — Acceptance evidence outstanding.
- [ ] A08 · **Bernese recognition lesson** — Acceptance evidence outstanding.
- [ ] A09 · **Schweizer Hochdeutsch** — Acceptance evidence outstanding.
- [ ] A10 · **French and Italian** — Acceptance evidence outstanding.
- [ ] A11 · **Romansh** — Acceptance evidence outstanding.
- [ ] A12 · **Other languages** — Acceptance evidence outstanding.
- [ ] A13 · Pilot an optional [paired Zürich and Swiss Standard German path](https://github.com/bitbaum/heidi/blob/a22316ad/docs/product/heidi-product-requirements.md#learning-two-varieties-together) with independent goals, progress and resume. Planned.
- [ ] AI01 · Use a shared, explicitly authorised provider connection across apps. Keep Heidi’s existing local BYOK path available during migration. — Acceptance evidence outstanding.
- [ ] AI02 · Keep one learner-facing chat picker with an advanced view for enabled provider, model and payer. Explain why a managed fallback answered. — Acceptance evidence outstanding.
- [ ] AI03 · Separate automatic task intent from automatic model routing and speech model choices. Route vision and audio only through capable services. — Acceptance evidence outstanding.
- [ ] AI04 · Decide payer per request. Managed use charges Heidi; BYOK uses the learner’s authorised provider. Enforce entitlement and budgets on the server. — Acceptance evidence outstanding.
- [ ] AI05 · Extend existing metering to billable retries, images, transcription and synthesis as those services launch. Reserve worst-case cost and reconcile actual provider usage. — Acceptance evidence outstanding.
- [ ] AI06 · Sell a learning product with included managed usage and sensible fallback. Keep provider names contingent on actual access. Measure plan economics before changing caps or pricing. — Acceptance evidence outstanding.
- [ ] AI07 · Extend organisational entitlements to explicit course lists and usage controls. Keep access, consent and administrative visibility limited to what the pilot needs. — Acceptance evidence outstanding.
- [ ] X01 · Design the children’s experience separately with age-appropriate pedagogy, privacy, consent, safeguarding and isolation from adult social surfaces. — Acceptance evidence outstanding.
- [ ] X02 · Align Home, About, Method, Technology, Whitepaper, Roadmap and Organisations with the evidence above. Review remaining translations. Treat Plans, Privacy, Legal and Investors as separate claim owners. — Public copy in draft PR 512.
- [ ] X03 · Maintain a public OrangeCat explanation, a shareable repository PRD and a private transcript. Keep personal examples and unpublished operational evidence out of the public article. — PRD and private archive available.
- [ ] X04 · Use one forge verification queue for the exact committed candidate. Reuse a valid receipt only on the matching tree and runner. Validate serving commit and a user action after deploy. — Verification requested for PR 512.

### Learning games

Added 2026-12-09 to the [product plan](https://github.com/bitbaum/heidi/blob/eccefa18/docs/product/heidi-product-requirements.md#10-learn-and-play). The checklist now covers 61 requirements.

- [ ] G01 · Locate and replay the existing quiz, then connect a reviewed Zürich lesson to a relevant round.
- [ ] G02 · Pilot hosted, asynchronous and cooperative formats with solo practice.
  Implementation: the exchange conversation now opens the existing localised challenge creator. The learner chooses the subject and whether to share the generated link. Signed-in two-person browser acceptance remains open.
- [ ] G03 · Verify absolute scores, comparable opt-in rankings, ties and private play.
- [ ] G04 · Verify per-skill progress trends and delayed retention using comparable independent attempts.

### Resume this run

Codex pushed the correspondence implementation and regression through d4adcdba on PR 513. Check forge verification for PR 512 before requesting another run for that revision. Verify PR 513 on its current revision, exercise the appointment journey in the browser, and record the deployed revision and result here. Then exercise L05 and T02 with separate learner profiles and record each observable outcome. A08 requires sourced recordings and speaker review.
