# AI costs: what spends, who may spend it, and how much a sign-up costs

Every feature that calls a language model or a speech vendor goes through one of two gates, writes one row of usage, and reads its limits from one table. This page is for whoever builds the admin view of it.

## The money rule (owner, 2026-12-14)

> "Neither users nor Heidi as a company should lose money. There should be absolutely no charges that are unexpected." … "We don't subsidize usage, but we do set up the margins."

**Guests and free accounts run on free links only; a billed call is made only for somebody who pays, and only from what they paid.** Concretely:

| Who | Which models | Who pays | What stops overspending |
|---|---|---|---|
| Guest, free account | Free links only, best to worst by our rating of how cleanly each writes the course | Nobody | `chainFor("free")` keeps paid links out whatever the environment names (`lib/domain/model/never.test.ts`); the teaser ceiling below caps the day |
| Own key (any vendor `@bitbaum/ai-kit/byok` lists) | The model they chose on their key | The reader, to their vendor | Their own limit in dollars per 30 days (default 2), held before every call (`spend/own-key.ts`) |
| Heidi Plus / Max | The paid models the deployment names (`HEIDI_PASS_MODELS`, `HEIDI_MAX_MODELS`), then the free ones | Heidi, out of that person's payment | A franc cap per person: `MODEL_SHARE` (12 %) of what they paid per 30 days, under the tier's ceiling (`spend/cap.ts` `capFromPaid`, `lib/config/spend.ts`) |
| Invite days, an owner's code | Every Plus feature that costs nothing; free links | Nobody | Cap 0: nobody paid for a billed model |

**Two switches stand in front of every billed call**, the paid chat models and the server voice alike: `AI_PAID_DISABLED=0` (the fleet's kill switch, on when unset) and `HEIDI_AI_PAID_OK=1` (Heidi opts in). With either missing, a paid link is not in any chain (`pass-model.ts`, `usableChain`) and the server voice is never asked (`lib/voice/server-tts.ts`); the learner gets the free chain, and a line is read by the course's audio file or else the device's voice. Then Heidi's and the fleet's daily paid caps (`HEIDI_DAILY_PAID_CALLS`, `_INPUT_TOKENS`, `_OUTPUT_TOKENS`, `@bitbaum/ai-kit` `checkSpend`). On 2026-12-18 the live `/plans` marks the stronger model and the server voice «coming» (read that day): no paid route is configured there, and Heidi spends nothing on models (#555; `serverVoiceConfigured`, `lib/pay/plan-cards.ts`).

No vendor is banned; a model is in or out by what it costs and how it rates. Auto-routers (`openrouter/free`, `openrouter/auto`) stay out of every chain because nobody can rate a model picked per call. A paying tier without a database to count on is answered by the free links.

- **Rating order.** `lib/domain/model/measured.ts` `standing()`: measured models best to worst, then unmeasured ones, then those below the floor. Measurements live in the course pack (`lib/variety/packs/gsw-zh-measured.ts`), produced by `pnpm model:eval`.
- **What a person paid** comes from `lib/pay/revenue.ts`: Stripe invoices (`revenue_ledger`), one-time passes and redeemed gifts. A cap or meter that cannot be read refuses.

| Lever | Where | Effect |
|---|---|---|
| `MODEL_SHARE` (0.12) | `lib/config/spend.ts` | The most of each franc that may go to models |
| Tier ceilings | `lib/config/spend.ts` | The most any one person can cost, whatever they pay |
| Which paid models | `HEIDI_PASS_MODELS`, `HEIDI_MAX_MODELS` | What Plus and Max answer with |
| Their prices | `HEIDI_METER_USD_PER_M` | What the meter charges per token for a model the kit has no price for |
| Dollar rate | `HEIDI_USD_CHF` | Unset counts a dollar as a franc: safe, not exact |

Known gaps: the meter prices tokens at list price (an unpriced model at the dearest listed price, never too low) rather than the vendor's reported cost; fees and VAT are not taken off revenue in the margin view; the meter, revenue reader and margin report are app code that belongs in `@bitbaum/ai-kit` and `@bitbaum/paykit`.

## The one table: `lib/config/ai-allowances.ts`

`allowanceTable(env)` returns feature × audience → `{ count, per, francCapMicro }`, read live from the environment. Every number can change without a code change.

| Audience | What they get | Where it is set |
|---|---|---|
| guest (no account) | a teaser, **for the life of the `heidi_guest` cookie**: chat 2 and one role play to its end (at most 11 answers, `SCENE_TURNS`), speaking check 2, written-for-you text 1, server dictation 3, weekly review 1; nothing else | `HEIDI_GUEST_TURNS` (chat), `HEIDI_GUEST_SPEAKING`, `HEIDI_GUEST_READING`, `HEIDI_GUEST_DICTATION`, `HEIDI_GUEST_COACH`, … (0 switches a feature off for guests) |
| free account | 100 questions a day (chat and speaking checks and written texts together), 10 dictation clips a day, a review every 30 days; on the free model route (our own example lines are answered once and kept for a day, `lib/domain/chat/starter-answers.ts`), which bills Heidi nothing | `HEIDI_CAP_FREE_DAILY`, `HEIDI_CAP_FREE_DICTATION_DAILY` (`lib/config/caps.ts`) |
| Plus | 3× free a day, 1200 s server voice and 900 dictation clips per 30-day block, and a franc cap of 12 % of what they paid per 30 days, at most CHF 1.80 (CHF 1.08 at the default CHF 9 a month) | `HEIDI_CAP_PASS_*`, `lib/config/spend.ts` |
| Max | 3× Plus, franc cap 12 % of what they paid, at most CHF 2.95 (CHF 1.80 at the default CHF 15 a month) | `HEIDI_CAP_MAX_*`, `lib/config/spend.ts` |
| organisation member | their own tier's numbers, and every billed call also fits the organisation's cap | `organisations.monthly_cap_micro` |
| own key | no count from Heidi; their own dollar limit per 30 days | set by the reader (`spend/own-key.ts`) |

Practice, lessons, games, the course's pre-rendered audio files (`public/audio/<course>/`, rendered once with an open voice by `scripts/media/build-audio.ts`, `lib/voice/audio-files.ts`), the device's voice and on-device speech measurement cost nothing and are never counted.

## The money policy (the owner's screen)

`/manage/money/policy` (admins; `AiMoney` from `@bitbaum/adminkit`) sets two things, stored as `AI_MONEY_POLICY` with the payment settings and read by `lib/domain/spend/policy.ts`:

- **the share kept of every payment** (default 88 %). The rest is what models may cost for the person who paid; the CHF 1.80 and CHF 2.95 ceilings above move with it. It cannot go below the package's floor, so a paying person never costs more than they paid.
- **the loss budget** (default 0): the most that free accounts may cost together in 30 days, the most for one of them, and the last day it runs. While it is 0, over, or unreadable, no free account reaches a billed model. With one, a free account walks the Plus route until its own share or the whole budget is used, then the free route again. Guests never draw on it. The ledger rows carry tier `free`, and the global cap still holds above it.

The fleet's rule behind it is in `bitbaum/fleet` `AGENTS.md`, "Money".

## The teaser ceiling (no funding: cap total exposure)

`HEIDI_TEASER_DAILY_CEILING_CHF` (default **1**; `off` or empty: none; `0`: every teaser paused) is the most guests and free accounts together may cost in one UTC day. Once reached, their AI features answer `429` with `x-heidi-limit: paused` and the screens say "Heidi's free answers are resting until tomorrow; practice, lessons and games work as usual". Paying people and own keys are never paused.

`HEIDI_TEASER_CEILING_BASIS` chooses what counts:

- `billed` (default): what Heidi is really billed. Free links count 0; a dictation clip counts `HEIDI_DICTATION_CHF_PER_CLIP`. While the free side runs on free tiers, the ceiling only bites if the owner prices clips.
- `list`: the vendors' list price of the same calls, as if the free tiers billed. The cautious setting for a deployment whose free keys have billing switched on. Free models missing from the price list count at the dearest listed price, so set `HEIDI_METER_USD_PER_M` for them (e.g. `openai/gpt-oss-120b=0.15/0.6`) to make this honest.

## The record: `ai_usage` (migration 0078)

One row per **UTC day × actor × feature × tier**, added to on every use (`lib/domain/spend/usage.ts`).

| Column | Meaning |
|---|---|
| `day` | UTC day |
| `actor_kind`, `actor_id` | `account` + the account id, `guest` + the random cookie id, or `system` + `reading-batch` |
| `feature` | `chat`, `speaking`, `reading`, `dictation`, `coach`, `voice`, `writing`, `tone`, `table`, `video`, `retell` |
| `tier` | `guest`, `free`, `plus`, `max`, `own-key`, `system`. **Teaser = `guest` + `free`.** |
| `uses` | uses that brought something (a failed one is not counted, so a guest keeps it) |
| `calls`, `input_tokens`, `output_tokens` | model calls and the tokens the vendor reported |
| `units` | dictation clips, or voice seconds |
| `billed_micro` | millionths of a franc Heidi was really billed |
| `list_micro` | millionths of a franc at list price |

No text, no model name, no address. Account rows are deleted with the account (`eraseActorData`); the guest id is never linked to an account. Nothing sweeps old rows yet: one row per active visitor and feature a day.

`spend_ledger` stays the enforcement ledger for paying people (hold, then settle); `ai_usage` is the analytics copy for everybody.

## The CAC functions: `lib/domain/spend/cac.ts`

All take a `Run` (`lib/db/run.ts`) and a range of whole UTC days, `{ from: "2026-12-01", to: "2027-01-01" }` (from included, to not). Amounts come as `{ billedMicro, listMicro }`; per-head figures as `{ count, total, each }`, with `each: null` when `count` is 0.

- `teaserCostPerSignup(run, range)`: the teasers' cost in the range over the accounts made in it (`users.created_at`).
- `costPerPayingUser(run, range)` → `{ teaserPerNewPayer, servedPerPayer }`: the teasers' cost over people whose **first** payment (`revenue_ledger`) fell in the range; and what paying people's own billed calls cost Heidi (`spend_ledger`, payer `heidi`, not released) over everybody who paid in the range.
- `costByFeature(run, range)` → rows `{ feature, tier, actors, uses, calls, units, billedMicro, listMicro }`, dearest first.
- `teaserCost(run, range)`: the teasers' total alone.

## What the admin portal should show

1. **Today**: teaser spend against the ceiling (both bases), and whether teasers are paused now (`ceilingReached()` in `spend/teaser.ts`).
2. **CAC panel** for a chosen month: teaser cost per sign-up, teaser cost per new paying person, served cost per paying person, each in billed and list francs, with the counts underneath.
3. **By feature**: the `costByFeature` table, so the owner sees which teaser is the expensive one.
4. **Allowances**: `allowanceTable()` read-only, with the environment variable name next to each number, and the ceiling and its basis.

Divide micro amounts by 1,000,000 for francs. Do not show franc amounts to learners anywhere.

## Every path that spends, and its gate

| Path | Vendor | Gate | Recorded |
|---|---|---|---|
| `/api/chat`, `/api/conversations/[id]/messages` | free chain (Groq, OpenRouter free); Plus/Max may put a billed model first | guest 2 (`chat/guest.ts`), daily count, ceiling, franc meter | `metered` |
| `/api/speaking/take` («Check it», meaning check) | same chain | guest 2, daily count, ceiling, franc meter | yes |
| `/api/reading/write` | same chain | guest 1, daily count, ceiling, franc meter | yes |
| `/api/coach` | free chain or own key | guest 1, a review per 7/30 days, ceiling | yes |
| `/api/paths/draft` (a path from what a learner needs) | free chain or own key | guest 2, 10 a day per caller, ceiling; past any of them the rules draft it without a model | yes |
| `/api/transcribe`, `/api/speaking/transcribe`, exchange voice notes | Groq Whisper | guest 3, free 10/day, plan per block, franc meter at the clip price, ceiling | yes (`dictation-cap.ts`) |
| `/api/videos/[id]/questions`, podcast openings | free chain, Groq Whisper | signed in, per-person rate, ceiling | yes |
| `/api/speak` (server voice, only for a line with no course audio file) | Google's paid voice | the two paid switches above, plans only, seconds per block, franc meter at the minute price | yes (`voice-cap.ts`) |
| Stammtisch writing help, tone gate, table | free chain (Groq) | per-day taps, franc meter | yes (`meteredOn`, `metered`) |
| `/api/example` | the reader's own key only | — | not Heidi's cost |
| `/api/cron/reading` | free chain, once a day | daily batch size | as `system` |

**How a path asks.** The first row, the chat turn, streams and walks the chain itself (`lib/domain/chat/respond.ts`). Every other row that asks a text model goes through one door, `askModel` (`lib/domain/model/ask.ts`, `ask()` of `@bitbaum/ai-kit`), and says what it is for and whether a person is waiting. Two say that nobody is: `/api/cron/reading` and `/api/example`. While every free model is at its limit such a call asks nobody and ends as `deferred`; the retelling run then stops for the day, as it does on a refusal. The owner's tools (figures, forms, the sales pages, the model test) go through the same door, on the free chain, as calls somebody waits for. Door and chat turn keep one memory of which model is at its limit (`lib/domain/model/turn-memory.ts`), so neither asks a model the other was just refused by.

## How many people the free models carry (estimate, 2026-12-24)

The free side has two pools: three Groq models and OpenRouter's `:free` models. Nothing here was measured under load; it is arithmetic from the vendors' pages and the size of our own requests.

| | Groq, per model | OpenRouter `:free`, all together |
|---|---|---|
| Requests a minute | 10 | 20 |
| Requests a day | 100 | 50 (1000 once an account has bought 10 credits) |
| Tokens a minute | 8,000 | not stated |
| Tokens a day | 200,000 | not stated |

Sources, opened 2026-12-24: [Groq rate limits](https://console.groq.com/docs/rate-limits) (per organisation; the page has a free and a paid tab and it was not clear which one the table showed), [OpenRouter limits](https://openrouter.ai/docs/api-reference/limits). **Unsure:** on 2026-09-13 our own Groq key reported 1,000 requests a day per model, ten times the page. Read the account's own limits page before relying on either.

One role play is 8 requests (first line, six turns, feedback) and roughly 6,000 tokens: 300 to 700 tokens go in per request (measured from the request itself), the answers are estimated.

- **A day, if the page is right:** 3 × 100 + 50 = 350 answers, about 40 role plays.
- **A day, if the old reading still holds:** the tokens run out first, at about 100 role plays.
- **At the same moment:** about ten people in a role play, at two lines a minute each. The three Groq models allow 30 requests a minute, and each request holds up to about 1,100 tokens of the minute's 8,000.

The Groq key is shared with the other products on the server, so Heidi gets less than this. One free account may ask 100 questions a day, which is up to a third of the smaller figure. When the pool is empty people are told that the free answers are taken; practice, situations and checks do not use a model and go on.
