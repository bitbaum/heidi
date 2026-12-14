import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { Frame } from "../frame";
import { Path, RunBenchmark, RunUnderstand } from "../parts";
import { Reviewers } from "../reviewers";
import { Recordings } from "../recordings";
import { InterfaceReviews } from "../interface-reviews";
import { ContentReviews } from "../content-reviews";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** Heidi's own screen: is the course right, and does the chat understand. */
export default async function Quality({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const w = operatorWords(locale).quality;
  return (
    <Frame locale={locale} current="quality" lead={w.lead}>
      {() => (
        <>
          <Reviewers locale={locale} />
          <ContentReviews locale={locale} />
          <InterfaceReviews locale={locale} />
          <Recordings locale={locale} />
          <div className="mb-8 max-w-measure" data-owner-tests>
            <h2 className="kicker">{w.tests.title}</h2>
            <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary">{w.tests.cost}</p>
            <RunUnderstand words={w.tests.understand} />
            <RunBenchmark words={w.tests.chat} />
            <p className="mb-0 mt-5 text-sm leading-relaxed text-fg-secondary">{w.tests.after}</p>
            <p className="mb-0 mt-3 text-sm">
              <Link href={`/${locale}/models`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">{w.tests.results}</Link>
            </p>
          </div>
          <Path locale={locale} />
        </>
      )}
    </Frame>
  );
}
