import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { Shell } from "../../_components/shell/page-shell";
import { ClosedLink } from "../closed";
import { Presentation } from "../presentation";
import { investorReader } from "../reader";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  return pageMetadata(raw, "investors", { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).nav.investors, noindex: true });
}

/**
 * The presentation through a personal link (`lib/domain/owner/investor-links.ts`):
 * no password, their name on the first page, and the ending the owner chose.
 */
export default async function InvestorLinkPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { token } = await params;
  const reader = await investorReader(token, true);
  if (!reader) return <ClosedLink />;
  const { investorTexts } = await import("@/lib/domain/owner/investor-texts");
  return (
    <Shell>
      <Presentation interest={reader.interest} preparedFor={reader.label} numbers={`/en/investors/${token}/numbers`} {...await investorTexts()} />
      {reader.label && (
        <p lang="en" className="m-0 border-t border-border-subtle py-8 text-sm text-fg-muted print:hidden">
          This link was made for {reader.label}. We see how often it is opened, and nothing else.
        </p>
      )}
    </Shell>
  );
}
