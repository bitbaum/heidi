import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { TextField } from "../../../_components/shared/text-field";
import { fillWords } from "@/lib/i18n/dictionaries/portal-fill";
import { FillFromText } from "../../fill-from-text";
import { BUTTON, Frame, PRIMARY } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";

/**
 * The deadline calendar (`lib/kits/deadlines`, `domain/owner/deadlines.ts`):
 * every lender's reporting duty and every deadline the owner entered, what
 * is due when, and the "sent on" log. Read when the page opens; nothing is
 * scheduled and nothing is sent from here. Admins only (`Frame`).
 */
export default async function Deadlines({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const here = `/${locale}/manage/money/deadlines`;

  async function admin() {
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    return who && who.role === "admin" ? who : null;
  }

  async function add(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { addDeadline } = await import("@/lib/domain/owner/deadlines");
    const every = String(form.get("every") ?? "once");
    const id = await addDeadline(
      run,
      {
        title: String(form.get("title") ?? ""),
        kind: String(form.get("kind") ?? "other"),
        everyMonths: every === "once" ? null : Number(every),
        firstDue: String(form.get("due") ?? ""),
        until: String(form.get("until") ?? "") || null,
        to: String(form.get("to") ?? ""),
        missed: String(form.get("missed") ?? ""),
        source: String(form.get("source") ?? ""),
      },
      who.actorId,
    );
    if (!id) redirect(`${here}?error=1#add`);
    revalidatePath(here);
    redirect(`${here}?saved=1`);
  }

  async function mark(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { heidiDuties, markSent, unmarkSent } = await import("@/lib/domain/owner/deadlines");
    const subject = String(form.get("subject") ?? "");
    const due = String(form.get("due") ?? "");
    if (form.get("do") === "undo") await unmarkSent(run, subject, due);
    else {
      const ok = await markSent(run, await heidiDuties(run), { subject, due, on: String(form.get("on") ?? ""), to: String(form.get("to") ?? "") }, who.actorId);
      if (!ok) redirect(`${here}?error=1`);
    }
    revalidatePath(here);
    redirect(here);
  }

  async function remove(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { removeDeadline } = await import("@/lib/domain/owner/deadlines");
    await removeDeadline(run, String(form.get("id") ?? ""));
    revalidatePath(here);
    redirect(here);
  }

  return (
    <Frame locale={locale} current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { deadlineEntries, heidiDuties, KINDS, sentLog } = await import("@/lib/domain/owner/deadlines");
        const { calendar, dayOf } = await import("@/lib/kits/deadlines/deadlines");
        const { Calendar } = await import("@/lib/kits/deadlines/calendar");
        const { deadlineWords } = await import("@/lib/i18n/dictionaries/portal-deadlines");
        const { formatDate } = await import("@/lib/i18n/dates");
        const w = deadlineWords(locale);
        const micT = getDictionary(locale).chat;
        const day = (iso: string) => formatDate(iso, locale, "short");
        const today = dayOf(new Date());
        const loaded = await Promise.all([heidiDuties(run), sentLog(run), deadlineEntries(run)]).catch(() => null);
        if (!loaded) return <p role="status" className="text-sm text-fg-secondary">{w.error}</p>;
        const [duties, log, own] = loaded;
        const list = calendar(duties, log, today);
        const titleOf = new Map(duties.map((d) => [d.subject, d.title]));
        return (
          <div lang={LOCALE_TAGS[locale]} className="grid max-w-measure gap-10">
            <p className="m-0">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              {query.saved ? <p role="status" className="mb-0 mt-3 font-medium text-fg-primary">✓ {w.saved}</p> : null}
              {query.error ? <p role="alert" className="mb-0 mt-3 font-medium text-danger">{w.error}</p> : null}
            </header>

            <section aria-labelledby="calendar-title">
              <h3 id="calendar-title" className="m-0 text-base font-semibold text-fg-primary">{w.calendarTitle}</h3>
              <div className="mt-3">
                <Calendar
                  list={list}
                  words={w.kit}
                  day={day}
                  actionFor={(o) =>
                    o.done ? (
                      <form action={mark}>
                        <input type="hidden" name="subject" value={o.subject} />
                        <input type="hidden" name="due" value={o.due} />
                        <button name="do" value="undo" className="text-xs text-link underline underline-offset-4">{w.undo}</button>
                      </form>
                    ) : o.daysLeft <= 31 ? (
                      <details>
                        <summary className="cursor-pointer text-xs text-link underline underline-offset-4">{w.mark}</summary>
                        <form action={mark} className="mt-2 grid gap-2">
                          <input type="hidden" name="subject" value={o.subject} />
                          <input type="hidden" name="due" value={o.due} />
                          <label className="block text-xs text-fg-secondary">
                            {w.markOn}
                            <input name="on" type="date" defaultValue={today} max={today} required className={FIELD} />
                          </label>
                          <label className="block text-xs text-fg-secondary" htmlFor={`to-${o.subject}-${o.due}`}>{w.markTo}</label>
                          <TextField id={`to-${o.subject}-${o.due}`} name="to" multiline={false} maxLength={120} defaultValue={o.to ?? ""} micT={micT} locale={locale} />
                          <button className={BUTTON}>{w.mark}</button>
                        </form>
                      </details>
                    ) : null
                  }
                />
              </div>
            </section>

            <section id="add" aria-labelledby="add-title">
              <h3 id="add-title" className="m-0 text-base font-semibold text-fg-primary">{w.addTitle}</h3>
              <p className="mb-0 mt-1 text-sm text-fg-secondary">
                {w.loansHint}{" "}
                <Link href={`/${locale}/manage/money/costs#loan`} prefetch={false} className="text-link underline underline-offset-4">{w.loansLink} →</Link>
              </p>
              <form action={add} className="mt-3 grid gap-4">
                <FillFromText form="deadline" words={fillWords(locale)} />
                <div>
                  <label htmlFor="deadline-title" className="block text-sm text-fg-secondary">{w.name}</label>
                  <TextField id="deadline-title" name="title" multiline={false} required maxLength={120} micT={micT} locale={locale} className="mt-1" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm text-fg-secondary">
                    {w.kind}
                    <select name="kind" defaultValue="tax" className={FIELD}>
                      {KINDS.map((k) => (
                        <option key={k} value={k}>{w.kit.kinds[k]}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.firstDue}
                    <input name="due" type="date" required className={FIELD} />
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.repeat}
                    <select name="every" defaultValue="once" className={FIELD}>
                      {(["once", "1", "3", "6", "12"] as const).map((k) => (
                        <option key={k} value={k}>{w.repeats[k === "once" ? "once" : (Number(k) as 1 | 3 | 6 | 12)]}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.until} <span className="text-xs">({w.optional})</span>
                    <input name="until" type="date" className={FIELD} />
                  </label>
                </div>
                <div>
                  <label htmlFor="deadline-to" className="block text-sm text-fg-secondary">{w.to} <span className="text-xs">({w.optional})</span></label>
                  <TextField id="deadline-to" name="to" multiline={false} maxLength={120} micT={micT} locale={locale} className="mt-1" />
                </div>
                <div>
                  <label htmlFor="deadline-missed" className="block text-sm text-fg-secondary">{w.missed} <span className="text-xs">({w.optional})</span></label>
                  <TextField id="deadline-missed" name="missed" rows={2} maxLength={600} micT={micT} locale={locale} className="mt-1" />
                  <span className="mt-1 block text-xs text-fg-secondary">{w.missedHint}</span>
                </div>
                <label className="block text-sm text-fg-secondary">
                  {w.source} <span className="text-xs">({w.optional})</span>
                  <input name="source" type="url" inputMode="url" autoComplete="off" placeholder="https://" className={FIELD} />
                  <span className="mt-1 block text-xs">{w.sourceHint}</span>
                </label>
                <div>
                  <button className={PRIMARY}>{w.save}</button>
                </div>
              </form>
            </section>

            {own.length ? (
              <section aria-labelledby="entries-title">
                <h3 id="entries-title" className="m-0 text-base font-semibold text-fg-primary">{w.entriesTitle}</h3>
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {own.map((e) => (
                    <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block wrap-anywhere font-medium text-fg-primary">{e.title}</span>
                        <span className="block text-sm text-fg-secondary">
                          {w.kit.kinds[e.kind]} · {day(e.firstDue)} · {w.repeats[(e.everyMonths ?? "once") as "once" | 1 | 3 | 6 | 12]}
                          {e.until ? ` · ${w.until} ${day(e.until)}` : ""}
                        </span>
                      </span>
                      <form action={remove}>
                        <input type="hidden" name="id" value={e.id} />
                        <button className={BUTTON}>{w.remove}</button>
                      </form>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="log-title">
              <h3 id="log-title" className="m-0 text-base font-semibold text-fg-primary">{w.logTitle}</h3>
              {log.length === 0 ? (
                <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.logEmpty}</p>
              ) : (
                <ul className="m-0 mt-3 grid list-none gap-1 p-0 text-sm">
                  {log.map((d) => (
                    <li key={`${d.subject}|${d.due}`} className="wrap-anywhere text-fg-primary">
                      {day(d.on)} · {titleOf.get(d.subject) ?? d.subject} · {w.kit.due} {day(d.due)}
                      {d.to ? ` · ${d.to}` : ""}
                      {d.on > d.due ? <span className="text-fg-secondary"> · {w.kit.status["done-late"]}</span> : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
