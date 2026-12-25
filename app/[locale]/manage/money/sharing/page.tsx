import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { BUTTON, Frame } from "../../frame";
import { ShareForm } from "./share-form";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * «Zugang für Investoren und Banken»: read-only keys to the metrics feed
 * (`/api/metrics/v1`, `domain/owner/shares.ts`). One key per outside reader,
 * a lens each, an end date, revocable at once, every read counted. Admins
 * only (`Frame`).
 */
export default async function Sharing({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const here = `/${locale}/manage/money/sharing`;

  async function revoke(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (!who || who.role !== "admin") return;
    const { run } = await import("@/lib/db/run");
    const { revokeShare } = await import("@/lib/domain/owner/shares");
    await revokeShare(run, String(form.get("id") ?? ""));
    revalidatePath(here);
  }

  return (
    <Frame locale={locale} sub current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { listShares } = await import("@/lib/domain/owner/shares");
        const { LENSES } = await import("@bitbaum/adminkit/metrics");
        const { boardWords, sharingWords } = await import("@/lib/i18n/dictionaries/metrics-board");
        const { wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const { formatDate } = await import("@/lib/i18n/dates");
        const { SITE_URL } = await import("@/lib/config/site");
        const lang = wordsLocale(locale);
        const w = sharingWords(lang);
        const bw = boardWords(lang);
        const lenses = LENSES.filter((l) => l.id !== "operate").map((l) => ({ id: l.id, title: bw.lenses[l.id]?.title ?? l.title, reader: bw.lenses[l.id]?.reader ?? l.reader }));
        const titleOf = (id: string) => lenses.find((l) => l.id === id)?.title ?? id;
        const date = (d: Date) => formatDate(d.toISOString(), locale, "short");
        const now = new Date();
        const shares = await listShares(run).catch(() => null);
        return (
          <div className="grid max-w-measure gap-10">
            <p className="m-0 max-md:hidden">
              <Link href={`/${locale}/manage/money/metrics`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {w.back}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
            </header>

            <section aria-labelledby="make-title">
              <h3 id="make-title" className="m-0 mb-3 text-base font-semibold text-fg-primary">
                {w.makeTitle}
              </h3>
              <ShareForm locale={locale} lang={lang} lenses={lenses} endpoint={`${SITE_URL}/api/metrics/v1`} />
            </section>

            <section aria-labelledby="keys-title">
              <h3 id="keys-title" className="m-0 text-base font-semibold text-fg-primary">
                {w.listTitle}
              </h3>
              {!shares || shares.length === 0 ? (
                <p className="mb-0 mt-3 text-fg-secondary">{w.none}</p>
              ) : (
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {shares.map((s) => {
                    const expired = s.expiresAt !== null && s.expiresAt <= now;
                    const live = !s.revokedAt && !expired;
                    return (
                      <li key={s.id} className={`flex flex-wrap items-center justify-between gap-3 py-3 ${live ? "" : "opacity-60"}`}>
                        <span>
                          <span className="block font-medium text-fg-primary">
                            {s.label} · {titleOf(s.lens)}
                          </span>
                          <span className="block text-sm text-fg-secondary">
                            {[
                              w.made(date(s.createdAt)),
                              s.revokedAt ? w.revoked(date(s.revokedAt)) : expired ? w.expired : s.expiresAt ? w.until(date(s.expiresAt)) : null,
                              w.reads(s.uses, s.lastUsedAt ? date(s.lastUsedAt) : null),
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>
                        {live ? (
                          <form action={revoke}>
                            <input type="hidden" name="id" value={s.id} />
                            <button className={BUTTON}>{w.revoke}</button>
                          </form>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section aria-labelledby="how-title">
              <h3 id="how-title" className="m-0 text-base font-semibold text-fg-primary">
                {w.howTitle}
              </h3>
              <ul className="mb-0 mt-3 grid gap-2 pl-5 text-sm text-fg-secondary">
                {w.how.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
