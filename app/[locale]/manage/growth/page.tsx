import type { Metadata } from "next";
import { manageMetadata } from "@/lib/config/seo-manage";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { BUTTON, Frame, PRIMARY } from "../frame";
import { CopyText } from "../copy-text";
import { postPageWords } from "@/lib/config/post-words";
import { crmWords, unitAfter } from "@/lib/i18n/dictionaries/crm";
import { QuickAdd } from "./market/quick-add";
import { ReplyIn } from "./reply-in";
import type { CallOutcome } from "@bitbaum/adminkit/growth";
import { manager } from "../admin-only";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

/** What a button on this screen may write to the log; anything else is refused. */
const MARKS = new Set(["replied", "meeting", "pilot", "customer", "snoozed", "closed", "reopened", "posted", "sent"]);

/**
 * GROWTH: who to write to today, what to post, and what came of it.
 *
 * The engine is `lib/domain/growth/` (no product in it); Heidi's prospects,
 * sequence and posts are `lib/config/growth.ts`; the strategy and its
 * sources are `docs/product/b2b-strategy.md` §9. Every mail is read, edited
 * and sent by a person, one at a time; every post is copied and posted by a
 * person. Nothing here runs on a timer; a model is asked only when the
 * owner presses a button (quick add, replies), and only a free one.
 */
/** Whether a log subject names one of Heidi's prospects or posts. Module scope: see `../admin-only.ts`. */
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

export default async function Growth({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ sent?: string; failed?: string; open?: string; called?: string; callFailed?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const here = `/${locale}/manage/growth`;


  async function mark(form: FormData) {
    "use server";
    const who = await manager();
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
    const who = await manager();
    if (!who) return;
    const id = String(form.get("id") ?? "");
    const step = Number(form.get("step") ?? 0);
    const to = String(form.get("to") ?? "").trim();
    const subject = String(form.get("subject") ?? "").trim().slice(0, 200);
    const body = String(form.get("body") ?? "").trim().slice(0, 6000);
    const { run } = await import("@/lib/db/run");
    const { sendOutreach } = await import("@/lib/domain/operator/outreach");
    const sent = await sendOutreach(run, { id, step, to, subject, body }, who.actorId);
    if (!sent) redirect(`${here}?failed=${encodeURIComponent(id)}#p-${id}`);
    redirect(`${here}?sent=${encodeURIComponent(id)}#p-${id}`);
  }

  return (
    <Frame locale={locale} current="growth" lead="">
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { heidiGrowthToday } = await import("@/lib/domain/operator/growth");
        const { POSITIONING } = await import("@/lib/config/growth");
        const { CADENCE, results, STAGES } = await import("@bitbaum/adminkit/growth");
        const { recentOrgRequests } = await import("@/lib/domain/orgs/request");
        const { accountsIn } = await import("@/lib/domain/growth/accounts");
        const { market } = await import("@/lib/kits/crm/market");
        const { operatorWords, wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const words = operatorWords(locale);
        const w = words.growth;
        const lang = wordsLocale(locale);
        const crm = crmWords(lang);
        const { heidiCallList, heidiProfiles, nextMove } = await import("@/lib/domain/operator/sales");
        const { salesWords } = await import("@/lib/i18n/dictionaries/sales");
        const now = new Date();
        const [today, requests, accounts, callDay, profiles] = await Promise.all([
          heidiGrowthToday(run, now, who.name || "Heidi"),
          recentOrgRequests(run).catch(() => []),
          accountsIn(run).catch(() => []),
          heidiCallList(run, now, lang).catch(() => ({ rows: [], week: { calls: 0, reached: 0, meetings: 0 } })),
          heidiProfiles(run, lang),
        ]);
        const units = market(accounts);
        const inMarket = units.length;
        const reachable = units.filter((u) => u.group?.phone || u.sites.some((x) => x.phone)).length;
        // Every customer type, the workspace's own included (`crm_segments`).
        const segments = profiles.map((p) => ({ id: p.id, label: p.name }));
        const sw = salesWords(lang);
        const c = sw.calls;
        const calls = callDay.rows;
        const { quickCallAction } = await import("./org/actions");
        const QUICK: readonly CallOutcome[] = ["unreached", "meeting", "interested", "info", "no"];
        const day = (iso?: string) => (iso ? formatDate(iso, locale) : "");
        const r = results(today.views.map((v) => v.state));
        const pct = (part: number, whole: number) => (whole > 0 ? `${Math.round((100 * part) / whole)} %` : "");
        const byCampaign = [...requests.filter((q) => q.campaign).reduce((m, q) => m.set(q.campaign!, (m.get(q.campaign!) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
        const field = "mt-1 block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
        const caption = "m-0 font-mono text-caption uppercase tracking-caps text-fg-muted";
        const link = "inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary";
        const Mark = ({ subject, kind, label, extra }: { subject: string; kind: string; label: string; extra?: Record<string, string> }) => (
          <form action={mark}>
            <input type="hidden" name="subject" value={subject} />
            <input type="hidden" name="kind" value={kind} />
            {Object.entries(extra ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <button type="submit" className={link}>{label}</button>
          </form>
        );
        const stepOf = (v: (typeof today.due)[number]) => (v.next.kind === "write" ? v.next.step : 0);
        // The one just added (`?open=`, from quick add or the market) is the next thing to do.
        const due = [...today.due].sort((a, b) => Number(b.prospect.id === query.open) - Number(a.prospect.id === query.open));
        const [first, ...rest] = due;
        const customers = due.filter((v) => v.prospect.segment !== "partners");
        const move = nextMove({ reachable, calls: calls.length, due: customers.length });
        const moveTo = { numbers: `${here}/market?segment=care#type-add`, call: `${here}/org/${encodeURIComponent(calls[0]?.key ?? "")}#org-call`, write: `#p-${customers[0]?.prospect.id}`, quiet: `${here}/market?segment=care#type-organisations` }[move];
        const moveName = move === "call" ? (calls[0]?.name ?? "") : (customers[0]?.prospect.organisation ?? "");
        const Write = ({ v }: { v: (typeof today.due)[number] }) => {
          const p = v.prospect;
          const step = stepOf(v);
          return (
            <>
              <p className="mb-0 mt-0.5 text-sm text-fg-secondary">
                {w.contact}: {p.contact.role}
                {p.contact.name ? `, ${p.contact.name}` : ""}
                {p.contact.name && p.contact.source ? <> (<a href={p.contact.source} className="underline" rel="noreferrer" target="_blank">{w.confirmName}</a>)</> : null}
              </p>
              {v.problems && v.problems.length > 0 && (
                <p role="alert" className="mb-0 mt-2 text-sm text-danger">{w.problems} {v.problems.map((x) => w.problem[x]).join(", ")}</p>
              )}
              <form action={send} className="mt-4 grid gap-3">
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="step" value={String(step)} />
                <label className="block min-w-0 text-sm text-fg-secondary">{w.address}
                  <input name="to" type="email" required autoComplete="off" defaultValue={v.state.email ?? p.contact.email ?? ""} className={field} />
                </label>
                <label className="block min-w-0 text-sm text-fg-secondary">{w.subject}
                  <input name="subject" defaultValue={v.draft?.subject ?? ""} className={field} />
                </label>
                <label className="block min-w-0 text-sm text-fg-secondary">{w.body}
                  <textarea name="body" rows={12} defaultValue={v.draft?.body ?? ""} className="mt-1 block w-full min-w-0 resize-y rounded-control border border-border-strong bg-surface-page p-3 text-base leading-relaxed text-fg-primary" />
                </label>
                <button type="submit" className={`${PRIMARY} justify-self-start`}>{w.send}</button>
              </form>
              <div className="mt-2 flex flex-wrap gap-x-5">
                <Mark subject={`prospect:${p.id}`} kind="sent" label={w.sentElsewhere} extra={{ step: String(step) }} />
                <Mark subject={`prospect:${p.id}`} kind="snoozed" label={w.snooze} />
                <Mark subject={`prospect:${p.id}`} kind="closed" label={w.close} />
              </div>
            </>
          );
        };
        // The next post first (the one the Overview offers), then the rest unposted; what went out, folded.
        const toPost = [...today.posts.filter((p) => !p.postedAt)].sort((a, b) => Number(b.post.id === today.nextPost?.id) - Number(a.post.id === today.nextPost?.id));
        const posted = today.posts.filter((p) => p.postedAt);
        const funnel = [
          { key: "working", value: r.prospects, label: crm.status.working },
          { key: "contacted", value: r.contacted, label: w.stages.contacted },
          { key: "replied", value: r.replied, label: w.stages.replied, rate: pct(r.replied, r.contacted) },
          { key: "meeting", value: r.meetings, label: w.stages.meeting, rate: pct(r.meetings, r.contacted) },
          { key: "pilot", value: r.pilots, label: w.stages.pilot, rate: pct(r.pilots, r.meetings) },
          { key: "customer", value: r.customers, label: w.stages.customer },
        ];
        return (
          <div className="max-w-measure" data-growth>
            {query.sent && <p role="status" className="mb-6 mt-0 font-medium text-fg-primary" data-growth-sent>✓ {w.justSent}</p>}
            {query.failed && <p role="alert" className="mb-6 mt-0 font-medium text-danger" data-growth-failed>{w.sendFailed}</p>}

            {/* The one next thing, and the way to what to say and what they see (`sell/page.tsx`). */}
            <div className="mb-8 rounded-control border border-border-strong p-4 sm:p-5" data-growth-move={move}>
              <p className="kicker m-0">{sw.sell.next}</p>
              <p className="mb-0 mt-1 text-lg font-medium leading-snug text-fg-primary wrap-anywhere">{sw.sell.move[move].title.replace("{name}", moveName)}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <a href={moveTo} className={BUTTON}>{sw.sell.move[move].do}</a>
                <a href={`${here}/sell`} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4" data-growth-sell>{sw.sell.open}</a>
              </div>
            </div>

            {/* At a glance, counts beside rates (`pipeline.ts`, `results`). */}
            <dl className="m-0 grid grid-cols-3 gap-x-6 gap-y-5 sm:grid-cols-6" data-growth-results>
              {funnel.map((f) => (
                <div key={f.key} className="min-w-0">
                  <dd className="m-0 font-heading text-3xl font-semibold leading-none tabular-nums text-fg-primary">{f.value}</dd>
                  <dt className="mt-1 text-sm leading-snug text-fg-secondary">{f.label}</dt>
                  {f.rate ? <p className="mb-0 text-caption text-fg-muted">{f.rate}</p> : null}
                </div>
              ))}
            </dl>
            <p className="mb-0 mt-4">
              <a href={`${here}/market`} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-link underline underline-offset-4" data-growth-market>
                {crm.inMarket}: {inMarket} {unitAfter(inMarket, crm.stats.units)} →
              </a>
            </p>

            {/* Who to ring today (`growth/calls.ts`, `callList`): callbacks, retries, after a mail, first calls. */}
            <section className="mt-10" aria-labelledby="growth-calls" data-growth-calls>
              <h2 id="growth-calls" className="kicker">
                {c.title}
                {calls.length ? ` · ${calls.length}` : ""}
              </h2>
              {query.called ? <p role="status" className="mb-0 mt-2 font-medium text-fg-primary">✓ {c.logged}</p> : null}
              {query.callFailed ? <p role="alert" className="mb-0 mt-2 font-medium text-danger">{c.failed}</p> : null}
              {callDay.week.calls ? <p className="mb-0 mt-2 text-sm tabular-nums text-fg-secondary" data-call-week>{c.week(callDay.week.calls, callDay.week.reached, callDay.week.meetings)}</p> : null}
              {calls.length === 0 ? (
                <p className="mb-0 mt-2 text-fg-secondary">{c.none}</p>
              ) : (
                <>
                  <p className="mb-0 mt-2 max-w-prose text-sm text-fg-muted">{c.lead}</p>
                  <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                    {calls.map((row) => (
                      <li key={row.key} className="min-w-0 py-2.5" data-call={row.key}>
                        <div className="flex min-w-0 items-center gap-4">
                          <span className="min-w-0 flex-1">
                            <a href={`/${locale}/manage/growth/org/${encodeURIComponent(row.key)}`} className="block font-medium text-fg-primary underline-offset-4 wrap-anywhere hover:underline">{row.name}</a>
                            <span className="block text-sm text-fg-muted">
                              {[row.type, row.size ? `${row.size.value.toLocaleString(LOCALE_TAGS[lang])} ${unitAfter(row.size.value, crm.units[row.size.unit] ?? row.size.unit)}` : "", c.reasons[row.reason](day(row.since))].filter(Boolean).join(" · ")}
                            </span>
                            <span className="block text-sm tabular-nums text-fg-secondary">{row.phone}</span>
                          </span>
                          <a href={`/${locale}/manage/growth/org/${encodeURIComponent(row.key)}#org-call`} className={`${BUTTON} shrink-0`} aria-label={`${c.call}: ${row.name}, ${row.phone}`}>
                            {c.call}
                          </a>
                        </div>
                        {/* After the call: one tap logs the outcome (`org/actions.ts`, `quickCallAction`). */}
                        <details className="group mt-1">
                          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm text-fg-secondary hover:text-fg-primary [&::-webkit-details-marker]:hidden">
                            <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 transition-transform group-open:rotate-90">
                              <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            {c.outcome}
                          </summary>
                          <form action={quickCallAction} className="flex flex-wrap gap-2 pb-2 pt-1">
                            <input type="hidden" name="key" value={row.key} />
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="lang" value={lang} />
                            {QUICK.map((o) => (
                              <button key={o} type="submit" name="outcome" value={o} className={BUTTON}>
                                {sw.org.outcomes[o]}
                              </button>
                            ))}
                            <a href={`/${locale}/manage/growth/org/${encodeURIComponent(row.key)}#org-call`} className="inline-flex min-h-11 items-center px-1 text-sm text-link underline underline-offset-4">
                              {c.more}
                            </a>
                          </form>
                        </details>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <section className="mt-10" aria-labelledby="growth-today">
              <h2 id="growth-today" className="kicker">
                {w.today}
                {today.due.length ? ` · ${today.due.length}` : ""}
              </h2>
              {today.due.length === 0 && <p className="mb-0 mt-2 text-fg-secondary">{w.noneToday}</p>}
              {first ? (
                <article id={`p-${first.prospect.id}`} className="mt-3 scroll-mt-anchor rounded-control bg-surface-card p-4 shadow-lift sm:p-5" data-prospect={first.prospect.id}>
                  <p className={caption}>{w.grades[first.grade]} · {w.step(stepOf(first) + 1, CADENCE.length)}</p>
                  <h3 className="mb-0 mt-1 font-heading text-lg font-semibold text-fg-primary wrap-anywhere">{first.prospect.organisation}</h3>
                  <Write v={first} />
                </article>
              ) : null}
              {rest.length > 0 ? (
                <>
                  <h3 className="mb-0 mt-6 text-sm font-semibold text-fg-primary">
                    {crm.then} <span className="font-normal text-fg-muted">· {rest.length}</span>
                  </h3>
                  <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                    {rest.map((v) => (
                      <li key={v.prospect.id} id={`p-${v.prospect.id}`} className="min-w-0 scroll-mt-anchor" data-prospect={v.prospect.id}>
                        <details className="group">
                          <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
                            <svg aria-hidden="true" viewBox="0 0 12 12" className="mt-1.5 size-3 shrink-0 text-fg-muted transition-transform group-open:rotate-90">
                              <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span className="min-w-0 flex-1">
                              <span className="block font-medium text-fg-primary wrap-anywhere">{v.prospect.organisation}</span>
                              <span className="block text-sm text-fg-muted">{w.grades[v.grade]} · {w.step(stepOf(v) + 1, CADENCE.length)}</span>
                            </span>
                          </summary>
                          <div className="pb-5 pl-6">
                            <Write v={v} />
                          </div>
                        </details>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>

            <div className="mt-10 grid gap-6">
              <QuickAdd words={crm} segments={segments} locale={locale} primary={PRIMARY} button={BUTTON} lifted={today.due.length === 0} />
              <ReplyIn words={crm} locale={locale} primary={PRIMARY} button={BUTTON} />
            </div>

            <section className="mt-12" aria-labelledby="growth-pipeline">
              <h2 id="growth-pipeline" className="kicker">{w.pipeline}</h2>
              {STAGES.map((stage) => {
                const inStage = today.views.filter((v) => v.state.stage === stage);
                if (inStage.length === 0) return null;
                return (
                  <section key={stage} className="mt-5" data-stage={stage}>
                    <h3 className="m-0 text-sm font-semibold text-fg-primary">
                      {w.stages[stage]} <span className="font-normal text-fg-muted">· {inStage.length}</span>
                    </h3>
                    <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                      {inStage.map((v) => (
                        <li key={v.prospect.id} className="min-w-0">
                          <details className="group">
                            <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
                              <svg aria-hidden="true" viewBox="0 0 12 12" className="mt-1.5 size-3 shrink-0 text-fg-muted transition-transform group-open:rotate-90">
                                <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium text-fg-primary wrap-anywhere">{v.prospect.organisation}</span>
                                <span className="block text-sm text-fg-muted">
                                  {w.grades[v.grade]}
                                  {v.next.kind === "wait" ? ` · ${w.dueOn(formatDate(v.next.due, lang))}` : ""}
                                </span>
                              </span>
                            </summary>
                            <div className="pb-4 pl-6 text-sm">
                              <p className="m-0 text-fg-primary"><strong>{w.why}:</strong> {v.prospect.why}</p>
                              <p className="mb-0 mt-3 font-medium text-fg-primary">{w.signals}</p>
                              {v.prospect.signals.length === 0 ? (
                                <p className="m-0 text-fg-secondary">{w.noSignals}</p>
                              ) : (
                                <ul className="m-0 pl-5 text-fg-secondary">
                                  {v.prospect.signals.map((sig) => (
                                    <li key={sig.url}><a href={sig.url} className="underline" rel="noreferrer" target="_blank">{sig.text}</a> ({formatDate(sig.seen, lang)})</li>
                                  ))}
                                </ul>
                              )}
                              {v.events.length > 0 && (
                                <>
                                  <p className="mb-0 mt-3 font-medium text-fg-primary">{w.history}</p>
                                  <ul className="m-0 pl-5 text-fg-secondary">
                                    {v.events.filter((e) => e.kind !== "address").map((e, i) => (
                                      <li key={i}>
                                        {formatDate(e.at, lang)} · {e.kind === "sent" ? w.step(Number(e.data?.step ?? 0) + 1, CADENCE.length) : (w.stages as Record<string, string>)[e.kind] ?? e.kind}
                                        {typeof e.data?.quote === "string" ? <span className="block italic">“{e.data.quote}”</span> : null}
                                      </li>
                                    ))}
                                  </ul>
                                </>
                              )}
                              <div className="mt-2 flex flex-wrap gap-x-5">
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
                            </div>
                          </details>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </section>

            <section className="mt-12" aria-labelledby="posts">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h2 id="posts" className="kicker scroll-mt-anchor">{w.posts}</h2>
                <a href={`${here}/posts`} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4" data-growth-posts>{postPageWords(lang).open}</a>
              </div>
              <ul className="m-0 mt-3 flex list-none flex-col gap-4 p-0">
                {toPost.slice(0, 2).map(({ post }) => (
                  <li key={post.id} className="rounded-control bg-surface-card p-4 shadow-card sm:p-5" data-post={post.id}>
                    <p className={caption}>{post.channel} · {post.language}</p>
                    <CopyText text={post.body} words={words.copy} />
                    <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.source}: {post.source}</p>
                    <Mark subject={`post:${post.id}`} kind="posted" label={w.posted} extra={{ channel: post.channel }} />
                  </li>
                ))}
              </ul>
              {[
                { key: "then", label: crm.then, list: toPost.slice(2) },
                { key: "posted", label: crm.posted, list: posted },
              ].map((group) =>
                group.list.length === 0 ? null : (
                  <details key={group.key} className="group mt-4 border-y border-border-subtle" data-posts={group.key}>
                    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 text-sm font-semibold text-fg-primary [&::-webkit-details-marker]:hidden">
                      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 text-fg-muted transition-transform group-open:rotate-90">
                        <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {group.label} <span className="font-normal text-fg-muted">· {group.list.length}</span>
                    </summary>
                    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-t border-border-subtle p-0">
                      {group.list.map(({ post, postedAt }) => (
                        <li key={post.id} className="py-4 pl-6" data-post={post.id}>
                          <p className={caption}>{post.channel} · {post.language}{postedAt ? ` · ${w.postedOn(formatDate(postedAt, lang))}` : ""}</p>
                          <CopyText text={post.body} words={words.copy} />
                          <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.source}: {post.source}</p>
                          {!postedAt && <Mark subject={`post:${post.id}`} kind="posted" label={w.posted} extra={{ channel: post.channel }} />}
                        </li>
                      ))}
                    </ul>
                  </details>
                ),
              )}
            </section>

            <section className="mt-12" aria-labelledby="growth-positioning">
              <h2 id="growth-positioning" className="kicker">{w.positioning}</h2>
              <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {POSITIONING.map((p) => (
                  <li key={p.segment}>
                    <details className="group">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2.5 font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
                        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 text-fg-muted transition-transform group-open:rotate-90">
                          <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {p.segment}
                      </summary>
                      <dl className="m-0 pb-4 pl-6 text-sm text-fg-primary">
                        {([["audience", p.audience], ["pain", p.pain], ["promise", p.promise], ["offer", p.offer]] as const).map(([k, v]) => (
                          <div key={k} className="mt-2 first:mt-0"><dt className={caption}>{k}</dt><dd className="m-0">{v}</dd></div>
                        ))}
                        <div className="mt-2"><dt className={caption}>avoid</dt><dd className="m-0"><ul className="m-0 pl-5">{p.avoid.map((a) => <li key={a}>{a}</li>)}</ul></dd></div>
                      </dl>
                    </details>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-12" aria-labelledby="growth-requests">
              <h2 id="growth-requests" className="kicker">{w.requests}</h2>
              {byCampaign.length === 0 ? (
                <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.noRequests}</p>
              ) : (
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0 text-sm">
                  {byCampaign.map(([c, n]) => (
                    <li key={c} className="flex min-w-0 items-baseline justify-between gap-4 py-2">
                      <code className="min-w-0 wrap-anywhere">{c}</code>
                      <span className="shrink-0 tabular-nums text-fg-primary">{n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <p className="mb-0 mt-10"><a href={`/${locale}/manage`} className={BUTTON}>{words.screens[""]}</a></p>
          </div>
        );
      }}
    </Frame>
  );
}
