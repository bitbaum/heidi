import { BYOK_PROVIDERS } from "../domain/model/providers.ts";

/**
 * Where a person's words actually go, as data rather than as prose.
 *
 * WHY THIS IS NOT A PARAGRAPH SOMEBODY WROTE. A privacy page is the one page
 * whose whole value is that it is true, and it is also the page most likely to
 * quietly stop being true — a vendor is added to the chain, a field starts
 * being stored, and the page says what it said last year. The settings page
 * already proved the failure mode: it told readers their conversation
 * "disappears when you close the tab" (it is in `localStorage` and survives)
 * and that "nothing of it is on our servers" (a signed-in conversation is in
 * Postgres).
 *
 * So the RECIPIENTS are derived from the same modules the product calls, and
 * the flows are listed once, here, in a shape a page can render and a test can
 * check. What is left for the dictionaries is the framing — which genuinely is
 * a translation — and nothing that can go stale.
 *
 * WHAT IS DELIBERATELY NOT CLAIMED. No data-processing agreement is asserted,
 * because none has been signed. No certification, no "GDPR compliant" badge,
 * no promise about vendors' own retention. Those would be exactly the kind of
 * sentence an institution checks first, and the one this project cannot
 * currently support.
 */

/** Where a thing physically sits. The distinction an institution asks about. */
export type Place =
  /** The reader's own browser. It never reaches us at all. */
  | "device"
  /** Our server, which is in Germany — see `HOSTING`. */
  | "server"
  /** A third party's systems. */
  | "vendor";

export type Flow = {
  id: string;
  place: Place;
  /** The storage key, table or endpoint, so a reader can verify the claim. */
  /**
   * WHERE IT SITS — an identifier, never a sentence.
   *
   * `localStorage · heidi.saved.v1`, `conversations · conversation_messages`,
   * `/api/speaking/take`. A table name and a storage key read the same in
   * Russian as in German, which is why this field renders untranslated on all
   * seven versions of the privacy page.
   *
   * It used to carry English qualifications too — "downscaled in the browser;
   * only a count is stored", "the confirmed sentence only" — which are
   * genuine and important privacy statements, and which printed in English to
   * a French reader. `scripts/audit/language.mjs` found them. They live in
   * `privacy.detail` in the dictionaries now, keyed by flow id, where every
   * other sentence on this page already lives.
   *
   * NEVER EMPTY. `privacy.test.ts` refuses a flow that cannot point at
   * something — an entry a reader cannot verify is worse than no entry,
   * because the table reads as exhaustive. The first attempt at this change
   * blanked the picture row and the test caught it immediately.
   */
  where: string;
  /** True when it leaves the reader's device at all. */
  leavesDevice: boolean;
  /** Who else can see it, by name. Empty when nobody does. */
  recipients: string[];
};

/**
 * The server, named precisely.
 *
 * Read from the machine rather than assumed: Hetzner `fsn1`, which is
 * Falkenstein. GERMANY, not Switzerland — a distinction a Swiss institution
 * will ask about within the first two questions, and one it is much better to
 * volunteer than to be caught not knowing.
 */
export const HOSTING = {
  provider: "Hetzner",
  city: "Falkenstein",
  country: "DE",
} as const;

/**
 * The model vendors that may answer a message.
 *
 * DERIVED, not typed out. `freeChain("HEIDI")` in ai-kit declares these and the
 * product walks them in order; writing the list again here is how a page comes
 * to name a vendor the code dropped, or miss one it gained.
 *
 * Which of them is reachable on a given deployment depends on which keys are
 * configured, so the page names all of them as possible recipients. Promising
 * a specific one would be a claim about an environment variable.
 */
export const MODEL_VENDORS = ["Groq", "OpenRouter"] as const;

/**
 * Who each company is and where it is established, read from the company's
 * own published page (the `source`), on 10 November 2026.
 *
 * `country` is an ISO code, like `HOSTING.country`: a code is the same in all
 * seven languages and cannot be mistranslated. Google is not here since
 * ai-kit 1.26 took it out of the free chain (its API bills); it is still
 * named on the rows where it does receive something (`FLOWS`).
 *
 * `dpa` is the fact that matters to a careful reader and is the same for all
 * three: the vendor may publish a data-processing addendum, and Heidi has
 * concluded none. The page says so in words (`vendorsNote`).
 */
export const VENDOR_PLACES: Record<(typeof MODEL_VENDORS)[number], { entity: string; country: string; source: string }> = {
  Groq: { entity: "Groq LLC", country: "US", source: "https://groq.com/privacy-policy/" },
  OpenRouter: { entity: "OpenRouter, Inc.", country: "US", source: "https://openrouter.ai/terms" },
};

/** Vendors a reader can choose for themselves, from the BYOK allowlist. */
export const BROUGHT_KEY_VENDORS = BYOK_PROVIDERS.map((p) => p.label);

/** Speech-to-text, which is a different chain from the one that answers. */
export const TRANSCRIPTION_VENDOR = "Groq";

/** Sends the account mail and, if switched on, the reminder. One vendor, by `@bitbaum/mail-kit`. */
export const MAIL_VENDOR = "Resend";

export const FLOWS: readonly Flow[] = [
  {
    id: "draftConversation",
    place: "device",
    where: "localStorage · heidi.chat.draft.v1",
    // It is SENT to be answered, but never written down on our side.
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    id: "savedConversation",
    place: "server",
    where: "conversations · conversation_messages",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    id: "savedWords",
    place: "device",
    where: "localStorage · heidi.saved.v2",
    leavesDevice: false,
    recipients: [],
  },
  /**
   * The two practice stores, and they were missing from this page until the
   * second one was written.
   *
   * `practiceSeen` has existed since the exercises did — item ids, so the same
   * eight questions are not served twice — and it was never declared. That was
   * an omission rather than a decision, and it is the kind this page exists to
   * make impossible: a privacy page that lists SOME of what is on the device
   * is worse than one that lists none, because it reads as exhaustive.
   *
   * `practiceModel` is the one that made it urgent. It is a record of which
   * topics and words this person keeps getting wrong — the single most
   * personal thing the product holds, and precisely what HEIDI.md says must
   * never live on our side. It does not: it is in their browser, it is on this
   * page, and settings can delete it. All three, or none of it would be
   * defensible.
   */
  {
    id: "practiceSeen",
    place: "device",
    where: "localStorage · heidi.practice.seen.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Which warm-up lines were understood, and the answer to the offer of the
    // site in Swiss German. Read only by this browser, to show the result again.
    id: "warmup",
    place: "device",
    where: "localStorage · heidi.warmup.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // What a learner is preparing for (L09), in their own words, and later
    // what they understood and needed. Only when they chose to keep it; read
    // only by this browser. The scenes are matched here, with no model.
    id: "prepare",
    place: "device",
    where: "localStorage · heidi.prepare.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // "Meine Situationen": which situations this learner chose to practise.
    // Read by this browser, to decide what "practise" draws from; with an
    // account it travels inside `progressSync` like the saved words.
    id: "focus",
    place: "device",
    where: "localStorage · heidi.focus.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // The sitting in progress — which questions, how far, what was answered —
    // so closing the exercise screen does not lose it. Replaced by the next
    // sitting; ignored after twelve hours.
    id: "practiceSession",
    place: "device",
    where: "localStorage · heidi.practice.session.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // A test in progress: which questions, what was answered (the option
    // taken, as shown), and when its clock runs out, so a reload does not
    // throw the run away. Cleared when the test ends; ignored after twelve hours.
    id: "practiceTest",
    place: "device",
    where: "localStorage · heidi.practice.test.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // A guided run of one situation in progress: which steps, how far, and how
    // each step came out (right, wrong, skipped, done), so closing the screen
    // does not lose the place. Replaced by the next run; not offered again
    // after twelve hours. The answers themselves are counted in `practiceModel`.
    id: "situationRun",
    place: "device",
    where: "localStorage · heidi.situation.run.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Which texts were read, how many of each one's questions were right and
    // when a text is worth reading again. No answers and no text. Stays on
    // this device: it is not part of what an account syncs.
    id: "readingLog",
    place: "device",
    where: "localStorage · heidi.reading.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // The last twelve texts Heidi wrote on request («Zu deinen Themen»), with
    // their word meanings and questions, so they can be read again from the
    // feed. Only what the model wrote and the topic asked for; nothing typed.
    id: "readingMine",
    place: "device",
    where: "localStorage · heidi.reading.mine.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    id: "practiceModel",
    place: "device",
    where: "localStorage · heidi.practice.model.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Per question: when it is due again, when it was last answered, how often
    // it slipped. No answers, no text — see `lib/domain/practice/memory.ts`.
    id: "practiceMemory",
    place: "device",
    where: "localStorage · heidi.practice.memory.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Per word or line: how often asked, right and typed, the time spent, when
    // it was last answered, and the text of the last wrong answer — see
    // `lib/domain/practice/stats.ts`. With an account it travels inside
    // `progressSync`.
    id: "practiceStats",
    place: "device",
    where: "localStorage · heidi.practice.stats.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // The current run — last day, length, best, freezes, this week's count —
    // and for each of the last four weeks how many days were practised and
    // the goal that week had. Never a list of dates; see
    // `lib/domain/progress/streak.ts`.
    id: "streak",
    place: "device",
    where: "localStorage · heidi.progress.streak.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Whether this browser keeps progress with the account, and under which
    // random device id. With an account that is the default; the sign-in
    // screen says so and this record notes that it did (`SyncSetting`).
    id: "syncSetting",
    place: "device",
    where: "localStorage · heidi.sync.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // A cache of the learner's OTHER devices' records, only while sync is on.
    id: "syncOthers",
    place: "device",
    where: "localStorage · heidi.sync.others.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    // WITH AN ACCOUNT, BY DEFAULT (since 2026-11-26): this device's practice
    // record, seen questions, question schedule, streak and weekly goal, saved
    // words, chosen situations, and the profile (reason for learning, interests,
    // German level, difficulty), under the account. Never without an account. The
    // sign-in screen says so before anything is sent; a learner who was
    // already signed in when the default changed is asked once instead. One
    // tap on the personal page keeps everything on the device and deletes
    // this device's copy; "delete everything synced" deletes all of it, and
    // so does deleting the account (`eraseActorData`).
    id: "progressSync",
    place: "server",
    where: "progress_devices",
    leavesDevice: true,
    recipients: [],
  },
  /**
   * Channels. The follow is the one fact about the person that has to be on
   * the server — a closed browser cannot poll YouTube — and it is the only
   * one: what they watched and answered stays in their browser, under
   * `heidi.videos.v1`. The transcript is the publisher's text, shared per
   * video; it goes to a model vendor once, to write the questions.
   */
  {
    id: "channelFollows",
    place: "server",
    where: "channels · channel_follows",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Only when switched on, per browser. The push service is the browser
    // vendor's; it carries the channel's name and the video's title.
    id: "pushSubscriptions",
    place: "server",
    where: "push_subscriptions",
    leavesDevice: true,
    recipients: ["Apple", "Google", "Mozilla"],
  },
  {
    // The publisher's text, or Heidi's own transcription of a podcast's
    // opening minutes (the speech vendor hears the publisher's audio, never
    // the learner's); it goes to a model vendor once, to write the questions.
    id: "videoTranscripts",
    place: "server",
    where: "channel_videos",
    leavesDevice: true,
    // A set: the transcriber is also one of the model vendors, and the row
    // used to read «Groq · Google · OpenRouter · Groq».
    recipients: [...new Set([...MODEL_VENDORS, TRANSCRIPTION_VENDOR])],
  },
  {
    id: "videoAnswers",
    place: "device",
    where: "localStorage · heidi.videos.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // What the learner agreed to be written to about: one switch, the time zone
    // they were in when they turned it on, and when the last reminder went.
    // Read only by the reminder sweep, which also reads the synced streak to
    // stay silent once this week's own goal is reached. Off by default.
    id: "mailPreferences",
    place: "server",
    where: "mail_preferences",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Account mail (the address check, the sign-in link, the reset) and, only
    // if switched on, the reminder: the address and the message go to the mail
    // vendor, which sends it. The reminder holds a count and one line from the
    // pack — never what the learner wrote or got wrong.
    id: "mailDelivery",
    place: "vendor",
    where: "api.resend.com · /emails",
    leavesDevice: true,
    recipients: [MAIL_VENDOR],
  },
  {
    // The IFrame player on the privacy-enhanced host. Like any embed, the
    // viewer's address reaches the platform the moment it plays.
    id: "videoEmbed",
    place: "vendor",
    where: "youtube-nocookie.com · iframe_api",
    leavesDevice: true,
    recipients: ["YouTube"],
  },
  {
    // Issued on request from synced progress: the situation, when, and what was
    // measured. No name — the certificate's page is public.
    id: "certificates",
    place: "server",
    where: "certificates",
    leavesDevice: true,
    recipients: [],
  },
  {
    // The check before and after a pilot (`lib/domain/check/`), with an
    // account only: per check the sector, before or after, written or heard,
    // the score and the time. For the heard one also which of its two sets
    // was heard and how many lines were played twice, and — only if the
    // person ticked the box — right or wrong per line. Never which option was
    // tapped. A team lead sees the two scores only of members who share their
    // progress, and figures for a team only from three people up.
    id: "pilotChecks",
    place: "server",
    where: "checks",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Only when the person buys a pass or redeems a code: the checkout Heidi
    // asked the payment provider for, its amount and whether it was paid,
    // and when the pass ends. No wallet, no card, no payment detail.
    //
    // In Bitcoin the money goes from the buyer's wallet to Heidi's through
    // OrangeCat. In francs the buyer pays on Stripe's own page, and what they
    // type there (card, TWINT, address) is Stripe's, never Heidi's. Neither
    // provider is told anything about the Heidi account: Stripe gets no
    // `client_reference_id` (`sendReference: false` in `lib/pay/service.ts`).
    // Both are named as possible recipients whether or not their rail is
    // switched on, as the model vendors are. A redeemed code records who
    // redeemed it and when (`pass_codes`); no provider hears of a code.
    //
    // Heidi Plus, the subscription, also goes through Stripe: the review step
    // before Stripe's page, then Stripe's page in subscription mode. Stripe is
    // given the account's email address to fill in its form, so receipts and
    // renewal notices reach the person; it keeps the card or TWINT mandate and
    // charges it each period. Heidi keeps the subscription's id and Stripe's
    // customer id (to open Stripe's portal for that person), its status, the
    // end of the paid period and whether the last payment failed
    // (`pay_subscriptions`), and the id of each Stripe event already handled,
    // so none counts twice (`pay_events`). Deleting the account cancels the
    // subscription at Stripe first (`lib/domain/account/erase.ts`).
    //
    // A gift (`lib/pay/gifts.ts`) is a pass code bought for somebody else:
    // its row holds who bought it and, only if the buyer typed them, the
    // recipient's address and one line for them. The address is removed when
    // the code is redeemed and when the buyer's account is deleted. An
    // invitation (`lib/pay/invites.ts`) holds which account invited which
    // until both got their days; every grant of days is one row
    // (`entitlement_grants`). All of it goes with the account.
    id: "passPayments",
    place: "server",
    where: "pay_checkouts · entitlements · pass_codes · pay_subscriptions · pay_events · entitlement_grants · invite_links · invite_attributions",
    leavesDevice: true,
    recipients: ["OrangeCat", "Stripe"],
  },
  /**
   * «Sag mir Bescheid» on `/languages`: an address, the language wished for,
   * an optional region, the interface language and the time. Kept only to see
   * which language to build next and to write once when it exists — see the
   * note on the table in `lib/db/schema.ts`. Where mail is configured the
   * wish counts only once the link in one confirmation mail was opened; the
   * row then also holds when that was, and until then the hash of the link's
   * token. Deleted with the account whose address it is (`eraseActorData`).
   */
  {
    id: "languageInterest",
    place: "server",
    where: "language_interest",
    leavesDevice: true,
    recipients: [],
  },
  /**
   * «Coming soon, get notified» on `/plans`: an address, the page's language
   * and the time (`pass_interest`). Kept only to write once when passes go on
   * sale, and deleted with the account whose address it is.
   */
  {
    id: "passInterest",
    place: "server",
    where: "pass_interest · /api/plans/notify",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Signed in only: how many requests the account made per feature in the
    // last few minutes (`lib/domain/limit-counter.ts`), so an allowance is the
    // person's own and survives a deploy. A purpose and a count, no content;
    // rows older than a day are removed. Anonymous callers are counted in
    // memory by address and nothing about them is written anywhere.
    id: "requestCounts",
    place: "server",
    where: "rate_limits",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Without an account only: the chat's guest count (`lib/domain/chat/guest.ts`).
    // A random id in the `heidi_guest` cookie, how many answers it had, and the
    // model calls and tokens they used. No text, no address, no account.
    id: "guestUsage",
    place: "server",
    where: "guest_usage · cookie heidi_guest",
    leavesDevice: true,
    recipients: [],
  },
  {
    // What each use of an AI feature cost, per day (`lib/domain/spend/usage.ts`):
    // under the account, or under the guest's random id. A feature, counts,
    // tokens and two prices; no text, no address. The admin side reads totals
    // for the cost of a sign-up (`spend/cac.ts`). Deleted with the account.
    id: "aiUsage",
    place: "server",
    where: "ai_usage",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Signed in only: that the account used Heidi on a day, and where
    // (`lib/domain/metrics/activity.ts`): practice, reading, speaking, chat,
    // play, the Stammtisch. A day, a surface and the course; no content, no
    // time, no address. For how many people are active, across every part of
    // Heidi rather than the chat alone. Deleted with the account, and after
    // 400 days (a year and a month, so a month compares with the same month
    // a year before) whatever happens.
    id: "activityDays",
    place: "server",
    where: "activity_days",
    leavesDevice: true,
    recipients: [],
  },
  {
    // How many visitors reached each step from a first look to a payment
    // (`lib/domain/metrics/funnel.ts`): a day, a step from a closed list, the
    // course, guest or which pass, and a count. No account, no visitor id,
    // no address: nothing to erase with an account.
    id: "funnelCounts",
    place: "server",
    where: "funnel_counts · /api/funnel",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Which funnel steps this tab has already sent (`lib/browser/funnel.ts`),
    // so a reload is not counted twice. Gone when the tab closes.
    id: "funnelSent",
    place: "device",
    where: "sessionStorage · heidi.funnel.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Text pasted on the front page or in the chat, for the next page to make a path from
    // (`lib/browser/handed-over.ts`). Read once and removed.
    id: "pathSource",
    place: "device",
    where: "sessionStorage · heidi.path-source.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Which study surfaces this signed-in tab has already noted today (`lib/browser/session-monitor.ts`),
    // so a reload does not send a duplicate ping. Gone when the tab closes.
    id: "activitySent",
    place: "device",
    where: "sessionStorage · heidi.activity.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // Only when somebody presses Share on a phrase and confirms the preview
    // (`lib/domain/share/`, off unless HEIDI_SHARE_PAGES=1): a public page.
    id: "sharedPhrases",
    place: "server",
    where: "shared_phrases · /sag/",
    leavesDevice: true,
    recipients: [],
  },
  {
    // Signed in only, and only when they pick a language (or sign in from a
    // page that is not German): the locale, under the account, so the next
    // device they sign in on starts from it.
    id: "language",
    place: "server",
    where: "preferences",
    leavesDevice: true,
    recipients: [],
  },
  {
    id: "ownKey",
    place: "device",
    where: "localStorage · heidi.byok.v1",
    // It is forwarded with each request so the vendor can authenticate it, and
    // never stored on our side or written to a log — `redact()` exists for it.
    // A one-way hash of it is kept beside what Heidi spent on it (`ownKeySpend`).
    leavesDevice: true,
    recipients: [],
  },
  {
    // The reader's own spending limit for their key (`spend/own-key.ts`):
    // a one-way hash of the key and what Heidi's calls on it cost, never the key.
    id: "ownKeySpend",
    place: "server",
    where: "spend_ledger · payer own-key",
    leavesDevice: true,
    recipients: [],
  },
  {
    id: "theme",
    place: "device",
    where: "localStorage · heidi.theme.v1",
    leavesDevice: false,
    recipients: [],
  },
  // How Heidi reads aloud and corrects in the chat: read aloud on or off, the
  // speed, how strict the corrections are, and whether to read aloud through
  // the server when the device has no German voice (`lib/voice/settings.ts`).
  // Four settings, read only by this browser. It was stored for months
  // without a row here, so "delete everything on this device" left it behind.
  {
    id: "voiceSettings",
    place: "device",
    where: "localStorage · heidi.voice.v1",
    leavesDevice: false,
    recipients: [],
  },
  // Which course this device practises and whether the paired course is on
  // (`lib/course/choice.ts`). Only written with HEIDI_MULTI_COURSE on; the
  // course id is also sent as the `heidi-course` cookie so the server renders
  // that course, and nothing else about the person goes with it.
  {
    id: "courseChoice",
    place: "device",
    where: "localStorage · heidi.course.choice.v1",
    leavesDevice: true,
    recipients: [],
  },
  // Why the learner is learning (work, care work, family, everyday life, new
  // here), what they said interests them (sport, politics, …: it orders the
  // listening sources they are shown), which other languages they said they know
  // (a word they have from one of them counts as easy), which language they chose to have
  // meanings in, a side language they pick up along the way, whether rude words are shown, which of the two end-of-sitting questions were already shown, and whether
  // the profile setup is done. Their own answers; with an
  // account it travels inside `progressSync`.
  {
    id: "profile",
    place: "device",
    where: "localStorage · heidi.profile.v2",
    leavesDevice: false,
    recipients: [],
  },
  // How good the learner said their German is, which decides the language a
  // meaning is shown in. With an account it travels inside `progressSync`.
  {
    id: "bridgeLevel",
    place: "device",
    where: "localStorage · heidi.bridge.v2",
    leavesDevice: false,
    recipients: [],
  },
  // Whether Standard German is shown beside the reader's own language on a
  // page that has glosses (DHE-21): on or off, nothing else.
  {
    id: "germanBridge",
    place: "device",
    where: "localStorage · heidi.bridge.shown.v2",
    leavesDevice: false,
    recipients: [],
  },
  // Easier, as the model has it, or harder: the learner's own setting for
  // practice. With an account it travels inside `progressSync`.
  {
    id: "difficulty",
    place: "device",
    where: "localStorage · heidi.practice.difficulty.v2",
    leavesDevice: false,
    recipients: [],
  },
  // Per situation, topic and word group: which days were practised, how many
  // answers and misses, the hardest level answered right. What the mastery
  // percentage is computed from, in this browser.
  {
    id: "evidence",
    place: "device",
    where: "localStorage · heidi.practice.evidence.v2",
    leavesDevice: false,
    recipients: [],
  },
  {
    id: "habit",
    place: "device",
    where: "localStorage · heidi.practice.habit.v2",
    leavesDevice: false,
    recipients: [],
  },
  // Whether a right answer moves on by itself (`move-on.ts`): on or off,
  // nothing else. About the person, so one key for every course.
  {
    id: "moveOn",
    place: "device",
    where: "localStorage · heidi.practice.move-on.v1",
    leavesDevice: false,
    recipients: [],
  },
  /**
   * THE ONE THAT WAS MISSING, found by an audit rather than by this file.
   *
   * The microphone (chatkit, keyed by `chat/composer.tsx`) remembers, per
   * browser, that the speech recogniser
   * accepted `start()` and then never fired an event — so the next dictation
   * does not wait four seconds to rediscover it. It is one timestamp with a
   * thirty-day life, which is why nobody thought of it as data.
   *
   * It was stored under a colon-separated key, so `lib/browser/stores.ts`
   * could not see it, which meant this page under-reported what the browser
   * holds AND the settings page's delete-everything button walked past it.
   * A privacy page that lists SOME of what is on the device is worse than one
   * that lists none, because it reads as exhaustive.
   */
  {
    id: "dictationVerdict",
    place: "device",
    where: "localStorage · heidi.dictation.recogniser-dead.v1",
    leavesDevice: false,
    recipients: [],
  },
  /**
   * The full chat's conversations, signed out (chatkit's
   * `localConversationStore`, keyed in `chat/stores.ts`). One key holds the
   * list and one per conversation beside it (`heidi.chats:v1`,
   * `heidi.chats:v1:<id>`), which is why `lib/browser/stores.ts` treats a
   * declared key as a FAMILY: deleting it here removes every conversation.
   * Pictures are kept by name only — never their bytes.
   */
  {
    id: "deviceConversations",
    place: "device",
    where: "localStorage · heidi.chats",
    // Sent to be answered, never written down on our side — as the draft.
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  /** Which conversation the full chat reopens after a reload: one id. */
  {
    id: "openChat",
    place: "device",
    where: "localStorage · heidi.chat.open.v1",
    leavesDevice: false,
    recipients: [],
  },
  /**
   * Anonymous totals (`lib/domain/usage`): that a situation was started or
   * finished, that a question was answered right or wrong. A day, a key from
   * a closed list and a count; no account, no visitor id, no address. It
   * leaves the device and goes to nobody else.
   */
  {
    id: "usageTotals",
    place: "server",
    where: "usage_counts · /api/usage",
    leavesDevice: true,
    recipients: [],
  },
  /**
   * A native speaker's reading of the situations (`line_reviews`): a verdict
   * per line, a wording of their own, where their dialect is from if they
   * said, under a random id their browser made up. No account.
   */
  {
    id: "lineReviews",
    place: "server",
    where: "line_reviews · /api/review",
    leavesDevice: true,
    recipients: [],
  },
  /**
   * A line said aloud by a native speaker and sent (`line_recordings`): the
   * voice itself, under the same random id. Played to learners only once a
   * person has approved it; the sender deletes it from the page it was sent on.
   */
  {
    id: "lineRecordings",
    place: "server",
    where: "line_recordings · /api/review/recording",
    leavesDevice: true,
    recipients: [],
  },
  /**
   * Heidi's own wording, checked by people who speak an interface language
   * (`ui_reviews`): a verdict per sentence, a wording of their own, the
   * invitation's code, under the same random id. No account.
   */
  {
    id: "uiReviews",
    place: "server",
    where: "ui_reviews · /api/review/interface",
    leavesDevice: true,
    recipients: [],
  },
  /**
   * «Not right?» about a course word or a dialect form, and «I don't agree»
   * under a challenge question (`content_reviews`): the verdict, a wording
   * and where their dialect is from if they gave them (for a question: the
   * question as the server has it, the answer the player chose and their
   * reason), the invitation's code if any, under the same random id. No account.
   */
  {
    id: "contentReviews",
    place: "server",
    where: "content_reviews · /api/review/content",
    leavesDevice: true,
    recipients: [],
  },
  /** That random id, and which lines this browser has already answered. */
  {
    id: "reviewReader",
    place: "device",
    where: "localStorage · heidi.review.reader.v1",
    // The id rides with each verdict; the list of answered lines stays.
    leavesDevice: true,
    recipients: [],
  },
  /** Whether a meaning shows at once or after one tap (`shared/dialect-first.ts`). */
  {
    id: "meaningFirst",
    place: "device",
    where: "localStorage · heidi.meaning.first.v1",
    leavesDevice: false,
    recipients: [],
  },
  /**
   * Translate or talk, and the free model picked in the chat. Both ride with
   * each message to /api/chat — as words, not as anything about the reader —
   * so the store itself never leaves the device.
   */
  {
    id: "chatPrefs",
    place: "device",
    where: "localStorage · heidi.chat.prefs.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    id: "dictation",
    place: "vendor",
    where: "Web Speech API · /api/transcribe",
    leavesDevice: true,
    // The browser path is not private either, and saying so is the point: in
    // Chrome the Web Speech API is served by Google's speech service.
    recipients: ["Google", TRANSCRIPTION_VENDOR],
  },
  {
    // Read-aloud on a device with no German voice: the line goes to Google's
    // Gemini speech model and comes back as audio. Not stored there by us,
    // not kept here beyond a short in-memory cache of the same line.
    id: "serverVoice",
    place: "vendor",
    where: "/api/speak",
    leavesDevice: true,
    recipients: ["Google"],
  },
  {
    id: "pictures",
    place: "vendor",
    // `/api/chat`: a picture rides the same request as the message it came
    // with. The qualification — downscaled here, only a count kept — is in
    // `privacy.detail`, translated, because it is a sentence.
    where: "/api/chat",
    leavesDevice: true,
    recipients: [...BROUGHT_KEY_VENDORS],
  },
  {
    /**
     * A recorded take, and the strongest claim on this page.
     *
     * The audio is decoded and measured in the page that recorded it, and
     * what STAYS is a handful of durations and the learner's own text, in
     * their browser. There is no audio table.
     *
     * This comment used to also say there was "no upload endpoint for takes".
     * That stopped being true when Standard German takes started being
     * transcribed, and nothing noticed, because the sentence lived in a comment
     * rather than a test. The upload is its own row now, `speakingTranscription`.
     *
     * It has to be on this page precisely because it is the sensitive one. A
     * privacy page that enumerates nine flows and silently omits the voice
     * recording is worse than one that never claimed to be complete.
     */
    id: "speakingTakes",
    place: "device",
    where: "localStorage · heidi.takes.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    /**
     * A Standard German take, sent to be written down.
     *
     * Only when the learner CHOOSES that mode for a take — the dialect half
     * never uploads, because no recogniser returns Zurich German (§7). The
     * audio goes to the transcription vendor for one request and is not kept
     * by us; the text that comes back is grammar-checked by LanguageTool on
     * our own server (`scripts/box/provision-languagetool.sh`), which is why
     * the recipients are the vendor alone.
     */
    id: "speakingTranscription",
    place: "vendor",
    where: "/api/speaking/transcribe",
    leavesDevice: true,
    recipients: [TRANSCRIPTION_VENDOR],
  },
  {
    /**
     * A pilot asked for on a sector page: name, organisation, address, and
     * what the person wrote. Kept on our server and mailed to us; nobody else.
     * And the two answers of whoever learns in it (`lib/domain/orgs/voice.ts`): the lead sees totals.
     */
    id: "orgRequests",
    place: "server",
    where: "org_requests · /api/organisations/request",
    leavesDevice: true,
    recipients: [MAIL_VENDOR],
  },
  {
    /**
     * Practising together (`lib/domain/play/`): the nickname a player typed
     * (or a signed-in player's public name), right or wrong per question,
     * points and time. Seen by everybody in the same challenge or room, and
     * nobody else. A challenge goes after 30 days, a room 2 hours after its
     * last activity, deleted when somebody next opens or makes one. A
     * challenge made while signed in keeps the maker's actor id
     * (`creator_actor`), so their own push subscriptions are told when it is
     * played (`play/notify.ts`): with the player's name and score only when
     * that player chose the board. A TEAM GAME (`orgs/team-match.ts`) keeps,
     * per signed-in player, the team played for and how many were right; it
     * is shown as the team's average from three players up, to the teams in
     * that game, and goes with its challenge.
     */
    id: "playTogether",
    place: "server",
    where: "play_challenges · play_challenge_players · play_rooms · play_room_players · play_room_answers · team_matches · team_match_plays",
    leavesDevice: true,
    recipients: [],
  },
  {
    /**
     * The Stammtisch (`lib/domain/stammtisch/`): what somebody says at a
     * table, read by the people at that table and, on the way, by the model
     * that screens it and puts it into the variety. A table and its messages
     * are deleted after the rulebook's idle time, when somebody next asks for
     * a table. Kept beyond that: that the account confirmed being an adult,
     * its counts (tables, lines, flagged messages, a suspension), who it
     * blocked, a report with the reported person's last lines until it is
     * decided, and events with no text for 90 days (`metrics.ts`).
     */
    id: "stammtisch",
    place: "server",
    // Language exchange and unpaid tutors (`lib/domain/exchange/`) store the tables after `stammtisch_events`
    // below. What is collected in them, why, on what basis and for how long is the legal adviser's text
    // (`stammtisch-legal.ts`, `PRIVACY_ADDITIONS`), which the page prints as its own section under this list.
    where:
      "stammtisch_tables · stammtisch_seats · stammtisch_messages · stammtisch_people · stammtisch_blocks · stammtisch_reports · stammtisch_events · exchange_profiles · exchange_conversations · exchange_messages · exchange_reads · exchange_hides · exchange_starts · exchange_bans · exchange_moderation_log · tutor_profiles · tutor_tables · tutor_seats · tutor_reviews",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    /**
     * A voice note in a private exchange conversation (`exchange/voice-note.ts`):
     * the audio, its length and type, who sent it. Heard by the other person of
     * that conversation and nobody else; deleted after
     * VOICE_NOTE_RETENTION_DAYS, with the conversation, and with either
     * account. Written down only on the listener's tap (`exchangeVoiceText`).
     */
    id: "exchangeVoice",
    place: "server",
    where: "exchange_voice_notes · /api/stammtisch/exchange/conversations/…/voice",
    leavesDevice: true,
    recipients: [],
  },
  {
    /**
     * The words of a voice note, ONLY when the listener taps «show what a
     * machine heard»: that one recording, once, to the transcription vendor.
     * The text goes to that listener alone, labelled as the machine's
     * interpretation, and is not kept.
     */
    id: "exchangeVoiceText",
    place: "vendor",
    where: "/api/stammtisch/exchange/conversations/…/voice/… (POST)",
    leavesDevice: true,
    recipients: [TRANSCRIPTION_VENDOR],
  },
  {
    /**
     * A private partner call (`exchange/call.ts`, behind HEIDI_CALLS_ENABLED):
     * who called whom and when, and while it connects what the two browsers
     * tell each other (offers, answers, network candidates, which carry IP
     * addresses), deleted when the call ends. The voices go directly between
     * the two devices, or through the TURN relay a deployment names, and are
     * never recorded. The STUN server tells each device its public address:
     * Google's public one (`DEFAULT_STUN`) unless HEIDI_STUN_URLS names another.
     */
    id: "exchangeCalls",
    place: "server",
    where: "exchange_calls · exchange_call_signals · /api/stammtisch/exchange/calls",
    leavesDevice: true,
    recipients: ["Google"],
  },
  {
    // Which questions about Switzerland were answered right, and how often (`exams/citizenship/round.ts`).
    id: "citizenship",
    place: "device",
    where: "localStorage · heidi.citizenship.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    // The nickname last used, the secret that keeps this browser the host
    // or a player of a live room through a reload, and the challenges it made
    // with how many had played them when it last looked (`play/device.ts`).
    id: "playDevice",
    place: "device",
    where: "localStorage · heidi.play.v1",
    leavesDevice: false,
    recipients: [],
  },
  {
    /**
     * A dialect line said aloud in a situation, sent to be written down —
     * ONLY when the learner taps «Did a machine understand me?» under their
     * take (`understood-check.tsx`). One recording, one request, not kept;
     * what comes back is the course's language where the recogniser writes
     * it, the standard language where it translates a dialect, and is shown
     * as the machine's either way (`understoodPlan`).
     */
    id: "spokenLineHeard",
    place: "vendor",
    where: "/api/transcribe · «Hat mich eine Maschine verstanden?»",
    leavesDevice: true,
    recipients: [TRANSCRIPTION_VENDOR],
  },
  {
    /**
     * The one thing the speaking surface does send: the sentence the learner
     * typed out and pressed a button to have checked. Never the audio, and
     * never stored on our side — one request, answered and forgotten, exactly
     * like a signed-out chat.
     */
    id: "speakingSuggestion",
    place: "vendor",
    where: "/api/speaking/take",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    /**
     * A text Heidi writes on request on the reading page: the chosen
     * interest's name and its course words go to the model, or for the news
     * the headline and teaser our server read from SRF's public feed. Nothing
     * of the reader's goes to SRF; the server fetches the feed. The text is
     * not stored, only a count of whether it passed the gate.
     */
    id: "writtenText",
    place: "vendor",
    where: "/api/reading/write",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    /**
     * «Heidis Rückblick» (`lib/domain/coach/review.ts`): counts from the
     * learner's practice record, sent only when they ask for a review and at
     * most once a week. Ids and numbers, never a sentence. For an account one
     * count per week is kept (`usage_meter`, kind `coach-reviews`).
     */
    id: "pathReview",
    place: "vendor",
    where: "/api/coach",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    /**
     * A learning path planned from what somebody hands in
     * (`lib/domain/made/plan.ts`): what they typed or pasted, the text of a
     * page they linked (read by our server, so the page sees us and not
     * them), and how much they understand, sent when they press the button.
     * Not stored here; the path they keep is in their own record.
     */
    id: "pathDraft",
    place: "vendor",
    where: "/api/paths/draft",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    /**
     * One conversation of such a path, written on request
     * (`lib/domain/made/write.ts`): the plan's short description of the
     * place, the conversation's title and how much they understand. Kept
     * only in their own record.
     */
    id: "madeScene",
    place: "vendor",
    where: "/api/made/scene",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    /**
     * A few lines of the profile with a chat message
     * (`lib/domain/chat/learner.ts`): the reasons for learning, the chosen
     * situations and the German level, as ids. Sent only by a learner who
     * switched «Im Chat» on in the profile (off until then), only with a
     * message they send, and stored nowhere on the server.
     */
    id: "chatProfile",
    place: "vendor",
    where: "/api/chat",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    id: "account",
    place: "server",
    where: "OrangeCat OIDC",
    leavesDevice: true,
    recipients: ["OrangeCat"],
  },
  {
    id: "groups",
    place: "server",
    where: "study_groups · group_members · group_messages",
    leavesDevice: true,
    recipients: [...MODEL_VENDORS],
  },
  {
    // A vote, comment or suggestion on the roadmap or changelog. No account:
    // stored with a random key the browser keeps, never with who you are.
    id: "roadmapFeedback",
    place: "server",
    where: "feedback_stances · feedback_comments · feedback_suggestions",
    leavesDevice: true,
    recipients: [],
  },
  {
    id: "feedback",
    place: "vendor",
    where: "widget.js · loki.orangecat.ch",
    leavesDevice: true,
    recipients: ["Loki"],
  },
];

/**
 * Things a site of this kind usually does and this one does not.
 *
 * Worth stating explicitly rather than leaving as an absence: "we have no
 * analytics" is a claim a reader can check in the page source in ten seconds,
 * and it is unusual enough to be worth the line. Verified by grep before it
 * was written, and there is a test that keeps it true.
 */
export const NOT_DONE = ["analytics", "advertising", "profileSale", "trackingCookies"] as const;
