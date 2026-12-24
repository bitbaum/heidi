import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { MANAGE_TABS } from "@/lib/phone/frame";
import { AppGroup, AppRow } from "../../_components/shell/app-rows";
import { Frame, SCREENS } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const ICONS: Readonly<Record<string, string>> = { orgs: "organisations", help: "contribute", health: "technology", investors: "paper", quality: "practice", content: "reading", growth: "roadmap", stammtisch: "stammtisch" };

/** The phone's fifth button: every screen of the back office that is not one of the other four, each with what it is for. */
export default async function More({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const w = operatorWords(locale);
  return (
    <Frame locale={locale} current="more" lead="">
      {(who) => (
        <AppGroup>
          {SCREENS.filter((s) => !(MANAGE_TABS as readonly string[]).includes(s.id) && (!s.admin || who.role === "admin")).map((s) => (
            <AppRow key={s.id} href={`/${locale}/manage/${s.id}`} icon={ICONS[s.id] ?? "about"} title={(w.screens as Record<string, string>)[s.id] ?? s.title} body={(w.guide.screens as Record<string, string>)[s.id]} />
          ))}
        </AppGroup>
      )}
    </Frame>
  );
}
