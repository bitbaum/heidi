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

const button = "inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90";

/**
 * Where the owner link lands (`lib/domain/owner/link.ts`). OPENING IT GRANTS
 * NOTHING: the page names the account that asked, and a button makes it an
 * admin. Whoever presses it holds the owner mailbox, which is the proof.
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
  const token = typeof t === "string" ? t : "";
  const { readLinkToken } = await import("@/lib/domain/owner/link");
  const { sessionSecret } = await import("@/lib/auth/secret");
  const subject = readLinkToken(token, new Date(), sessionSecret());

  async function grant() {
    "use server";
    const { readLinkToken: read } = await import("@/lib/domain/owner/link");
    const { sessionSecret: secret } = await import("@/lib/auth/secret");
    const who = read(token, new Date(), secret());
    if (!who) redirect(`/${locale}/owner/link?t=expired`);
    const { run } = await import("@/lib/db/run");
    const { makeAdmin } = await import("@/lib/domain/admin/people");
    await makeAdmin(run, who.userId);
    redirect(`/${locale}/manage?welcome=1`);
  }

  if (!subject) {
    return (
      <Shell>
        <div lang="en">
          <PageHeader title="This link does not work" lead="It is older than twenty minutes, or it was copied only in part." />
          <Section>
            <Link href={`/${locale}/owner`} className={button}>Send a new link</Link>
          </Section>
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <div lang="en" data-owner-link="confirm">
        <PageHeader title="Make this account an admin of Heidi?" lead="An admin sees the numbers and requests, and decides who else can manage." />
        <Section>
          <form action={grant} className="max-w-measure">
            <p className="text-fg-primary">The account that asked: <strong className="break-all">{subject.label || "an account without a name"}</strong>.</p>
            <p className="mt-2 text-fg-secondary">If you did not ask for this a few minutes ago, close this page. Nothing changes.</p>
            <button type="submit" className={`${button} mt-5`}>Yes, make it an admin</button>
          </form>
        </Section>
      </div>
    </Shell>
  );
}
