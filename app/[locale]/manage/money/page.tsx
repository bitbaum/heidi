import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { Frame } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** What came in, which ways to pay are on, what is missing. Admins only. */
export default async function Money({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Frame locale={locale} current="money" lead="Passes sold, and what is set up to take a payment.">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { numbers } = await import("@/lib/domain/owner/numbers");
        const n = await numbers(run).catch(() => null);
        const sold = n ? n.passes.sold.reduce((sum, week) => sum + week.count, 0) : null;
        const links = [
          { href: "owner/payments", title: "Ways to pay", body: "Which are on, and what is missing for the others." },
          { href: "owner/pass-codes", title: "Pass codes", body: "Issue codes for an organisation's people." },
        ];
        return (
          <div className="max-w-measure">
            <dl className="m-0 grid grid-cols-2 gap-4" data-money>
              <div>
                <dt className="text-sm text-fg-secondary">Passes active now</dt>
                <dd className="m-0 font-heading text-3xl font-semibold text-fg-primary">{n ? n.passes.activeNow : "?"}</dd>
              </div>
              <div>
                <dt className="text-sm text-fg-secondary">Sold in the last {n?.weeks ?? 12} weeks</dt>
                <dd className="m-0 font-heading text-3xl font-semibold text-fg-primary">{sold ?? "?"}</dd>
              </div>
            </dl>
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
