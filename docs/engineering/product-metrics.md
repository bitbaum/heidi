# Product metrics: who is active, how far visitors get, which model answered

Three tables (migration 0079) hold the product data the admin metrics read. Each one is written in one place on the server, never fails or slows the request that writes it, and holds nothing the question does not need. This page is for whoever builds the admin view on them. The code is in `lib/domain/metrics/`. The admin reads them in `lib/domain/owner/product-metrics.ts` (the funnel, `/manage/money/funnel`; the fallback rate, `/manage/money/ai`) and `lib/domain/owner/metrics-source.ts` (activity on the metrics board). Two alarms read them for admins in the Inbox (`lib/domain/owner/product-alarms.ts`, raised by `operator/provide.ts`): a funnel step whose share of the step before fell sharply, and a rising share of model calls the first model did not serve, each the last 7 days against the 7 before, with volume floors. Their thresholds are a first judgment, named in that file, to be tuned on real weeks.

Before these existed, the admin numbers (`lib/domain/owner/metrics-source.ts`) counted a sign-up as a person's first saved chat message and activity only from `conversation_messages`. A learner who signed up and only practised was invisible, the funnel was not recorded, and nothing said which model had answered.

## `activity_days`: who was active, and where

| Column | Meaning |
|---|---|
| `day` | UTC day (`date`) |
| `actor_id` | the account's actor id (the id every Heidi row uses) |
| `surface` | `practice`, `reading`, `speaking`, `chat`, `play`, `stammtisch` |
| `course` | the course the action was in (the first one of that day, surface and person) |

Primary key `(day, actor_id, surface)`, index on `actor_id`. One row per signed-in person, day and surface, however often they come back (`insert … on conflict do nothing`).

**Where it is written** (`noteActivity`, never awaited):

| Surface | Route | When |
|---|---|---|
| `practice` | `PUT /api/progress` | the synced answer record (`stats`) holds an answer given today. Every page load sends the whole record, so a page view alone is not practice (`answeredToday`). This covers every answer a signed-in learner gives on the device: practice rounds, situation runs, lessons, the questions after a reading text and the warm-up all write `stats` (`lib/browser/record-answer.ts`), so they all land here as `practice`; the record does not say which screen an answer came from. |
| `chat` | `POST /api/chat` (signed in), `POST /api/conversations/[id]/messages` | a turn is let through the limits / a message is stored |
| `speaking` | `POST /api/speaking/take` | a take is sent to be judged |
| `reading` | `POST /api/reading/write` | a text written on request is let through the limits |
| `play` | `POST /api/play/challenges`, `POST /api/play/challenges/[id]`, `POST /api/play/rooms` | a challenge is made or played, a room is opened, by a signed-in person |
| `stammtisch` | `POST /api/stammtisch/tables/[id]/say`, `POST /api/stammtisch/exchange/conversations/[id]` | a line is said at a table / a message is sent in an exchange |

**What it answers**

- DAU / WAU / MAU across all surfaces: `select count(distinct actor_id) from activity_days where day > current_date - 7`.
- Which surfaces bring people back: the same, grouped by `surface`.
- Activation: of the accounts created in a week (`users.created_at`), how many have an `activity_days` row on a later day.
- True sign-ups: count `users` by `created_at`, not by a first chat message.

**What it does not record**: guests (no row at all), what was done, when in the day, for how long, or how much. Reading a published text without answering its questions, and the listening page (links to outside media), never reach the server, so they have no surface. The `reading` surface is only a text written on request. Only one course per day, surface and person is kept.

**Kept** 400 days (a year and a month, so a month compares with the same month a year before); the first write of each UTC day in a process deletes older rows. Deleted with the account (`lib/domain/account/erase.ts`). On the privacy page as `activityDays`.

## `funnel_counts`: how far visitors get

| Column | Meaning |
|---|---|
| `day` | UTC day |
| `step` | one of the closed list below |
| `course` | plain text, the course of the request (payment steps: the course the checkout sells, `ACTIVE_COURSE`) |
| `audience` | plain text: `guest` (not signed in) or the account's tier `free`, `plus`, `max`. For `checkout_start` and `paid` it is the pass being bought (`plus`, `max`), so checkouts and payments of one pass divide |
| `count` | how many times the step was reached |

Primary key `(day, step, course, audience)`. No identity of any kind: no account, no visitor id, no address, no time of day.

| Step | Written by | When |
|---|---|---|
| `warmup_start` | browser | a warm-up run begins (the session screen, or «again») |
| `warmup_finish` | browser | the warm-up's last line is answered |
| `signup_view` | browser | a sign-up form is shown: the sign-up page, or the join section of the plans page |
| `signup_done` | server, accountkit's `onAccountCreated` (`lib/auth/index.ts` → `metrics/sign-up.ts`) | an account is created. The hook also fires when a person adds a password or provider later; only a person with no stored method yet, created in this same request (within 5 s), counts. Audience `guest` |
| `first_round` | browser | the first practice round finished in this tab session (`use-sitting.ts`, beside `sit:end`) |
| `plans_view` | browser | the plans page is shown |
| `checkout_start` | server, `countPlans` in `/api/pay/subscribe`, `/api/pay/checkout`, `/api/pay/gift` | a checkout is opened at the provider |
| `paid` | server, `countPlans` in `lib/pay/service.ts` `settle` and `lib/pay/plus.ts` | a payment is granted. Only on `granted` / a claimed checkout, so a webhook delivered twice counts once (the existing settle-once claim) |

Browser steps go through `POST /api/funnel` (`{ step }`; only the five browser steps are accepted; rate limited per address, `funnel` in `lib/domain/limits.ts`; always `204`). The browser sends each step at most once per tab session (`lib/browser/funnel.ts`, `sessionStorage` key `heidi.funnel.v1`), with `sendBeacon`, else `fetch` with `keepalive`. The server reads the course from the request and the audience from the session.

**What it answers**: conversion per step, per course and audience, per day or week (`sum(count)` of one step over another). Checkout-to-paid per pass.

**What it does not record**: whose step it was, so no path of one person, no cohort, and no time from one step to the next. A visitor who reloads or opens a second tab can be counted again (sessions are per tab). A browser that blocks `sessionStorage` sends once per page. **One store, not two.** The plans page's steps used to be anonymous totals in `usage_counts` (`go:plans:view`, `go:plans:signup`, `go:plans:checkout`, `go:plans:paid`, `lib/domain/usage/keys.ts`). Nothing read them, and a key there cannot carry a course or an audience, so they moved here (`plans_view`, `signup_view`, `checkout_start`, `paid`) and the `go:plans:*` keys are now refused. Rows written under them before this change stay in `usage_counts`, unread. The home page and organisation path (`go:home:*`, `go:org:*`, …) stay in `usage_counts`, read by `/manage` (`Path` in `app/[locale]/manage/parts.tsx`).

## `ai_model_days`: which model answered, and how often it was a fallback

| Column | Meaning |
|---|---|
| `day` | UTC day |
| `feature` | the recorded use's feature (`chat`, `speaking`, `reading`, `table`, `tone`, …); `other` or ai-kit's own tag for a call outside any recorded use |
| `tier` | the tier of the use (`guest`, `free`, `plus`, `max`, `own-key`, `system`), `unknown` when nobody is known |
| `model` | the model id of the link that served |
| `calls` | calls this model served |
| `served_first` | of those, served as the first link of the chain the call started with |
| `fell_back` | of those, served after a link before it failed or was refused |

Primary key `(day, feature, tier, model)`. Always `calls = served_first + fell_back` (tested).

**Where it is written**: one place, the listener on every model call in `lib/domain/spend/usage.ts`. ai-kit reports each link it tries in order (`failed`, `refused`, then `served`); a served call after a failed or refused link of the same walk is a fallback (`walkStep`). Every `recordingUsage` scope (the franc meter's `metered()` opens one too) keeps its own tally and writes it when the use ends, so every learner-facing feature is covered. A call made outside any use (owner tools) is written at once under ai-kit's feature tag.

**What it answers**: fallback rate per feature and tier (`sum(fell_back) / sum(calls)`), which model actually serves each feature, and how that moves after a chain change.

**What it does not record**: who made the call, any text, tokens or price (those are in `ai_usage`), latency. A link skipped without a report (no key on this deployment, a vendor already condemned earlier in the same walk) is not counted as a fallback. Two calls running at the same time inside one use, or two loose calls, can blur which of them fell back.

A model id is not personal data, so the table is nobody's: nothing is erased with an account and it is not on the privacy page.
