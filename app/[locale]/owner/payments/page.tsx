import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { ownerActor } from "@/lib/domain/owner/session";
import { readiness } from "@/lib/pay/readiness";
import { payEnv } from "@/lib/pay/settings";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: "Payments", noindex: true });
}

/**
 * The owner's view of how Heidi is paid: each way of paying, whether it is
 * on, and what is still missing to switch it on (`lib/pay/readiness.ts`).
 *
 * Owner only, English only, like `/owner/pass-codes`: one reader. For
 * everybody else the page does not exist. It names variables and never shows
 * a value.
 */
export default async function OwnerPaymentsPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!(await ownerActor())) notFound();
  const { locale } = await params;
  // The owner's settings («Zahlungen») over the environment: what is set there counts as set.
  const { database, rails } = readiness(await payEnv());

  return (
    <Shell>
      <div lang="en">
        <PageHeader
          title="Payments"
          lead="Each way of paying for a pass, whether it is on, and what is missing. Variables are set on the server; the rest is done on the provider's site."
        />
        {!database && (
          <Section>
            <p className="max-w-measure rounded-control border border-border-strong p-4 text-fg-primary">
              There is no database on this deployment, so nothing can be sold or held.
            </p>
          </Section>
        )}
        {rails.map((rail) => (
          <Section key={rail.id} title={rail.title}>
            <p data-rail-state={rail.on ? "on" : "off"} className="max-w-measure font-medium text-fg-primary">
              <span
                aria-hidden="true"
                className={`mr-2 inline-block h-2 w-2 rounded-full align-middle ${rail.on ? "bg-ok" : "bg-fg-muted"}`}
              />
              {rail.summary}
            </p>
            <ul className="mt-4 max-w-measure divide-y divide-border-subtle border-y border-border-subtle">
              {rail.checks.map((check) => (
                <li key={check.name} className="flex min-w-0 items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="wrap-anywhere font-mono text-sm text-fg-primary">{check.name}</p>
                    <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{check.note}</p>
                    {check.proposal && !check.set && (
                      <p className="mt-1 text-sm leading-relaxed text-fg-secondary" data-check="proposal">
                        Proposal (yours to decide, not applied): <span className="font-mono text-fg-primary">{check.name}={check.proposal.split(" ")[0]}</span>
                        {check.proposal.includes(" ") ? ` ${check.proposal.slice(check.proposal.indexOf(" ") + 1)}` : ""}
                      </p>
                    )}
                  </div>
                  <p className={`shrink-0 font-mono text-sm ${check.set ? "text-ok" : "text-fg-muted"}`}>
                    {check.set ? "set" : check.optional ? "optional" : "missing"}
                  </p>
                </li>
              ))}
            </ul>
            {rail.steps.length > 0 && (
              <ol className="mt-4 max-w-measure list-decimal pl-5 text-sm leading-relaxed text-fg-secondary">
                {rail.steps.map((step) => (
                  <li key={step} className="wrap-anywhere mt-1">
                    {/* Addresses are links: a step the owner cannot click is not guidance. */}
                    {step.split(/(https:\/\/[^\s]+?)(?=[\s,;]|\s—|$)/).map((part, i) =>
                      /^https:\/\//.test(part) ? (
                        <a key={i} href={part} target="_blank" rel="noreferrer" className="text-link underline underline-offset-4">
                          {part}
                        </a>
                      ) : (
                        part
                      ),
                    )}
                  </li>
                ))}
              </ol>
            )}
            {rail.id === "codes" && rail.on && (
              <Link
                href={`/${locale}/owner/pass-codes`}
                className="mt-4 inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page"
              >
                Issue pass codes
              </Link>
            )}
          </Section>
        ))}
      </div>
    </Shell>
  );
}
