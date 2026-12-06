import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { isConversationId } from "@/lib/domain/exchange/store";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { Conversation } from "../../../_components/stammtisch/exchange/conversation";
import { dialectName } from "../../../_components/stammtisch/exchange/names";
import { SignInGate } from "../../gate";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.stammtisch.exchange.title, noindex: true });
}

/** One private conversation. Whether the reader may see it is the server's to say (`exchange/service.ts`, `read`). */
export default async function ConversationPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  if (!exchangeEnabled() || !isConversationId(id) || !dbConfigured()) notFound();
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const signedIn = await currentName();

  return (
    <Shell>
      <PageHeader eyebrow={dict.stammtisch.title} title={dict.stammtisch.exchange.title} />
      <div className="pb-12">
        {signedIn ? (
          <Conversation id={id} t={dict.stammtisch} chatT={dict.chat} modelT={dict.model} locale={locale} dialect={dialectName(dict)} />
        ) : (
          <SignInGate dict={dict} back={href(locale, `stammtisch/exchange/${id}`)} />
        )}
      </div>
    </Shell>
  );
}
