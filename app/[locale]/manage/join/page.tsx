import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { signInPath } from "@/lib/auth/paths";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { PRIMARY } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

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
  const w = operatorWords(locale).join;
  const lang = wordsLocale(locale);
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
        <div lang={lang} data-join="dead">
          <PageHeader title={w.deadTitle} lead={w.deadLead} />
          <Section>
            <Link href={`/${locale}`} className={PRIMARY}>{w.back}</Link>
          </Section>
        </div>
      </Shell>
    );
  }
  const account = user ? user.name || (user.email && !user.email.endsWith(".invalid") ? user.email : null) : null;
  return (
    <Shell>
      <div lang={lang} data-join={user ? "signed-in" : "signed-out"}>
        <PageHeader title={w.title} lead={w.lead[role]} />
        <Section>
          {user ? (
            <form action={take} className="max-w-measure">
              <p className="text-fg-primary">
                {account ? (
                  <>
                    {w.signedInAs} <strong className="wrap-anywhere">{account}</strong>.
                  </>
                ) : (
                  w.orangecat
                )}{" "}
                {w.accountGets}
              </p>
              <button type="submit" className={`${PRIMARY} mt-4`}>{w.accept}</button>
            </form>
          ) : (
            <div className="max-w-measure">
              <p className="text-fg-primary">{w.signInFirst}</p>
              <Link href={signInPath(here)} className={`${PRIMARY} mt-4`}>{w.signIn}</Link>
            </div>
          )}
        </Section>
      </div>
    </Shell>
  );
}
