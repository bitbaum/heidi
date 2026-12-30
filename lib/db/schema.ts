// Accounts: the same tables in every fleet product (@bitbaum/accountkit/auth).
export * from "@bitbaum/accountkit/auth/schema";
import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
import { sql } from "drizzle-orm";
import { bigint, boolean, customType, date, foreignKey, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { DEFAULT_COURSE } from "../course/registry.ts";

/**
 * Which course a row is about (`lib/course/registry.ts`).
 *
 * The default is the course every row written before the column existed
 * belongs to, so adding it changed nothing about them. Code that writes a row
 * names the course itself rather than leaning on the default.
 */
const course = () => text("course").notNull().default(DEFAULT_COURSE.id);

/**
 * Study groups — the first thing in Heidi that outlives a browser tab.
 *
 * WHO A ROW BELONGS TO. `created_by`, `actor_id` and `author_id` hold the
 * person's actor id, as text, with no foreign key: the account id for someone
 * who registered here, or the OrangeCat actor id for someone whose first way
 * in was OrangeCat (lib/auth — that keeps every row written before Heidi had
 * accounts theirs). The account tables themselves come from
 * @bitbaum/accountkit/auth, re-exported above.
 *
 * The consequence is that a display name has to be DENORMALISED onto the
 * membership row. There is nothing to join to. It is captured at join time
 * from the OIDC profile and may drift if someone renames themselves upstream;
 * that is a real cost, accepted knowingly, and much cheaper than mirroring an
 * identity provider.
 *
 * Heidi herself is NOT a member row. She participates in every group by
 * construction, so storing her would be a row that must be written correctly
 * for every group forever and can only ever say the same thing. She is
 * composed into the threadkit participant list at read time instead.
 */

export const studyGroups = pgTable("study_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** OIDC `sub` of whoever made it. They see the thread from its start. */
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  /**
   * The invite link's secret. Unguessable and rotatable — knowing a group's
   * id must never be enough to join it, because ids travel in URLs and logs.
   * Unique so a link resolves to exactly one group.
   */
  inviteToken: text("invite_token").notNull().unique(),
  /**
   * The situation domain a TEAM works on (`care`, `everyday`, …), set by its
   * organiser. Null for an ordinary study group. With a focus, members may
   * choose to show the organiser their standing in those situations — see
   * `lib/domain/teams/overview.ts`.
   */
  focus: text("focus"),
  /** The organisation a team belongs to (`organisations`), when an organisation's admin made it. */
  orgId: uuid("org_id"),
});

export const groupMembers = pgTable(
  "group_members",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => studyGroups.id, { onDelete: "cascade" }),
    /** OIDC `sub`. No foreign key: the person lives in OrangeCat, not here. */
    actorId: text("actor_id").notNull(),
    /** Denormalised from the OIDC profile — see the note above. */
    displayName: text("display_name").notNull(),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
    /**
     * Set rather than deleted. threadkit gates visibility on `leftAt`, so a
     * departure has to be a fact with a time on it; a deleted row would make
     * the messages they wrote authorless.
     */
    leftAt: timestamp("left_at", { withTimezone: true }),
    /**
     * Whether this member shows the organiser their situation standings. OFF
     * until they turn it on, per team, and only ever standings — never which
     * lines or answers.
     */
    sharesProgress: boolean("shares_progress").notNull().default(false),
  },
  (t) => [
    primaryKey({ columns: [t.groupId, t.actorId] }),
    // "Which groups am I in" is the portal's first query on every page load.
    index("group_members_actor_idx").on(t.actorId),
  ],
);

export const groupMessages = pgTable(
  "group_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => studyGroups.id, { onDelete: "cascade" }),
    /** An OIDC `sub`, or the assistant's fixed id. */
    authorId: text("author_id").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /**
     * Heidi's structured answer — glosses, suggestions, the model that wrote
     * it — kept whole rather than shredded into columns.
     *
     * It is a rendering detail of one message, never queried across rows, and
     * its shape is owned by `lib/domain/chat/types.ts`, which changes when the
     * prompt changes. Columns would turn every prompt revision into a
     * migration. Null for anything a human wrote.
     */
    answer: jsonb("answer"),
  },
  // Every read is "this group's messages, oldest first".
  (t) => [index("group_messages_group_created_idx").on(t.groupId, t.createdAt)],
);

/**
 * A private conversation with Heidi, and its messages.
 *
 * NOT the group tables with one member. That was the tempting reuse and it
 * fails on the two things that matter: `study_groups.invite_token` is
 * `NOT NULL UNIQUE` and is a CREDENTIAL, so every private chat would mint a
 * joinable room key nobody asked for — and deletion means the opposite in each
 * case. A group departure sets `left_at` precisely so the messages someone
 * wrote keep an author; deleting a conversation means destroying the text. One
 * table cannot honour both.
 *
 * Same identity rule as everywhere else here: `actor_id` is the OIDC `sub`,
 * stored as bare text with no foreign key, because the row it would point at
 * lives in OrangeCat.
 */
export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: text("actor_id").notNull(),
    /**
     * Derived from the first message, never asked for. Every product that asks
     * collects a thousand "Untitled"; what someone pasted is also the best
     * possible label, because it is how they will recognise the thread later.
     */
    title: text("title").notNull().default(""),
    /**
     * Which language Heidi explained in.
     *
     * On the conversation rather than the request: re-opening a six-month-old
     * thread from a browser negotiated to French and having Heidi continue in
     * French mid-conversation is a bug you only find in production.
     */
    locale: text("locale").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** Bumped on every message. The sidebar's sort key. */
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    /**
     * A tombstone, and the messages are GONE.
     *
     * Deleting sets this and hard-deletes every `conversation_messages` row in
     * the same transaction. A `deleted_at` that leaves the text sitting in the
     * table forever is exactly the lie the privacy section would then have to
     * tell. What the tombstone buys is worth keeping: a deleted id answers a
     * stable 404 rather than one that might be a permissions bug, and the
     * per-actor count survives a delete loop.
     */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("conversations_actor_updated_idx").on(t.actorId, t.updatedAt)],
);

export const conversationMessages = pgTable(
  "conversation_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    /** An OIDC `sub`, or the assistant's fixed id. */
    authorId: text("author_id").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** Heidi's structured answer, kept whole. Null for anything a human wrote. */
    answer: jsonb("answer"),
    /**
     * HOW MANY pictures rode along, never the pictures.
     *
     * Attachments are downscaled data URLs: they would be the largest rows in
     * this database and the single most private artefact the product touches.
     * The count is enough for a re-opened thread to say "2 pictures" honestly
     * without Heidi holding them, and it is what keeps the privacy section
     * short.
     */
    imageCount: integer("image_count").notNull().default(0),
  },
  (t) => [index("conversation_messages_conversation_created_idx").on(t.conversationId, t.createdAt)],
);

/**
 * Speaking rounds: the topics people propose, and the sittings they become.
 *
 * WHAT IS NOT HERE IS THE POINT.
 *
 * There is no audio table and no table of anybody's takes. A recording is
 * measured in the browser (`domain/speaking/delivery.ts`); the numbers, and
 * the learner's own write-up of what they said, are kept in their own
 * localStorage. Neither the sound nor the text ever reaches this database. §10
 * calls voice notes among the most private things a person owns, and the
 * cheapest way to honour that is to never hold one. It is the call
 * `image_count` already made for pictures, taken one step further because
 * there is not even a count worth keeping.
 *
 * So what is stored here is only the SOCIAL half — who proposed what, who is
 * coming, and when it sits. All of it is meant to be seen by the other people
 * in the round, which is exactly the property the private half does not have.
 *
 * Same identity rule as everywhere else: an actor id is the OIDC `sub`, bare
 * text, no foreign key, with the display name denormalised at write time.
 */

export const speakingTopics = pgTable(
  "speaking_topics",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    /** One line of why it is worth an hour. */
    pitch: text("pitch").notNull(),
    proposedBy: text("proposed_by").notNull(),
    proposerName: text("proposer_name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("speaking_topics_created_idx").on(t.createdAt)],
);

/**
 * "I would come to that."
 *
 * A row rather than a counter on the topic, because a count cannot answer the
 * question the page actually asks — whether YOU already said yes — and a
 * counter with no rows behind it can only ever go up.
 */
export const topicInterest = pgTable(
  "topic_interest",
  {
    topicId: uuid("topic_id")
      .notNull()
      .references(() => speakingTopics.id, { onDelete: "cascade" }),
    actorId: text("actor_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.topicId, t.actorId] })],
);

export const speakingRounds = pgTable(
  "speaking_rounds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /**
     * The proposal it came from. Nullable, and `set null` on delete: a round
     * people are coming to is a fact, and removing the topic it grew out of
     * must not remove the meeting.
     */
    topicId: uuid("topic_id").references(() => speakingTopics.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    /** `webinar` or `circle` — see domain/speaking/types.ts. */
    format: text("format").notNull(),
    hostId: text("host_id").notNull(),
    hostName: text("host_name").notNull(),
    /**
     * The first sitting, absolute. Every later one is COMPUTED from this plus
     * the cadence and the zone, never stored — see domain/speaking/schedule.ts.
     * A table of generated occurrences would have to be extended by a job
     * nobody would notice had stopped.
     */
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    /** `once`, `weekly` or `fortnightly`. */
    cadence: text("cadence").notNull(),
    /**
     * The zone the repeat is anchored in. Kept even though `starts_at` is
     * absolute: "every Tuesday at 19:00" survives a daylight-saving change and
     * an instant plus seven days does not.
     */
    timeZone: text("time_zone").notNull(),
    /** An https room somewhere else. Heidi carries no video. Validated on write. */
    meetingUrl: text("meeting_url"),
    capacity: integer("capacity").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /**
     * Called off, rather than deleted. People have it in their calendar; a row
     * that vanishes tells them nothing and a row that says cancelled does.
     */
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (t) => [index("speaking_rounds_starts_idx").on(t.startsAt)],
);

export const roundAttendance = pgTable(
  "round_attendance",
  {
    roundId: uuid("round_id")
      .notNull()
      .references(() => speakingRounds.id, { onDelete: "cascade" }),
    actorId: text("actor_id").notNull(),
    /** Denormalised from the OIDC profile, like every other name here. */
    displayName: text("display_name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.roundId, t.actorId] }), index("round_attendance_actor_idx").on(t.actorId)],
);

/**
 * Feedback on the roadmap and the changelog — the storage behind bip-kit's
 * `FeedbackStore` contract (`lib/feedback/store.ts`).
 *
 * `voter` is NOT an identity. It is the random key the reader's browser keeps
 * (bip-kit's `x-bip-voter`), so a vote needs no sign-in and says nothing about
 * who cast it. `target_id` is a bip-kit id (`roadmap:teams`,
 * `changelog:2026-09-25:1`), validated against the published roadmap and
 * changelog by the route before anything is written.
 */
export const feedbackStances = pgTable(
  "feedback_stances",
  {
    targetId: text("target_id").notNull(),
    voter: text("voter").notNull(),
    /** `needed` | `not-needed`. Withdrawing a stance deletes the row. */
    stance: text("stance").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.targetId, t.voter] })],
);

export const feedbackComments = pgTable(
  "feedback_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    targetId: text("target_id").notNull(),
    voter: text("voter").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("feedback_comments_target_idx").on(t.targetId, t.createdAt)],
);

export const feedbackSuggestions = pgTable("feedback_suggestions", {
  id: uuid("id").primaryKey().defaultRandom(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One row per voter who asked for a suggestion, its author included. */
export const feedbackSupport = pgTable(
  "feedback_support",
  {
    suggestionId: uuid("suggestion_id")
      .notNull()
      .references(() => feedbackSuggestions.id, { onDelete: "cascade" }),
    voter: text("voter").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.suggestionId, t.voter] })],
);

/**
 * Progress synced between a learner's devices — OPT-IN, signed in, off by
 * default (settings). One row per device per record kind; see
 * `lib/domain/progress/sync.ts` for why devices are kept apart rather than
 * merged into one row: a page adds them up when it shows them, and nothing is
 * ever counted twice.
 *
 * `device_id` is random and names only "a browser"; `actor_id` is the OIDC
 * subject, like everywhere else here. Turning sync off deletes this device's
 * rows; "delete synced progress" deletes all of them.
 */
export const progressDevices = pgTable(
  "progress_devices",
  {
    actorId: text("actor_id").notNull(),
    deviceId: text("device_id").notNull(),
    /** `model` | `history` | `streak` | `saved`. */
    key: text("key").notNull(),
    value: jsonb("value").notNull(),
    /**
     * The course the record is about. A record about the PERSON rather than a
     * course (`LEARNER_KEYS`: the streak) is always stored under the default
     * course, so there is one of it per device whichever course wrote it.
     */
    course: course(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // Course-scoped uniqueness was reached in two releases, because the schema
  // step runs while the previous release still serves (A03,
  // `docs/plumbing-architecture.md` §3, "Progress keyed by course"): the
  // expand index (0059, live with #523), then this primary key (0065), once
  // no server ran the old `ON CONFLICT (actor_id, device_id, key)`. From here
  // a device can hold two courses' records.
  (t) => [primaryKey({ columns: [t.actorId, t.deviceId, t.course, t.key] })],
);

/**
 * A certificate for one situation, issued by the SERVER from the learner's
 * synced progress — never from a browser's say-so, which is what makes the
 * public page worth showing to somebody else.
 *
 * It records what was measured when it was issued (`askable`, `held`,
 * `stuck`), because situations grow: a certificate from a 10-line scene says
 * 10, and stays true about what it certified after the scene has 20.
 * No name: the page is public, and a name there would be a directory of who
 * is learning Swiss German. The learner may type one for printing; it is not
 * stored.
 */
export const certificates = pgTable(
  "certificates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: text("actor_id").notNull(),
    sceneId: text("scene_id").notNull(),
    /** Scene ids are unique within a course, not across them. */
    course: course(),
    askable: integer("askable").notNull(),
    held: integer("held").notNull(),
    stuck: integer("stuck").notNull(),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("certificates_actor_scene_idx").on(t.actorId, t.sceneId)],
);

/**
 * The before-and-after check of a sector (`lib/domain/check/forms.ts`): one
 * row per form sat. Only the score is kept, not which answer was tapped: the
 * number is what a pilot's end report needs, and a learner's wrong answers
 * are nobody else's business. A team lead sees a member's scores only while
 * that member shares progress with the team (`group_members.shares_progress`).
 */
export const checks = pgTable(
  "checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: text("actor_id").notNull(),
    course: course(),
    /** The situation domain (a sector): `care`. */
    domain: text("domain").notNull(),
    /** `before` or `after`. */
    form: text("form").notNull(),
    /** Questions answered right, of `total`. */
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    /**
     * `read` (the check of written questions, `check/forms.ts`) or `listen`
     * (heard lines, `check/listening.ts`): two measures, never one average.
     */
    kind: text("kind").notNull().default("read"),
    /** For `listen`: the set heard, `A` or `B`, so the two sets' difficulty can be told from learning. */
    variant: text("variant"),
    /** For `listen`: how many lines were played a second time. A replay changes what is measured. */
    replays: integer("replays"),
    /**
     * For `listen`, and only if the person agreed: right or wrong per line, in
     * the set's order. Never which option was tapped. What lets a line that
     * is too hard or too easy be found and the two sets be compared.
     */
    correct: jsonb("correct"),
    takenAt: timestamp("taken_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("checks_actor_idx").on(t.actorId, t.domain, t.takenAt)],
);

/**
 * What a signed-in learner chose for themselves, so a new device starts from
 * it instead of from German.
 *
 * Only the site language today. The `heidi_locale` cookie already remembers a
 * choice per browser; this row is what lets it follow the PERSON — somebody
 * who reads the site in Züridütsch should not be handed Hochdeutsch again on
 * every phone they sign in on. Written only when they pick a language while
 * signed in (or sign in from a page that is not the German default), read
 * only on the way back from signing in. See `lib/domain/preferences/`.
 */
export const preferences = pgTable("preferences", {
  /** OIDC `sub`. No foreign key: the person lives in OrangeCat, not here. */
  actorId: text("actor_id").primaryKey(),
  /** One of `LOCALES`; checked on write and again on read. */
  locale: text("locale").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * What a signed-in learner has agreed to be written to about — one row, one
 * switch. Off until they turn it on (`reminders`); the sweep that sends
 * (`lib/mail/reminder-sweep.ts`) reads only rows where it is on, and the rules
 * for when it may actually write live in `lib/mail/reminder-policy.ts`.
 *
 * `tz` is the browser's IANA zone at the moment they switched it on, so the
 * mail arrives in their evening and not the server's. `ignored` counts
 * reminders in a row that were not followed by practice; three and it goes
 * quiet by itself.
 */
export const mailPreferences = pgTable("mail_preferences", {
  actorId: text("actor_id").primaryKey(),
  reminders: boolean("reminders").notNull().default(false),
  tz: text("tz"),
  lastReminderAt: timestamp("last_reminder_at", { withTimezone: true }),
  ignored: integer("ignored").notNull().default(0),
  /**
   * The weekly mail to admins (`lib/mail/digest-sweep.ts`). On unless somebody
   * turned it off: null and true send, false does not. Only read for a user
   * whose role is `admin`.
   */
  digest: boolean("digest"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Channels a learner follows, and what came out on them.
 *
 * WHY THIS IS ON THE SERVER AT ALL, when the learner model, the saved words
 * and the streak are deliberately in the browser. Following a channel means
 * being told when it publishes, and a browser that is closed cannot poll
 * YouTube. So the follow is a row, the sweep that reads the feeds runs here,
 * and the thing we keep about the person is exactly one fact: which channels.
 * What they answered about a video stays in their browser
 * (`heidi.videos.v1`), like every other measurement of them.
 *
 * `channels.id` is the platform's own channel id (the `UC…` string), so two
 * learners following the same channel share one row and one feed read. The
 * transcript and the questions are per VIDEO and shared the same way: a
 * transcript is the publisher's text and the questions are ours about it —
 * neither is about a learner.
 */
export const channels = pgTable("channels", {
  /**
   * The platform's channel id (`UC…` on YouTube), or for a podcast an id
   * derived from its feed URL (`f` + 24 hex — `lib/channels/rss.ts`).
   */
  id: text("id").primaryKey(),
  /** `youtube` | `podcast`. A "channel" here is anything with a feed of episodes. */
  kind: text("kind").notNull().default("youtube"),
  name: text("name").notNull(),
  /** The `@handle`, when the channel was added by one; for the link we show. */
  handle: text("handle"),
  url: text("url").notNull(),
  /** The feed the sweep reads: YouTube's Atom feed or the podcast's RSS. */
  feedUrl: text("feed_url").notNull().default(""),
  /** What is spoken, when the register knows the source (`dialect` | `standard` | `mixed`). */
  spoken: text("spoken"),
  /** The podcast's artwork; null for a YouTube channel (each video has its own). */
  imageUrl: text("image_url"),
  /** When the feed was last read. Null until the first sweep. */
  checkedAt: timestamp("checked_at", { withTimezone: true }),
  /** Why the last read failed, in a word; null after a good one. */
  lastError: text("last_error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const channelVideos = pgTable(
  "channel_videos",
  {
    /** The platform's video id. */
    id: text("id").primaryKey(),
    channelId: text("channel_id")
      .notNull()
      .references(() => channels.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    thumbnailUrl: text("thumbnail_url"),
    description: text("description"),
    /** A podcast episode's audio (the enclosure); null for a YouTube video. */
    mediaUrl: text("media_url"),
    mediaType: text("media_type"),
    durationSeconds: integer("duration_seconds"),
    /** A transcript the publisher linked (`<podcast:transcript>`), and its MIME type. */
    transcriptUrl: text("transcript_url"),
    transcriptType: text("transcript_type"),
    /**
     * `{ lines, source, lang }` — see `lib/channels/transcript.ts`. Null until
     * somebody opened the video and it could be fetched or was pasted.
     */
    transcript: jsonb("transcript"),
    /**
     * `unknown` | `ready` | `none` | `blocked`. `none` is the platform saying
     * there are no captions; `blocked` is the platform refusing to tell us —
     * which is what sends the learner to the paste path.
     */
    transcriptState: text("transcript_state").notNull().default("unknown"),
    /** The generated question set, once a learner asked for one. */
    questions: jsonb("questions"),
    /** When followers were told about it. Null until the sweep sends. */
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("channel_videos_channel_published_idx").on(t.channelId, t.publishedAt)],
);

export const channelFollows = pgTable(
  "channel_follows",
  {
    actorId: text("actor_id").notNull(),
    channelId: text("channel_id")
      .notNull()
      .references(() => channels.id, { onDelete: "cascade" }),
    followedAt: timestamp("followed_at", { withTimezone: true }).notNull().defaultNow(),
    /** The last time this learner looked at the channel's videos — what "new" means. */
    seenAt: timestamp("seen_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.actorId, t.channelId] }), index("channel_follows_channel_idx").on(t.channelId)],
);

/**
 * A browser that asked to be told. The endpoint is the push service's URL for
 * that one browser and is the identity: re-subscribing from the same browser
 * replaces the row rather than adding one. Deleted when the push service
 * answers 404 or 410, which is how a browser that forgot us tells us so.
 */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    endpoint: text("endpoint").primaryKey(),
    actorId: text("actor_id").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    /** The site language the browser was in, so the notification is in it. */
    locale: text("locale").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("push_subscriptions_actor_idx").on(t.actorId)],
);

/**
 * A thumb under one of Heidi's answers — the reader's half of the fleet's
 * chat-review loop (chatkit 0.14, `AnswerFeedback`).
 *
 * `conversation_id` is TEXT and carries no foreign key, on purpose. A signed-in
 * conversation's id is a `conversations` row; a signed-out one has no row at
 * all (nothing anonymous reaches the database — §10) and files its thumb under
 * the literal `draft`, so a bad answer in the browser-only chat is still
 * counted, even though no transcript can ever be joined to it. `message_id` is
 * likewise the product's own id — a `conversation_messages` row, or the
 * client's local id for a draft — and never a person.
 *
 * Nothing here names who pressed it. The nightly review (`/api/chat/
 * review-export`) reads these beside the conversation they belong to; a thumb
 * with no owner is exactly as useful to it and exactly as private as the
 * conversation row already is.
 */
export const chatFeedback = pgTable(
  "chat_feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: text("conversation_id").notNull(),
    messageId: text("message_id").notNull(),
    /** `up` | `down`. */
    verdict: text("verdict").notNull(),
    /** One of chatkit's `FEEDBACK_REASONS`, when the person picked one. */
    reason: text("reason"),
    /** Their own words, at most 1000 characters, when they typed any. */
    text: text("text"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // The export joins thumbs to the conversations it is about to ship.
  (t) => [index("chat_feedback_conversation_idx").on(t.conversationId, t.createdAt)],
);

/**
 * Passes: what was offered for payment, and what access it bought.
 *
 * `pay_checkouts` is one row per invoice Heidi asked OrangeCat for. It is the
 * only link from a settled payment back to a person: OrangeCat's
 * `payment.settled` names the payment and nothing else. `handle` is the token
 * that reads the payment's status and never leaves the server. `settled_at`
 * is the idempotency mark: a payment grants its days once, however often the
 * webhook is delivered and however the status poll races it.
 *
 * `entitlements` is one row per person: the pass they hold and when it ends.
 */
export const payCheckouts = pgTable(
  "pay_checkouts",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id").notNull(),
    provider: text("provider").notNull(),
    planId: text("plan_id").notNull(),
    amount: integer("amount").notNull(),
    currency: text("currency").notNull(),
    invoice: text("invoice"),
    payUrl: text("pay_url"),
    handle: text("handle"),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    settledAt: timestamp("settled_at", { withTimezone: true }),
    /**
     * `self`: the buyer's own pass or subscription. `gift`: a Heidi Pass for
     * somebody else (`lib/pay/gifts.ts`): settling it mints a code and gives
     * the buyer nothing.
     */
    kind: text("kind").notNull().default("self"),
    /** The course this checkout sells (AI07): settling it adds this course to the pass (`lib/pay/courses.ts`). */
    course: course(),
    /** A gift's wishes until it is paid: `{ recipientEmail?, message?, deliverAt? }`. Copied to the code when it is minted; null for `self`. */
    gift: jsonb("gift").$type<{ recipientEmail?: string; message?: string; deliverAt?: string }>(),
  },
  (t) => [index("pay_checkouts_actor_idx").on(t.actorId, t.createdAt)],
);

export const entitlements = pgTable("entitlements", {
  actorId: text("actor_id").primaryKey(),
  planId: text("plan_id").notNull(),
  /** The course the pass was bought for. Recorded by the column's default. */
  course: course(),
  /**
   * EVERY course the pass covers (AI07, `lib/pay/courses.ts`). Null on a row
   * written before the column existed: it covers `course` alone, so a course
   * launched later never falls under a legacy pass.
   */
  courses: text("courses").array(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Heidi Plus: the subscription a person holds at Stripe, as paykit's
 * `SubscriptionRecord` (`applySubscriptionEvent` keeps it).
 *
 * One row per person. `subscription_id` and `customer_id` are Stripe's ids:
 * the first is how a renewal (`invoice.paid`) finds the person, the second is
 * what opens Stripe's portal to manage or cancel, and is reused when the same
 * person subscribes again. No card, no address, no name: those stay at Stripe.
 * `period_end` is the end of the latest paid period, and access runs to it;
 * the pass in `entitlements` is moved to it on every paid invoice.
 * `event_at` is the newest Stripe event folded in, so an older one arriving
 * late cannot undo a newer one.
 *
 * Erased with the account (`eraseActorData`). Cancelling at Stripe is the
 * person's own step in the portal; erasing here does not cancel there.
 */
export const paySubscriptions = pgTable(
  "pay_subscriptions",
  {
    actorId: text("actor_id").primaryKey(),
    provider: text("provider").notNull(),
    subscriptionId: text("subscription_id").notNull(),
    customerId: text("customer_id"),
    planId: text("plan_id"),
    status: text("status").notNull(),
    periodEnd: timestamp("period_end", { withTimezone: true }),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    paymentFailed: boolean("payment_failed").notNull().default(false),
    eventAt: timestamp("event_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("pay_subscriptions_subscription_idx").on(t.subscriptionId)],
);

/**
 * Provider events already handled, by the provider's own event id: a
 * webhook delivered twice is acknowledged the second time and does nothing.
 * Only ids, types and times; no payload.
 */
export const payEvents = pgTable("pay_events", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull(),
  type: text("type").notNull(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * How Heidi is paid, as the owner set it in the back office (Money →
 * «Zahlungen», `lib/pay/settings.ts`), so the owner never edits a file on
 * the server: the subscription prices, the sales switch, the Stripe key and
 * webhook secret, and what «Stripe einrichten» made at Stripe (the ids of
 * the prices, the portal configuration and the webhook endpoint).
 *
 * `name` is the environment variable it stands for: a row here wins over
 * the variable, no row leaves the variable in charge. A secret is stored
 * sealed (`sealed`: AES-256-GCM under the session secret, `@bitbaum/ai-kit/seal`)
 * and never sent back to a page. Nothing about a person is in this table.
 */
export const paySettings = pgTable("pay_settings", {
  name: text("name").primaryKey(),
  value: text("value").notNull(),
  sealed: boolean("sealed").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Pass codes: a pass that was paid for somewhere Heidi cannot see.
 *
 * An organisation pays for its people in francs, by bank transfer, and there
 * is no invoice of OrangeCat's to settle. So the owner issues one code per
 * person and the person redeems it: the same `entitlements` row a Bitcoin
 * payment writes, through the same arithmetic (`lib/pay/codes.ts`).
 *
 * `id` is the SHA-256 of the code. The code itself is shown once, to the
 * owner who issued it, and is stored nowhere: a copy of this table is not a
 * list of passes anybody can take. `hint` is its last four characters, so the
 * owner can tell which of a batch has been used. `label` is who the batch was
 * issued for, in the owner's words. `redeemed_at` is the idempotency mark, as
 * `settled_at` is on a checkout: a code grants its days once.
 */
export const passCodes = pgTable(
  "pass_codes",
  {
    id: text("id").primaryKey(),
    hint: text("hint").notNull(),
    days: integer("days").notNull(),
    label: text("label").notNull(),
    /** The course the pass is for. Recorded by the column's default. */
    course: course(),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    redeemedBy: text("redeemed_by"),
    redeemedAt: timestamp("redeemed_at", { withTimezone: true }),
    /**
     * `owner`: issued in the back office for an organisation. `gift`: bought
     * by `buyer_id` through `checkout_id` (`lib/pay/gifts.ts`); one code per
     * checkout, which is what makes minting idempotent.
     */
    source: text("source").notNull().default("owner"),
    buyerId: text("buyer_id"),
    checkoutId: text("checkout_id"),
    /** A gift's recipient, only where the buyer asked Heidi to send it; removed once it is redeemed, and with the buyer's account. */
    recipientEmail: text("recipient_email"),
    message: text("message"),
    deliverAt: timestamp("deliver_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    /** A gift can be redeemed until this day: 24 months from the purchase. Null for an owner's code, which has no end. */
    redeemBy: timestamp("redeem_by", { withTimezone: true }),
    /** The day an unredeemed gift was refunded (or queued for it): the code no longer redeems. */
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
  },
  (t) => [index("pass_codes_label_idx").on(t.label, t.createdAt), uniqueIndex("pass_codes_checkout_idx").on(t.checkoutId), index("pass_codes_buyer_idx").on(t.buyerId, t.createdAt)],
);

/**
 * Who asked to be told when a language Heidi does not teach yet is ready.
 *
 * WHAT IT IS FOR, AND NOTHING ELSE: to learn which language to build next,
 * and to write to that address once when it exists. It is a list of
 * addresses and a wish each — never an account, never a subscription to
 * anything else, and no page may call it a waiting list for a product that
 * has a date. `lib/config/languages.ts` holds which languages can be asked
 * for; `lib/config/privacy.ts` states this table on the privacy page.
 *
 * The person is the `email`: there is no `actor_id`, because the form works
 * signed out. Deleting an account deletes the rows with that account's
 * address (`eraseActorData`). One row per address and language, so asking
 * twice changes nothing but the region.
 *
 * `region` is their own words for the canton or region they live in or are
 * moving to, when they gave one. `locale` is the interface language they
 * asked in, so the one mail can be written in it.
 */
export const languageInterest = pgTable(
  "language_interest",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    /** A `PlannedLanguageId` from `lib/config/languages.ts`. */
    language: text("language").notNull(),
    region: text("region"),
    locale: text("locale").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /**
     * Double opt-in (2026-11-25). `confirmedAt` is when the person opened the
     * link in the one confirmation mail; null on every row from before, and
     * on a row whose mail was never opened. `confirmToken` is the SHA-256 of
     * the link's token while one is outstanding, never the token itself;
     * `confirmSentAt` is when that mail last went out, so an address is not
     * mailed again and again by whoever types it into the form.
     */
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    confirmToken: text("confirm_token"),
    confirmSentAt: timestamp("confirm_sent_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("language_interest_email_language_idx").on(t.email, t.language),
    uniqueIndex("language_interest_confirm_token_idx").on(t.confirmToken),
  ],
);

/**
 * Addresses that asked on /plans to be told when passes go on sale
 * (`lib/pay/pass-notify.ts`). An address, the page's language and the time:
 * nothing about the browser, no account. Written once per address, used once,
 * and deleted with the account whose address it is (`eraseActorData`).
 */
export const passInterest = pgTable("pass_interest", {
  email: text("email").primaryKey(),
  locale: text("locale").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Rate-limit counters for signed-in callers (`lib/domain/limit-counter.ts`).
 *
 * One row per key and time bucket; a key is `<purpose>:<course>:<account>`
 * and has at most two live rows. Nothing here says what anybody did: a
 * purpose is the name of a limit ("chat", "speak"), the count is how many
 * requests were allowed in that bucket, and rows older than a day are
 * removed. Anonymous callers are counted in memory and never reach this
 * table, so it holds no address.
 */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    /** The start of the bucket, in epoch milliseconds. */
    bucket: bigint("bucket", { mode: "number" }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.bucket] }), index("rate_limits_bucket_idx").on(t.bucket)],
);

/**
 * What one person has used of a pass period's allowance
 * (`lib/domain/usage-meter.ts`): seconds of server voice, dictation clips.
 *
 * One row per person, kind and period, holding the running total. The period
 * is a string the caller derives (the 30-day block of the pass the person
 * holds), so a new period is a new row and nothing is ever reset in place.
 * Unlike `rate_limits` these survive any restart and are not swept: a row is
 * a few bytes and a pass holder is a person who paid.
 */
export const usageMeter = pgTable(
  "usage_meter",
  {
    actorId: text("actor_id").notNull(),
    kind: text("kind").notNull(),
    period: text("period").notNull(),
    amount: integer("amount").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.actorId, t.kind, t.period] })],
);

/**
 * Server errors, grouped (`lib/domain/errors/sink.ts`).
 *
 * One row per KIND of error, not per occurrence: the route pattern it
 * happened in (`/api/chat`, `/[locale]/practice`: the file's path, never the
 * address that was requested), the error's name and a message with
 * addresses, ids and long tokens removed, how often, and when first and
 * last. No request, no body, no header, no account. Capped at a few hundred
 * rows; a row not seen for thirty days is removed.
 */
export const errorEvents = pgTable(
  "error_events",
  {
    /** sha-256 of route, name and scrubbed message: what makes two errors "the same". */
    hash: text("hash").primaryKey(),
    route: text("route").notNull(),
    name: text("name").notNull(),
    message: text("message").notNull(),
    count: integer("count").notNull().default(1),
    firstSeen: timestamp("first_seen", { withTimezone: true }).notNull().defaultNow(),
    lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("error_events_last_seen_idx").on(t.lastSeen)],
);

/**
 * Anonymous totals: how often something happened on a day, and nothing about
 * who did it.
 *
 * WHY. Practice lives in the browser, so nobody — the owner included — could
 * say whether people finish a situation, which question everybody gets
 * wrong, or whether an exercise is used at all. A product that cannot see
 * that cannot be made better on purpose. Decided by the owner on 2026-11-28.
 *
 * WHAT A ROW IS. A day, a key from a closed vocabulary (`usage/keys.ts`:
 * «a run of this situation was started», «this question was answered
 * wrong») and a count. No account, no visitor id, no address, no time of
 * day, no text anybody typed. Two people cannot be told apart in it, and one
 * person cannot be followed through it; that is the design, not a setting.
 */
export const usageCounts = pgTable(
  "usage_counts",
  {
    day: date("day").notNull(),
    key: text("key").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.key] })],
);

/**
 * What each guest of the chat used (`lib/domain/chat/guest.ts`): a visitor
 * without an account, named only by the random id in their `heidi_guest`
 * cookie. Turns are capped (two answers, then the sign-up prompt); calls and
 * tokens are what those answers cost. No text, no address, no account.
 */
export const guestUsage = pgTable(
  "guest_usage",
  {
    guestId: text("guest_id").primaryKey(),
    turns: integer("turns").notNull().default(0),
    /** Answers of their one role play, counted apart; full once its feedback was given. */
    sceneTurns: integer("scene_turns").notNull().default(0),
    calls: integer("calls").notNull().default(0),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    firstAt: timestamp("first_at", { withTimezone: true }).notNull().defaultNow(),
    lastAt: timestamp("last_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("guest_usage_last_at_idx").on(t.lastAt)],
);

/**
 * WHAT EACH VISITOR'S AI USE COST, a day at a time (`lib/domain/spend/usage.ts`):
 * one row per day, visitor, feature and tier. The admin side reads it for the
 * cost of the teasers per sign-up and per paying person (`spend/cac.ts`); the
 * teaser gate reads it for a guest's uses and the day's teaser ceiling
 * (`spend/teaser.ts`). `actor_kind` is `account` (the actor id), `guest` (the
 * random id in the `heidi_guest` cookie) or `system` (work nobody asked for
 * in person). Two costs, in millionths of a franc: `billed`, what Heidi is
 * really billed (a free link is 0), and `list`, what the same calls cost at
 * the vendors' list prices. No text, no model, no address.
 * Deleted with the account (`eraseActorData`).
 */
export const aiUsage = pgTable(
  "ai_usage",
  {
    day: date("day").notNull(),
    actorKind: text("actor_kind").notNull(),
    actorId: text("actor_id").notNull(),
    feature: text("feature").notNull(),
    tier: text("tier").notNull(),
    uses: integer("uses").notNull().default(0),
    calls: integer("calls").notNull().default(0),
    inputTokens: bigint("input_tokens", { mode: "number" }).notNull().default(0),
    outputTokens: bigint("output_tokens", { mode: "number" }).notNull().default(0),
    units: integer("units").notNull().default(0),
    billedMicro: bigint("billed_micro", { mode: "number" }).notNull().default(0),
    listMicro: bigint("list_micro", { mode: "number" }).notNull().default(0),
    lastAt: timestamp("last_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.day, t.actorKind, t.actorId, t.feature, t.tier] }), index("ai_usage_actor_idx").on(t.actorId, t.feature), index("ai_usage_day_tier_idx").on(t.day, t.tier)],
);

/**
 * WHO WAS ACTIVE, a day at a time (`lib/domain/metrics/activity.ts`): one row
 * per signed-in person, UTC day, surface and course, written where a
 * signed-in action already reaches the server (a practice answer synced, a
 * chat turn, a speaking check, a game, the Stammtisch). Daily, weekly and
 * monthly active people across every surface, not only the chat. A guest
 * gets no row. No content, no time of day, no address. Deleted with the
 * account (`eraseActorData`); a row older than `ACTIVITY_KEEP_DAYS` is
 * removed by the next write.
 */
export const activityDays = pgTable(
  "activity_days",
  {
    day: date("day").notNull(),
    actorId: text("actor_id").notNull(),
    surface: text("surface").notNull(),
    course: course(),
  },
  (t) => [primaryKey({ columns: [t.day, t.actorId, t.surface] }), index("activity_days_actor_idx").on(t.actorId)],
);

/**
 * HOW FAR VISITORS GOT, as counts (`lib/domain/metrics/funnel.ts`): per UTC
 * day, step of a closed list, course and audience (`guest`, `free`, `plus`,
 * `max`), how many times the step was reached. No identity at all: two
 * people cannot be told apart in it, so nothing here is erased with an
 * account. `course` and `audience` are plain text so a reader slices them
 * without a join; every write names its course.
 */
export const funnelCounts = pgTable(
  "funnel_counts",
  {
    day: date("day").notNull(),
    step: text("step").notNull(),
    course: course(),
    audience: text("audience").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.step, t.course, t.audience] })],
);

/**
 * WHICH MODEL ANSWERED, a day at a time (`lib/domain/metrics/model-days.ts`,
 * fed from the one listener on every model call in `spend/usage.ts`): per
 * UTC day, feature, tier and the model that served, how many calls it
 * served, and of those how many it served as the FIRST link of the chain the
 * call started with (`served_first`) and how many after a link before it
 * failed or was refused (`fell_back`). `calls = served_first + fell_back`.
 * A model id and counts; nobody's, so nothing is erased with an account.
 */
export const aiModelDays = pgTable(
  "ai_model_days",
  {
    day: date("day").notNull(),
    feature: text("feature").notNull(),
    tier: text("tier").notNull(),
    model: text("model").notNull(),
    calls: integer("calls").notNull().default(0),
    servedFirst: integer("served_first").notNull().default(0),
    fellBack: integer("fell_back").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.feature, t.tier, t.model] })],
);

/**
 * Public phrase pages (`lib/domain/share/store.ts`, PRD §11): a phrase Heidi
 * gave, its meaning in one language, the site language it was shared from.
 * Nothing about who shared it (SH06). `status` is `published` until a page is
 * taken down (SH07). One row per phrase key (SH03).
 */
export const sharedPhrases = pgTable(
  "shared_phrases",
  {
    slug: text("slug").primaryKey(),
    // The course the phrase is in: one phrase page per phrase and course, so a
    // Zurich German «Merci vilmal» and a French «Merci» never share a key.
    course: course(),
    phraseKey: text("phrase_key").notNull(),
    phrase: text("phrase").notNull(),
    meaning: text("meaning").notNull(),
    meaningLang: text("meaning_lang").notNull(),
    locale: text("locale").notNull(),
    status: text("status").notNull().default("published"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("shared_phrases_key_idx").on(t.course, t.phraseKey)],
);

/**
 * What a native speaker said about a line of a situation.
 *
 * WHY. On 2026-11-28 none of the 793 lines of the situations had been read
 * by anybody who speaks the variety, and the pages say so. That is the first
 * thing a care home's own staff would notice. A reader goes through a scene
 * line by line and says "that is how we say it", "not like this" (with how
 * they would say it) or "not sure"; the owner reads the verdicts and corrects
 * the pack, and only then is a line marked reviewed (`Provenance`).
 *
 * NO ACCOUNT. The reader is a nurse who was sent a link; an account between
 * her and the first line is the end of the review. `reader` is a random id
 * her browser made up (`heidi.review.reader.v1`), which says only that two
 * verdicts came from the same browser. One row per reader and line: a reader
 * who changes their mind replaces their verdict.
 *
 * The line is stored AS IT WAS SHOWN, so a verdict on a line that has since
 * been corrected is not mistaken for one on the new wording.
 */
export const lineReviews = pgTable(
  "line_reviews",
  {
    reader: text("reader").notNull(),
    /**
     * The course whose line was shown. A scene id names a moment, not a
     * language, so `handover` line 0 is another sentence in each course.
     */
    course: course(),
    scene: text("scene").notNull(),
    line: integer("line").notNull(),
    /** `ok` | `other` (fine, but I say it differently) | `wrong` | `unsure`. */
    verdict: text("verdict").notNull(),
    /** How the reader would say it; only with `wrong` or `unsure`. */
    suggestion: text("suggestion"),
    /** Where the reader's own dialect is from, in their words, if they said. */
    origin: text("origin"),
    /**
     * Which invitation the reader came through (`?via=` on the link), so the
     * owner can tell a care home's own staff from a link passed round among
     * friends. A short code the sender chose, never a name.
     */
    via: text("via"),
    /** The line as the reader saw it. */
    shown: text("shown").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // Course in the key in two releases, like `progress_devices`: the expand
  // index (0060), then this primary key (0066).
  (t) => [
    primaryKey({ columns: [t.reader, t.course, t.scene, t.line] }),
    index("line_reviews_scene_idx").on(t.scene, t.line),
  ],
);

/**
 * What a speaker of an interface language says about one of Heidi's own
 * sentences in it: the buttons, the help, the explanations
 * (`lib/domain/review/interface.ts`). Same shape and the same reasons as
 * `line_reviews`: no account, a random id from the reader's browser, one row
 * per reader and sentence, and the sentence as shown, so a verdict on wording
 * that has since changed is not read as a verdict on the new wording.
 */
export const uiReviews = pgTable(
  "ui_reviews",
  {
    reader: text("reader").notNull(),
    /** Interface language: `rm`, `fr`, `it` … */
    locale: text("locale").notNull(),
    /** Where the sentence lives in the dictionary: `nativeReview.title`, `home.lead[2]`. */
    key: text("key").notNull(),
    /** `ok` | `other` (fine, but I would say it differently) | `wrong` | `unsure`. */
    verdict: text("verdict").notNull(),
    /** How the reader would say it; only when not `ok`. */
    suggestion: text("suggestion"),
    /** Which invitation brought them (`?via=`): a code the owner chose, never a name. */
    via: text("via"),
    shown: text("shown").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.reader, t.locale, t.key] }), index("ui_reviews_locale_idx").on(t.locale, t.key)],
);

/**
 * What anybody who uses Heidi says about a word or a dialect form
 * (`lib/domain/review/content.ts`): «that is not how we say it», with how
 * they would say it and where their dialect is from, if they like. The same
 * shape as `line_reviews` (no account, a random id from the browser), for
 * the content that is not a scene line: a course word, an atlas form.
 *
 * `via` is set when the reader came through an invitation; a learner who
 * taps «not right?» while learning has none. Both count; the owner sees
 * which is which.
 */
export const contentReviews = pgTable(
  "content_reviews",
  {
    reader: text("reader").notNull(),
    /** The course the word or form was shown in. */
    course: course(),
    /**
     * `word` (a course word, key = its headword), `atlas` (key = `<map>:<area>`),
     * `lexicon` (key = a concept id of `lib/lexicon`) or `question` (a challenge
     * question a player disagrees with, key = the practice item's id).
     */
    kind: text("kind").notNull(),
    key: text("key").notNull(),
    /** `other` (fine, but we say it differently) | `wrong` | `unsure` | `ok`. */
    verdict: text("verdict").notNull(),
    suggestion: text("suggestion"),
    origin: text("origin"),
    via: text("via"),
    /** The word or form as the reader saw it. */
    shown: text("shown").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.reader, t.course, t.kind, t.key] }), index("content_reviews_key_idx").on(t.course, t.kind, t.key)],
);

/** Raw bytes. Drizzle has no built-in column for them. */
const bytea = customType<{ data: Uint8Array }>({ dataType: () => "bytea" });

/**
 * A native speaker saying one line of a situation (`lib/domain/review/recordings.ts`
 * for why, for what consent means here, and for why the bytes are in the row).
 *
 * The same `reader` as `line_reviews`: a random id from the browser, no
 * account, no name. One row per reader and line; saying it again replaces the
 * take and puts it back to `new`. `status` is `new` until a person in the back
 * office has listened: only `approved` rows are ever served to learners.
 * `shown` is the line as it was said, so a recording of a wording corrected
 * since is not offered under the new one.
 */
export const lineRecordings = pgTable(
  "line_recordings",
  {
    id: uuid("id").primaryKey(),
    reader: text("reader").notNull(),
    /** The course the line was said in: see `line_reviews.course`. */
    course: course(),
    scene: text("scene").notNull(),
    line: integer("line").notNull(),
    shown: text("shown").notNull(),
    mime: text("mime").notNull(),
    bytes: integer("bytes").notNull(),
    durationMs: integer("duration_ms").notNull(),
    audio: bytea("audio").notNull(),
    origin: text("origin"),
    via: text("via"),
    /** `new` | `approved` | `rejected`. */
    status: text("status").notNull().default("new"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    /** The actor id of whoever listened and decided. */
    decidedBy: text("decided_by"),
    /** When the reader agreed that learners may hear it: the moment they sent it. */
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // Course-scoped (0060); the course-less one went in 0066.
    uniqueIndex("line_recordings_reader_course_line_idx").on(t.reader, t.course, t.scene, t.line),
    index("line_recordings_scene_idx").on(t.scene, t.status),
  ],
);

/**
 * The daily chat benchmark (`lib/domain/bench`): a fixed set of messages sent
 * through the real chat, and the translations also sent to the same models
 * WITHOUT Heidi's prompt or check, so the page can show what the check is
 * worth. One row per run; nothing in it is about a person.
 */
export const benchRuns = pgTable("bench_runs", {
  ranAt: timestamp("ran_at", { withTimezone: true }).primaryKey(),
  results: jsonb("results").notNull(),
});

/**
 * An account the owner linked by mail (`lib/domain/owner/link.ts`): somebody
 * who signs in through OrangeCat has no real address here, so `OWNER_EMAILS`
 * can never match them. A link mailed to the owner address and opened makes
 * that account an owner, with no change on the server.
 */
export const ownerLinks = pgTable("owner_links", {
  actorId: text("actor_id").primaryKey(),
  /** Which owner address the confirming mail went to. */
  confirmedBy: text("confirmed_by").notNull(),
  linkedAt: timestamp("linked_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * A run of the understanding test (`bench/understand.ts`): course lines the
 * chat was asked to explain with the line itself held back, each judged
 * against the line's known meaning. Started by hand; holds no person.
 */
export const understandRuns = pgTable("understand_runs", {
  ranAt: timestamp("ran_at", { withTimezone: true }).primaryKey(),
  results: jsonb("results").notNull(),
});

/**
 * A pilot asked for on a sector page (`/organisations/<sector>`): who, from
 * where, how to reach them, and what they wrote. The owner reads them at
 * `/api/owner/requests` and gets a mail for each when mail is set up.
 */
export const orgRequests = pgTable("org_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  sector: text("sector").notNull(),
  locale: text("locale").notNull(),
  name: text("name").notNull(),
  organisation: text("organisation").notNull(),
  role: text("role"),
  email: text("email").notNull(),
  people: text("people"),
  message: text("message"),
  /** When somebody in the back office marked it done (`/manage/inbox`). */
  handledAt: timestamp("handled_at", { withTimezone: true }),
  /** What was answered from the back office, and when; the mail itself went to `email`. */
  replyText: text("reply_text"),
  repliedAt: timestamp("replied_at", { withTimezone: true }),
  /** The campaign the page was reached with (`lib/domain/growth/links.ts` `campaignOf`), when it had one. */
  campaign: text("campaign"),
  /** Hash of the link in the confirmation mail that opens the pilot (`orgs.startPilot`). Null: it waits for the owner. */
  startToken: text("start_token").unique(),
  /** The one reminder that the link is still waiting (`orgs.remindStart`). */
  startRemindedAt: timestamp("start_reminded_at", { withTimezone: true }),
});

/**
 * The growth log (`lib/domain/growth/`): one row per thing the back office
 * did or learned while finding customers (a mail sent, a reply, a meeting,
 * an address, a post posted). Never updated; where a prospect stands is
 * computed from its rows. `subject` is `prospect:<id>` or `post:<id>`.
 */
export const growthEvents = pgTable(
  "growth_events",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    subject: text("subject").notNull(),
    kind: text("kind").notNull(),
    at: timestamp("at", { withTimezone: true }).notNull(),
    actorId: text("actor_id"),
    data: jsonb("data").notNull().default({}),
  },
  (t) => [index("growth_events_subject").on(t.subject, t.at)],
);

/**
 * The CRM (`lib/kits/crm`, stored by `lib/domain/growth/accounts.ts`): the
 * organisations a product sells to and the people there. `space` is the
 * workspace a row belongs to, so the back office can serve more than one
 * company once it leaves this app; Heidi's rows are all in "heidi". An
 * account is found again by `key` (name and place), never by a list's row
 * number. Every fact keeps where it was read (`provenance`).
 */
export const crmAccounts = pgTable(
  "crm_accounts",
  {
    space: text("space").notNull(),
    key: text("key").notNull(),
    name: text("name").notNull(),
    level: text("level").notNull(),
    parentKey: text("parent_key"),
    segment: text("segment").notNull(),
    kind: text("kind"),
    place: jsonb("place").notNull().default({}),
    phone: text("phone"),
    website: text("website"),
    email: text("email"),
    sizeValue: integer("size_value"),
    sizeUnit: text("size_unit"),
    tags: jsonb("tags").notNull().default([]),
    provenance: jsonb("provenance").notNull().default([]),
    /** What is known about the organisation beyond the list (its own words, a job ad), each with its source. */
    facts: jsonb("facts").notNull().default([]),
    status: text("status").notNull().default("listed"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.space, t.key] }), index("crm_accounts_parent").on(t.space, t.parentKey), index("crm_accounts_segment").on(t.space, t.segment, t.status)],
);

/**
 * Customer types (`lib/kits/crm/segments.ts`) a workspace changed or added.
 * The product's own types are defaults in code; a row here overrides their
 * fields one by one, or adds a type the product does not have. `profile` is
 * the type's words (audience, pain, promise, offer, roles, figures, list
 * sources). No person is stored here.
 */
export const crmSegments = pgTable(
  "crm_segments",
  {
    space: text("space").notNull(),
    id: text("id").notNull(),
    name: text("name").notNull(),
    profile: jsonb("profile").notNull().default({}),
    hidden: boolean("hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.space, t.id] })],
);

export const crmContacts = pgTable(
  "crm_contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    space: text("space").notNull(),
    accountKey: text("account_key").notNull(),
    role: text("role").notNull().default(""),
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    provenance: jsonb("provenance").notNull().default([]),
    state: text("state").notNull().default("unverified"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("crm_contacts_account").on(t.space, t.accountKey)],
);

/**
 * The back office's own two tables, defined by the package that owns the
 * rules (`@bitbaum/accountkit/auth/managers`, used in
 * `lib/domain/admin/people.ts`). `admin_invites`: a single-use link carrying
 * a role; only the hash of the link is kept. `admin_events`: who was let in,
 * by whom, and who was taken out, an append-only history written in the same
 * statement as the change itself; an account that is deleted stays in it as
 * nobody (`account/erase.ts`). Column for column what migrations 0028 and
 * 0030 created.
 */
export const { adminInvites, adminEvents } = createManagerTables();

/**
 * Heteronyms (`@bitbaum/accountkit/heteronyms`): circles of independent
 * identities under one keeper, plus single-use SHA-256 handover offers.
 */
export const { identityLinks, identityHandovers } = createHeteronymTables();

/**
 * Practising together (`lib/domain/play/`): a challenge behind a link, and a
 * live round with a six-digit code. Nicknames and scores, nothing else about
 * a person: no account, no address, no device id. A challenge and its players
 * go 30 days after it was made; a room and everything in it 2 hours after
 * anybody last touched it. Both are swept when somebody next opens or makes
 * one, never by a timer.
 *
 * `item_ids` are question ids of the course (`PACK_ITEMS`), in the order they
 * are asked; with `seed` they fix the questions and the order of every
 * question's options for every player.
 */
export const playChallenges = pgTable(
  "play_challenges",
  {
    id: text("id").primaryKey(),
    course: course(),
    /** What it is about: `all`, `area:<domain>` or `scene:<id>` (`play/subject.ts`). */
    subject: text("subject").notNull(),
    itemIds: jsonb("item_ids").$type<string[]>().notNull(),
    seed: integer("seed").notNull(),
    /**
     * The hash of the secret the maker's browser was given
     * (`play/challenge.ts`): it marks the maker's own go, so the others can
     * be compared with it. Null for a challenge made before 2026-12-16 or
     * from a group's page.
     */
    creatorHash: text("creator_hash"),
    /** The maker's actor id when they were signed in: whose browsers are told when somebody plays it. */
    creatorActor: text("creator_actor"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("play_challenges_created_idx").on(t.createdAt)],
);

/**
 * A challenge made from a group's page and posted in its chat
 * (`lib/domain/groups/play.ts`): so the group sees its own week of play,
 * and the board of its latest challenge. Goes when the group or the
 * challenge goes (a challenge lasts `CHALLENGE_DAYS`).
 */
export const groupChallenges = pgTable(
  "group_challenges",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => studyGroups.id, { onDelete: "cascade" }),
    challengeId: text("challenge_id")
      .notNull()
      .references(() => playChallenges.id, { onDelete: "cascade" }),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.challengeId] }), index("group_challenges_group_idx").on(t.groupId, t.createdAt)],
);

export const playChallengePlayers = pgTable(
  "play_challenge_players",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    challengeId: text("challenge_id")
      .notNull()
      .references(() => playChallenges.id, { onDelete: "cascade" }),
    nickname: text("nickname").notNull(),
    /** Right or wrong, per question, in the challenge's order. */
    answers: jsonb("answers").$type<boolean[]>().notNull(),
    right: integer("right").notNull(),
    /** How long the whole challenge took, as the player's browser measured it. */
    ms: integer("ms").notNull(),
    /**
     * The player chose to appear on the challenge's board (G03): opt-in at
     * hand-in. Private play is kept for the count and shows no rank. Rows
     * from before 2026-12-15 were all on the board, and stay there.
     */
    ranked: boolean("ranked").notNull().default(false),
    /** This go is the maker's own (they handed in the maker's secret). */
    creator: boolean("creator").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("play_challenge_players_challenge_idx").on(t.challengeId)],
);

/**
 * A live room. The one row every phone polls: `version` goes up whenever
 * something everybody must see changes (a player joins, a question opens or
 * closes), so a phone that is up to date is answered from this row alone.
 */
export const playRooms = pgTable(
  "play_rooms",
  {
    code: text("code").primaryKey(),
    course: course(),
    subject: text("subject").notNull(),
    itemIds: jsonb("item_ids").$type<string[]>().notNull(),
    seed: integer("seed").notNull(),
    /** sha256 of the host's secret, which only the host's browser holds. */
    hostHash: text("host_hash").notNull(),
    phase: text("phase").notNull().default("lobby"),
    q: integer("q").notNull().default(0),
    openedAt: timestamp("opened_at", { withTimezone: true }),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    touchedAt: timestamp("touched_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("play_rooms_touched_idx").on(t.touchedAt)],
);

export const playRoomPlayers = pgTable(
  "play_room_players",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomCode: text("room_code")
      .notNull()
      .references(() => playRooms.code, { onDelete: "cascade" }),
    /** sha256 of the player's secret, which only their browser holds. */
    tokenHash: text("token_hash").notNull(),
    nickname: text("nickname").notNull(),
    score: integer("score").notNull().default(0),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("play_room_players_name_idx").on(t.roomCode, t.nickname)],
);

/** One answer per player per question: the key is what makes a second tap count nothing. */
export const playRoomAnswers = pgTable(
  "play_room_answers",
  {
    roomCode: text("room_code")
      .notNull()
      .references(() => playRooms.code, { onDelete: "cascade" }),
    q: integer("q").notNull(),
    playerId: uuid("player_id")
      .notNull()
      .references(() => playRoomPlayers.id, { onDelete: "cascade" }),
    choice: integer("choice").notNull(),
    right: boolean("right").notNull(),
    points: integer("points").notNull(),
    ms: integer("ms").notNull(),
  },
  (t) => [primaryKey({ columns: [t.roomCode, t.q, t.playerId] })],
);

/**
 * The Stammtisch (`lib/domain/stammtisch/`): people who are learning talk to
 * each other in Zurich German, two at a table or a few, with Heidi between
 * them. Every statement is in `stammtisch/store.ts`.
 *
 * WHAT IS KEPT, AND FOR HOW LONG. A table, its seats and its messages go
 * together, `idleMinutes` (the rulebook) after anybody last touched the
 * table; they are swept when somebody next asks for a table, never by a
 * timer. What outlives a table: a person's standing (`stammtisch_people`),
 * who they blocked, a report with the lines it is about, and the events the
 * numbers are counted from, which hold no text.
 */
export const stammtischTables = pgTable(
  "stammtisch_tables",
  {
    /** Random, and for a private table the link is the key (like a group's invite). */
    id: text("id").primaryKey(),
    course: course(),
    /** `pair` or `group` (`stammtisch/table.ts`). */
    kind: text("kind").notNull(),
    seats: integer("seats").notNull(),
    /** Strangers may be seated here. False for a table made to be shared by link. */
    open: boolean("open").notNull().default(true),
    /** `{ kind: "scene", id }` or `{ kind: "own", text }` (`stammtisch/topics.ts`). */
    topic: jsonb("topic").$type<{ kind: "scene"; id: string } | { kind: "own"; text: string }>().notNull(),
    /** Heidi sits at the table: she answers while one person is alone at it. */
    heidi: boolean("heidi").notNull().default(false),
    /** Lines in Zurich German so far, everybody's together: the table's shared goal. */
    meter: integer("meter").notNull().default(0),
    /** Goes up with everything a phone must see; an up-to-date phone is answered from this row. */
    version: integer("version").notNull().default(1),
    lastSeq: integer("last_seq").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    touchedAt: timestamp("touched_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("stammtisch_tables_touched_idx").on(t.touchedAt), index("stammtisch_tables_open_idx").on(t.open, t.kind)],
);

export const stammtischSeats = pgTable(
  "stammtisch_seats",
  {
    tableId: text("table_id")
      .notNull()
      .references(() => stammtischTables.id, { onDelete: "cascade" }),
    actorId: text("actor_id").notNull(),
    /** The seat's number at this table: what other phones name a person by, never the account id. */
    n: integer("n").notNull(),
    name: text("name").notNull(),
    /** The mouth filter: Heidi helps what this person sends into Zurich German. */
    mouth: boolean("mouth").notNull().default(true),
    /** The ear filter: Heidi screens what this person receives. */
    ears: boolean("ears").notNull().default(true),
    /** Set when this person was moved away from the others: the last line of the table they still share. */
    shadowSeq: integer("shadow_seq"),
    /** Flagged messages at this table; confident misses of the dialect in a row. */
    flagged: integer("flagged").notNull().default(0),
    misses: integer("misses").notNull().default(0),
    mutedUntil: timestamp("muted_until", { withTimezone: true }),
    /** Lines written in Zurich German unaided; lines sent the way Heidi suggested; points. */
    own: integer("own").notNull().default(0),
    helped: integer("helped").notNull().default(0),
    points: integer("points").notNull().default(0),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
    seenAt: timestamp("seen_at", { withTimezone: true }).notNull().defaultNow(),
    leftAt: timestamp("left_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.tableId, t.actorId] }),
    index("stammtisch_seats_actor_idx").on(t.actorId),
    // Two people sitting down at the same instant cannot both be seat n: the second statement fails and `sit` asks again.
    uniqueIndex("stammtisch_seats_table_n_idx").on(t.tableId, t.n),
  ],
);

export const stammtischMessages = pgTable(
  "stammtisch_messages",
  {
    tableId: text("table_id")
      .notNull()
      .references(() => stammtischTables.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    /** An account id, or `heidi`. */
    authorId: text("author_id").notNull(),
    /** What was written. */
    body: text("body").notNull(),
    /** What a filtered reader gets, where it differs: Heidi's Zurich German, or the line put in a flagged message's place. Null with `filtered` means nothing is shown. */
    shown: text("shown"),
    /** `own` | `suggested` | `auto` | `plain` | `filtered` (`stammtisch/decide.ts`). */
    treatment: text("treatment").notNull(),
    flag: text("flag").notNull().default("ok"),
    /** Sent with the sender's mouth filter off: a reader whose ear filter is off too reads it as written. */
    unhelped: boolean("unhelped").notNull().default(false),
    /** `all`, or the one account that sees it (a person moved away, and what is answered to them). */
    audience: text("audience").notNull().default("all"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.tableId, t.seq] })],
);

/** One row per person who has opened the Stammtisch: their standing, their day, their totals. */
export const stammtischPeople = pgTable("stammtisch_people", {
  actorId: text("actor_id").primaryKey(),
  /** When they said they are an adult. Without it, no table. */
  adultAt: timestamp("adult_at", { withTimezone: true }),
  /** X01: the date of birth given with it (`YYYY-MM-DD`), checked again on every seat. Null on rows from before: asked once more. */
  born: text("born"),
  strikes: integer("strikes").notNull().default(0),
  strikesAt: timestamp("strikes_at", { withTimezone: true }),
  suspendedUntil: timestamp("suspended_until", { withTimezone: true }),
  /** How many situations their browser said they can follow, last time they asked for a table. */
  learned: integer("learned").notNull().default(0),
  /** The day `used` counts (UTC, `YYYY-MM-DD`), and the messages sent on it that cost a model call. */
  day: text("day"),
  used: integer("used").notNull().default(0),
  tables: integer("tables").notNull().default(0),
  goals: integer("goals").notNull().default(0),
  own: integer("own").notNull().default(0),
  helped: integer("helped").notNull().default(0),
  /**
   * Suggestions by shared interests (`stammtisch/match.ts`): off until the
   * person switches them on in their profile. While off, `interests`,
   * `level` and `handle` are empty, and switching off empties them again.
   */
  meet: boolean("meet").notNull().default(false),
  /** The interests they share, as `INTERESTS` ids; only while `meet` is on. */
  interests: jsonb("interests").notNull().default([]),
  /** The reading level they said they follow (1–3); only while `meet` is on. */
  level: integer("level"),
  /** The first name or handle they chose to be suggested by; only while `meet` is on. Never an address. */
  handle: text("handle"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Somebody a person does not want to be seated with again. Either way round keeps them apart. */
export const stammtischBlocks = pgTable(
  "stammtisch_blocks",
  {
    actorId: text("actor_id").notNull(),
    blockedId: text("blocked_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.actorId, t.blockedId] })],
);

/**
 * A report. It keeps the reported person's last lines as they were written,
 * because a report with nothing to read cannot be judged; that is the one
 * place a table's words outlive the table.
 */
export const stammtischReports = pgTable(
  "stammtisch_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tableId: text("table_id").notNull(),
    reporterId: text("reporter_id").notNull(),
    reportedId: text("reported_id").notNull(),
    reportedName: text("reported_name").notNull(),
    reason: text("reason").notNull(),
    excerpt: jsonb("excerpt").$type<{ body: string; flag: string; at: string }[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    /** `dismissed` | `suspended`. */
    resolution: text("resolution"),
  },
  (t) => [index("stammtisch_reports_open_idx").on(t.resolvedAt, t.createdAt)],
);

/** What happened, without what was said: the rows the Stammtisch's numbers are counted from (`stammtisch/metrics.ts`). */
export const stammtischEvents = pgTable(
  "stammtisch_events",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
    name: text("name").notNull(),
    detail: text("detail"),
    actorId: text("actor_id"),
    tableId: text("table_id"),
    n: integer("n"),
  },
  (t) => [index("stammtisch_events_name_at_idx").on(t.name, t.at)],
);

/** The rulebook as the owner set it (`stammtisch/rulebook.ts`); no row means the defaults. */
export const stammtischRules = pgTable("stammtisch_rules", {
  course: text("course").primaryKey(),
  rules: jsonb("rules").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedBy: text("updated_by"),
});

/**
 * Language exchange (`lib/domain/exchange/`): adults who opted in find
 * partners by language and write to each other in the app. Every statement is
 * in `exchange/store.ts`; who may see or write to whom is decided there and in
 * `exchange/service.ts`, never in a screen.
 *
 * WHAT IS KEPT. A profile only while its owner keeps it (hide is one tap,
 * delete removes the row and every conversation it is in). No photo, no
 * address, no email: a handle, an emoji, a city at most. The date of birth is
 * kept so the adult rule is checked again on every message, not only once.
 * Blocks are `stammtisch_blocks`, reports `stammtisch_reports`, a suspension
 * `stammtisch_people`: one moderation system for the Stammtisch and this.
 */
export const exchangeProfiles = pgTable(
  "exchange_profiles",
  {
    actorId: text("actor_id").primaryKey(),
    /** Random; what a browser names a profile by. Never the account id. */
    publicId: text("public_id").notNull(),
    handle: text("handle").notNull(),
    /** One of `exchange/languages.ts`'s AVATARS: v1 takes no uploads. */
    avatar: text("avatar").notNull(),
    /** A city at most, never an address. */
    city: text("city"),
    born: date("born").notNull(),
    /** When they stated they are 18 or older, with the date of birth. */
    adultAt: timestamp("adult_at", { withTimezone: true }).notNull(),
    /** `[{ lang, level }]` (`exchange/languages.ts`). */
    speaks: jsonb("speaks").notNull().default([]),
    learns: jsonb("learns").notNull().default([]),
    /** One tap off: out of every list at once, the profile kept. */
    visible: boolean("visible").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("exchange_profiles_public_idx").on(t.publicId), index("exchange_profiles_visible_idx").on(t.visible, t.updatedAt)],
);

/** One conversation between two people; `a` < `b`, so a pair has one. */
export const exchangeConversations = pgTable(
  "exchange_conversations",
  {
    id: text("id").primaryKey(),
    a: text("a").notNull(),
    b: text("b").notNull(),
    /** Who wrote first: counted against their day's new conversations. */
    startedBy: text("started_by").notNull(),
    lastSeq: integer("last_seq").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastAt: timestamp("last_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("exchange_conversations_pair_idx").on(t.a, t.b),
    index("exchange_conversations_started_idx").on(t.startedBy, t.createdAt),
    // What the retention sweep reads (`EXCHANGE_MESSAGE_RETENTION_DAYS`).
    index("exchange_conversations_last_idx").on(t.lastAt),
  ],
);

/**
 * THE DAY'S NEW CONVERSATIONS, one row per slot (`exchange/store.ts`,
 * `takeStart`): a person has at most MAX_NEW_PER_DAY slots, and a slot is
 * taken again only once it is a day old, so the primary key is the cap and
 * two requests at once cannot both take the last one. Kept apart from the
 * profile and the conversations on purpose: deleting and re-creating a
 * profile does not give the day back.
 */
export const exchangeStarts = pgTable(
  "exchange_starts",
  {
    actorId: text("actor_id").notNull(),
    slot: integer("slot").notNull(),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.actorId, t.slot] })],
);

/**
 * REMOVED FOR GOOD: the owner confirmed a report (`exchange/service.ts`,
 * `removeForGood`). The profile, its conversations and any tutor rows are
 * deleted with it; this row is what keeps the person from opting in again.
 * It goes when the account itself is deleted.
 */
export const exchangeBans = pgTable("exchange_bans", {
  actorId: text("actor_id").primaryKey(),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

export const exchangeMessages = pgTable(
  "exchange_messages",
  {
    conversationId: text("conversation_id")
      .notNull()
      .references(() => exchangeConversations.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    authorId: text("author_id").notNull(),
    body: text("body").notNull(),
    /**
     * What the contact filter found (`exchange/contact.ts`), comma-separated; empty when nothing.
     * `tone`: Heidi rewrote a rude line before it was stored (`exchange/tone.ts`); the original is kept nowhere.
     */
    flags: text("flags").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /**
     * The id the sender's browser gave the message before it was stored (the messenger's `clientId`):
     * one row per conversation and client id, so a send that is tried again never stores a second line.
     * Null on lines sent before this column existed.
     */
    clientId: text("client_id"),
  },
  (t) => [primaryKey({ columns: [t.conversationId, t.seq] }), uniqueIndex("exchange_messages_client_idx").on(t.conversationId, t.clientId)],
);

/**
 * WHAT ONE READER HAS DONE WITH ONE CONVERSATION (`exchange/store.ts`): how
 * far they have read (`read_seq`: the unread count and the other side's
 * "read" tick), whether they pinned or muted it, which lines they took off
 * their own screen (`hidden`, a list of `seq`), and up to where they cleared
 * it (`cleared_seq`: off their list until a newer line arrives; -1 is a
 * conversation cleared before anybody had written in it). One row per
 * reader and conversation, made on first use. Nothing here changes what the
 * other person sees, and a hidden line stays in `exchange_messages` for a
 * report. Deleted with the conversation.
 */
export const exchangeReads = pgTable(
  "exchange_reads",
  {
    conversationId: text("conversation_id")
      .notNull()
      .references(() => exchangeConversations.id, { onDelete: "cascade" }),
    actorId: text("actor_id").notNull(),
    readSeq: integer("read_seq").notNull().default(0),
    pinned: boolean("pinned").notNull().default(false),
    muted: boolean("muted").notNull().default(false),
    hidden: jsonb("hidden").$type<number[]>().notNull().default([]),
    clearedSeq: integer("cleared_seq").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.conversationId, t.actorId] })],
);

/**
 * A VOICE NOTE in a private exchange conversation (`exchange/voice-note.ts`
 * for the rule): the audio of the line `(conversation_id, seq)`, whose body is
 * empty and whose flags say `voice:<ms>`. Kept like `line_recordings`, the
 * bytes in the row. Heard by the two people of that conversation only; gone
 * with the line, the conversation and either account, and after
 * VOICE_NOTE_RETENTION_DAYS.
 */
export const exchangeVoiceNotes = pgTable(
  "exchange_voice_notes",
  {
    conversationId: text("conversation_id").notNull(),
    seq: integer("seq").notNull(),
    authorId: text("author_id").notNull(),
    mime: text("mime").notNull(),
    bytes: integer("bytes").notNull(),
    durationMs: integer("duration_ms").notNull(),
    audio: bytea("audio").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.conversationId, t.seq] }),
    foreignKey({ columns: [t.conversationId, t.seq], foreignColumns: [exchangeMessages.conversationId, exchangeMessages.seq], name: "exchange_voice_notes_message_fk" }).onDelete("cascade"),
    index("exchange_voice_notes_created_idx").on(t.createdAt),
    index("exchange_voice_notes_author_idx").on(t.authorId),
  ],
);

/**
 * A PRIVATE PARTNER CALL (`exchange/call.ts`): who called whom in which
 * conversation, and where the call is (`ringing` | `active` | `ended`). No
 * audio, ever: calls are not recorded. `caller_seen`/`callee_seen` are when
 * each side last asked, so a side that went away ends the call. An ended call
 * is deleted the next time either starts one; all go with the conversation.
 */
export const exchangeCalls = pgTable(
  "exchange_calls",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => exchangeConversations.id, { onDelete: "cascade" }),
    callerId: text("caller_id").notNull(),
    calleeId: text("callee_id").notNull(),
    state: text("state").notNull().default("ringing"),
    endedReason: text("ended_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    callerSeen: timestamp("caller_seen", { withTimezone: true }).notNull().defaultNow(),
    calleeSeen: timestamp("callee_seen", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("exchange_calls_conversation_idx").on(t.conversationId, t.state), index("exchange_calls_callee_idx").on(t.calleeId, t.state)],
);

/**
 * What the two browsers of a call tell each other to connect (`call.ts`,
 * SIGNAL_KINDS): offers, answers, network candidates, mute. Deleted the
 * moment the call ends, and with the call.
 */
export const exchangeCallSignals = pgTable(
  "exchange_call_signals",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    callId: text("call_id")
      .notNull()
      .references(() => exchangeCalls.id, { onDelete: "cascade" }),
    fromId: text("from_id").notNull(),
    kind: text("kind").notNull(),
    payload: jsonb("payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("exchange_call_signals_call_idx").on(t.callId, t.id)],
);

/** A profile somebody reported: hidden from them alone (a block hides both ways). */
export const exchangeHides = pgTable(
  "exchange_hides",
  {
    actorId: text("actor_id").notNull(),
    hiddenId: text("hidden_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.actorId, t.hiddenId] })],
);

/**
 * THE MODERATION LOG (`exchange/moderation.ts`): what was done for safety, by
 * whom, to whom: a report, a block, a refused contact detail, a profile hidden
 * or deleted. Never a message's text (a report keeps its own excerpt). Read
 * for moderation only, and deleted after `MODERATION_RETENTION_MS` at the
 * next write, by no timer and no outside service.
 */
export const exchangeModerationLog = pgTable(
  "exchange_moderation_log",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
    action: text("action").notNull(),
    actorId: text("actor_id").notNull(),
    targetId: text("target_id"),
    /** A reason, a list of contact kinds, a count: a code, never free text. */
    detail: text("detail"),
  },
  (t) => [index("exchange_moderation_log_at_idx").on(t.at), index("exchange_moderation_log_target_idx").on(t.targetId, t.at)],
);

/**
 * Unpaid tutors (`exchange/tutors.ts`), behind `HEIDI_TUTORS_ENABLED`. A
 * label, not a gate: «self-declared, unverified». No price, no payment.
 */
export const tutorProfiles = pgTable("tutor_profiles", {
  actorId: text("actor_id").primaryKey(),
  /** When they accepted the code of conduct. */
  conductAt: timestamp("conduct_at", { withTimezone: true }).notNull(),
  about: text("about").notNull().default(""),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A table a tutor hosts: learners ask for a seat, the tutor says yes. */
export const tutorTables = pgTable(
  "tutor_tables",
  {
    id: text("id").primaryKey(),
    tutorId: text("tutor_id").notNull(),
    title: text("title").notNull(),
    lang: text("lang").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    seats: integer("seats").notNull(),
    /** Seats the tutor has given: counted on this row so the limit is exact when two are accepted at once. */
    accepted: integer("accepted").notNull().default(0),
    /** The private Stammtisch table, once the tutor opened it. */
    stammtischId: text("stammtisch_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("tutor_tables_starts_idx").on(t.startsAt)],
);

export const tutorSeats = pgTable(
  "tutor_seats",
  {
    tableId: text("table_id")
      .notNull()
      .references(() => tutorTables.id, { onDelete: "cascade" }),
    learnerId: text("learner_id").notNull(),
    /** `requested` | `accepted` | `declined`. */
    status: text("status").notNull().default("requested"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.tableId, t.learnerId] }), index("tutor_seats_learner_idx").on(t.learnerId)],
);

/** One review per learner per tutor, only from somebody the tutor seated. */
export const tutorReviews = pgTable(
  "tutor_reviews",
  {
    tutorId: text("tutor_id").notNull(),
    reviewerId: text("reviewer_id").notNull(),
    stars: integer("stars").notNull(),
    body: text("body").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.tutorId, t.reviewerId] })],
);

/**
 * Articles from free, openly licensed sources, retold for reading
 * (`lib/domain/reading/ingest.ts`). A row is stored only when its source's
 * licence is on the allow-list or it is retold in own words (`lib/server/news/sources.ts`); the row
 * keeps what attribution needs: title, link, source, licence and its URL,
 * when it was read, and a hash of what was read.
 *
 * `excerpt` is the source's own text the retelling is made from, kept only
 * because the licence allows it (CC BY-SA); it is the model's input and is
 * never shown as the reading text.
 */
export const readingArticles = pgTable(
  "reading_articles",
  {
    id: text("id").primaryKey(),
    source: text("source").notNull(),
    title: text("title").notNull(),
    link: text("link").notNull(),
    licence: text("licence").notNull(),
    licenceUrl: text("licence_url").notNull(),
    retrievedAt: timestamp("retrieved_at", { withTimezone: true }).notNull(),
    /** When the source published it, from the feed; null when the feed gave no date. What "published <date>" on the reading screen shows. */
    publishedAt: timestamp("published_at", { withTimezone: true }),
    contentHash: text("content_hash").notNull(),
    excerpt: text("excerpt").notNull(),
    /** The interests it is about, as `INTERESTS` ids (`interestsOfText`), filled when it is retold. */
    interests: jsonb("interests").notNull().default([]),
  },
  (t) => [uniqueIndex("reading_articles_hash_idx").on(t.contentHash), index("reading_articles_retrieved_idx").on(t.retrievedAt)],
);

/** One retelling of an article at one reading level, cached: an article is retold once per level, never per request. */
export const readingRetellings = pgTable(
  "reading_retellings",
  {
    articleId: text("article_id")
      .notNull()
      .references(() => readingArticles.id, { onDelete: "cascade" }),
    level: integer("level").notNull(),
    title: text("title").notNull(),
    /** `ReadingSentence[]`: target, bridge, and meanings by reader language. */
    sentences: jsonb("sentences").notNull(),
    /** `StoryQuestion[]` the model wrote in the same call, gated; empty: the screen makes its own from the words. */
    questions: jsonb("questions").notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.articleId, t.level] })],
);

/**
 * THE FRANC METER'S LEDGER (`lib/domain/spend/meter.ts`): what one paying
 * person's model calls have cost Heidi, in millionths of a franc.
 *
 * One row per piece of work that could bill (a chat turn, a writing-help
 * tap, a tone check). It is written BEFORE the work, as a hold of the most
 * the work can cost (`state` `held`), and settled after to what it did cost
 * (`committed`), or to nothing when no billed model answered (`released`).
 * The cap is the sum of a person's rows of the last thirty days, holds
 * included, so two requests at once cannot both pass it.
 *
 * NOT `usage_meter`: that table counts units (clips, seconds, taps) per
 * period; this one counts money over a sliding window, and a unit there is
 * never a franc here.
 *
 * No prompt, no answer, no model name: an amount, a kind and a time.
 * Deleted with the account (`eraseActorData`).
 */
export const spendLedger = pgTable(
  "spend_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: text("actor_id").notNull(),
    kind: text("kind").notNull(),
    /**
     * Millionths of the payer's currency: the hold while `held`, the cost once
     * `committed`, 0 once `released`. `heidi` rows are francs Heidi pays; an
     * `own-key` row is dollars on a reader's own vendor key (`own-key.ts`).
     */
    micro: bigint("micro", { mode: "number" }).notNull(),
    state: text("state").notNull().default("held"),
    /** Who pays: `heidi` (francs, the subscriber's cap) or `own-key` (dollars, the reader's own cap; `actor_id` is then `key:<hash>`). */
    payer: text("payer").notNull().default("heidi"),
    /** The tier the work was served as, for the owner's money view. */
    tier: text("tier"),
    /** The models that answered, comma-separated, written at settle. */
    models: text("models"),
    /** The organisation whose cap this row was held against (AI07); null when none. */
    orgId: uuid("org_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    settledAt: timestamp("settled_at", { withTimezone: true }),
  },
  (t) => [index("spend_ledger_actor_idx").on(t.actorId, t.createdAt), index("spend_ledger_org_idx").on(t.orgId, t.createdAt)],
);

/**
 * WHAT PEOPLE PAID, one row per payment (`lib/pay/revenue.ts`): a subscription
 * invoice, a one-time pass, a gift. The franc cap of a paying person is a
 * share of what they actually paid (`lib/config/spend.ts`), and the owner's
 * money view sets this against `spend_ledger`. Keyed by the provider's own id,
 * so a webhook delivered twice writes once. `actor_id` may be unknown when an
 * invoice arrives before its checkout; it is then read through
 * `subscription_id` (`pay_subscriptions`).
 */
export const revenueLedger = pgTable(
  "revenue_ledger",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id"),
    subscriptionId: text("subscription_id"),
    /** `stripe-invoice`, `pass`, `gift`. */
    source: text("source").notNull(),
    planId: text("plan_id"),
    /** In the currency's smallest unit (rappen), as the provider reported it. */
    amount: bigint("amount", { mode: "number" }).notNull(),
    currency: text("currency").notNull(),
    /** The time this payment pays for: the cap spreads it over these days. */
    coversFrom: timestamp("covers_from", { withTimezone: true }).notNull(),
    coversUntil: timestamp("covers_until", { withTimezone: true }).notNull(),
    /** The day the owner said the money was given back (`lib/pay/orangecat-refund.ts`): no revenue, and nothing it still pays for. */
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("revenue_ledger_actor_idx").on(t.actorId, t.coversUntil), index("revenue_ledger_sub_idx").on(t.subscriptionId)],
);

/**
 * WHAT THE COMPANY SPENDS AND HOLDS, AS THE OWNER ENTERED IT
 * (`/manage/money/costs`, `domain/owner/costs.ts`): costs no table records by
 * itself (hosting, tools, marketing, salaries) and the cash in the bank. The
 * metrics board reads them (`domain/owner/metrics-source.ts`). Model calls are
 * not entered here: the meter records them (`spend_ledger`).
 *
 * `kind`: `recurring` (an amount every `every_months` months from `starts_at`
 * until `ends_at`, or still running), `once` (an amount on `starts_at`) or
 * `cash` (the bank balance on `starts_at`; the latest counts).
 */
export const costEntries = pgTable(
  "cost_entries",
  {
    id: text("id").primaryKey(),
    kind: text("kind").notNull(),
    /** The metrics kit's category (`cogs.hosting`, `opex.marketing`, …); null for cash. */
    category: text("category"),
    /** What it is, in the owner's words ("Server", "Newsletter ad"). */
    note: text("note").notNull().default(""),
    /** In rappen. */
    amount: bigint("amount", { mode: "number" }).notNull(),
    currency: text("currency").notNull().default("CHF"),
    everyMonths: integer("every_months"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** For a loan: lender, monthly payment, rate, maturity and covenants (`lib/domain/owner/costs.ts`). */
    detail: jsonb("detail"),
  },
  (t) => [index("cost_entries_kind_idx").on(t.kind, t.startsAt)],
);

/**
 * READ-ONLY KEYS TO THE METRICS FEED (`/api/metrics/v1`), one per outside
 * reader: an investor, a lender, a funder. The owner makes and revokes them
 * on `/manage/money/sharing`. Only the key's SHA-256 is stored: the key is
 * shown once, when it is made. `lens` is what the reader sees
 * (`@bitbaum/adminkit/metrics, lenses.ts`); `uses` and `last_used_at` say whether and
 * when they read it.
 */
export const metricShares = pgTable(
  "metric_shares",
  {
    id: text("id").primaryKey(),
    label: text("label").notNull(),
    lens: text("lens").notNull(),
    tokenHash: text("token_hash").notNull(),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    uses: integer("uses").notNull().default(0),
  },
  (t) => [uniqueIndex("metric_shares_token_idx").on(t.tokenHash)],
);

/**
 * LINKS TO THE PRESENTATION (`/investors/<token>`), one per person it was sent
 * to, made on `/manage/investors`. The token is stored as it is, unlike a
 * metrics key's hash: what it opens holds nothing that would hurt if read by a
 * stranger (`lib/config/investors.ts`), and the owner must be able to copy a
 * link again after losing it. `opens` counts readers, not link previews and
 * not the owner (`lib/domain/owner/investor-links.ts`).
 */
export const investorLinks = pgTable(
  "investor_links",
  {
    id: text("id").primaryKey(),
    /** Whoever it was made for, as the owner wrote it; the presentation greets them with it. */
    label: text("label").notNull(),
    /** `Interest` in `lib/config/investors.ts`: how the presentation ends. */
    interest: text("interest").notNull().default("invest"),
    token: text("token").notNull(),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    lastOpenedAt: timestamp("last_opened_at", { withTimezone: true }),
    opens: integer("opens").notNull().default(0),
  },
  (t) => [uniqueIndex("investor_links_token_idx").on(t.token)],
);

/**
 * THE OWNER'S DEADLINES (`/manage/money/deadlines`, `lib/kits/deadlines`):
 * what is due, when, to whom, and what happens if it is missed, entered once.
 * `every_months` null is once, on `first_due`; otherwise it repeats from
 * `first_due` until `until`. A lender's reporting duty is not here: it is
 * kept with the loan (`cost_entries.detail`).
 */
export const portalDeadlines = pgTable("portal_deadlines", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  /** `lib/kits/deadlines` `Kind`: lender, investor, tax, accounts, grant, renewal, other. */
  kind: text("kind").notNull().default("other"),
  everyMonths: integer("every_months"),
  firstDue: date("first_due").notNull(),
  until: date("until"),
  recipient: text("recipient").notNull().default(""),
  /** What happens if it is missed, in the owner's or the source's words. */
  missed: text("missed").notNull().default(""),
  /** Where that was read. */
  source: text("source").notNull().default(""),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * THE "SENT ON" LOG: one row per due day that was met, for a deadline or a
 * lender's pack (`subject` is `entry:<id>`, `loan:<lender>`, …). `due` is
 * the due day it settles, `sent_on` the day it went out.
 */
export const portalSent = pgTable(
  "portal_sent",
  {
    subject: text("subject").notNull(),
    due: date("due").notNull(),
    sentOn: date("sent_on").notNull(),
    recipient: text("recipient").notNull().default(""),
    note: text("note").notNull().default(""),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.subject, t.due], name: "portal_sent_subject_due_pk" })],
);

/**
 * THE OWNER'S PLAN (`/manage/money/plan`, `@bitbaum/adminkit/metrics, plan.ts`): one
 * line per figure and span of months, an amount per month in rappen. A later
 * line wins where two cover the same month, so a re-plan keeps the old one.
 */
export const planLines = pgTable("plan_lines", {
  id: text("id").primaryKey(),
  /** revenue, cogs, opex, netResult, mrr. */
  figure: text("figure").notNull(),
  amount: bigint("amount", { mode: "number" }).notNull(),
  currency: text("currency").notNull().default("CHF"),
  /** `YYYY-MM`. */
  fromMonth: text("from_month").notNull(),
  untilMonth: text("until_month"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * THE MONTHLY UPDATE, AS DRAFTED AND AS SENT (`/manage/money/update`,
 * `@bitbaum/adminkit/metrics, update.ts`): `audience` insider or outsider, `body` the
 * text the owner kept, `model` what drafted it (empty: written without a
 * model). Sent only when the owner presses send; `sent_to` lists to whom.
 */
export const investorUpdates = pgTable("investor_updates", {
  id: text("id").primaryKey(),
  /** The month it reports on, `YYYY-MM`. */
  month: text("month").notNull(),
  audience: text("audience").notNull(),
  body: text("body").notNull(),
  model: text("model").notNull().default(""),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  sentTo: text("sent_to").notNull().default(""),
});

/**
 * FOUNDATION FINAL REPORTS (`/manage/money/foundation`, `lib/kits/foundation`):
 * one per funded project, in the funder's form. `body` is the kit's
 * `FinalReport`; `until` (the project's end) is kept apart so the deadline
 * calendar can read when the report is due.
 */
export const foundationReports = pgTable("foundation_reports", {
  id: text("id").primaryKey(),
  funder: text("funder").notNull(),
  title: text("title").notNull().default(""),
  until: date("until"),
  body: jsonb("body").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * EVERY GRANT OF DAYS THAT WAS NOT A PERSON'S OWN PAYMENT (`lib/pay/grants.ts`):
 * a code redeemed, a gift redeemed, an invite reward. One row per grant; the
 * unique key makes each one happen once (`ref` is the code's hash for a code
 * or a gift, and the invitee's id for an invite reward).
 *
 * The pass itself is still the one `entitlements` row; this is the record of
 * what moved its end, and what the invite caps are counted from.
 */
export const entitlementGrants = pgTable(
  "entitlement_grants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: text("actor_id").notNull(),
    /** `code` | `gift` | `invite`. */
    source: text("source").notNull(),
    ref: text("ref").notNull(),
    days: integer("days").notNull(),
    /** The courses this grant added to the pass (AI07). Null before the column existed: the default course. */
    courses: text("courses").array(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("entitlement_grants_once_idx").on(t.actorId, t.source, t.ref), index("entitlement_grants_actor_idx").on(t.actorId, t.createdAt)],
);

/** A person's invite link: one per person, a random code that says nothing about them (`lib/pay/invites.ts`). */
export const inviteLinks = pgTable(
  "invite_links",
  {
    code: text("code").primaryKey(),
    inviterId: text("inviter_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("invite_links_inviter_idx").on(t.inviterId)],
);

/**
 * Who came through whose invite link: one row per invitee, the first link
 * they accepted. `pending` until their first real session; then `granted`
 * (both got their days) or `capped` (the inviter had reached the maximum).
 * Deleted with either account, so an invitee who leaves while pending earns
 * the inviter nothing.
 */
export const inviteAttributions = pgTable(
  "invite_attributions",
  {
    inviteeId: text("invitee_id").primaryKey(),
    inviterId: text("inviter_id").notNull(),
    outcome: text("outcome").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    qualifiedAt: timestamp("qualified_at", { withTimezone: true }),
  },
  (t) => [index("invite_attributions_inviter_idx").on(t.inviterId, t.qualifiedAt)],
);

/**
 * AN ORGANISATION AS A CUSTOMER (`lib/domain/orgs/store.ts`): a care home, a
 * hospital's training centre, a language school. It has seats, an admin (the
 * person who runs the pilot on their side) and teams.
 *
 * Two links, both secrets of which only the SHA-256 is stored:
 *   - `admin_token`: given by the owner to the organisation's contact; the
 *     first signed-in person to open it becomes the admin, and it is spent;
 *   - `join_token`: the admin hands it to staff; joining takes a seat and
 *     grants `pass_days` of the pass, once per person and organisation
 *     (`entitlement_grants`, source `org`). Rotatable by the admin.
 *
 * `sector` is the situation domain the organisation works in (`care`, …): its
 * teams' focus and its check.
 */
export const organisations = pgTable("organisations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  sector: text("sector").notNull(),
  seats: integer("seats").notNull(),
  passDays: integer("pass_days").notNull(),
  course: course(),
  /**
   * The explicit list of courses a seat gives (AI07). Null on an organisation
   * made before the list existed: `course` alone. A course launched later is
   * NOT added to anybody's seat by itself; the owner adds it to the list.
   */
  courses: text("courses").array(),
  /**
   * The admin's usage control: the most its members' billed model calls may
   * cost Heidi in any thirty days, in millionths of a franc, all members
   * together. Null: no organisation cap (each person's own cap still holds).
   * Enforced in the spend meter's reserve (`lib/domain/spend/meter.ts`).
   */
  monthlyCapMicro: bigint("monthly_cap_micro", { mode: "number" }),
  adminToken: text("admin_token").unique(),
  joinToken: text("join_token").notNull().unique(),
  /** The request it came from (`org_requests`): who the pilot's few mails go to. Null: the owner made it without one. */
  requestId: uuid("request_id"),
  /** The owner stopped it: nobody can join or claim it, and no mail goes out. Those in it keep their days. */
  stoppedAt: timestamp("stopped_at", { withTimezone: true }),
  /** The lead's own switch for the pilot's mails, and which of them went out (`orgs/lead-mails.ts`). */
  leadMails: boolean("lead_mails").notNull().default(true),
  mailed: text("mailed").array().notNull().default(sql`'{}'::text[]`),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * What was said around a pilot (`lib/domain/orgs/talk.ts`): the lead's
 * questions and wish to go on, the owner's answers, and which automatic mail
 * went out when. Goes with the organisation.
 */
export const orgMessages = pgTable(
  "org_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: uuid("org_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "cascade" }),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
    /** `lead`, `owner` or `auto`. */
    side: text("side").notNull(),
    /** `question`, `go-on`, `reply`, `done`, or `mail` (then `body` names the mail). */
    kind: text("kind").notNull(),
    body: text("body").notNull(),
  },
  (t) => [index("org_messages_org_idx").on(t.orgId, t.at)],
);

/**
 * Who is in an organisation. `role` is `admin` or `member`. A person who
 * leaves keeps the row with `left_at`, and their seat is free again.
 * `display_name` is what the admin sees, from the person's profile when they
 * joined.
 */
export const orgMembers = pgTable(
  "org_members",
  {
    orgId: uuid("org_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "cascade" }),
    actorId: text("actor_id").notNull(),
    role: text("role").notNull().default("member"),
    displayName: text("display_name").notNull(),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
    /** Two answers about the course (`lib/domain/orgs/voice.ts`): `yes`, `some` or `no`, and whether they want to go on. */
    helps: text("helps"),
    goesOn: boolean("goes_on"),
    leftAt: timestamp("left_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("org_members_once_idx").on(t.orgId, t.actorId), index("org_members_actor_idx").on(t.actorId)],
);

/**
 * A TEAM GAME (`lib/domain/orgs/team-match.ts`): one challenge's ten
 * questions, played by whole teams against each other. The row belongs to
 * the challenge and goes with it; `org_id` is the team that started it.
 */
export const teamMatches = pgTable(
  "team_matches",
  {
    challengeId: text("challenge_id")
      .primaryKey()
      .references(() => playChallenges.id, { onDelete: "cascade" }),
    orgId: uuid("org_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "cascade" }),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("team_matches_org_idx").on(t.orgId, t.createdAt)],
);

/**
 * One person's go in a team game, for the team they played for: their first,
 * and only how many were right. Read as a team's average, never per person.
 */
export const teamMatchPlays = pgTable(
  "team_match_plays",
  {
    challengeId: text("challenge_id")
      .notNull()
      .references(() => teamMatches.challengeId, { onDelete: "cascade" }),
    orgId: uuid("org_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "cascade" }),
    actorId: text("actor_id").notNull(),
    right: integer("right").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.challengeId, t.actorId] }), index("team_match_plays_org_idx").on(t.orgId)],
);
