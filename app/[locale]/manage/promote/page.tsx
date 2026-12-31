import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { manageMetadata } from "@/lib/config/seo-manage";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { firstPlace, PLACES, readyText, sitePath } from "@/lib/config/promote";
import { getDictionary } from "@/lib/i18n";
import { adminLang, type AdminLang } from "@/lib/i18n/admin-lang";
import { formatDate } from "@/lib/i18n/dates";
import { promoteWords } from "@/lib/i18n/dictionaries/promote";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { nextDate, nextStep, stateOf } from "@/lib/kits/promote/steps";
import { TextField } from "../../_components/shared/text-field";
import { manager } from "../admin-only";
import { BUTTON, Frame } from "../frame";
import { SendText, type SendWords } from "./send-text";
import { Tour } from "../tour";
import { ShowAround } from "../walkthrough";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

type Query = { step?: string; done?: string; choose?: string; post?: string };

const WIDE = "inline-flex min-h-12 w-full items-center justify-center rounded-control px-5 text-base font-semibold sm:w-auto";
const H3 = "m-0 font-heading text-lg font-semibold leading-snug text-fg-primary";

/**
 * TELLING PEOPLE ABOUT THE PRODUCT, ONE STEP AT A TIME, for somebody who has
 * never sold anything. One place, one next step with everything it needs on
 * the same screen: why, how, the words to send with their meaning in the
 * reader's language, the pages to open, and one button when it is done.
 *
 * The engine is `lib/kits/promote`, the places are `lib/config/promote`,
 * what was done is in the growth log (`lib/domain/operator/promote.ts`).
 */
export default async function Promote({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Query> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const lang: AdminLang = adminLang(locale);
  const t = promoteWords(lang);
  const here = `/${locale}/manage/promote`;

  async function choose(form: FormData) {
    "use server";
    const who = await manager();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { choosePlace } = await import("@/lib/domain/operator/promote");
    await choosePlace(run, String(form.get("place") ?? ""), who);
    redirect(here);
  }

  async function finish(form: FormData) {
    "use server";
    const who = await manager();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { choosePlace, promoteLog, stepDone } = await import("@/lib/domain/operator/promote");
    const place = String(form.get("place") ?? "");
    // Done straight from the walkthrough's example: then this is where they work.
    if (!(await promoteLog(run, who.actorId)).place) await choosePlace(run, place, who);
    const ok = await stepDone(run, { place, step: String(form.get("step") ?? ""), note: String(form.get("note") ?? ""), post: String(form.get("post") ?? "") }, who);
    revalidatePath(here);
    redirect(ok ? `${here}?done=1` : here);
  }

  return (
    <Frame locale={locale} current="promote" lead="">
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { postFor, promoteLog } = await import("@/lib/domain/operator/promote");
        const log = await promoteLog(run, who.actorId);
        // Before a place is chosen, a named step is the walkthrough's: shown as an example, nothing saved.
        const place = query.choose === "1" ? null : (log.place ?? (query.step ? firstPlace(lang) : null));
        const tour = <Tour locale={locale} offer={log.place === null} />;

        if (!place) {
          return (
            <>
            {tour}
            <form action={choose} className="max-w-measure" data-promote="where">
              <h2 className="m-0 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{t.where}</h2>
              <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{t.whereLead}</p>
              <div className="mt-6 flex flex-col gap-3">
                {PLACES.map((p) => (
                  <button key={p.id} type="submit" name="place" value={p.id} className="w-full min-w-0 rounded-control border border-border-strong p-5 text-left hover:bg-surface-raised">
                    <span className="block font-heading text-lg font-semibold text-fg-primary">{p.name[lang]}</span>
                    <span className="mt-1 block text-base leading-relaxed text-fg-secondary">{p.who[lang]}</span>
                  </button>
                ))}
              </div>
            </form>
            <ShowAround label={t.tour.start} className={`${BUTTON} mt-8`} />
            </>
          );
        }

        const now = new Date();
        const mine = log.mine(place.id);
        const suggested = nextStep(place.steps, mine, now);
        const step = place.steps.find((s) => s.id === query.step) ?? suggested;
        const later = nextDate(place.steps, mine, now);
        const name = who.name?.trim() || "…";
        const words: SendWords = { send: t.send, copy: t.copy, copied: t.copied, or: t.or, means: t.means, sms: t.sms, mail: t.mail, subject: t.subject };
        const skip = Math.max(0, Math.min(Number(query.post) || 0, 500));
        const post = step?.posts ? await postFor(place.id, log.events, lang, skip) : null;
        // One page and nothing to send: opening it IS the step, so it is the button.
        const only = step && step.doors?.length === 1 && !step.texts && !step.posts && !step.sheet ? step.doors[0]! : null;
        const micT = getDictionary(locale).chat;
        const done = log.all(place.id).slice(0, 20);
        const titleOf = (id: string) => place.steps.find((s) => s.id === id)?.title[lang] ?? id;

        return (
          <div className="max-w-measure" data-promote={step?.id ?? "rest"}>
            {query.done === "1" && <p role="status" className="mb-6 mt-0 font-medium text-fg-primary" data-promote-saved>✓ {t.saved}</p>}

            {tour}
            {step ? (
              <article className="min-w-0" aria-labelledby="promote-step" data-guide="step">
                <div data-guide="step-what">
                <p className="kicker m-0">{step === suggested ? `${t.next} · ` : ""}{fill(t.minutes, { n: String(step.minutes) })}</p>
                <h2 id="promote-step" className="mb-0 mt-2 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{step.title[lang]}</h2>
                <p className="mb-0 mt-3 text-lg leading-relaxed text-fg-secondary">{step.why[lang]}</p>
                </div>

                <ol className="m-0 mt-6 flex list-none flex-col gap-4 p-0" data-guide="step-how">
                  {step.how.map((line, i) => (
                    <li key={line.en} className="flex min-w-0 gap-4 text-lg leading-relaxed text-fg-primary">
                      <span aria-hidden="true" className="shrink-0 font-mono text-fg-muted">{i + 1}</span>
                      <span className="min-w-0">{line[lang]}</span>
                    </li>
                  ))}
                </ol>

                {step.sheet && (
                  <div className="mt-6">
                    <a href={`${here}/sheet?place=${place.id}`} target="_blank" className={`${WIDE} bg-action text-on-action hover:opacity-90`} data-promote-sheet>{t.sheet}</a>
                    <p className="mb-0 mt-2 text-sm text-fg-secondary">{t.sheetLead}</p>
                  </div>
                )}

                {only && <a href={only.url ?? sitePath(locale, only.path ?? "")} target="_blank" rel="noreferrer" className={`${WIDE} mt-6 bg-action text-on-action hover:opacity-90`} data-promote-door>{only.label[lang]}</a>}

                {step.doors && step.doors.length > 0 && !only && (
                  <section className="mt-8" aria-labelledby="promote-doors">
                    <h3 id="promote-doors" className={H3}>{t.doors}</h3>
                    <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                      {step.doors.map((door) => (
                        <li key={door.label.en} className="min-w-0">
                          <a href={door.url ?? sitePath(locale, door.path ?? "")} target="_blank" rel="noreferrer" className="flex min-h-12 items-center py-2 text-base font-medium text-link underline-offset-4 hover:underline">{door.label[lang]} ↗</a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {step.posts && (
                  <section className="mt-8" aria-labelledby="promote-post" data-promote-post={post?.id ?? "none"}>
                    <h3 id="promote-post" className={H3}>{t.post}</h3>
                    {post ? (
                      <>
                        <SendText key={post.id} text={post.text} link={post.link} lang={post.in} means={post.means} readerLang={lang} words={words} />
                        {post.more && <Link href={`${here}?step=${step.id}&post=${skip + 1}#promote-post`} prefetch={false} className="mt-2 inline-flex min-h-11 items-center text-base text-link underline underline-offset-4">{t.otherPost}</Link>}
                      </>
                    ) : (
                      <p className="mb-0 mt-2 text-base text-fg-secondary">{t.noPost}</p>
                    )}
                  </section>
                )}

                {step.texts && step.texts.length > 0 && (
                  <section className="mt-8" aria-labelledby="promote-texts">
                    <h3 id="promote-texts" className={H3}>{t.texts}</h3>
                    {step.texts.map((ready) => {
                      const r = readyText(place.id, ready, lang, name);
                      return (
                        <div key={ready.id} className="mt-5 min-w-0" data-guide="words">
                          <h4 className="m-0 text-base font-medium text-fg-secondary">{ready.to[lang]}</h4>
                          <SendText text={r.text} link={r.link} lang={ready.in} means={r.means} readerLang={lang} words={words} spoken={ready.how === "say"} />
                        </div>
                      );
                    })}
                  </section>
                )}

                <form action={finish} className="mt-10 border-t border-border-subtle pt-6" data-guide="after">
                  <h3 className={H3}>{t.after}</h3>
                  <input type="hidden" name="place" value={place.id} />
                  <input type="hidden" name="step" value={step.id} />
                  {post && <input type="hidden" name="post" value={post.id} />}
                  <div data-guide="after-note">
                  <label htmlFor="promote-note" className="mb-1 mt-3 block text-base text-fg-primary">{t.note}</label>
                  <TextField id="promote-note" name="note" rows={3} maxLength={2000} micT={micT} locale={locale} />
                  <p className="mb-0 mt-1 text-sm text-fg-secondary">{t.noteHint}</p>
                  </div>
                  <button type="submit" className={`${WIDE} mt-4 bg-action text-on-action hover:opacity-90`} data-promote-done data-guide="after-done">{t.done}</button>
                </form>
              </article>
            ) : (
              <section>
                <h2 className="m-0 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{t.rest}</h2>
                <p className="mb-0 mt-3 text-lg leading-relaxed text-fg-secondary">{later ? fill(t.restUntil, { date: formatDate(later.toISOString(), lang) }) : t.restNever}</p>
              </section>
            )}

            <section className="mt-12" aria-labelledby="promote-all">
              <h2 id="promote-all" className={H3}>{t.all}</h2>
              <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {place.steps.map((s) => {
                  const is = stateOf(s, mine, now);
                  return (
                    <li key={s.id} className="min-w-0">
                      <Link href={`${here}?step=${s.id}`} prefetch={false} aria-current={s === step ? "step" : undefined} className="flex min-h-14 min-w-0 items-center gap-4 py-3 text-fg-primary">
                        <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-full text-sm ${is.state === "done" ? "bg-action text-on-action" : "border border-border-strong"}`}>{is.state === "done" ? "✓" : ""}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-medium leading-snug">{s.title[lang]}</span>
                          <span className="block text-sm text-fg-secondary">{is.state === "done" ? fill(t.states.done, { date: formatDate(is.last.toISOString(), lang) }) : t.states[is.state]}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="mt-12" aria-labelledby="promote-answers" data-guide="answers">
              <h2 id="promote-answers" className={H3}>{t.answers}</h2>
              <p className="mb-0 mt-1 text-base text-fg-secondary">{t.answersLead}</p>
              <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {place.answers.map((a) => (
                  <li key={a.they.en} className="min-w-0">
                    <details>
                      <summary className="flex min-h-12 cursor-pointer items-center py-2 text-base font-medium text-fg-primary">{a.they[lang]}</summary>
                      <p lang={place.answersIn} className="mb-0 mt-0 text-base leading-relaxed text-fg-primary">{a.you[place.answersIn]}</p>
                      {place.answersIn !== lang && <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{a.you[lang]}</p>}
                      <p className="m-0 h-3" aria-hidden="true" />
                    </details>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-12" aria-labelledby="promote-rules">
              <h2 id="promote-rules" className={H3}>{t.rules}</h2>
              <ul className="m-0 mt-3 flex flex-col gap-3 pl-5 text-base leading-relaxed text-fg-primary">
                {place.rules.map((rule) => (
                  <li key={rule.text.en}>
                    {rule.text[lang]}
                    {rule.source && <> <a href={rule.source} target="_blank" rel="noreferrer" className="text-link underline underline-offset-4">{t.source}</a></>}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-12" aria-labelledby="promote-log" data-promote-log>
              <h2 id="promote-log" className={H3}>{t.log}</h2>
              {done.length === 0 ? (
                <p className="mb-0 mt-2 text-base text-fg-secondary">{t.logNone}</p>
              ) : (
                <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {done.map((d) => (
                    <li key={`${d.step}-${d.at}-${d.who}`} className="min-w-0 py-3">
                      <p className="m-0 text-base font-medium text-fg-primary">{titleOf(d.step)}</p>
                      <p className="m-0 text-sm text-fg-secondary">{[formatDate(d.at, lang), d.by].filter(Boolean).join(" · ")}</p>
                      {d.note && <p className="mb-0 mt-1 whitespace-pre-wrap wrap-anywhere text-base leading-relaxed text-fg-primary">{d.note}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-12" data-promote-place>
              <h2 className={H3}>{place.name[lang]}</h2>
              <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{place.who[lang]}</p>
              <Link href={`${here}?choose=1`} prefetch={false} className="mt-1 inline-flex min-h-11 items-center text-base text-link underline underline-offset-4">{t.change}</Link>
            </section>

            <section className="mt-12" data-guide="stuck">
              <p className="mb-2 mt-0 text-base text-fg-primary">{t.stuck}</p>
              <div className="flex flex-wrap gap-3">
                <a href={`mailto:${CONTACT_EMAIL}`} className={BUTTON}>{t.stuckLink}</a>
                <ShowAround label={t.tour.start} className={BUTTON} />
              </div>
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
