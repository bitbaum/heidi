import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { isOwnerAddress, ownerConfigured } from "@/lib/domain/owner/gate";
import { signInPath } from "@/lib/auth/paths";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { fill, ownerWords } from "./words";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: ownerWords(locale).title, noindex: true });
}

export const dynamic = "force-dynamic";

type Who =
  | { state: "signed-out" }
  | { state: "no-owner-named"; email: string; actorId: string }
  | { state: "not-the-owner"; email: string; actorId: string; userId: string; name: string }
  | { state: "unconfirmed"; email: string }
  | { state: "owner"; email: string };

async function who(): Promise<Who> {
  const { authEnabled, getSession } = await import("@/lib/auth");
  const session = authEnabled ? await getSession() : null;
  if (!session) return { state: "signed-out" };
  const { id: userId, actorId, email, name } = session.user as { id: string; actorId: string; email?: string | null; name?: string | null };
  const address = email ?? "";
  // One rule for who manages (`admin/access.ts`).
  const { caller } = await import("@/lib/domain/admin/access");
  if (await caller()) return { state: "owner", email: address };
  if (!ownerConfigured()) return { state: "no-owner-named", email: address, actorId };
  if (!isOwnerAddress(email)) return { state: "not-the-owner", email: address, actorId, userId, name: (name ?? "").trim() };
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
 * signed in with another address, owner address not yet confirmed — and the
 * one next step. It shows a caller only their own address and the owner
 * address masked, never who the owner is.
 *
 * Its words are `words.ts`: two languages, written for somebody on a phone
 * who runs the product without knowing how it is run.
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
  if (state.state === "owner") await (await import("@/lib/domain/admin/access")).claimFirstAdmin();
  if (state.state === "owner") redirect(`/${locale}/manage${(await searchParams).link === "done" ? "?welcome=1" : ""}`);
  const query = await searchParams;
  const sent = query.sent === "1";
  const linkSent = query.link === "sent";
  const here = `/${locale}/owner`;
  const w = ownerWords(locale);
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
    const { allow, accessGrant } = await import("@/lib/domain/limits");
    if (!(await allow(accessGrant, null, "owner-link", again.actorId)).allowed) redirect(`${here}?link=sent`);
    // How the mail and the confirm page name the account: its address, or its name when it came through OrangeCat.
    const words = ownerWords(locale);
    const viaOrangeCat = !again.email || again.email.endsWith(".invalid");
    const label = !viaOrangeCat
      ? again.email
      : again.name && !again.name.includes("@")
        ? fill(words.account.namedViaOrangeCat, { name: again.name })
        : words.account.viaOrangeCat;
    const { sessionSecret } = await import("@/lib/auth/secret");
    const url = `${SITE_URL}${here}/link?t=${encodeURIComponent(linkToken({ actorId: again.actorId, userId: again.userId, label }, new Date(), sessionSecret()))}`;
    // The product's own template, like the sign-in mail (`lib/auth/mail-copy.ts`), in the language of the page that asked.
    const { renderMail } = await import("@bitbaum/mail-kit");
    const { MAIL_BRAND } = await import("@/lib/auth/mail-copy");
    const m = words.mail;
    const mail = renderMail(MAIL_BRAND, {
      lang: words.lang,
      preheader: m.preheader,
      heading: m.heading,
      blocks: [
        // `**` is the template's one piece of markup, so a label may not carry any of its own.
        { type: "paragraph", text: fill(m.lead, { label: label.replaceAll("*", "") }) },
        { type: "button", label: m.button, url },
        { type: "note", text: m.expires },
        { type: "note", text: m.ignore },
      ],
      // Asked for this minute, from the page: there is nothing to unsubscribe from.
      footer: { reason: m.reason, unsubscribe: null },
    });
    await sender.resolve();
    for (const to of owners) {
      await sendMail({ to, subject: m.subject, html: mail.html, text: mail.text }, { env: mailEnv(process.env) });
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

  const button = "inline-flex min-h-12 items-center rounded-control bg-action px-6 py-2 font-semibold text-on-action hover:opacity-90";
  const headline = "font-heading text-xl font-semibold";

  return (
    <Shell>
      <div lang={w.lang}>
        <PageHeader title={w.title} lead={w.lead} />
        <Section>
          {state.state === "signed-out" && (
            <div className="max-w-measure text-fg-primary" data-owner-state="signed-out">
              <p className={headline}>{w.signedOut.headline}</p>
              <p className="mt-3">{w.signedOut.body}</p>
              <Link href={signInPath(here)} className={`${button} mt-5`}>{w.signedOut.button}</Link>
            </div>
          )}
          {state.state === "no-owner-named" && (
            <div className="max-w-measure text-fg-primary" data-owner-state="no-owner-named">
              <p className={headline}>{w.noOwner.headline}</p>
              <p className="mt-3">{w.noOwner.body}</p>
            </div>
          )}
          {state.state === "not-the-owner" && !linkSent && (
            <form action={sendLink} className="max-w-measure text-fg-primary" data-owner-state="not-the-owner">
              <p className={headline}>{w.notYet.headline}</p>
              <p className="mt-3 wrap-anywhere">{fill(w.notYet.body, { masked })}</p>
              <p className="mt-3 wrap-anywhere text-fg-secondary">
                {state.email.endsWith(".invalid") || !state.email ? w.notYet.viaOrangeCat : fill(w.notYet.otherAddress, { email: state.email })}
              </p>
              {query.link === "nomail" && <p role="alert" className="mt-3 text-danger">{w.notYet.noMail}</p>}
              <button type="submit" className={`${button} mt-5 max-w-full text-left wrap-anywhere`}>{fill(w.notYet.button, { masked })}</button>
            </form>
          )}
          {state.state === "not-the-owner" && linkSent && (
            <div className="max-w-measure text-fg-primary" data-owner-state="link-sent">
              <p className={`${headline} wrap-anywhere`}>{fill(w.linkSent.headline, { masked })}</p>
              <ol className="mt-3 list-decimal space-y-2 pl-5">
                {w.linkSent.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-3 text-fg-secondary">{w.linkSent.after}</p>
              <Link href={here} className={`${button} mt-5`}>{w.linkSent.button}</Link>
            </div>
          )}
          {state.state === "unconfirmed" && !sent && (
            <form action={confirm} className="max-w-measure text-fg-primary" data-owner-state="unconfirmed">
              <p className={headline}>{w.unconfirmed.headline}</p>
              <p className="mt-3 wrap-anywhere">{fill(w.unconfirmed.body, { email: state.email })}</p>
              <button type="submit" className={`${button} mt-5`}>{w.unconfirmed.button}</button>
            </form>
          )}
          {state.state === "unconfirmed" && sent && (
            <div className="max-w-measure text-fg-primary" data-owner-state="confirmation-sent">
              <p className={`${headline} wrap-anywhere`}>{fill(w.unconfirmed.sentHeadline, { email: state.email })}</p>
              <p className="mt-3">{w.unconfirmed.sentBody}</p>
              <Link href={here} className={`${button} mt-5`}>{w.unconfirmed.recheck}</Link>
            </div>
          )}
        </Section>
      </div>
    </Shell>
  );
}
