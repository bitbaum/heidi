# AI costs: what spends, who may spend it, and how much a sign-up costs

Every feature that calls a language model or a speech vendor goes through one of two gates, writes one row of usage, and reads its limits from one table. This page is for whoever builds the admin view of it.

## The one table: `lib/config/ai-allowances.ts`

`allowanceTable(env)` returns feature × audience → `{ count, per, francCapMicro }`, read live from the environment. Every number can change without a code change.

| Audience | What they get | Where it is set |
|---|---|---|
| guest (no account) | a teaser, **for the life of the `heidi_guest` cookie**: chat 2, speaking check 2, written-for-you text 1, server dictation 3, weekly review 1; nothing else | `HEIDI_GUEST_TURNS` (chat), `HEIDI_GUEST_SPEAKING`, `HEIDI_GUEST_READING`, `HEIDI_GUEST_DICTATION`, `HEIDI_GUEST_COACH`, … (0 switches a feature off for guests) |
| free account | 100 questions a day (chat and speaking checks and written texts together), 10 dictation clips a day, a review every 30 days; on the free model route, which bills Heidi nothing | `HEIDI_CAP_FREE_DAILY`, `HEIDI_CAP_FREE_DICTATION_DAILY` (`lib/config/caps.ts`) |
| Plus | 3× free a day, 1200 s server voice and 200 clips per 30-day block, and a franc cap of CHF 1.80 per 30 days (or 12 % of what they paid, if less) | `HEIDI_CAP_PASS_*`, `lib/config/spend.ts` |
| Max | 3× Plus, franc cap CHF 2.95 | `HEIDI_CAP_MAX_*`, `lib/config/spend.ts` |
| organisation member | their own tier's numbers, and every billed call also fits the organisation's cap | `organisations.monthly_cap_micro` |
| own key | no count from Heidi; their own dollar limit per 30 days | set by the reader (`spend/own-key.ts`) |

Practice, lessons, games, the browser's voice and on-device speech measurement cost nothing and are never counted.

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
| `/api/transcribe`, `/api/speaking/transcribe`, exchange voice notes | Groq Whisper | guest 3, free 10/day, plan per block, franc meter at the clip price, ceiling | yes (`dictation-cap.ts`) |
| `/api/videos/[id]/questions`, podcast openings | free chain, Groq Whisper | signed in, per-person rate, ceiling | yes |
| `/api/speak` (server voice) | Google TTS | plans only, seconds per block, franc meter at the minute price | yes (`voice-cap.ts`) |
| Stammtisch writing help, tone gate, table | free chain (Groq) | per-day taps, franc meter | yes (`meteredOn`, `metered`) |
| `/api/example` | the reader's own key only | — | not Heidi's cost |
| `/api/cron/reading` | free chain, once a day | daily batch size | as `system` |
