import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { adminLang } from "@/lib/i18n/admin-lang";
import { ownerActor } from "@/lib/domain/owner/session";
import { codes, MAX_CODES, MAX_DAYS, MAX_LABEL } from "@/lib/pay/codes";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { toolWords } from "../tool-words";
import { IssueCodes } from "./issue-codes";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: toolWords(adminLang(locale)).codes.title, noindex: true });
}

/**
 * The owner issues pass codes here (`lib/pay/codes.ts`).
 *
 * A PAGE, where the owner's numbers are JSON. Reading numbers needs only an
 * address bar; issuing codes is a POST, and the owner works from a phone,
 * where there is no way to send one without a form.
 *
 * In the back office's languages (`tool-words.ts`). For everybody else the
 * page does not exist (404, the same answer as the owner's routes give).
 *
 * The codes are in the document only in the answer to the POST that made
 * them. This page, loaded again, shows how many were issued and how many are
 * used, and no code.
 */
export default async function OwnerPassCodesPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!(await ownerActor())) notFound();
  const lang = adminLang((await params).locale);
  const w = toolWords(lang).codes;
  const batches = await codes.batches().catch(() => []);

  return (
    <Shell>
      <div lang={lang}>
        <PageHeader title={w.title} lead={w.lead} />
        <Section>
          <IssueCodes lang={lang} limits={{ count: MAX_CODES, days: MAX_DAYS, label: MAX_LABEL }} />
        </Section>
        <Section title={w.issuedTitle}>
          {batches.length === 0 ? (
            <p className="max-w-measure text-fg-secondary">{w.none}</p>
          ) : (
            <ul className="max-w-measure divide-y divide-border-subtle border-y border-border-subtle">
              {batches.map((b) => (
                <li key={`${b.label}:${b.days}:${b.createdAt}`} className="flex min-w-0 items-baseline justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="wrap-anywhere font-medium text-fg-primary">{b.label}</p>
                    <p className="text-sm text-fg-secondary">{w.batch(b.days, b.createdAt.slice(0, 10))}</p>
                  </div>
                  <p className="shrink-0 font-mono text-sm text-fg-primary">{w.used(b.redeemed, b.issued)}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </Shell>
  );
}
