import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { Frame } from "../frame";
import { Path, RunBenchmark, RunUnderstand } from "../parts";
import { Reviewers } from "../reviewers";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** Heidi's own screen: is the course right, and does the chat understand. */
export default async function Quality({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Frame locale={locale} current="quality" lead="Whether the course is right and the chat understands: native speakers, and two tests you start by hand.">
      {() => (
        <>
          <Reviewers locale={locale} />
          <RunUnderstand />
          <RunBenchmark />
          <Path />
          <p className="max-w-measure text-sm">
            <Link href={`/${locale}/models`} prefetch={false} className="text-link underline underline-offset-4">Results of both tests, as everybody sees them →</Link>
          </p>
        </>
      )}
    </Frame>
  );
}
