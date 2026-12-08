Last verified: 2026-12-08

# Everyday Ask Heidi — implementation checkpoint

## Objective and scope

Help people finish everyday communication: understand a received message,
translate the actual text, and write a complete reply with their decision and
all requested details. Choose the task automatically; keep Translate as an
explicit override and preserve conversation practice. Stronger models must be
available through a connected provider later, but useful behavior is required
on the free chain too.

The wider connected-AI queue and identity/security decisions are in Loki's
`feat/connected-ai` branch, `docs/handoffs/2026-12-08-connected-ai.md`.
Heidi is the active application. Do not start unrelated Loki/Solon redesigns.

## Audit and desired answers

On 2026-12-08 the saved chat audit covered 38 conversations and 231 messages.
Private conversation bodies are deliberately omitted from this checkpoint.
Signed-out device-only conversations were not available server-side.

| Observed failure | Expected behavior and implementation |
| --- | --- |
| An email revision loses the person's projects, link and rationale | Preserve original source plus recent instructions beyond the short model window; return the whole updated draft |
| A generic reply invents permission | Ask what the person wants to say, without a model call; supplied consent is then honored |
| Sender and recipient are reversed | Extract names from the actual greeting/signature, reverse roles only when replying, omit unknown names |
| A pasted email is treated as the sender's instruction | Mark received content separately; explain the requested action/decision without drafting agreement |
| “Just translate” becomes translated instructions | Separate command from source/target; after a draft use the draft, and “what I wrote” uses the person's source |
| Written correspondence gets a short dialect coaching response | Compact task-specific prompt, complete written-standard drafts, appropriate explanation language |
| A new question inherits an old email | Bound drafting context to its source and reset on a fresh question or compose request |

The baseline saved replies were mostly attributed to Groq and Google; none of
the audited assistant rows were attributed to Anthropic/xAI. This does not prove
those providers were never called in evaluations or another surface. The owner's
provider-console usage is evidence of key use, not evidence of this chat route.

## Implemented, not deployed

Worktree `/home/g/dev/heidi-wt/everyday-chat`, branch `feat/everyday-chat`.
Core task logic is in `lib/domain/chat/everyday.ts`, consumed by `respond.ts`.
Answer task metadata is validated by `answer.ts`, transported by the chat's
`transports.ts`, and bounded/validated by the stateless API history reader.
Auto labels and explanations cover all seven existing locales. Chat UI stays
in ChatKit; no local composer or model picker was forked.

## Verification evidence and limits

- Task boundaries: 52 focused tests passed, then 12 final task/source regressions passed.
  Draft-command recognition includes non-ASCII word boundaries. See `/tmp/heidi-everyday-task-boundaries.log`
  and `/tmp/heidi-everyday-regressions.log`.
- Earlier route/history boundaries: 37 tests passed. Old tests requiring dialect
  for every explanation were updated to test dialect practice and learner-language
  explanations separately. The first final typecheck caught a narrowed test
  comparison; corrected before restarting the complete gate.
- First complete gate: `/tmp/heidi-everyday-verify-final.log` finished with
  3943/3946 passing. Three failures were source-boundary/variety-ownership
  checks: update the common prompt boundary and move correspondence wording
  into the active variety pack, without raising baselines. All 43 affected
  checks then passed (`/tmp/heidi-everyday-final-gate-fixes.log`). The broad
  chat/API/variety suite also passed 669 tests. Final lint and types passed.
  A fresh exact committed-tree receipt remains required before opening the PR.
- Synthetic browser journey: received email → generic reply request → user
  decision/project/link/future signed form. All three requests returned 200;
  the generic request used `model: clarification`. Final draft preserved the
  supplied details and roles; no horizontal overflow at 390px. Evidence
  `/tmp/heidi-everyday-browser.log`, `/tmp/heidi-everyday-email-390.png`.
  The received-email turn initially drafted instead of explaining; its prompt
  and context label were then corrected, with a regression test. The final
  browser check returned the explanation and decision question, no draft, HTTP
  200 and no overflow: `/tmp/heidi-everyday-received-browser-final.log` and
  `/tmp/heidi-everyday-received-390.png`.
- Synthetic weak-model check preserved requested details, but wording remained
  imperfect; this is limited evidence, not a quality guarantee for every model.
- Initial four-theme/size design audit had no contrast/overflow errors but found
  existing ChatKit mode/textarea targets below 44px. Upstream fix is in ChatKit
  `feat/connected-ai`, proposed 0.51.0; not released or adopted here yet.
- Speaking audit: audio flows and the bridge transcribes. Instrumented decoded
  lengths proved that the nominal short takes lasted 3.18/3.36 seconds, over
  the shared 3-second threshold. The reported failure therefore did not prove
  a guard defect. The audit now measures decoded length and reports an
  inconclusive short case instead of a false failure when overloaded. Evidence:
  `/tmp/heidi-speaking-actual-duration.log`. The corrected audit's actual
  long/short bridge lengths were 6.18/1.8 seconds: long uploaded, short stayed
  on device. `/tmp/heidi-everyday-speaking-measured.log` reports both guards OK.
  An independent 600ms take also stayed on device (`/tmp/heidi-short-mic-check.log`).
  A separate known synthesized English sentence went through Chrome's real
  getUserMedia/MediaRecorder fixture and the actual transcription endpoint
  into the composer (HTTP 200). It contained “send the form tomorrow” but
  repeated the sentence start because the fixture loops. No chat was sent.
  This proves the pipeline, not human/dialect speech accuracy. Evidence:
  `/tmp/heidi-spoken-sentence-check-final.log` and
  `/tmp/heidi-spoken-sentence-390.png`.
- Local server has no DB: session endpoint 503 is expected in this isolated
  signed-out test, not evidence about deployed account health. No personal
  transcript was sent to a new model evaluation; only synthetic messages.

## Remaining acceptance

1. Complete current gate, fix actual failures, rerun only affected checks while
   editing and the mandatory gate once the source is frozen.
2. Final received-email explanation and microphone timing checks are exercised
   locally. Keep the distinction between audio pipeline evidence and human
   speech accuracy. A headerless received letter now offers the existing Reply
   action too; focused response/action tests passed (16), log
   `/tmp/heidi-everyday-actions.log`. Run final typecheck/lint for source edited
   after the first phases of the long full gate.
3. Commit/push green scope, open non-draft PR, let `forge/verify` merge it.
   Verify serving commit, health and changed chat journey after deploy.
4. Central connection host/consent and shared package releases remain separate
   work in the wider queue. Existing OrangeCat login does not yet give Heidi
   access to Loki's stored keys. Do not imply otherwise.
5. Preserve current prices/tiers. No pricing/subscription restriction decision
   is authorized by the request to build the plumbing.

## Verification workflow correction

On 2026-12-08, fetching forge-ops revealed a newer `record-verify.sh` workflow
than its local checkout contained. Current `origin/main:README.md` requires
committed-tree receipts and the machine's fair verification queue; use this for
subsequent verification, not additional parallel bare full suites. The two
complete checks already in progress were started before discovering this
change. Do not fabricate a receipt from partial logs or an evolving tree.

## Shared groundwork status (verified 2026-12-08 via GitHub REST and local logs)

- ai-kit PR https://github.com/bitbaum/ai-kit/pull/121 merged through Forge;
  tag v1.38.0 names merged commit 92bfc8e. The verified release artifact is
  prepared. GitHub rejected the official Publish dispatch with HTTP 403;
  no local publication exception has been approved. No consumer adoption.
- ChatKit PR https://github.com/bitbaum/chatkit/pull/120 merged through Forge
  after the complete gate and exact committed-tree record-verify passed.
  It preserves published 0.50 APIs, adds reviewed connections/usage controls,
  includes source in future artifacts, and fixes 44px mode/input targets.
  It is not released or adopted in Heidi yet. Its record log is
  `/tmp/chatkit-connected-record-verify.log`.
- These are contracts/components only. Authenticated vault hosting, durable
  transactional reservations, OAuth consent, app integration and cross-app
  dashboard remain in the wider queue. Existing keys/permissions are unchanged.
