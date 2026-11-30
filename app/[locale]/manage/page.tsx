import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { Frame } from "./frame";
import { Path } from "./parts";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** What needs somebody today, then how it is going. */
export default async function Overview({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ welcome?: string }> }) {
  const { locale } = await params;
  const welcome = (await searchParams).welcome === "1";
  return (
    <Frame locale={locale} current="" lead="What needs you today, then how it is going.">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { openRequestCount } = await import("@/lib/domain/orgs/request");
        const { allReviews } = await import("@/lib/domain/review/lines");
        const { schemaProblems } = await import("@/lib/db/usable");
        const { isMailConfigured } = await import("@bitbaum/mail-kit");
        const [open, reviews, schema] = await Promise.all([
          openRequestCount(run).catch(() => 0),
          allReviews(run).catch(() => null),
          schemaProblems().catch(() => [{ table: "?", problem: "the database did not answer" }]),
        ]);
        const disputed = reviews?.lines.filter((l) => l.standing === "disputed" || l.standing === "rejected").length ?? 0;
        const todo: { text: string; href: string }[] = [
          ...(open > 0 ? [{ text: `${open} pilot ${open === 1 ? "request" : "requests"} waiting for an answer`, href: "inbox" }] : []),
          ...(disputed > 0 ? [{ text: `${disputed} course ${disputed === 1 ? "line" : "lines"} native speakers disagree with`, href: "quality" }] : []),
          ...(reviews && reviews.readers === 0 ? [{ text: "No native speaker has checked the course yet: send an invitation", href: "quality" }] : []),
          ...(schema.length > 0 ? [{ text: "The database is missing something the site needs", href: "health" }] : []),
          ...(!isMailConfigured() ? [{ text: "Mail is not set up: nothing the site sends arrives", href: "health" }] : []),
        ];
        return (
          <>
            {welcome && <p className="mb-6 max-w-measure font-medium text-fg-primary" data-manage-welcome>You are in. This account can manage Heidi from now on; the way back here is «Manage» in the account menu.</p>}
            <h2 className="kicker">Needs you</h2>
            {todo.length === 0 ? (
              <p className="mt-2 text-fg-secondary" data-manage-todo="none">Nothing is waiting.</p>
            ) : (
              <ul className="m-0 mt-2 flex max-w-measure list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-manage-todo>
                {todo.map((item) => (
                  <li key={item.text}>
                    <Link href={`/${locale}/manage/${item.href}`} prefetch={false} className="flex min-h-12 items-center justify-between gap-4 py-2 text-fg-primary hover:text-accent">
                      <span>{item.text}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10">
              <Path />
            </div>
          </>
        );
      }}
    </Frame>
  );
}
