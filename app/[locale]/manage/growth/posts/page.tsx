import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { manageMetadata } from "@/lib/config/seo-manage";
import { isPostLocale, POST_KINDS, POST_LOCALES, postPageWords } from "@/lib/config/post-words";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, LOCALE_NAMES } from "@/lib/i18n/locales";
import { manager } from "../../admin-only";
import { CopyText } from "../../copy-text";
import { Frame } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

/** How many posts one screen shows. */
const STEP = 10;

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ kind?: string; in?: string; n?: string }> };

/** Every post the content gives, by who reads it and in which language (`lib/config/posts.ts`). Copied and posted by a person, then ticked off here. */
export default async function PostsPage({ params, searchParams }: Params) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const lang = wordsLocale(locale);
  const t = postPageWords(lang);
  const w = operatorWords(locale);
  const kind = POST_KINDS.find((k) => k === query.kind) ?? POST_KINDS[0];
  const language = isPostLocale(query.in) ? query.in : isPostLocale(locale) ? locale : "de";
  const shown = Math.min(Math.max(Number(query.n) || STEP, STEP), 500);
  const here = `/${locale}/manage/growth/posts`;
  const to = (k: string, l: string, n?: number) => `${here}?kind=${k}&in=${l}${n ? `&n=${n}` : ""}`;

  async function posted(form: FormData) {
    "use server";
    const who = await manager();
    if (!who) return;
    const { postById } = await import("@/lib/config/posts");
    const post = await postById(String(form.get("post") ?? ""));
    if (!post) return;
    const { run } = await import("@/lib/db/run");
    const { record } = await import("@/lib/domain/growth/store");
    await record(run, { subject: `post:${post.id}`, kind: "posted", at: new Date().toISOString(), data: { channel: post.channel } }, who.actorId);
    revalidatePath(here);
  }

  const chip = (on: boolean) => `inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-medium ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-subtle text-fg-primary hover:border-border-strong"}`;

  return (
    <Frame locale={locale} current="growth" lead={t.lead} sub>
      {async () => {
        const { postsOf } = await import("@/lib/config/posts");
        const { run } = await import("@/lib/db/run");
        const { eventsBySubject } = await import("@/lib/domain/growth/store");
        const [all, events] = await Promise.all([postsOf(kind, language), eventsBySubject(run)]);
        const done = (id: string) => events.get(`post:${id}`)?.some((e) => e.kind === "posted") ?? false;
        const open = all.filter((post) => !done(post.id));
        return (
          <div className="max-w-measure" data-posts={`${kind}-${language}`}>
            <h2 className="m-0 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{t.title}</h2>
            <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{t.lead}</p>
            <nav aria-label={t.kind} className="mt-5">
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {POST_KINDS.map((k) => (
                  <li key={k}><Link href={to(k, language)} prefetch={false} aria-current={k === kind ? "page" : undefined} className={chip(k === kind)}>{t.kinds[k]}</Link></li>
                ))}
              </ul>
            </nav>
            <nav aria-label={t.language} className="mt-3">
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {POST_LOCALES.map((l) => (
                  <li key={l}><Link href={to(kind, l)} prefetch={false} aria-current={l === language ? "page" : undefined} className={chip(l === language)}>{LOCALE_NAMES[l]}</Link></li>
                ))}
              </ul>
            </nav>
            <p className="mb-0 mt-5 text-sm text-fg-secondary">{fill(t.count, { n: String(open.length), m: String(all.length - open.length) })}</p>
            {open.length === 0 && <p className="mb-0 mt-4 text-base text-fg-secondary">{t.none}</p>}
            <ul className="m-0 mt-3 flex list-none flex-col gap-4 p-0">
              {open.slice(0, shown).map((post) => (
                <li key={post.id} className="rounded-control bg-surface-card p-4 shadow-card sm:p-5" data-post={post.id}>
                  <p className="m-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{post.channel}</p>
                  <div lang={post.language}><CopyText text={post.body} words={w.copy} /></div>
                  <p className="mb-0 mt-2 wrap-anywhere text-sm text-fg-secondary">{w.growth.source}: {post.source}</p>
                  <form action={posted}>
                    <input type="hidden" name="post" value={post.id} />
                    <button type="submit" className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary">{w.growth.posted}</button>
                  </form>
                </li>
              ))}
            </ul>
            {open.length > shown && (
              <Link href={to(kind, language, shown + STEP)} prefetch={false} scroll={false} className="mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4">{t.more}</Link>
            )}
          </div>
        );
      }}
    </Frame>
  );
}
