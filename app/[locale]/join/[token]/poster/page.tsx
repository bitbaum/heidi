import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderSVG } from "uqr";
import { pageMetadata } from "@/lib/config/seo";
import { SITE_URL } from "@/lib/config/site";
import { dbConfigured } from "@/lib/db";
import { looksLikeToken } from "@/lib/domain/groups/invite";
import { groupByToken } from "@/lib/domain/groups/store";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PrintButton } from "../../../_components/groups/print-button";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.groups.poster, noindex: true });
}

/**
 * A team's invite as a sheet of paper: the team's name, three steps and the
 * code. For the staff room, next to the rota — a care home finds things on
 * its wall, not in its inbox.
 *
 * Anybody with the invite link can open it, exactly as anybody with the link
 * can join: the poster IS the link. Rotating the link in the team retires the
 * poster. On paper only the sheet is printed (`[data-poster]` in globals.css).
 */
export default async function PosterPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { locale: raw, token } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  if (!dbConfigured() || !looksLikeToken(token)) notFound();
  const group = await groupByToken(token).catch(() => null);
  if (!group) notFound();
  const dict = getDictionary(locale);
  const t = dict.groups;
  const link = `${SITE_URL}${href(locale, `join/${token}`)}`;
  const focus = group.focus ? dict.situations.domains[group.focus as keyof typeof dict.situations.domains]?.title : undefined;

  return (
    <div data-poster className="mx-auto flex max-w-2xl flex-col items-center px-6 py-10 text-center print:max-w-none print:py-4 print:[zoom:1.35]">
      <p className="kicker">Heidi</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-display text-fg-primary sm:text-5xl">
        {fill(t.posterTitle, { team: group.name })}
      </h1>
      <p className="mt-4 max-w-[32ch] text-xl leading-relaxed text-fg-secondary">{t.posterLead}</p>
      {focus && <p className="mt-3 font-medium text-fg-primary">{fill(t.posterFocus, { focus })}</p>}
      <div
        role="img"
        aria-label={t.qrAlt}
        className="mt-8 h-72 w-72 bg-white p-3 [&_svg]:h-full [&_svg]:w-full"
        dangerouslySetInnerHTML={{ __html: renderSVG(link, { border: 1, ecc: "M" }) }}
      />
      <ol className="mt-8 flex flex-col gap-2 p-0 text-left text-lg text-fg-primary">
        {t.posterSteps.map((step, index) => (
          <li key={step} className="flex list-none gap-3">
            <span className="font-mono text-fg-muted">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <p className="mt-8 max-w-[40ch] text-sm text-fg-muted">{t.posterFoot}</p>
      <p className="mt-2 break-all font-mono text-xs text-fg-muted">{link}</p>
      <div className="mt-8 print:hidden">
        <PrintButton label={t.posterPrint} />
      </div>
    </div>
  );
}
