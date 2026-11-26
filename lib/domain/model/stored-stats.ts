import { sql } from "drizzle-orm";
import { db, dbConfigured } from "../../db/index.ts";
import { HEIDI_ID } from "../chat/types.ts";

/**
 * The durable half of `/models`: Heidi's stored answers of the last 30 days,
 * per model that wrote them, and how many passed the dialect gate.
 *
 * Only saved conversations are stored, so this is the signed-in chat; the
 * in-memory half (`stats.ts`) covers every surface since the last restart.
 * Read from `conversation_messages.answer`, which already carries `model`
 * and `dialectClean` — nothing new is collected for this.
 */
export type StoredStat = { model: string; answers: number; cleanRate: number };

export async function storedModelStats(days = 30): Promise<StoredStat[]> {
  if (!dbConfigured()) return [];
  try {
    const result = await db.execute(sql`
      select regexp_replace(answer->>'model', '^[^/]+/(?=[^/]+/)', '') as model,
             count(*)::int as answers,
             count(*) filter (where coalesce(answer->>'dialectClean', 'true') <> 'false')::int as clean
        from conversation_messages
       where author_id = ${HEIDI_ID}
         and answer is not null
         and created_at > now() - make_interval(days => ${days})
         and coalesce(answer->>'model', '') not in ('', 'unknown')
       group by 1
       order by 2 desc
       limit 30`);
    const rows = (result as unknown as { rows?: unknown[] }).rows ?? (result as unknown as unknown[]);
    return (Array.isArray(rows) ? rows : []).flatMap((row) => {
      const r = row as { model?: unknown; answers?: unknown; clean?: unknown };
      const answers = Number(r.answers);
      if (typeof r.model !== "string" || !answers) return [];
      return [{ model: r.model, answers, cleanRate: Number(r.clean) / answers }];
    });
  } catch {
    // A page of numbers is not worth a 500: without them it shows the live half.
    return [];
  }
}
