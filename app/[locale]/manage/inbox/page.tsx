import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUuid } from "@/lib/http/ids";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { BUTTON, Frame, PRIMARY } from "../frame";
import { ReplyBox } from "./reply-box";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * What organisations wrote, open ones first, each with its reply prepared.
 * Sending goes out from Heidi's own address with the reply address of the
 * site's contact, is kept with the request, and closes it: nobody leaves for
 * a mail program and comes back to tick a box.
 */
export default async function Inbox({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ sent?: string; failed?: string; opened?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const here = `/${locale}/manage/inbox`;

  async function setDone(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if (!(await caller())) return;
    const { run } = await import("@/lib/db/run");
    const { setHandled } = await import("@/lib/domain/orgs/request");
    await setHandled(run, String(form.get("id")), form.get("done") === "1", new Date());
    revalidatePath(here);
  }

  /** One press: the pilot is made and its link goes to whoever asked (`orgs.approve`). */
  async function openPilot(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if ((await caller())?.role !== "admin") return;
    const id = String(form.get("id") ?? "");
    if (!isUuid(id)) return;
    const { run } = await import("@/lib/db/run");
    const { dropStartToken, orgRequestById, setHandled } = await import("@/lib/domain/orgs/request");
    const { orgs, tokenHash } = await import("@/lib/domain/orgs/store");
    const { SITUATIONS } = await import("@/lib/situations/active");
    const { requestMail, sendPilotMail } = await import("@/lib/mail/pilot-mail");
    const request = await orgRequestById(run, id);
    const made = request ? await orgs.approve(id, SITUATIONS.map((pack) => pack.id)) : null;
    if (!request || !made) redirect(`${here}?failed=${encodeURIComponent(id)}`);
    const mail = requestMail({ locale: isLocale(request.locale) ? request.locale : DEFAULT_LOCALE, organisation: request.organisation, startToken: made.token });
    if (!(await sendPilotMail(request.email, mail, `pilot-approved:${made.token.slice(0, 12)}`))) {
      // Not sent, so not done: it stays at the top, and the next press sends a new link to the same pilot.
      await dropStartToken(run, tokenHash(made.token));
      await setHandled(run, id, false, new Date());
      redirect(`${here}?failed=${encodeURIComponent(id)}`);
    }
    redirect(`${here}?opened=${encodeURIComponent(id)}`);
  }

  async function sendReply(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (!who) return;
    const id = String(form.get("id"));
    const body = String(form.get("body") ?? "").trim().slice(0, 6000);
    const { run } = await import("@/lib/db/run");
    const { orgRequestById, recordReply } = await import("@/lib/domain/orgs/request");
    const request = await orgRequestById(run, id);
    if (!request || !body) redirect(`${here}?failed=${encodeURIComponent(id)}`);
    const { allow, accessGrant } = await import("@/lib/domain/limits");
    const { isMailConfigured, sendMail } = await import("@bitbaum/mail-kit");
    if (!isMailConfigured() || !(await allow(accessGrant, null, "inbox-reply", who.actorId)).allowed) redirect(`${here}?failed=${encodeURIComponent(id)}`);
    const { replyDraft } = await import("@/lib/domain/operator/drafts");
    const { CONTACT_EMAIL } = await import("@/lib/config/site");
    const { mailEnv } = await import("@/lib/auth/mail");
    const { sender } = await import("@/lib/auth/sender");
    await sender.resolve();
    const escaped = body.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
    const result = await sendMail(
      { to: request.email, subject: replyDraft(request, "").subject ?? "Heidi", text: body, html: `<div style="white-space:pre-wrap;font:16px/1.5 system-ui,sans-serif">${escaped}</div>`, replyTo: CONTACT_EMAIL },
      { env: mailEnv(process.env), idempotencyKey: `inbox-reply:${id}` },
    );
    if (!result.sent) redirect(`${here}?failed=${encodeURIComponent(id)}`);
    await recordReply(run, id, body, new Date());
    redirect(`${here}?sent=${encodeURIComponent(id)}`);
  }

  return (
    <Frame locale={locale} current="inbox" lead="">
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { recentOrgRequests } = await import("@/lib/domain/orgs/request");
        const { replyDraft } = await import("@/lib/domain/operator/drafts");
        const { signatureOf } = await import("@/lib/domain/operator/sales");
        const { operatorWords, wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const { SECTORS } = await import("@/lib/config/sectors");
        const w = operatorWords(locale).inbox;
        const lang = wordsLocale(locale);
        const micT = getDictionary(locale).chat;
        const requests = await recentOrgRequests(run).catch(() => []);
        if (requests.length === 0) return <p className="max-w-measure text-fg-secondary" data-inbox="none">{w.none}</p>;
        return (
          <>
            {query.sent && <p role="status" className="mb-6 max-w-measure font-medium text-fg-primary" data-inbox-sent>{w.justSent}</p>}
            {query.opened && <p role="status" className="mb-6 max-w-measure font-medium text-fg-primary" data-inbox-opened>{w.pilotSent}</p>}
            {query.failed && <p role="alert" className="mb-6 max-w-measure font-medium text-danger" data-inbox-failed>{w.sendFailed}</p>}
            <ul className="m-0 flex max-w-measure list-none flex-col gap-4 p-0" data-inbox>
              {requests.map((r) => {
                const sector = SECTORS.find((s) => s.id === r.sector)?.name[lang] ?? r.sector;
                const done = Boolean(r.handledAt);
                return (
                  <li key={r.id} id={`r-${r.id}`} className={`scroll-mt-anchor rounded-control border p-4 ${done ? "border-border-subtle" : "border-border-strong"}`} data-request={done ? "done" : "open"}>
                    <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">
                      {done ? w.done : w.open} · {formatDate(r.createdAt, lang)} · {sector}
                    </p>
                    <p className="mb-0 mt-1 wrap-anywhere font-heading text-lg font-semibold text-fg-primary">{r.organisation}</p>
                    <p className="mb-0 wrap-anywhere text-sm text-fg-secondary">
                      {r.name}
                      {r.role ? `, ${r.role}` : ""}
                      {r.people ? ` · ${w.people(r.people)}` : ""}
                    </p>
                    {!done && <p className="mb-0 mt-2 text-sm font-medium text-fg-primary">{r.canStart ? w.canStart : w.waits}</p>}
                    {r.message && <p className="mb-0 mt-2 whitespace-pre-wrap wrap-anywhere text-fg-primary">{r.message}</p>}
                    {r.replyText ? (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-sm font-medium text-fg-primary underline underline-offset-4">{w.sent(formatDate(r.repliedAt ?? r.handledAt ?? r.createdAt, lang))}</summary>
                        <p className="mb-0 mt-2 whitespace-pre-wrap wrap-anywhere rounded-control bg-surface-raised p-3 text-sm text-fg-primary">{r.replyText}</p>
                      </details>
                    ) : done ? null : (
                      <>
                      {who.role === "admin" && !r.canStart && (
                        <form action={openPilot} className="mt-4" data-request-open>
                          <input type="hidden" name="id" value={r.id} />
                          <button type="submit" className={PRIMARY}>{w.openPilot}</button>
                          <p className="mb-0 mt-2 text-sm text-fg-muted">{w.openPilotHint}</p>
                        </form>
                      )}
                      <details className="mt-3">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-fg-primary underline underline-offset-4">{w.writeFirst}</summary>
                      <form action={sendReply} className="mt-2">
                        <input type="hidden" name="id" value={r.id} />
                        <p className="mb-1 text-sm text-fg-secondary">{w.replyTo(r.email)}</p>
                        <ReplyBox draft={replyDraft(r, signatureOf(who.name)).body} label={w.yourReply} micT={micT} locale={locale} />
                        <button type="submit" className={`${BUTTON} mt-3`}>{w.send}</button>
                      </form>
                      </details>
                      </>
                    )}
                    {who.role === "admin" && (
                      <p className="mb-0 mt-3">
                        <a href={`/${locale}/manage/orgs?from=${encodeURIComponent(r.id)}#new`} className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary" data-request-set-up>{w.setUp}</a>
                      </p>
                    )}
                    <form action={setDone} className="mt-2">
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="done" value={done ? "0" : "1"} />
                      <button type="submit" className={done ? BUTTON : "min-h-11 text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary"}>{done ? w.reopen : w.markDone}</button>
                    </form>
                  </li>
                );
              })}
            </ul>
          </>
        );
      }}
    </Frame>
  );
}
