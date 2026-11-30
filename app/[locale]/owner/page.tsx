import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { isOwner, isOwnerAddress, ownerConfigured } from "@/lib/domain/owner/gate";
import { signInPath } from "@/lib/auth/paths";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: "Owner", noindex: true });
}

export const dynamic = "force-dynamic";

type Who =
  | { state: "signed-out" }
  | { state: "no-owner-named"; email: string; actorId: string }
  | { state: "not-the-owner"; email: string; actorId: string }
  | { state: "unconfirmed"; email: string }
  | { state: "owner"; email: string };

async function who(): Promise<Who> {
  const { authEnabled, getSession } = await import("@/lib/auth");
  const session = authEnabled ? await getSession() : null;
  if (!session) return { state: "signed-out" };
  const { actorId, email, emailVerified } = session.user as { actorId: string; email?: string | null; emailVerified?: boolean | null };
  const address = email ?? "";
  if (isOwner({ actorId, email, emailVerified })) return { state: "owner", email: address };
  if (!ownerConfigured()) return { state: "no-owner-named", email: address, actorId };
  // Linked by a mail to the owner address (`lib/domain/owner/link.ts`).
  const { run } = await import("@/lib/db/run");
  const { isLinkedOwner } = await import("@/lib/domain/owner/link");
  if (await isLinkedOwner(run, actorId).catch(() => false)) return { state: "owner", email: address };
  if (!isOwnerAddress(email)) return { state: "not-the-owner", email: address, actorId };
  return { state: "unconfirmed", email: address };
}

/**
 * The owner's one door. Every other owner route answers 404 to anybody it
 * does not recognise, which is right for a stranger and a dead end for the
 * owner: on 2026-11-28 the owner opened `/owner/confirm` and got 404 with no
 * reason, because the check had sent them there without asking first whether
 * the signed-in address was the owner address at all.
 *
 * So this page never 404s. It says where the caller stands — signed out,
 * signed in with another address, owner address not yet confirmed, owner —
 * and the one next step, and for the owner it lists every owner page. It
 * shows a caller only their own address and their own account id, never who
 * the owner is. English, like every owner page.
 */
export default async function OwnerPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const state = await who();
  // The owner's screens are the back office now (`/manage`); this page is only the way in for an account that is not one yet.
  if (state.state === "owner") redirect(`/${locale}/manage${(await searchParams).link === "done" ? "?welcome=1" : ""}`);
  const query = await searchParams;
  const sent = query.sent === "1";
  const linkSent = query.link === "sent";
  const here = `/${locale}/owner`;
  const owners = (process.env.OWNER_EMAILS ?? "").split(",").map((a) => a.trim()).filter(Boolean);
  const { maskAddress } = await import("@/lib/domain/owner/link");
  const masked = owners.map(maskAddress).join(", ");

  /** Mail every owner address a link that makes THIS account an owner (`link.ts`). */
  async function sendLink() {
    "use server";
    const again = await who();
    if (again.state !== "not-the-owner") return;
    const { isMailConfigured, sendMail } = await import("@bitbaum/mail-kit");
    if (!isMailConfigured() || owners.length === 0) redirect(`${here}?link=nomail`);
    const { linkToken } = await import("@/lib/domain/owner/link");
    const { SITE_URL } = await import("@/lib/config/site");
    const { mailEnv } = await import("@/lib/auth/mail");
    const { sender } = await import("@/lib/auth/sender");
    const url = `${SITE_URL}${here}/link?t=${encodeURIComponent(linkToken(again.actorId, new Date(), (await import("@/lib/auth/secret")).sessionSecret()))}`;
    // Plain, not the newsletter template: a one-off mail to the owner, with nothing to unsubscribe from.
    const text = `Somebody signed in to Heidi asked to become its owner. If that was you, open this link. It works for one hour, on any device:\n\n${url}\n\nIf it was not you, ignore this mail: nothing changes.`;
    const html = `<p>Somebody signed in to Heidi asked to become its owner. If that was you, tap the link. It works for one hour, on any device.</p><p><a href="${url}">Make this account the owner of Heidi</a></p><p>If it was not you, ignore this mail: nothing changes.</p>`;
    const mail = { text, html };
    await sender.resolve();
    for (const to of owners) {
      await sendMail({ to, subject: "Heidi: make this account the owner", html: mail.html, text: mail.text }, { env: mailEnv(process.env) });
    }
    redirect(`${here}?link=sent`);
  }

  async function confirm() {
    "use server";
    const again = await who();
    if (again.state !== "unconfirmed") return;
    const { getAuth } = await import("@/lib/auth");
    await getAuth().api.sendVerificationEmail({ body: { email: again.email, callbackURL: here } });
    redirect(`${here}?sent=1`);
  }

  const button = "inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90";

  return (
    <Shell>
      <div lang="en">
        <PageHeader title="Owner" lead="Everything only the owner of this deployment reads, and what to do if it does not open." />
        <Section>
          {state.state === "signed-out" && (
            <>
              <p className="max-w-measure text-fg-primary">Sign in with the owner address first.</p>
              <Link href={signInPath(here)} className={`${button} mt-4`}>Sign in</Link>
            </>
          )}
          {state.state === "no-owner-named" && (
            <p className="max-w-measure text-fg-primary">
              No owner is named on this server. Set <code>OWNER_EMAILS</code> to your address, or <code>OWNER_ACTOR_IDS</code> to this account&apos;s id: <code className="break-all">{state.actorId}</code>
            </p>
          )}
          {state.state === "not-the-owner" && !linkSent && (
            <form action={sendLink} className="max-w-measure text-fg-primary" data-owner-state="not-the-owner">
              <p className="font-heading text-xl font-semibold">This account is not the owner yet.</p>
              <p className="mt-3">
                {state.email.endsWith(".invalid")
                  ? "You signed in with OrangeCat, so Heidi does not see your real email address and cannot tell that it is you."
                  : `You are signed in as ${state.email}, which is not the owner address.`}{" "}
                One tap sends a link to the owner email ({masked}). Open it on any device, and this account becomes the owner.
              </p>
              {query.link === "nomail" && <p className="mt-3 text-danger">Mail is not set up on this server, so the link cannot be sent.</p>}
              <button type="submit" className={`${button} mt-5`}>Send the link to {masked}</button>
            </form>
          )}
          {state.state === "not-the-owner" && linkSent && (
            <div className="max-w-measure text-fg-primary" data-owner-state="link-sent">
              <p className="font-heading text-xl font-semibold">Sent to {masked}.</p>
              <p className="mt-3">Open that mail and tap «Make it the owner». It works for one hour. Then come back here.</p>
              <Link href={here} className={`${button} mt-5`}>I tapped it, open the owner page</Link>
            </div>
          )}
          {state.state === "unconfirmed" && !sent && (
            <form action={confirm} className="max-w-measure" data-owner-state="unconfirmed">
              <p className="text-fg-primary">This is the owner address, {state.email}, but it is not confirmed yet. One mail with one link confirms it.</p>
              <button type="submit" className={`${button} mt-4`}>Send the confirmation mail</button>
            </form>
          )}
          {state.state === "unconfirmed" && sent && (
            <p className="max-w-measure text-fg-primary">Sent to {state.email}. Open the link in that mail; it brings you back here, and this page then lists everything.</p>
          )}
        </Section>
      </div>
    </Shell>
  );
}
