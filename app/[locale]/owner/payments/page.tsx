import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { adminLang } from "@/lib/i18n/admin-lang";
import { ownerActor } from "@/lib/domain/owner/session";
import { readiness } from "@/lib/pay/readiness";
import { payEnv } from "@/lib/pay/settings";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { toolWords } from "../tool-words";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: toolWords(adminLang(locale)).payments.title, noindex: true });
}

/**
 * The owner's view of how Heidi is paid: each way of paying, whether it is
 * on, and what is still missing to switch it on (`lib/pay/readiness.ts`).
 *
 * Owner only; for everybody else the page does not exist. The page speaks the
 * back office's languages (`tool-words.ts`); the checklist's own lines are
 * English and marked so. It names variables and never shows a value.
 */
export default async function OwnerPaymentsPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!(await ownerActor())) notFound();
  const { locale } = await params;
  const lang = adminLang(locale);
  const w = toolWords(lang).payments;
  // The owner's settings («Zahlungen») over the environment: what is set there counts as set.
  const { database, rails } = readiness(await payEnv());

  return (
    <Shell>
      <div lang={lang}>
        <PageHeader title={w.title} lead={w.lead} />
        <Section>
          <p className="m-0 max-w-measure text-sm text-fg-secondary">{w.details}</p>
        </Section>
        {!database && (
          <Section>
            <p className="max-w-measure rounded-control border border-border-strong p-4 text-fg-primary">
              {w.noDatabase}
            </p>
          </Section>
        )}
        {rails.map((rail) => (
          <Section key={rail.id} title={w.railTitle(rail.id, rail.title)}>
            <p data-rail-state={rail.on ? "on" : "off"} className="max-w-measure font-medium text-fg-primary">
              <span
                aria-hidden="true"
                className={`mr-2 inline-block h-2 w-2 rounded-full align-middle ${rail.on ? "bg-ok" : "bg-fg-muted"}`}
              />
              {lang === "en" ? rail.summary : rail.on ? w.on : w.off}
            </p>
            {lang === "en" ? null : (
              <p lang="en" className="mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">
                {rail.summary}
              </p>
            )}
            <ul className="mt-4 max-w-measure divide-y divide-border-subtle border-y border-border-subtle">
              {rail.checks.map((check) => (
                <li key={check.name} className="flex min-w-0 items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="wrap-anywhere font-mono text-sm text-fg-primary">{check.name}</p>
                    <p lang="en" className="mt-1 text-sm leading-relaxed text-fg-secondary">{check.note}</p>
                    {check.proposal && !check.set && (
                      <p className="mt-1 text-sm leading-relaxed text-fg-secondary" data-check="proposal">
                        {w.proposal} <span className="font-mono text-fg-primary">{check.name}={check.proposal.split(" ")[0]}</span>
                        {check.proposal.includes(" ") ? ` ${check.proposal.slice(check.proposal.indexOf(" ") + 1)}` : ""}
                      </p>
                    )}
                  </div>
                  <p className={`shrink-0 font-mono text-sm ${check.set ? "text-ok" : "text-fg-muted"}`}>
                    {check.set ? w.set : check.optional ? w.optional : w.missing}
                  </p>
                </li>
              ))}
            </ul>
            {rail.steps.length > 0 && (
              <ol lang="en" className="mt-4 max-w-measure list-decimal pl-5 text-sm leading-relaxed text-fg-secondary">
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
                {w.issueCodes}
              </Link>
            )}
          </Section>
        ))}
      </div>
    </Shell>
  );
}
