import { dbConfigured } from "../../../../lib/db/index.ts";
import { sourceOf } from "../../../../lib/domain/reading/sources.ts";
import { minutesFor, wordCount } from "../../../../lib/domain/reading/text.ts";

export const dynamic = "force-dynamic";

/**
 * GET — the newest retold articles for the reading feed, each at the level
 * nearest `?level=` (1–3). What the feed lists, nothing more: the texts
 * themselves open on `/reading/article/[id]`. Public: nothing about the
 * reader is sent or read. An installation without a database has none.
 */
export async function GET(request: Request) {
  if (!dbConfigured()) return Response.json({ articles: [] });
  const raw = Number(new URL(request.url).searchParams.get("level"));
  const level = raw === 2 || raw === 3 ? raw : 1;
  const { retoldArticles } = await import("../../../../lib/domain/reading/article-store.ts");
  const articles = (await retoldArticles(level)).map((a) => {
    const words = wordCount(a.sentences);
    return { id: a.id, title: a.retoldTitle, level: a.level, interests: a.interests, source: sourceOf(a.source)?.name ?? a.source, words, minutes: minutesFor(words) };
  });
  return Response.json({ articles }, { headers: { "cache-control": "public, max-age=600" } });
}
