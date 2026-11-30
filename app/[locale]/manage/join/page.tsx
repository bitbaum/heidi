import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { signInPath } from "@/lib/auth/paths";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { PRIMARY } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const ROLE = { admin: "an admin: everything, including people and money", staff: "staff: the inbox, quality and health" } as const;

/**
 * Where an invitation lands. OPENING IT CHANGES NOTHING: the page says what
 * is offered and to which account, and a button accepts. A link that is
 * opened by a mail scanner, a preview, or the admin who made it to see that
 * it works, is not used up, and nobody is let in by a page being fetched.
 */
export default async function Join({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ t?: string | string[] }> }) {
  const { locale } = await params;
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";
  const here = `/${locale}/manage/join?t=${encodeURIComponent(token)}`;
  const { run } = await import("@/lib/db/run");
  const { peek } = await import("@/lib/domain/admin/people");
  const role = await peek(run, token, new Date()).catch(() => null);
  const { authEnabled, getSession } = await import("@/lib/auth");
  const session = authEnabled ? await getSession() : null;
  const user = session?.user as { id: string; actorId: string; name?: string | null; email?: string | null } | undefined;

  async function take() {
    "use server";
    const { getSession: read } = await import("@/lib/auth");
    const now = await read();
    if (!now) redirect(signInPath(here));
    const me = now.user as { id: string; actorId: string };
    const { run: db } = await import("@/lib/db/run");
    const { accept } = await import("@/lib/domain/admin/people");
    const got = await accept(db, token, me.id, me.actorId, new Date()).catch(() => null);
    redirect(got ? `/${locale}/manage?welcome=1` : here);
  }

  if (!role) {
    return (
      <Shell>
        <div lang="en">
          <PageHeader title="This invitation does not work" lead="It was already used, cancelled, or is older than a week. Ask whoever sent it for a new one." />
          <Section>
            <Link href={`/${locale}`} className="text-link underline underline-offset-4">Back to Heidi</Link>
          </Section>
        </div>
      </Shell>
    );
  }
  const account = user ? user.name || (user.email && !user.email.endsWith(".invalid") ? user.email : "your OrangeCat sign-in") : null;
  return (
    <Shell>
      <div lang="en" data-join={user ? "signed-in" : "signed-out"}>
        <PageHeader title="You are invited to help run Heidi" lead={`As ${ROLE[role]}. The link works once.`} />
        <Section>
          {user ? (
            <form action={take} className="max-w-measure">
              <p className="text-fg-primary">You are signed in as <strong className="break-all">{account}</strong>. This account will get the access.</p>
              <button type="submit" className={`${PRIMARY} mt-4`}>Accept</button>
            </form>
          ) : (
            <div className="max-w-measure">
              <p className="text-fg-primary">Sign in or make an account first. You come back here, and one more tap accepts.</p>
              <Link href={signInPath(here)} className={`${PRIMARY} mt-4`}>Sign in to accept</Link>
            </div>
          )}
        </Section>
      </div>
    </Shell>
  );
}
