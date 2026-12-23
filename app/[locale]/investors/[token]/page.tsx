import type { Metadata } from "next";
import { headers } from "next/headers";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { Shell } from "../../_components/shell/page-shell";
import { Presentation } from "../presentation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  return pageMetadata(raw, "investors", { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).nav.investors, noindex: true });
}

/**
 * The presentation through a personal link (`lib/domain/owner/investor-links.ts`):
 * no password, their name on the first page, and the ending the owner chose.
 * A link that was revoked or has run out says so, and whom to ask.
 */
export default async function InvestorLinkPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { token } = await params;
  const { run } = await import("@/lib/db/run");
  const { isPreviewFetch, openInvestorLink } = await import("@/lib/domain/owner/investor-links");
  const { investorTexts } = await import("@/lib/domain/owner/investor-texts");
  const { caller } = await import("@/lib/domain/admin/access");
  // An app building a preview, and the owner looking at their own link, are not readers.
  const count = !isPreviewFetch((await headers()).get("user-agent")) && !(await caller().catch(() => null));
  const link = await openInvestorLink(run, token, count).catch(() => null);

  if (!link) {
    return (
      <Shell>
        <div lang="en" className="max-w-measure py-20" data-investor-link="closed">
          <h1 className="headline m-0 text-title">This link is closed.</h1>
          <p className="mb-0 mt-5 text-lead leading-relaxed text-fg-secondary">
            It has run out or was withdrawn. Write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-link underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>{" "}
            and you will get a new one.
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Presentation interest={link.interest} preparedFor={link.label} {...await investorTexts()} />
      <p lang="en" className="m-0 border-t border-border-subtle py-8 text-sm text-fg-muted print:hidden">
        This link was made for {link.label}. We see how often it is opened, and nothing else.
      </p>
    </Shell>
  );
}
