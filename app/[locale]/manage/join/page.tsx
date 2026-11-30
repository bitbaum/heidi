import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signInPath } from "@/lib/auth/paths";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * Where an invitation lands. Signed out: sign in first and come back. Signed
 * in: the account takes the invitation's role and opens the back office. A
 * link that was used, is older than a week or is not one says so.
 */
export default async function Join({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ t?: string | string[] }> }) {
  const { locale } = await params;
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";
  const { authEnabled, getSession } = await import("@/lib/auth");
  const session = authEnabled ? await getSession() : null;
  if (!session) redirect(signInPath(`/${locale}/manage/join?t=${encodeURIComponent(token)}`));
  const user = session.user as { id: string; actorId: string };
  const { run } = await import("@/lib/db/run");
  const { accept } = await import("@/lib/domain/admin/people");
  const role = await accept(run, token, user.id, user.actorId, new Date()).catch(() => null);
  if (role) redirect(`/${locale}/manage?welcome=1`);
  return (
    <Shell>
      <div lang="en">
        <PageHeader title="This invitation does not work" lead="It was already used, it is older than a week, or it was copied only in part. Ask whoever sent it for a new one." />
        <Section>
          <Link href={`/${locale}`} className="text-link underline underline-offset-4">Back to Heidi</Link>
        </Section>
      </div>
    </Shell>
  );
}
