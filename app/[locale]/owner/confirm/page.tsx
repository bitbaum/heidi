import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { isOwnerAddress } from "@/lib/domain/owner/gate";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: "Confirm the owner address", noindex: true });
}

export const dynamic = "force-dynamic";

type Signed = { email: string; verified: boolean };

async function signedOwnerAddress(): Promise<Signed | null> {
  const { authEnabled, getSession } = await import("@/lib/auth");
  if (!authEnabled) return null;
  const session = await getSession();
  const user = session?.user as { email?: string | null; emailVerified?: boolean | null } | undefined;
  if (!user?.email || !isOwnerAddress(user.email)) return null;
  return { email: user.email, verified: user.emailVerified === true };
}

/**
 * The owner pages open only for a CONFIRMED owner address (`gate.ts`), and
 * the site had no way to confirm one: an account works before its address is
 * confirmed, and nothing asked. On 2026-11-28 `/api/owner/check` answered
 * `address-not-confirmed` for the owner's own account.
 *
 * This page sends the confirmation mail, to the signed-in account's own
 * address and only if that address is one of `OWNER_EMAILS`. Anybody else
 * gets 404, as from every owner page. English only, like the others.
 */
export default async function ConfirmOwnerPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const who = await signedOwnerAddress();
  if (!who) notFound();
  const sent = (await searchParams).sent === "1";

  async function send() {
    "use server";
    const again = await signedOwnerAddress();
    if (!again || again.verified) return;
    const { getAuth } = await import("@/lib/auth");
    const { redirect } = await import("next/navigation");
    await getAuth().api.sendVerificationEmail({ body: { email: again.email, callbackURL: "/api/owner/check" } });
    redirect(`/${locale}/owner/confirm?sent=1`);
  }

  return (
    <Shell>
      <div lang="en">
        <PageHeader title="Confirm the owner address" lead="The numbers and the other owner pages open only once this account's address is confirmed." />
        <Section>
          {who.verified ? (
            <p className="max-w-measure text-fg-primary">
              Confirmed. Open <Link className="text-link underline" href="/api/owner/numbers" prefetch={false}>/api/owner/numbers</Link>.
            </p>
          ) : sent ? (
            <p className="max-w-measure text-fg-primary">Sent to {who.email}. Open the link in that mail on this device; it ends on the owner check, which should then say &quot;owner&quot;: true.</p>
          ) : (
            <form action={send}>
              <p className="max-w-measure text-fg-secondary">A mail with one link goes to {who.email}.</p>
              <button type="submit" className="mt-4 inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90">
                Send the confirmation mail
              </button>
            </form>
          )}
        </Section>
      </div>
    </Shell>
  );
}
