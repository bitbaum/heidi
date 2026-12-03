import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { Frame } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** What came in, which ways to pay are on, what is missing. Admins only. */
export default async function Money({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const w = operatorWords(locale).money;
  return (
    <Frame locale={locale} current="money" lead={w.lead}>
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { numbers } = await import("@/lib/domain/owner/numbers");
        const n = await numbers(run).catch(() => null);
        const sold = n ? n.passes.sold.reduce((sum, week) => sum + week.count, 0) : null;
        const links = [
          { href: "manage/money/payments", title: w.settings, body: w.settingsBody },
          { href: "owner/payments", title: w.payments, body: w.paymentsBody },
          { href: "owner/pass-codes", title: w.codes, body: w.codesBody },
        ];
        return (
          <div className="max-w-measure">
            <dl className="m-0 grid grid-cols-2 gap-4" data-money={n ? "read" : "unreadable"}>
              <div>
                <dt className="text-sm text-fg-secondary">{w.active}</dt>
                <dd className="m-0 font-heading text-3xl font-semibold text-fg-primary">{n ? n.passes.activeNow : "–"}</dd>
              </div>
              <div>
                <dt className="text-sm text-fg-secondary">{w.sold(n?.weeks ?? 12)}</dt>
                <dd className="m-0 font-heading text-3xl font-semibold text-fg-primary">{sold ?? "–"}</dd>
              </div>
            </dl>
            {!n && <p role="status" className="mb-0 mt-3 text-sm text-fg-secondary">{w.unreadable}</p>}
            <ul className="m-0 mt-8 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={`/${locale}/${l.href}`} prefetch={false} className="block py-3 hover:text-accent">
                    <span className="font-medium text-fg-primary">{l.title} →</span>
                    <span className="block text-sm text-fg-secondary">{l.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      }}
    </Frame>
  );
}
