import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderSVG } from "uqr";
import { manageMetadata } from "@/lib/config/seo-manage";
import { ASSISTANT_NAME, SITE_URL } from "@/lib/config/site";
import { sheetLink } from "@/lib/config/promote";
import { SHEETS } from "@/lib/config/promote/sheet";
import { adminLang } from "@/lib/i18n/admin-lang";
import { promoteWords } from "@/lib/i18n/dictionaries/promote";
import { PrintButton } from "../../../_components/groups/print-button";
import { manager } from "../../admin-only";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

/**
 * The sheet for a notice board (`lib/config/promote/sheet.ts`), in the
 * language of whoever reads the board. Printed, only the sheet is on the
 * paper (`[data-poster]` in globals.css).
 */
export default async function SheetPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ place?: string }> }) {
  const { locale } = await params;
  const { place = "" } = await searchParams;
  const sheet = Object.hasOwn(SHEETS, place) ? SHEETS[place] : undefined;
  if (!sheet || !(await manager())) notFound();
  const t = promoteWords(adminLang(locale));
  return (
    <div data-poster className="mx-auto flex max-w-2xl flex-col items-center px-6 py-10 text-center print:max-w-none print:py-4 print:[zoom:1.35]">
      <div lang={sheet.lang} className="flex w-full flex-col items-center">
        <p className="kicker">{ASSISTANT_NAME}</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-display text-fg-primary sm:text-5xl">{sheet.title}</h1>
        <p className="mt-4 max-w-[32ch] text-xl leading-relaxed text-fg-secondary">{sheet.lead}</p>
        <div role="img" aria-label={sheet.scan} className="mt-8 h-72 w-72 bg-white p-3 [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: renderSVG(sheetLink(place), { border: 1, ecc: "M" }) }} />
        <p className="mb-0 mt-4 text-lg text-fg-secondary">{sheet.scan}</p>
        <p className="mb-0 mt-1 font-heading text-2xl font-semibold text-fg-primary">{new URL(SITE_URL).host}</p>
        <ul className="m-0 mt-8 flex list-none flex-col gap-2 p-0 text-lg text-fg-primary">
          {sheet.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      </div>
      <div className="mt-10 flex w-full flex-col items-center gap-3 print:hidden">
        <PrintButton label={t.print} />
        <a href={`/${locale}/manage/promote`} className="inline-flex min-h-11 items-center text-base text-link underline underline-offset-4">{t.back}</a>
      </div>
    </div>
  );
}
