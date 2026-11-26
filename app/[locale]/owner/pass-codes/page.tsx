import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { ownerActor } from "@/lib/domain/owner/session";
import { codes, MAX_CODES, MAX_DAYS, MAX_LABEL } from "@/lib/pay/codes";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { IssueCodes } from "./issue-codes";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: "Pass codes", noindex: true });
}

/**
 * The owner issues pass codes here (`lib/pay/codes.ts`).
 *
 * A PAGE, where the owner's numbers are JSON. Reading numbers needs only an
 * address bar; issuing codes is a POST, and the owner works from a phone,
 * where there is no way to send one without a form.
 *
 * ENGLISH ONLY, declared as such. It has one reader, and seven translations
 * of an interface for one reader is the cost `/api/owner/numbers` already
 * declined to pay. For everybody else the page does not exist (404, the same
 * answer as the owner's routes give).
 *
 * The codes are in the document only in the answer to the POST that made
 * them. This page, loaded again, shows how many were issued and how many are
 * used, and no code.
 */
export default async function OwnerPassCodesPage() {
  if (!(await ownerActor())) notFound();
  const batches = await codes.batches().catch(() => []);

  return (
    <Shell>
      <div lang="en">
        <PageHeader
          title="Pass codes"
          lead="Issue one code per person. Each code starts a pass when the person redeems it on the pass page."
        />
        <Section>
          <IssueCodes limits={{ count: MAX_CODES, days: MAX_DAYS, label: MAX_LABEL }} />
        </Section>
        <Section title="Issued so far">
          {batches.length === 0 ? (
            <p className="max-w-measure text-fg-secondary">No codes have been issued yet.</p>
          ) : (
            <ul className="max-w-measure divide-y divide-border-subtle border-y border-border-subtle">
              {batches.map((b) => (
                <li key={`${b.label}:${b.days}:${b.createdAt}`} className="flex min-w-0 items-baseline justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="wrap-anywhere font-medium text-fg-primary">{b.label}</p>
                    <p className="text-sm text-fg-secondary">
                      {b.days} days · issued {b.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-sm text-fg-primary">
                    {b.redeemed} of {b.issued} used
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </Shell>
  );
}
