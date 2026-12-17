import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { SITE_URL } from "@/lib/config/site";
import { pageMetadata } from "@/lib/config/seo";
import { Shell } from "../../_components/shell/page-shell";
import { Speak } from "../../_components/chat/speak-button";
import { phraseDisplay, sharedPhrase } from "./data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

/**
 * A shared phrase (PRD §11, SH01): the phrase large, its meaning, one tap to
 * hear it, and ONE action, «Ask Heidi your own». Nothing about who shared
 * it (SH06): the row has nothing to show.
 *
 * NOT INDEXED. SH03 wants a quality gate before a page enters the sitemap,
 * and there is none yet, so every page says `noindex` and none is listed.
 * A Bernese form is not shown: no reviewed one exists for a shared phrase,
 * and SH01 says a missing form is left out, never invented.
 *
 * The card a link unfurls into is `card/route.tsx` beside this file,
 * drawn on our own server (SH08).
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const page = await sharedPhrase(slug);
  const display = page && phraseDisplay(page);
  if (!page || !display) return pageMetadata(raw, null, { title: getDictionary(locale).chat.share.title, noindex: true });
  const title = `«${page.phrase}» · ${display.endonym}`;
  const base = pageMetadata(raw, `sag/${page.slug}`, { title, description: page.meaning, noindex: true });
  // A content hash in the card's address, so a re-scrape sees a changed card (SH05).
  const image = { url: `${SITE_URL}/${locale}/sag/${page.slug}/card?v=${hash(`${page.phrase}|${page.meaning}`)}`, width: 1200, height: 630, type: "image/png", alt: title };
  return {
    ...base,
    openGraph: { ...base.openGraph, images: [image] },
    twitter: { card: "summary_large_image", title, description: page.meaning, images: [image.url] },
  };
}

function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export default async function SharedPhrasePage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const page = await sharedPhrase(slug);
  const display = page && phraseDisplay(page);
  if (!page || !display) notFound();
  const dict = getDictionary(locale);
  const t = dict.chat.share;

  return (
    <Shell>
      <article data-shared-phrase className="max-w-measure py-12 sm:py-20">
        <p className="kicker m-0">{display.endonym}</p>
        <h1 lang={display.tag} className="m-0 mt-3 wrap-anywhere font-heading text-4xl font-semibold leading-tight tracking-display text-dialect sm:text-5xl">
          {page.phrase}
        </h1>
        <div className="mt-4">
          <Speak text={page.phrase} t={dict.voice} dialect />
        </div>
        <p className="m-0 mt-6 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.meaning}</p>
        <p lang={page.meaningLang} className="m-0 mt-1 wrap-anywhere text-lg leading-relaxed text-fg-primary">
          {page.meaning}
        </p>
        <Link
          href={`${href(locale, "chat")}?via=sag`}
          data-ask-own
          className="mt-8 inline-flex min-h-11 items-center rounded-control bg-action px-5 text-base font-medium text-on-action no-underline"
        >
          {t.ask}
        </Link>
      </article>
    </Shell>
  );
}
