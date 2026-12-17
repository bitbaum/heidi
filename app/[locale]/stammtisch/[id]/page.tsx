import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { isTableId } from "@/lib/domain/stammtisch/table";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { situationKit } from "../../_components/situations/situation-kit";
import { Table } from "../../_components/stammtisch/table";
import { varietyName } from "../../_components/stammtisch/exchange/names";
import { SignInGate } from "../gate";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.stammtisch.title, noindex: true });
}

/**
 * One table. The address is also the invitation: somebody who opens it
 * without a seat is given one if there is room (`Table` asks), and somebody
 * signed out is sent through sign-in and back here.
 */
export default async function TablePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  if (!isTableId(id) || !dbConfigured()) notFound();
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const data = await pageCourseData();
  const signedIn = await currentName();

  return (
    <Shell>
      <PageHeader eyebrow={dict.play.title} title={dict.stammtisch.title} />
      <div className="pb-12">
        {signedIn ? (
          <Table id={id} t={dict.stammtisch} chatT={dict.chat} modelT={dict.model} locale={locale} titles={situationKit(locale, data).titles} dialect={varietyName(dict, data.course, locale)} assist={exchangeEnabled()} />
        ) : (
          <SignInGate dict={dict} back={href(locale, `stammtisch/${id}`)} />
        )}
      </div>
    </Shell>
  );
}
