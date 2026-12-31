# Payments: passes, Heidi Plus and the franc meter

## Where it stands (2026-12-18)

- **Sales are off.** The live `/plans` shows «Bald verfügbar – benachrichtigt werden» on every paid card (read 2026-12-18): no price is on sale, and the notify button stores addresses in `pass_interest`. Pass codes and organisations' codes work; they need no sale.
- **A dry run of the whole buyer path** ran on 2026-12-17 against a local Stripe stub (sales on, a fake test key, signed webhooks) and fixed four defects before launch (#555): the one-time pass and the gift now read the owner's stored settings over the environment (`payEnv`, `lib/pay/settings.ts`) as `/plans` does; a subscriber cannot buy a pass on top of a subscription (409 `overlap`); a subscriber is told which tier they bought; the owner's checklist reads the master switch (`lib/pay/pass-rail.test.ts`, `lib/pay/standing-line.test.ts`).
- **Left for the owner**, in this order: the Stripe steps under "Paying in francs" below (account, payment methods, `STRIPE_SECRET_KEY`, the webhook and `STRIPE_WEBHOOK_SECRET`), the prices, then «Verkauf» on (`HEIDI_SALES_ENABLED=1` or the switch in the owner's payment settings). `/owner/payments` lists which of these are set. The paid model and the server voice stay «coming» on `/plans` until the paid switches are set (`docs/engineering/ai-costs.md`, "The money rule").

## Heidi Plus and Max on OrangeCat (2026-12-26)

The first way the two plans can be paid for, and the one that needs no Stripe
account. While Stripe is not set up (`subscriptionOffer().payable` is false),
the buttons on `/plans` use it; once Stripe is, they sell subscriptions.

1. The review step calls `POST /api/pay/orangecat`. It writes an order
   (`pay_checkouts`, provider `orangecat-plan`) for the signed-in person and
   answers with `https://orangecat.ch/heidi-pass/<plan>?order=<id>`.
2. The buyer pays there: Lightning, TWINT, whatever the selling account takes.
3. OrangeCat posts a signed receipt to `/api/pay/orangecat/receipt`, again
   and again until it is answered 200. `lib/pay/orangecat-receipt.ts` checks
   it against OrangeCat's published keys (`/oauth/jwks.json`): no shared
   secret, nothing to set in the environment.
4. `settleReceipt` (`lib/pay/orangecat-plans.ts`) starts the plan once per
   payment, marks the order paid and writes the amount to `revenue_ledger`,
   which the AI allowance is read from. `/pass/checkout/<id>` shows it.

**The prices are Heidi's.** OrangeCat reads them from
`GET /api/pay/orangecat/plans`, so a price changed in «Zahlungen» is charged
there a minute later.

**Days, not subscriptions.** A month is 30 days, a year 365. Buying the same
plan again adds the days. Plus and Max together become the higher one, the
other's days counted at what they are worth.

**Before sales open** (`HEIDI_SALES_ENABLED`), only the owner can buy.

**Seeing it:** Money → «Käufe» (`/manage/money/purchases`) lists every payment
with what that person holds now, and the orders nobody has paid. A payment here
is one-time revenue: it is never in MRR (`lib/domain/owner/metrics-source.ts`).

**Giving money back:** the owner sends it from their own wallet or TWINT, then
presses the button on the purchase in «Käufe». `refundPlan`
(`lib/pay/orangecat-refund.ts`) works out what the person holds as if that
purchase had never been made, keeps time from codes and gifts, and takes the
amount out of revenue and the AI allowance. The whole amount only; the order on
OrangeCat is not changed. A Stripe payment is refunded at Stripe.

**If a paid plan does not start:** OrangeCat keeps trying (every hour at the
end) and tells the seller after five tries; its table `plan_deliveries` says
why. A 404 there means the order is not in `pay_checkouts`.

## Passes: Bitcoin to Heidi's OrangeCat account

A pass is one payment for a fixed number of days: 30 or 365. Bitcoin has no
recurring charge, so nothing renews by itself; paying again before a pass runs
out adds the days to the end. A pass changes three things, all per person and
all counted on the server (see "Usage caps" below): the daily chat count, the
server voice (Gemini) and the dictation allowance (Groq). And a pass holder's
chat takes its own route, which is the free chain until the deployment points
it elsewhere (see "The model a pass buys").

A pass starts in one of two ways: a Bitcoin invoice paid here, or a code the
owner issued (see "Pass codes" below). The first needs the master switch on and a price; the
second needs only a database and accounts. **Organisations stay on manual
codes**: there is no checkout and no price for an organisation.

The money goes from the learner's wallet to the wallet behind Heidi's OrangeCat
entity. Heidi never holds it and stores no wallet address.

## What is in the package and what is here

`@bitbaum/paykit` owns everything that moves or checks money: the provider
interface, the OrangeCat provider (invoice, status, webhook signature), the
entitlement arithmetic and `applySettlement`, which grants once per payment.

This app owns configuration, storage and words:

| Where | What |
| --- | --- |
| `lib/config/payments.ts` | which passes exist, their prices and the payee, all from the environment |
| `lib/pay/store.ts` | `pay_checkouts` and `entitlements` on Postgres (`drizzle/0014_passes.sql`) |
| `lib/pay/service.ts` | joins the package to the config and the database |
| `app/api/pay/checkout` | `POST {plan}` creates an invoice; `GET /<id>` reads its state and settles when paid |
| `app/api/pay/webhook` | receives OrangeCat's `payment.settled` |
| `app/[locale]/pass` | the field that takes a pass code; when a price is set, the passes and the link to OrangeCat; while selling is off, one line that says so; `/pass/checkout/<id>` shows the invoice |
| `lib/pay/codes.ts` | pass codes: making one, keeping its hash, granting it once (`drizzle/0020_pass_codes.sql`) |
| `app/api/pay/redeem` | `POST {code}` redeems a code for the signed-in person |
| `app/api/owner/pass-codes` | owner only: `GET` what was issued and how much is used, `POST {count, days, label}` issues codes |
| `app/[locale]/owner/pass-codes` | the owner's form for the same, since a phone cannot send a POST from its address bar |
| `lib/domain/model/pass-model.ts` | the model a pass buys, as one paid row in front of the free chain |
| `lib/config/sales.ts` | the master switch `HEIDI_SALES_ENABLED`, off by default |
| `lib/config/caps.ts`, `lib/domain/usage-meter.ts` | the usage caps and what a person has used of a pass block (`drizzle/0031_usage_meter.sql`) |
| `lib/domain/dictation-cap.ts`, `lib/voice/voice-cap.ts` | the gates in front of Whisper and the Gemini voice |
| `app/api/pay/webhook/stripe` | Stripe's `checkout.session.completed`, on its own path and secret |
| `lib/pay/readiness.ts`, `app/[locale]/owner/payments` | the owner's checklist: each rail, the master switch, the caps, what is set, what is missing |

## How a payment runs

1. A signed-in learner presses a pass's button on `/plans`. Heidi asks
   OrangeCat for an invoice paying the configured entity (through paykit: the
   keyed `POST /api/v1/payments`, or the account-less
   `POST /api/v1/payments/public`) and stores the checkout: OrangeCat's `payment.settled` names only the payment,
   so the stored row is the only link back to the learner.
2. `/pass/checkout/<id>` shows the invoice as a QR code and as a wallet link.
3. Settlement arrives two ways, and both end in the same `applySettlement`:
   OrangeCat calls the webhook, and the open checkout page polls
   `GET /api/pay/checkout/<id>` every four seconds, which asks OrangeCat. The
   first to arrive grants the days; the other is a duplicate.

A payment made on OrangeCat's own page for the entity reaches the same wallet
but starts no pass, because nothing links it to a Heidi account. The webhook
acknowledges it and does nothing.

## Switching it on

**Two things switch selling on, and both are needed:** `HEIDI_SALES_ENABLED=1`
and at least one price. The switch is off by default and beats any price.
While either is missing, `/plans` shows one line, "Passes are not on sale here
yet", with no payment and no error; `POST /api/pay/checkout` answers 503 and no
invoice is created, even with prices set. A checkout created while selling was
on still settles after it is switched off (the webhook and the page's poll never
read the switch): the buyer paid and the days are owed.

**No price is written in this repository.** Prices come from
`HEIDI_PASS_30_SATS` and `HEIDI_PASS_365_SATS`, in whole sats, decided by the
owner. (The CFO's suggestion of CHF 9 for 30 days and CHF 79 for a year is not
confirmed; convert it to sats at the day's rate when it is.)

The button on `/plans` that opens Heidi's public OrangeCat page needs no
configuration, and is shown only together with the passes: a payment there
grants nothing in Heidi.

The values go in the app's `.env` on the box, beside the others
(`.env.example` lists them):

| Name | Value | Needed |
| --- | --- | --- |
| `HEIDI_SALES_ENABLED` | `1` to sell; unset or anything else keeps every sale off | yes: the master switch |
| `HEIDI_PASS_30_SATS` | price of 30 days, in whole sats | yes, with the switch |
| `HEIDI_PASS_365_SATS` | price of 365 days, in whole sats | no |
| `ORANGECAT_API_KEY` | an `ock_…` integration key with the scopes `payments.write` and `payments.read` | no, see below |
| `ORANGECAT_WEBHOOK_SECRET` | the `ock_whk_…` secret of the webhook endpoint | no, but without it only the open checkout page settles a payment |
| `ORANGECAT_PAY_ENTITY_ID` | the OrangeCat entity that is paid | no: Heidi's project when unset |
| `ORANGECAT_PAY_ENTITY_TYPE` | its kind | no: `project` when unset |

On OrangeCat, signed in as the account that owns the paid entity, at
`https://orangecat.ch/settings/integrations`:

1. **Webhook.** Add an endpoint for the account's personal actor with the URL
   `https://fragheidi.ch/api/pay/webhook` and the event
   `payment.settled` (an endpoint registered earlier on `heidi.orangecat.ch`
   keeps working: that path stays proxied, `docs/site-address.md`). The secret is shown once; it is
   `ORANGECAT_WEBHOOK_SECRET`.
2. **Integration key.** Mint a key with `payments.write` and `payments.read`;
   it is `ORANGECAT_API_KEY`.

About the key: OrangeCat records a key's owner as the buyer of a keyed
payment and refuses an owner paying their own entity ("You cannot pay for
your own entity"). A key minted by the account that owns Heidi's project is
that case. paykit then asks for the invoice through OrangeCat's account-less
call instead, so the learner still gets one; the money and the webhook are the
same either way. A key from a different OrangeCat account is used as it is.

The wallet behind the entity has to be one OrangeCat can watch settle:
wallet-connect (NWC), a Lightning address whose provider supports LUD-21
verification, or an on-chain address. With a bare Lightning address OrangeCat
cannot see the payment arrive, and neither the webhook nor the poll will ever
report it paid.

## Paying in francs: card, TWINT, wallets

Off, and meant to stay off until the owner decides otherwise. A second rail beside Bitcoin, through a Stripe account:
the buyer pays on Stripe's own page, so no card number reaches Heidi, and
Stripe is told nothing about the Heidi account (`sendReference: false`).

To switch it on:

1. Open a Stripe account for whoever receives the money, and finish its
   verification.
2. In Stripe, Settings → Payments → Payment methods: switch on TWINT and any
   other method. Heidi does not choose: Stripe offers what is on there for a
   price in CHF. [TWINT through Stripe](https://docs.stripe.com/payments/twint)
   is CHF only and at most 5000.00 CHF a payment.
3. On the server: `STRIPE_SECRET_KEY` and `HEIDI_PASS_30_CHF` (and
   `HEIDI_PASS_365_CHF` if a year is sold). Prices in francs: `12` or `12.50`.
4. In Stripe, Developers → Webhooks: add `https://<host>/api/pay/webhook/stripe`
   for `checkout.session.completed` and `checkout.session.async_payment_succeeded`,
   and put its `whsec_…` secret in `STRIPE_WEBHOOK_SECRET`. Without it a pass
   still starts, when the buyer is back on Heidi's checkout page.

`/owner/payments` shows, for the owner only, which of these are set (names,
never values) and the addresses to paste.

**Stripe stays off for now**: no `STRIPE_SECRET_KEY` is set, so the rail does not
exist. Individuals pay in Bitcoin. The provider is `stripeProvider` from
`@bitbaum/paykit/stripe` (paykit 0.5); the local copy is gone.

Each rail is on or off by itself. `/plans` shows one card per pass, with a
price and a button for each rail that sells it, francs first.

## Heidi Plus: the subscription

A monthly plan that renews until cancelled, a yearly one, and an optional
lower price for the first months, through the same Stripe account and the
same webhook endpoint as the franc pass. Off until `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET`, `HEIDI_SALES_ENABLED=1` and `HEIDI_PLUS_MONTH_CHF` or
`HEIDI_PLUS_YEAR_CHF` are set (`HEIDI_PLUS_INTRO_CHF` and
`HEIDI_PLUS_INTRO_MONTHS` for the intro). No price is in the code; the
proposal is on `/owner/payments` and in `.env.example`, marked as one.

- **What it gives** is what a pass gives: the same `entitlements` row, moved to
  the end of each paid period and never back (`lib/pay/plus.ts`).
- **The way in** is the plans, sign-up if needed, the review step
  (`?review=month|year`, paykit's `PlanReview`: the renewal box must be
  ticked, the practice reminders are an optional box, an active pass or
  subscription is shown instead of a second one), then Stripe's page.
- **Stripe's side** is `stripeBilling` from `@bitbaum/paykit/stripe` (0.6):
  Checkout in `mode=subscription`, the intro as a repeating coupon, the
  customer portal for «Abo verwalten» in Settings, and the webhook events
  `invoice.paid`, `invoice.payment_failed` and
  `customer.subscription.created`/`.updated`/`.deleted`, each handled once
  (`pay_events`). The record is `pay_subscriptions`.
- **Deleting the account** cancels the subscription at Stripe first.

## Usage caps

Required before any sale: a pass that bought unlimited use of something that
bills per call would lose money on every sale. Every ceiling is per signed-in
person, **free and pass alike**, counted on the server in Postgres
(`rate_limits` for the daily counts, `usage_meter` for the pass-period counts),
so a restart or a deploy gives nobody a fresh allowance. Defaults and the
reading of every value are in `lib/config/caps.ts`.

| Name | What | Default |
| --- | --- | --- |
| `HEIDI_CAP_FREE_DAILY` | questions a day without a pass; chat and speaking judgements share this one count. `0` switches it off. Old name still read: `HEIDI_FREE_TURNS_PER_DAY` | 100 |
| `HEIDI_CAP_PASS_DAILY` | the same with a pass; never below the free number. `0` switches it off | 300 (3 × free) |
| `HEIDI_CAP_PASS_VOICE_SECONDS` | seconds of new server voice (Gemini TTS) per 30-day block of a pass | 1200 |
| `HEIDI_CAP_PASS_DICTATION` | dictation clips (Groq Whisper) per 30-day block of a pass | 900 |
| `HEIDI_CAP_FREE_DICTATION_DAILY` | dictation clips a day without a pass | 10 |

- **The pass daily default is three times the free number**
  (`PASS_CHAT_MULTIPLIER`), and a value set below the free number is raised to
  it (`dailyAtLeast`): a Plus buyer was once given 60 questions a day against
  free's 100. Max is `MAX_MULTIPLIER` (3) times Plus for the day, the voice
  and dictation (`HEIDI_CAP_MAX_DAILY`, `_VOICE_SECONDS`, `_DICTATION`).
- **Server voice is a pass holder's**, and only for a line the course has no
  pre-rendered audio file for (`lib/voice/audio-files.ts`). Somebody without a
  pass hears the course's file, else their device's own voice, both free (`/api/speak` answers 403 with
  `fallback: "browser"` and `GET` says it is not available). Only new audio
  counts, by its length; a line served from the cache is free, even when the
  period's voice is spent. The check comes before the synthesis and the charge
  after it, so a clip that crosses the line is delivered and the next is
  refused (429, again with `fallback: "browser"`: the reader goes on with the
  browser voice).
- **Periods.** A pass's blocks are 30 days counted back from its end. A
  365-day pass therefore gets the voice and dictation numbers in each 30-day
  block, which is the allowance pro rata. Paying again before the pass runs out
  keeps the block; a pass that lapsed and is bought afresh starts new ones.
- **Dictation** is counted in both routes that send audio to Whisper
  (`/api/transcribe`, `/api/speaking/transcribe`). A refusal is 429 with
  `limit: "dictation"`.
- **What the person sees.** A spent daily count is the chat's existing
  "Today's requests are used up. Tomorrow you can ask again." with one link.
  Voice falls back to the browser's. A spent dictation allowance is a 429 the
  microphone reports in its usual words.
- An own key does not count at all: those calls are paid on the learner's
  account.
- Paid OpenRouter stays off: `AI_PAID_DISABLED` and `HEIDI_AI_PAID_OK` are
  untouched, and no paid key was added.

## Pass codes

For a pass that was paid for where Heidi cannot see it: an organisation paying
in francs for its people, or a pass given away. The owner issues one code per
person; each person redeems theirs on `/plans`, signed in. A code grants its
days once, through the same `extendEntitlement` of `@bitbaum/paykit` a settled
payment goes through, so codes and payments add up.

1. Name the owner in the app's `.env` (`OWNER_EMAILS` or `OWNER_ACTOR_IDS`,
   the same gate as `/api/owner/numbers`).
2. Signed in as the owner, open `/owner/pass-codes`. Say who the codes are
   for, how many, and how many days each. Up to 200 codes and 366 days a time.
3. The codes are shown once. Copy them and send them on. The database keeps
   only each code's SHA-256 and its last four characters.
4. The same page lists what was issued, by label, and how many are used.

A code is sixteen characters without I, L, O and U, written in four groups.
What somebody types is read forgivingly: case, spaces and dashes do not
matter. Redeeming is limited to ten attempts in ten minutes per account.

Nothing here sets a price. What an organisation pays, and how, is agreed with
it directly; the page for organisations says so and offers a mail link.

## The model a pass buys

THE PASS ROUTE. A pass holder's chat (`/api/chat`, saved conversations,
reading, speaking judgements) takes its own chain, `chainFor(true)` in
`lib/domain/model/chain.ts`. With nothing below set it is the free chain, link
for link. To move pass holders off the shared free pool without a release:
`HEIDI_PASS_GROQ_API_KEY` is a Groq key used only for them (the day it is a
paid one; the link is then `groq-pass`, so its rate-limit bookkeeping is not
shared with the free key's), and `HEIDI_PASS_GROQ_MODELS` names their models
in order. The same two shapes exist for the other vendors of the free chain
(`HEIDI_PASS_<VENDOR>_API_KEY`, `_MODELS`). No paid key is added by this repository.

On top of that, off until configured: `HEIDI_PASS_MODELS` names one or more model ids at
OpenRouter, in order; they use the deployment's `OPENROUTER_API_KEY`. A pass
holder's turn tries them first and falls back to the free chain. Somebody who
brought their own key still gets their own model.

The row is marked paid, so every rule of `@bitbaum/ai-kit`'s `spend` module
applies and none is restated here: it is in the chain only with
`AI_PAID_DISABLED=0` and `HEIDI_AI_PAID_OK=1`, and a call is made only inside
Heidi's daily paid cap (`HEIDI_DAILY_PAID_CALLS`, `_INPUT_TOKENS`,
`_OUTPUT_TOKENS`) and the fleet's. A call the rules refuse is not made and the
free chain answers.

`/plans` promises the stronger model only while all of that is set. No model
id is written in this repository.

## Read-aloud from the server

`/api/speak` (`lib/voice/server-tts.ts`) speaks with Google's Gemini TTS on
`GEMINI_API_KEY`, which bills per call. It is a paid call like the pass model:
refused unless `AI_PAID_DISABLED=0` and `HEIDI_AI_PAID_OK=1` (the kill switch
is on when unset), and counted in `@bitbaum/ai-kit`'s spend ledger and usage
log (feature `read-aloud`) against `HEIDI_DAILY_PAID_CALLS`, `_INPUT_TOKENS`,
`_OUTPUT_TOKENS` and the fleet's caps. A refused or capped call is never
fetched: `GET /api/speak` says `available: false`, `POST` answers 503 with
`fallback: "browser"`, and the page reads with the browser's own voice, with no
error shown. Lines already spoken are served from an in-memory cache and
cost nothing. The existing 40 per 5 minutes rate limit still applies, and the
seconds per 30-day block are capped per person (`lib/voice/voice-cap.ts`, see
"Usage caps"). Every «Listen» asks for the course's pre-rendered file first
(`public/audio/<course>/`), which costs nothing; this route is the second leg.

## Trying it without money

`lib/pay/codes.test.ts` issues and redeems against the real migrations,
including one code redeemed three times at once.
`lib/domain/model/pass-model.test.ts` asks ai-kit itself whether a pass link
would be let through.

`lib/pay/sales.test.ts` covers the master switch: off by default, off with
prices set, no invoice created, and an invoice made while on still settling
when off. `lib/domain/usage-caps.test.ts` covers the caps against the real
migrations: the daily count shared by chat and speaking, the pass-period meter,
dictation and voice.

`lib/pay/store.test.ts` settles against the real migrations on an in-process
Postgres, including the same payment reported three times at once.
`app/api/pay/webhook/route.test.ts` covers the off state and forged calls. The
package's own tests cover the signature and the OrangeCat request shapes.

## The plans page (`/plans`)

`/plans` is where Heidi Plus and a pass are bought and `/pass` only redirects
to it (the checkout stays under `/pass/checkout/<id>`: Stripe and open invoices
hold that address). The screen is `@bitbaum/paykit/react`'s `PlanPicker`: a
switch Free | Heidi Plus (recommended, chosen first) | Your own key |
Organisations. Your own key is CHF 0 to Heidi and leads to
`/settings#model`; its provider names come from `@bitbaum/ai-kit/byok`
(`BYOK_VENDORS`). Below it, «Rather pay once?» offers the one-time pass on
whichever rail has a price.

- **Nothing is typed into the page.** The questions a day come from
  `lib/config/caps.ts`; the prices from `HEIDI_PASS_30_CHF` / `HEIDI_PASS_365_CHF`
  (`lib/pay/plans.ts`), paid in Bitcoin on the rail that has a sats price, else
  by card; Heidi's own voice and the stronger model only where configured
  (`lib/pay/plan-cards.ts`).
- **The saving badge** on the year is `1 - year / (12 × month)` in whole
  percent, shown only when both periods are priced in the same currency.
- **Sales off or no price:** no price is shown anywhere; the pass button is
  «Coming soon, get notified», which stores the address in `pass_interest`
  (`/api/plans/notify`, rate limited, deleted with the account whose address it
  is, no third party).
- **Counts** (no tracker): `go:plans:view`, `go:plans:signup`,
  `go:plans:checkout`, `go:plans:paid` in `usage_counts`.
- **The way to a pass** is three screens: the plans, sign-up on the same page
  (back to `/plans?buy=<period>`, which starts the checkout), the invoice. A
  paid pass opens the chat with a confirmation.

## The franc meter, gifts and invitations

- **The franc meter** (`lib/domain/spend/`, table `spend_ledger`, migration
  `0043`): what a paying person's model calls may cost in any 30 days, on the
  price before VAT: 12% of what the person pays, under a ceiling of CHF 1.80
  on Plus and on a pass and CHF 2.95 on Max (`lib/config/spend.ts`). At the
  default prices that is CHF 1.08 for Plus at CHF 9 a month and CHF 1.80 for
  Max at CHF 15 a month; the ceilings are not reached. The most a call can cost is held first and settled
  to what it did cost. With no room left the work runs on the free models and
  the answer says so. Rates: `HEIDI_METER_USD_PER_M` (`model=in/out` per
  million tokens), else the model kit's price list, else the dearest known
  rate; `HEIDI_USD_CHF` converts (default 1). Voice minutes and dictation
  clips count in francs only when `HEIDI_VOICE_CHF_PER_MINUTE` and
  `HEIDI_DICTATION_CHF_PER_CLIP` are set.
- **Shared pools** (`lib/domain/spend/pools.ts`, migration `0061`): a hold
  must also fit the cap an organisation's admin set for all its members
  together (`organisations.monthly_cap_micro`, set on `/org/<id>`) and the
  owner's global cap across every account, `HEIDI_SPEND_GLOBAL_CAP_CHF`
  (francs per 30 days; unset means none, 0 means no billed call at all). Each
  pool is locked inside the same reserve transaction, so concurrent requests
  from different people cannot both take its last room. A reader's own key is
  never held against either.
- **Passes name their courses** (`lib/pay/courses.ts`): a payment adds the
  course its checkout sold, a grant the courses it names (an organisation's
  explicit list). A pass from before 0061 covers only the course it was
  bought for, so a newly launched course does not fall under it.
- **One grant for every kind of days** (`lib/pay/grants.ts`, table
  `entitlement_grants`): a code, a gift and an invitation reward move the end
  date later and keep the plan a person holds, so Max stays Max.
- **A gift** (`/gift`, `POST /api/pay/gift`, `lib/pay/gifts.ts`, migration
  `0044`): a pass bought for somebody else. Paying mints one single-use code,
  stored as its hash, redeemable for 24 months; the buyer's own pass does not
  move. Buying is behind `HEIDI_SALES_ENABLED`; redeeming is not.
- **Invitations** (`/invite`, `lib/pay/invites.ts`): seven days of Plus for
  both once the invited friend finishes a first sitting; at most five rewards
  in 30 days and ten in all. Off until `HEIDI_INVITES_ENABLED` is set.
- **Billing country** (`lib/pay/billing-country.ts`): every checkout takes
  Switzerland or Liechtenstein only, asked with one control and checked on
  the server by one helper.
- **The one-time pass** is said on `/plans` at CHF 12 for 30 days and CHF 99
  for a year (`PASS_LIST_PRICE`); it is sold only once `HEIDI_PASS_30_CHF`
  and `HEIDI_PASS_365_CHF` are set and sales are on.
