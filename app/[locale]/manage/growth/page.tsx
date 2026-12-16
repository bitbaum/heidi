import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { BUTTON, Frame, PRIMARY } from "../frame";
import { CopyText } from "../copy-text";
import { crmWords } from "@/lib/i18n/dictionaries/crm";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i;
/** What a button on this screen may write to the log; anything else is refused. */
const MARKS = new Set(["replied", "meeting", "pilot", "customer", "snoozed", "closed", "reopened", "posted", "sent"]);

/**
 * GROWTH: who to write to today, what to post, and what came of it.
 *
 * The engine is `lib/domain/growth/` (no product in it); Heidi's prospects,
 * sequence and posts are `lib/config/growth.ts`; the strategy and its
 * sources are `docs/product/b2b-strategy.md` §9. Every mail is read, edited
 * and sent by a person, one at a time; every post is copied and posted by a
 * person. Nothing here runs on a timer or calls a model.
 */
export default async function Growth({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ sent?: string; failed?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const here = `/${locale}/manage/growth`;

  async function admin() {
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    return who && who.role === "admin" ? who : null;
  }

  async function known(subject: string): Promise<boolean> {
    const { posts } = await import("@/lib/config/growth");
    if (subject.startsWith("prospect:")) {
      const { run } = await import("@/lib/db/run");
      const { heidiProspects } = await import("@/lib/domain/operator/growth");
      return (await heidiProspects(run)).some((p) => `prospect:${p.id}` === subject);
    }
    if (subject.startsWith("post:")) return posts().some((p) => `post:${p.id}` === subject);
    return false;
  }

  async function mark(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const subject = String(form.get("subject") ?? "");
    const kind = String(form.get("kind") ?? "");
    if (!MARKS.has(kind) || !(await known(subject))) return;
    const { run } = await import("@/lib/db/run");
    const { record } = await import("@/lib/domain/growth/store");
    const now = new Date();
    const data: Record<string, string | number> = {};
    if (kind === "snoozed") data.until = new Date(now.getTime() + 30 * 86_400_000).toISOString();
    if (kind === "sent") Object.assign(data, { step: Number(form.get("step") ?? 0), via: "elsewhere" });
    if (kind === "posted") data.channel = String(form.get("channel") ?? "");
    await record(run, { subject, kind: kind as never, at: now.toISOString(), data }, who.actorId);
    revalidatePath(here);
  }

  async function send(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const id = String(form.get("id") ?? "");
    const step = Number(form.get("step") ?? 0);
    const to = String(form.get("to") ?? "").trim();
    const subject = String(form.get("subject") ?? "").trim().slice(0, 200);
    const body = String(form.get("body") ?? "").trim().slice(0, 6000);
    const fail = () => redirect(`${here}?failed=${encodeURIComponent(id)}#p-${id}`);
    if (!(await known(`prospect:${id}`)) || !EMAIL.test(to) || !Number.isInteger(step)) fail();
    const { problemsOf } = await import("@/lib/domain/growth/compose");
    if (problemsOf({ subject, body }).length > 0) fail();
    const { allow, outreach } = await import("@/lib/domain/limits");
    const { isMailConfigured, sendMail } = await import("@bitbaum/mail-kit");
    if (!isMailConfigured() || !(await allow(outreach, null, "growth-send", who.actorId)).allowed) fail();
    const { CONTACT_EMAIL } = await import("@/lib/config/site");
    const { mailEnv } = await import("@/lib/auth/mail");
    const { sender } = await import("@/lib/auth/sender");
    await sender.resolve();
    // Plain text, and the HTML part is the same text: no image, no pixel, no tracking.
    const escaped = body.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
    const result = await sendMail(
      { to, subject, text: body, html: `<div style="white-space:pre-wrap;font:16px/1.5 system-ui,sans-serif">${escaped}</div>`, replyTo: CONTACT_EMAIL },
      { env: mailEnv(process.env), idempotencyKey: `growth:${id}:${step}` },
    );
    if (!result.sent) fail();
    const { run } = await import("@/lib/db/run");
    const { record } = await import("@/lib/domain/growth/store");
    const at = new Date().toISOString();
    await record(run, { subject: `prospect:${id}`, kind: "address", at, data: { email: to } }, who.actorId);
    await record(run, { subject: `prospect:${id}`, kind: "sent", at, data: { step, via: "here", subject, body } }, who.actorId);
    redirect(`${here}?sent=${encodeURIComponent(id)}#p-${id}`);
  }

  return (
    <Frame locale={locale} current="growth" lead="">
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { heidiGrowthToday } = await import("@/lib/domain/operator/growth");
        const { POSITIONING } = await import("@/lib/config/growth");
        const { CADENCE, results, STAGES } = await import("@/lib/domain/growth/pipeline");
        const { recentOrgRequests } = await import("@/lib/domain/orgs/request");
        const { operatorWords, wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const words = operatorWords(locale);
        const w = words.growth;
        const lang = wordsLocale(locale);
        const today = await heidiGrowthToday(run, new Date(), who.name || "Heidi");
        const requests = await recentOrgRequests(run).catch(() => []);
        const r = results(today.views.map((v) => v.state));
        const byCampaign = [...requests.filter((q) => q.campaign).reduce((m, q) => m.set(q.campaign!, (m.get(q.campaign!) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
        const h2 = "mb-3 mt-10 font-heading text-xl font-semibold text-fg-primary";
        const small = "mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted";
        const link = "min-h-11 text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary";
        const Mark = ({ subject, kind, label, extra }: { subject: string; kind: string; label: string; extra?: Record<string, string> }) => (
          <form action={mark}>
            <input type="hidden" name="subject" value={subject} />
            <input type="hidden" name="kind" value={kind} />
            {Object.entries(extra ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <button type="submit" className={link}>{label}</button>
          </form>
        );
        return (
          <div className="max-w-measure" data-growth>
            {query.sent && <p role="status" className="mb-6 font-medium text-fg-primary" data-growth-sent>{w.justSent}</p>}
            {query.failed && <p role="alert" className="mb-6 font-medium text-danger" data-growth-failed>{w.sendFailed}</p>}

            <p className="mb-0 mt-0">
              <a href={`/${locale}/manage/growth/market`} className={link}>{crmWords(lang).link} →</a>
            </p>
            <h2 className={h2}>{w.today}</h2>
            {today.due.length === 0 && <p className="text-fg-secondary">{w.noneToday}</p>}
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {today.due.map((v) => {
                const step = v.next.kind === "write" ? v.next.step : 0;
                const p = v.prospect;
                return (
                  <li key={p.id} id={`p-${p.id}`} className="scroll-mt-anchor rounded-control border border-border-strong p-4" data-prospect={p.id}>
                    <p className={small}>{w.grades[v.grade]} · {w.step(step + 1, CADENCE.length)}</p>
                    <p className="mb-0 mt-1 font-heading text-lg font-semibold text-fg-primary">{p.organisation}</p>
                    <p className="mb-0 text-sm text-fg-secondary">
                      {w.contact}: {p.contact.role}
                      {p.contact.name ? `, ${p.contact.name}` : ""}
                      {p.contact.name && p.contact.source ? <> (<a href={p.contact.source} className="underline" rel="noreferrer" target="_blank">{w.confirmName}</a>)</> : null}
                    </p>
                    {v.problems && v.problems.length > 0 && (
                      <p role="alert" className="mb-0 mt-2 text-sm text-danger">{w.problems} {v.problems.map((x) => w.problem[x]).join(", ")}</p>
                    )}
                    <form action={send} className="mt-3 flex flex-col gap-2">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="step" value={String(step)} />
                      <label className="text-sm text-fg-secondary">{w.address}
                        <input name="to" type="email" required defaultValue={v.state.email ?? v.prospect.contact.email ?? ""} className="mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-fg-primary" />
                      </label>
                      <label className="text-sm text-fg-secondary">{w.subject}
                        <input name="subject" defaultValue={v.draft?.subject ?? ""} className="mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-fg-primary" />
                      </label>
                      <label className="text-sm text-fg-secondary">{w.body}
                        <textarea name="body" rows={12} defaultValue={v.draft?.body ?? ""} className="mt-1 block w-full rounded-control border border-border-strong bg-surface-page p-3 text-fg-primary" />
                      </label>
                      <button type="submit" className={`${PRIMARY} self-start`}>{w.send}</button>
                    </form>
                    <div className="mt-2 flex flex-wrap gap-x-4">
                      <Mark subject={`prospect:${p.id}`} kind="sent" label={w.sentElsewhere} extra={{ step: String(step) }} />
                      <Mark subject={`prospect:${p.id}`} kind="snoozed" label={w.snooze} />
                      <Mark subject={`prospect:${p.id}`} kind="closed" label={w.close} />
                    </div>
                  </li>
                );
              })}
            </ul>

            <h2 className={h2}>{w.pipeline}</h2>
            {STAGES.map((stage) => {
              const inStage = today.views.filter((v) => v.state.stage === stage);
              if (inStage.length === 0) return null;
              return (
                <section key={stage} className="mb-6" data-stage={stage}>
                  <p className={small}>{w.stages[stage]} · {inStage.length}</p>
                  <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
                    {inStage.map((v) => (
                      <li key={v.prospect.id} className="rounded-control border border-border-subtle p-3">
                        <details>
                          <summary className="cursor-pointer font-medium text-fg-primary">
                            {v.prospect.organisation} <span className="text-sm font-normal text-fg-muted">· {w.grades[v.grade]}{v.next.kind === "wait" ? ` · ${w.dueOn(formatDate(v.next.due, lang))}` : ""}</span>
                          </summary>
                          <p className="mb-0 mt-2 text-sm text-fg-primary"><strong>{w.why}:</strong> {v.prospect.why}</p>
                          <p className="mb-0 mt-2 text-sm font-medium text-fg-primary">{w.signals}</p>
                          {v.prospect.signals.length === 0 ? (
                            <p className="mb-0 text-sm text-fg-secondary">{w.noSignals}</p>
                          ) : (
                            <ul className="m-0 pl-5 text-sm text-fg-secondary">
                              {v.prospect.signals.map((s) => (
                                <li key={s.url}><a href={s.url} className="underline" rel="noreferrer" target="_blank">{s.text}</a> ({formatDate(s.seen, lang)})</li>
                              ))}
                            </ul>
                          )}
                          {v.events.length > 0 && (
                            <>
                              <p className="mb-0 mt-2 text-sm font-medium text-fg-primary">{w.history}</p>
                              <ul className="m-0 pl-5 text-sm text-fg-secondary">
                                {v.events.filter((e) => e.kind !== "address").map((e, i) => (
                                  <li key={i}>{formatDate(e.at, lang)} · {e.kind === "sent" ? w.step(Number(e.data?.step ?? 0) + 1, CADENCE.length) : (w.stages as Record<string, string>)[e.kind] ?? e.kind}</li>
                                ))}
                              </ul>
                            </>
                          )}
                          <div className="mt-2 flex flex-wrap gap-x-4">
                            {stage === "closed" ? (
                              <Mark subject={`prospect:${v.prospect.id}`} kind="reopened" label={w.reopen} />
                            ) : (
                              <>
                                <Mark subject={`prospect:${v.prospect.id}`} kind="replied" label={w.replied} />
                                <Mark subject={`prospect:${v.prospect.id}`} kind="meeting" label={w.meeting} />
                                <Mark subject={`prospect:${v.prospect.id}`} kind="pilot" label={w.pilot} />
                                <Mark subject={`prospect:${v.prospect.id}`} kind="customer" label={w.customer} />
                                <Mark subject={`prospect:${v.prospect.id}`} kind="closed" label={w.close} />
                              </>
                            )}
                          </div>
                        </details>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}

            <h2 id="posts" className={`${h2} scroll-mt-anchor`}>{w.posts}</h2>
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {today.posts.map(({ post, postedAt }) => (
                <li key={post.id} className={`rounded-control border p-4 ${postedAt ? "border-border-subtle" : "border-border-strong"}`} data-post={post.id}>
                  <p className={small}>{post.channel} · {post.language}{postedAt ? ` · ${w.postedOn(formatDate(postedAt, lang))}` : ""}</p>
                  <CopyText text={post.body} words={words.copy} />
                  <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.source}: {post.source}</p>
                  {!postedAt && <Mark subject={`post:${post.id}`} kind="posted" label={w.posted} extra={{ channel: post.channel }} />}
                </li>
              ))}
            </ul>

            <h2 className={h2}>{w.positioning}</h2>
            {POSITIONING.map((p) => (
              <details key={p.segment} className="mb-3 rounded-control border border-border-subtle p-3">
                <summary className="cursor-pointer font-medium text-fg-primary">{p.segment}</summary>
                <dl className="m-0 mt-2 text-sm text-fg-primary">
                  {([["audience", p.audience], ["pain", p.pain], ["promise", p.promise], ["offer", p.offer]] as const).map(([k, v]) => (
                    <div key={k} className="mt-2"><dt className={small}>{k}</dt><dd className="m-0">{v}</dd></div>
                  ))}
                  <div className="mt-2"><dt className={small}>avoid</dt><dd className="m-0"><ul className="m-0 pl-5">{p.avoid.map((a) => <li key={a}>{a}</li>)}</ul></dd></div>
                </dl>
              </details>
            ))}

            <h2 className={h2}>{w.results}</h2>
            <p className="mb-2 text-fg-primary">{w.counts(r.prospects)} · {w.stages.contacted} {r.contacted} · {w.stages.replied} {r.replied} · {w.stages.meeting} {r.meetings} · {w.stages.pilot} {r.pilots} · {w.stages.customer} {r.customers}</p>
            <ul className="m-0 pl-5 text-sm text-fg-secondary" data-growth-results>
              <li>{w.rate.replied}: {r.rate(r.replied, r.contacted)}</li>
              <li>{w.rate.meetings}: {r.rate(r.meetings, r.contacted)}</li>
              <li>{w.rate.pilots}: {r.rate(r.pilots, r.meetings)}</li>
            </ul>
            <p className="mb-1 mt-4 text-sm font-medium text-fg-primary">{w.requests}</p>
            {byCampaign.length === 0 ? (
              <p className="text-sm text-fg-secondary">{w.noRequests}</p>
            ) : (
              <ul className="m-0 pl-5 text-sm text-fg-secondary">
                {byCampaign.map(([c, n]) => <li key={c}><code>{c}</code>: {n}</li>)}
              </ul>
            )}
            <p className="mt-8"><a href={`/${locale}/manage`} className={BUTTON}>{words.screens[""]}</a></p>
          </div>
        );
      }}
    </Frame>
  );
}
