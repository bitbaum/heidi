import type { Run } from "../../db/run.ts";

/**
 * The owner's numbers, from the tables that already exist.
 *
 * NO TRACKING WAS ADDED FOR THIS. Every figure is a count over rows the
 * product already keeps for its own work: an account, a synced record, a
 * conversation, a sign-up for a language. Where the product keeps something
 * only on the learner's device, the figure does not exist on the server and
 * is listed under `notMeasurable` with the reason, rather than being made
 * measurable by a new event. `lib/config/privacy.ts` is unchanged by this
 * file because nothing new is stored.
 *
 * COUNTS ONLY. No row leaves this module, no id and no address; the smallest
 * unit is "how many in a week". The region of a language sign-up is the
 * person's own words, so it is grouped as typed and never joined to anything.
 *
 * CHEAP. Nine aggregate statements over small tables, each bounded to the
 * last `WEEKS` weeks by a timestamp column, run only when the owner opens the
 * page. Nothing is cached and nothing is scheduled.
 */
export const WEEKS = 12;

export type WeekCount = { week: string; count: number };

export type Numbers = {
  generatedAt: string;
  weeks: number;
  accountsCreated: WeekCount[];
  /**
   * Distinct accounts with a session touched, or a record synced, in a week.
   * Both tables keep only the LAST time, so an account counts in the week it
   * was last seen: the latest week is exact, earlier ones are lower bounds.
   */
  learnersActive: { signedIn: WeekCount[]; synced: WeekCount[] };
  /** Scenes a learner holds, issued in that week: the one completed unit the server stores. */
  certificatesIssued: WeekCount[];
  conversations: { started: WeekCount[]; messages: WeekCount[] };
  /** Confirmed wishes, by language and region. */
  languageInterest: { language: string; region: string | null; count: number }[];
  /** Wishes nobody confirmed: every row from before double opt-in, and every unopened link. Not in the rows above. */
  languageInterestUnconfirmed: number;
  listening: { sourcesFollowed: number; episodesWithTranscript: number; episodesWithQuestions: number };
  notMeasurable: { what: string; why: string }[];
};

/** What the server cannot count, and why. Kept beside the queries so the two stay one list. */
export const NOT_MEASURABLE: Numbers["notMeasurable"] = [
  { what: "practice sittings completed", why: "a sitting lives in the browser; an account that syncs sends its learner model, not its sittings" },
  { what: "speaking takes", why: "takes and their measurements never leave the device (heidi.takes.v1)" },
  { what: "listening lessons answered", why: "answers are kept on the device (heidi.videos.v1); the server holds only the shared transcript and questions" },
  { what: "learners without an account", why: "nothing identifies a visitor: there is no analytics and no visitor id" },
];

const SINCE = `date_trunc('week', $1::timestamptz) - ($2::int - 1) * interval '1 week'`;

/** `count(distinct who)` per ISO week of `at`, over the last WEEKS weeks. */
function perWeek(table: string, at: string, who: string | null, extra = ""): string {
  const counted = who ? `count(distinct ${who})` : "count(*)";
  return `select to_char(date_trunc('week', ${at}), 'YYYY-MM-DD') as week, ${counted}::int as count
            from ${table} where ${at} >= ${SINCE} and ${at} <= $1::timestamptz ${extra}
           group by 1 order by 1`;
}

const weeks = (rows: readonly Record<string, unknown>[]): WeekCount[] => rows.map((r) => ({ week: String(r.week), count: Number(r.count) }));

export async function numbers(run: Run, now: Date = new Date()): Promise<Numbers> {
  const at = [now.toISOString(), WEEKS] as const;
  // One after another on purpose: the page is opened by one person, rarely,
  // and nine statements in parallel would take nine of the pool's ten
  // connections from learners for no gain anybody would notice.
  const accounts = await run(perWeek("users", "created_at", null), at);
  const signedIn = await run(perWeek("sessions", "updated_at", "user_id"), at);
  const synced = await run(perWeek("progress_devices", "updated_at", "actor_id"), at);
  const certificates = await run(perWeek("certificates", "issued_at", null), at);
  const started = await run(perWeek("conversations", "created_at", null), at);
  const messages = await run(perWeek("conversation_messages", "created_at", null), at);
  const interest = await run(
    // Confirmed wishes only (double opt-in): an address somebody typed and
    // nobody confirmed says nothing about demand.
    `select language, nullif(lower(btrim(region)), '') as region, count(*)::int as count
       from language_interest where confirmed_at is not null group by 1, 2 order by 1, 3 desc, 2`,
    [],
  );
  const [pending] = await run(`select count(*)::int as count from language_interest where confirmed_at is null`, []);
  const [listening] = await run(
    `select (select count(*) from channel_follows)::int as followed,
            (select count(*) from channel_videos where transcript is not null)::int as transcripts,
            (select count(*) from channel_videos where questions is not null)::int as questions`,
    [],
  );
  return {
    generatedAt: now.toISOString(),
    weeks: WEEKS,
    accountsCreated: weeks(accounts),
    learnersActive: { signedIn: weeks(signedIn), synced: weeks(synced) },
    certificatesIssued: weeks(certificates),
    conversations: { started: weeks(started), messages: weeks(messages) },
    languageInterest: interest.map((r) => ({ language: String(r.language), region: r.region === null ? null : String(r.region), count: Number(r.count) })),
    languageInterestUnconfirmed: Number(pending?.count ?? 0),
    listening: {
      sourcesFollowed: Number(listening?.followed ?? 0),
      episodesWithTranscript: Number(listening?.transcripts ?? 0),
      episodesWithQuestions: Number(listening?.questions ?? 0),
    },
    notMeasurable: NOT_MEASURABLE,
  };
}
