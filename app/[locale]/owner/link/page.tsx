import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { ownerWords } from "../words";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: ownerWords(locale).title, noindex: true });
}

export const dynamic = "force-dynamic";

const button = "inline-flex min-h-12 items-center rounded-control bg-action px-6 py-2 font-semibold text-on-action hover:opacity-90";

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
  const w = ownerWords(locale);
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
    // Whoever presses the button is the account the link names: they did it.
    await makeAdmin(run, who.userId, who.userId);
    redirect(`/${locale}/manage?welcome=1`);
  }

  if (!subject) {
    return (
      <Shell>
        <div lang={w.lang} data-owner-link="expired">
          <PageHeader title={w.expired.title} lead={w.expired.lead} />
          <Section>
            <Link href={`/${locale}/owner`} className={button}>{w.expired.button}</Link>
          </Section>
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <div lang={w.lang} data-owner-link="confirm">
        <PageHeader title={w.confirm.title} lead={w.confirm.lead} measure="24ch" />
        <Section>
          <form action={grant} className="max-w-measure">
            <p className="text-fg-primary">
              {w.confirm.asked} <strong className="wrap-anywhere">{subject.label || w.account.nameless}</strong>
            </p>
            <button type="submit" className={`${button} mt-5 text-left`}>{w.confirm.button}</button>
            <p className="mt-4 text-fg-secondary">{w.confirm.unchanged}</p>
          </form>
        </Section>
      </div>
    </Shell>
  );
}
