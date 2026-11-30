import type { Run } from "../db/run.ts";

/** An admin and what the digest policy needs to know about them. */
export type DigestRecipient = {
  userId: string;
  name: string | null;
  email: string;
  emailVerified: boolean;
  role: string;
  digest: boolean | null;
  /** Their stored language (`preferences`), unchecked; none when they never chose one. */
  locale: string | null;
};

/** Every admin, in one statement: the whole of what the weekly sweep reads about people. */
export async function digestRecipients(run: Run): Promise<DigestRecipient[]> {
  const rows = await run(
    `select u.id, u.name, u.email, u.email_verified, u.role, m.digest, p.locale
       from users u left join mail_preferences m on m.actor_id = u.id left join preferences p on p.actor_id = u.id
      where u.role = 'admin' order by u.created_at`,
    [],
  );
  return rows.map((r) => ({
    userId: String(r.id),
    name: r.name ? String(r.name) : null,
    email: String(r.email ?? ""),
    emailVerified: r.email_verified === true,
    role: String(r.role),
    digest: typeof r.digest === "boolean" ? r.digest : null,
    locale: r.locale ? String(r.locale) : null,
  }));
}

/**
 * Turn the weekly mail off (or on again) for one person. Their reminder
 * setting in the same row is not touched; a row made here has reminders off,
 * which is what no row means.
 */
export async function setDigest(run: Run, userId: string, on: boolean): Promise<void> {
  if (!userId) return;
  await run(
    `insert into mail_preferences (actor_id, digest) values ($1, $2)
     on conflict (actor_id) do update set digest = excluded.digest, updated_at = now()`,
    [userId, on],
  );
}
