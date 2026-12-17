import type { Metadata } from "next";
import { callsEnabled } from "@/lib/domain/exchange/call";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData } from "@/lib/course/request";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { isConversationId } from "@/lib/domain/exchange/store";
import { tutorsEnabled } from "@/lib/domain/exchange/tutors";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { Exchange } from "../../../_components/stammtisch/exchange/exchange";
import { ExchangeLegal } from "../../../_components/stammtisch/exchange/legal";
import { DIALECT_LOCALE, dialectName } from "../../../_components/stammtisch/exchange/names";
import { SignInGate } from "../../gate";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.stammtisch.exchange.title, noindex: true });
}

/** One private conversation. Whether the reader may see it is the server's to say (`exchange/service.ts`, `read`). */
export default async function ConversationPage({ params, searchParams }: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ activity?: string | string[] }> }) {
  const { locale: raw, id } = await params;
  const { activity } = await searchParams;
  if (!exchangeEnabled() || !isConversationId(id) || !dbConfigured()) notFound();
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const signedIn = await currentName();

  const header = <PageHeader eyebrow={dict.stammtisch.title} title={dict.stammtisch.exchange.title} />;

  if (signedIn) {
    return (
      <Exchange
        t={dict.stammtisch}
        challengeLabel={dict.play.challengeCreate} chatT={dict.chat}
        locale={locale}
        dialect={dialectName(dict)}
        dialectOwn={dialectName(getDictionary(DIALECT_LOCALE))}
        tutors={tutorsEnabled()}
        conversationId={id}
        activities={(await pageCourseData()).guided.activities ?? []}
        activity={typeof activity === "string" ? activity : null}
        speakingT={dict.speaking}
        calls={callsEnabled()}
        header={header}
        legal={<ExchangeLegal locale={locale} privacyLink={dict.stammtisch.privacyLink} />}
      />
    );
  }
  return (
    <Shell>
      {header}
      <div className="pb-12">
        <SignInGate dict={dict} back={href(locale, `stammtisch/exchange/${id}`)} />
      </div>
    </Shell>
  );
}
