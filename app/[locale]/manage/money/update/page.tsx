import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { TextField } from "../../../_components/shared/text-field";
import { BUTTON, Frame, PRIMARY } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const COMPANY = "Heidi";

/**
 * The monthly update in one step (`lib/kits/metrics/update.ts`,
 * `domain/owner/update.ts`): the month's figures for insiders or outsiders,
 * the owner's notes and asks, saved as they are or drafted by a free model
 * after the cost ceiling is shown; every number checked. Sent only when the
 * owner presses send. No timer anywhere. Admins only (`Frame`).
 */
export default async function Update({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ audience?: string; draft?: string; result?: string; sent?: string; failed?: string; error?: string; saved?: string }>;
}) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const audience = query.audience === "outsider" ? "outsider" : "insider";
  const here = `/${locale}/manage/money/update`;

  async function admin() {
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    return who && who.role === "admin" ? who : null;
  }

  async function prepare(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { heidiFacts } = await import("@/lib/domain/owner/metrics-source");
    const { computeReport } = await import("@/lib/kits/metrics/compute");
    const { draftHeidiUpdate, saveUpdate, updateFacts } = await import("@/lib/domain/owner/update");
    const { updateText } = await import("@/lib/kits/metrics/update");
    const { updateWords } = await import("@/lib/i18n/dictionaries/portal-update");
    const which = form.get("audience") === "outsider" ? "outsider" : "insider";
    const now = new Date();
    const facts = await heidiFacts(run, now).catch(() => null);
    if (!facts) redirect(`${here}?audience=${which}&error=1`);
    const f = updateFacts(computeReport(facts!, now, 12), {
      company: COMPANY,
      audience: which,
      highlights: String(form.get("highlights") ?? ""),
      lowlights: String(form.get("lowlights") ?? ""),
      asks: String(form.get("asks") ?? ""),
    });
    let body = updateText(f);
    let model = "";
    let result = "plain";
    if (form.get("how") === "model") {
      const writeIn = form.get("lang") === "page" ? updateWords(locale).writeIn : "English";
      const draft = await draftHeidiUpdate(f, writeIn).catch(() => null);
      if (draft?.status === "checked") {
        body = draft.text;
        model = draft.model;
        result = "checked";
      } else result = "facts";
    }
    const id = await saveUpdate(run, { month: f.month, audience: which, body, model }, who.actorId);
    if (!id) redirect(`${here}?audience=${which}&error=1`);
    revalidatePath(here);
    redirect(`${here}?audience=${which}&draft=${id}&result=${result}#draft`);
  }

  async function edit(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { editUpdate } = await import("@/lib/domain/owner/update");
    const id = String(form.get("id") ?? "");
    await editUpdate(run, id, String(form.get("body") ?? ""));
    revalidatePath(here);
    redirect(`${here}?audience=${audience}&draft=${id}&saved=1#draft`);
  }

  async function send(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { sendUpdate, updates } = await import("@/lib/domain/owner/update");
    const { sendMail } = await import("@bitbaum/mail-kit");
    const { mailEnv } = await import("@/lib/auth/mail");
    const { sender } = await import("@/lib/auth/sender");
    const id = String(form.get("id") ?? "");
    const row = (await updates(run, 200)).find((u) => u.id === id);
    await sender.resolve();
    const result = row
      ? await sendUpdate(run, id, String(form.get("to") ?? ""), `${COMPANY}: update for ${row.month}`, async (m, key) => (await sendMail(m, { idempotencyKey: key, env: mailEnv(process.env) })).sent)
      : null;
    revalidatePath(here);
    if (!result) redirect(`${here}?audience=${audience}&draft=${id}&error=send#draft`);
    redirect(`${here}?audience=${audience}&sent=${result!.sent}&failed=${result!.failed}#past`);
  }

  async function remove(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { removeUpdate } = await import("@/lib/domain/owner/update");
    await removeUpdate(run, String(form.get("id") ?? ""));
    revalidatePath(here);
    redirect(`${here}?audience=${audience}#past`);
  }

  return (
    <Frame locale={locale} current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { heidiFacts } = await import("@/lib/domain/owner/metrics-source");
        const { computeReport } = await import("@/lib/kits/metrics/compute");
        const { cost, updateFacts, updates } = await import("@/lib/domain/owner/update");
        const { updateText } = await import("@/lib/kits/metrics/update");
        const { updateWords } = await import("@/lib/i18n/dictionaries/portal-update");
        const { isMailConfigured } = await import("@bitbaum/mail-kit");
        const { mailEnv } = await import("@/lib/auth/mail");
        const { formatDate } = await import("@/lib/i18n/dates");
        const w = updateWords(locale);
        const micT = getDictionary(locale).chat;
        const tag = LOCALE_TAGS[locale];
        const now = new Date();
        const [facts, list] = await Promise.all([heidiFacts(run, now).catch(() => null), updates(run).catch(() => [])]);
        if (!facts) return <p role="status" className="text-sm text-fg-secondary">{operatorWords(locale).money.unreadable}</p>;
        const f = updateFacts(computeReport(facts, now, 12), { company: COMPANY, audience });
        const ceiling = cost(f, "English");
        const draft = query.draft ? list.find((u) => u.id === query.draft) : undefined;
        const mail = isMailConfigured(mailEnv(process.env));
        const tab = (a: "insider" | "outsider") => (
          <Link
            href={`${here}?audience=${a}`}
            prefetch={false}
            aria-current={a === audience ? "page" : undefined}
            className={`block rounded-control border p-3 ${a === audience ? "border-fg-primary" : "border-border-subtle hover:border-border-strong"}`}
          >
            <span className="block font-medium text-fg-primary">{w[a]}</span>
            <span className="block text-sm text-fg-secondary">{a === "insider" ? w.insiderBody : w.outsiderBody}</span>
          </Link>
        );
        return (
          <div lang={tag} className="grid max-w-measure gap-10">
            <p className="m-0">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              {query.error === "1" ? <p role="alert" className="mb-0 mt-3 font-medium text-danger">{w.error}</p> : null}
              {query.sent ? <p role="status" className="mb-0 mt-3 font-medium text-fg-primary">✓ {w.sent(Number(query.sent) || 0, Number(query.failed) || 0)}</p> : null}
            </header>

            <nav className="grid gap-3 sm:grid-cols-2">
              {tab("insider")}
              {tab("outsider")}
            </nav>

            <section aria-labelledby="facts-title">
              <h3 id="facts-title" className="sr-only">{w[audience]}</h3>
              <pre className="m-0 overflow-x-auto whitespace-pre-wrap wrap-anywhere rounded border border-border-subtle p-4 text-sm text-fg-primary">{updateText(f)}</pre>
            </section>

            <form action={prepare} className="grid gap-4">
              <input type="hidden" name="audience" value={audience} />
              <div>
                <label htmlFor="update-highlights" className="block text-sm text-fg-secondary">{w.highlights}</label>
                <TextField id="update-highlights" name="highlights" rows={2} maxLength={1200} micT={micT} locale={locale} className="mt-1" />
              </div>
              {audience === "insider" ? (
                <div>
                  <label htmlFor="update-lowlights" className="block text-sm text-fg-secondary">{w.lowlights}</label>
                  <TextField id="update-lowlights" name="lowlights" rows={2} maxLength={1200} micT={micT} locale={locale} className="mt-1" />
                </div>
              ) : null}
              <div>
                <label htmlFor="update-asks" className="block text-sm text-fg-secondary">{w.asks}</label>
                <TextField id="update-asks" name="asks" rows={2} maxLength={1200} micT={micT} locale={locale} className="mt-1" />
                <span className="mt-1 block text-xs text-fg-secondary">{w.notesHint}</span>
              </div>
              <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
                <legend className="mb-1 text-sm text-fg-secondary">{w.language}</legend>
                {(["en", "page"] as const).map((l) => (
                  <label key={l} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border-subtle px-3 has-[:checked]:border-fg-primary">
                    <input type="radio" name="lang" value={l} defaultChecked={l === "en"} />
                    {l === "en" ? w.english : w.thisLanguage}
                  </label>
                ))}
              </fieldset>
              <p role="note" className="m-0 text-sm text-fg-primary" data-update-cost={ceiling.tokens}>
                {w.costLine(ceiling.calls, new Intl.NumberFormat(tag).format(ceiling.tokens))} <strong>{w.free}</strong>
              </p>
              <div className="flex flex-wrap gap-3">
                <button name="how" value="model" className={PRIMARY}>{w.draft}</button>
                <button name="how" value="plain" className={BUTTON}>{w.plain}</button>
              </div>
            </form>

            {draft ? (
              <section id="draft" aria-labelledby="draft-title" className="grid gap-3 rounded border border-border-strong p-4">
                <h3 id="draft-title" className="m-0 text-base font-semibold text-fg-primary">{w.draftTitle(draft.month)} · {w[draft.audience]}</h3>
                {query.result === "checked" && draft.model ? <p className="m-0 text-xs text-fg-secondary">✓ {w.checked(draft.model)}</p> : null}
                {query.result === "facts" ? <p role="status" className="m-0 text-sm text-fg-primary">{w.factsOnly}</p> : null}
                {query.saved ? <p role="status" className="m-0 text-sm font-medium text-fg-primary">✓ {w.saved}</p> : null}
                {query.error === "send" ? <p role="alert" className="m-0 text-sm font-medium text-danger">{w.sendError}</p> : null}
                {draft.sentAt ? (
                  <pre className="m-0 whitespace-pre-wrap wrap-anywhere text-sm text-fg-primary">{draft.body}</pre>
                ) : (
                  <>
                    <form action={edit} className="grid gap-2">
                      <input type="hidden" name="id" value={draft.id} />
                      <TextField id="update-body" name="body" rows={14} maxLength={12000} defaultValue={draft.body} ariaLabel={w.draftTitle(draft.month)} micT={micT} locale={locale} />
                      <div>
                        <button className={BUTTON}>{w.save}</button>
                      </div>
                    </form>
                    {mail ? (
                      <form action={send} className="grid gap-2">
                        <input type="hidden" name="id" value={draft.id} />
                        <label className="block text-sm text-fg-secondary">
                          {w.to}
                          <input name="to" type="email" multiple required autoComplete="off" className={FIELD} aria-describedby="update-to-hint" />
                          <span id="update-to-hint" className="mt-1 block text-xs">{w.toHint}</span>
                        </label>
                        <div>
                          <button className={PRIMARY}>{w.send}</button>
                        </div>
                      </form>
                    ) : (
                      <p className="m-0 text-sm text-fg-secondary">{w.noMail}</p>
                    )}
                  </>
                )}
              </section>
            ) : null}

            {list.length ? (
              <section id="past" aria-labelledby="past-title">
                <h3 id="past-title" className="m-0 text-base font-semibold text-fg-primary">{w.past}</h3>
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {list.map((u) => (
                    <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <Link href={`${here}?audience=${u.audience}&draft=${u.id}#draft`} prefetch={false} className="min-w-0 hover:text-accent">
                        <span className="block font-medium text-fg-primary">{w.draftTitle(u.month)} · {w[u.audience]}</span>
                        <span className="block text-sm text-fg-secondary">{u.sentAt ? w.sentOn(formatDate(u.sentAt.toISOString(), locale, "short"), u.sentTo.length) : w.unsent}</span>
                      </Link>
                      {u.sentAt ? null : (
                        <form action={remove}>
                          <input type="hidden" name="id" value={u.id} />
                          <button className={BUTTON}>{w.remove}</button>
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        );
      }}
    </Frame>
  );
}
