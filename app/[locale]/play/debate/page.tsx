import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { INTERESTS, type Interest } from "@/lib/listening/interests";
import { deckTopics } from "@/lib/domain/debate/cards";
import { debateDeck } from "@/lib/domain/debate/deck";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { DebateRound } from "../../_components/play/debate-round";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "play/debate", { title: dict.play.debate.title, description: dict.play.debate.lead });
}

/**
 * Debate cards, alone with Heidi (I03). `?topic=sport` opens on a topic: the
 * Stammtisch's tables link here with theirs. The deck is the course pack's
 * (`domain/debate/deck.ts`); only its cards travel to the browser.
 */
export default async function DebatePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.play.debate;
  const data = await pageCourseData();
  const deck = debateDeck(data);
  const topics = deckTopics(deck, INTERESTS);
  const query = await searchParams;
  const asked = query.topic;
  const initialCard = typeof query.card === "string" && deck.cards.some((c) => c.id === query.card) ? query.card : null;
  const initialTopic = typeof asked === "string" && (topics as readonly string[]).includes(asked) ? (asked as Interest) : null;

  return (
    <Shell>
      {/* A course without debate cards (`PackContent.debates`) has no round: it says so, and the links below are the way on. */}
      <PageHeader eyebrow={dict.play.front.title} title={t.title} lead={deck.cards.length > 0 ? t.lead : t.none} />
      <div className="max-w-2xl pb-12">
        {deck.cards.length > 0 && <DebateRound
          deck={deck}
          topics={topics}
          topicLabels={dict.profile.interests.options}
          initialTopic={initialTopic}
          initialCard={initialCard}
          lang={data.display.tag}
          t={t}
          micT={dict.chat}
          locale={locale}
        />}
        <nav aria-label={dict.play.front.moreTitle} className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
          <Link href={href(locale, "play")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.play.front.title}
          </Link>
          <Link href={href(locale, "stammtisch")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.stammtisch.door}
          </Link>
        </nav>
      </div>
    </Shell>
  );
}
