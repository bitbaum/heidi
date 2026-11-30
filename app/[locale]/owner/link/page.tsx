import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: "Owner", noindex: true });
}

export const dynamic = "force-dynamic";

/**
 * Where the owner link lands (`lib/domain/owner/link.ts`). A genuine,
 * unexpired link makes the account it names an owner and opens the owner
 * page; anything else says so and offers a new link. Opening it again does
 * nothing new.
 */
export default async function OwnerLinkPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const { locale } = await params;
  const { t } = await searchParams;
  const { readLinkToken, linkOwner } = await import("@/lib/domain/owner/link");
  const actorId = readLinkToken(typeof t === "string" ? t : null, new Date(), (await import("@/lib/auth/secret")).sessionSecret());
  if (actorId) {
    const { run } = await import("@/lib/db/run");
    await linkOwner(run, actorId, process.env.OWNER_EMAILS ?? "");
    redirect(`/${locale}/owner?link=done`);
  }
  return (
    <Shell>
      <div lang="en">
        <PageHeader title="This link does not work" lead="It is older than an hour, or it was copied only in part." />
        <Section>
          <Link href={`/${locale}/owner`} className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90">
            Send a new link
          </Link>
        </Section>
      </div>
    </Shell>
  );
}
