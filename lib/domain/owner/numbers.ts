import type { Run } from "../../db/run.ts";
import { HEIDI_ID } from "../chat/types.ts";
import { usageTotals, type UsageTotals } from "../usage/count.ts";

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
  /**
   * Accounts that wrote in a saved conversation, per week. Exact for every
   * week, unlike `learnersActive`: each message keeps its own time. Signed-in
   * chat only; a conversation its owner deleted takes its messages with it.
   */
  chatters: WeekCount[];
  /**
   * Did they come back. An account's cohort is the first week (inside the
   * window) it wrote in a saved conversation; `week1` and `week4` are how
   * many of that cohort wrote again exactly one and four weeks later. A
   * cohort younger than that has not had the chance yet: `null`, not zero.
   */
  retention: { week: string; size: number; week1: number | null; week4: number | null }[];
  /** Passes: checkouts that settled, per week, and how many accounts hold a pass now (codes included). */
  passes: { sold: WeekCount[]; activeNow: number };
  /**
   * Anonymous totals of the last 28 days (`usage/count.ts`): runs started and
   * finished per situation, sittings, the chat's own-sentence exercise, and
   * the questions most often answered wrong. Everybody, signed in or not.
   */
  usage: UsageTotals;
  /** Confirmed wishes, by language and region. */
  languageInterest: { language: string; region: string | null; count: number }[];
  /** Wishes nobody confirmed: every row from before double opt-in, and every unopened link. Not in the rows above. */
  languageInterestUnconfirmed: number;
  listening: { sourcesFollowed: number; episodesWithTranscript: number; episodesWithQuestions: number };
  notMeasurable: { what: string; why: string }[];
};

/** What the server cannot count, and why. Kept beside the queries so the two stay one list. */
export const NOT_MEASURABLE: Numbers["notMeasurable"] = [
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
  // The learner's own rows only: the assistant writes under one fixed id.
  const chatters = await run(perWeek("conversation_messages", "created_at", "author_id", `and author_id <> '${HEIDI_ID}'`), at);
  const cohort = `date_trunc('week', m.created_at)`;
  const back = (n: number) =>
    `count(*) filter (where exists (select 1 from conversation_messages m where m.author_id = f.who and ${cohort} = f.cohort + interval '${n} week'))::int`;
  const retention = await run(
    `select to_char(f.cohort, 'YYYY-MM-DD') as week, count(*)::int as size, ${back(1)} as week1, ${back(4)} as week4,
            (f.cohort + interval '1 week' <= date_trunc('week', $1::timestamptz)) as has1,
            (f.cohort + interval '4 week' <= date_trunc('week', $1::timestamptz)) as has4
       from (select author_id as who, min(date_trunc('week', created_at)) as cohort
               from conversation_messages
              where author_id <> '${HEIDI_ID}' and created_at >= ${SINCE} and created_at <= $1::timestamptz
              group by 1) f
      group by f.cohort order by f.cohort`,
    at,
  );
  const sold = await run(perWeek("pay_checkouts", "settled_at", null), at);
  const [holding] = await run(`select count(*)::int as count from entitlements where expires_at > $1::timestamptz`, [now.toISOString()]);
  // The newest table: until its migration and its grant are in place, the
  // other numbers must still be readable. Empty totals say "nothing counted".
  const usage = await usageTotals(run, now).catch(
    (): UsageTotals => ({ days: 28, runs: [], sittings: { started: 0, finished: 0 }, ownSentence: { opened: 0, right: 0, wrong: 0 }, turnsWritten: 0, hardest: [], path: {} }),
  );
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
    chatters: weeks(chatters),
    retention: retention.map((r) => ({
      week: String(r.week),
      size: Number(r.size),
      week1: r.has1 ? Number(r.week1) : null,
      week4: r.has4 ? Number(r.week4) : null,
    })),
    passes: { sold: weeks(sold), activeNow: Number(holding?.count ?? 0) },
    usage,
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
