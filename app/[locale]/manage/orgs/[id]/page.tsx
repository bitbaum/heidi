import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { isUuid } from "@/lib/http/ids";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import type { LeadMail } from "@/lib/domain/orgs/mail-kinds";
import type { StoryLine } from "@/lib/domain/orgs/story";
import { BUTTON, Frame, PRIMARY } from "../../frame";
import { ReplyBox } from "../../inbox/reply-box";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * One pilot, for the owner: where it stands, what goes out by itself next,
 * what happened so far, and the conversation with whoever runs it
 * (`lib/domain/orgs/talk.ts`). An answer sent here is a mail to them and
 * stays on their page.
 */
export default async function Pilot({ params, searchParams }: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ r?: string }> }) {
  const { locale: raw, id } = await params;
  const { r } = await searchParams;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const lang = wordsLocale(locale);
  const w = operatorWords(locale).orgs;
  const p = w.page;
  const here = `/${locale}/manage/orgs/${id}`;
  if (!isUuid(id)) notFound();

  async function send(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if ((await caller())?.role !== "admin") return;
    const { MAX_NOTE, addNote } = await import("@/lib/domain/orgs/talk");
    const { orgs } = await import("@/lib/domain/orgs/store");
    const { run } = await import("@/lib/db/run");
    const [body, key] = [String(form.get("body") ?? "").trim().slice(0, MAX_NOTE), String(form.get("key") ?? "")];
    const org = await orgs.byId(id);
    if (!org || !body || !isUuid(key)) redirect(`${here}?r=failed`);
    const to = await orgs.contact(id);
    if (to) {
      const { answerMail, sendPilotMail } = await import("@/lib/mail/pilot-mail");
      const mail = answerMail({ locale: isLocale(to.locale) ? to.locale : DEFAULT_LOCALE, organisation: org.name, orgId: id, body });
      if (!(await sendPilotMail(to.email, mail, `pilot-reply:${key}`))) redirect(`${here}?r=failed`);
    }
    await addNote(run, { id: key, orgId: id, side: "owner", kind: "reply", body });
    redirect(`${here}?r=sent`);
  }

  /** Settled on the phone, or nothing to answer: it leaves the overview. */
  async function close() {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if ((await caller())?.role !== "admin") return;
    const { addNote } = await import("@/lib/domain/orgs/talk");
    const { run } = await import("@/lib/db/run");
    await addNote(run, { orgId: id, side: "owner", kind: "done", body: "" });
    redirect(here);
  }

  return (
    <Frame locale={locale} current="orgs" lead="" sub>
      {async (who) => {
        const { orgs } = await import("@/lib/domain/orgs/store");
        const { run } = await import("@/lib/db/run");
        const { pilotsOverview } = await import("@/lib/domain/orgs/pilots");
        const { pilotStory } = await import("@/lib/domain/orgs/story");
        const { signatureOf } = await import("@/lib/domain/operator/sales");
        const pilot = (await pilotsOverview(orgs, run)).find((x) => x.org.id === id);
        if (!pilot) notFound();
        const { org, stage, next, notes, waiting } = pilot;
        const [story, to, voice] = await Promise.all([pilotStory(run, id, notes), orgs.contact(id), orgs.voices(id)]);
        const mailName = (kind: string) => PILOT_WORDS[lang].lead[kind as LeadMail]?.subject ?? kind;
        const from = signatureOf(who.name);
        const nudge = pilot.stuck && !notes.some((n) => n.side === "owner") ? p.nudge[pilot.stuck](to?.name ?? "", org.name, from) : null;
        const line = (s: StoryLine): { title: string; text?: string } =>
          s.kind === "joined" || s.kind === "first" || s.kind === "second" ? { title: p[s.kind](s.n) } : s.kind === "mail" ? { title: `${p.line.mail}: «${mailName(s.text ?? "")}»` } : { title: p.line[s.kind], text: s.text };
        return (
          <div className="flex max-w-measure flex-col gap-8" data-pilot={stage}>
            <div>
              <a href={`/${locale}/manage/orgs`} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent max-md:hidden">← {p.back}</a>
              <h2 className="m-0 mt-1 wrap-anywhere font-heading text-2xl font-semibold text-fg-primary">{org.name}</h2>
              <p className="m-0 mt-2 text-lg font-medium text-fg-primary">{org.stopped ? w.stopped : p.stage[stage]}</p>
              <p className="m-0 mt-1 text-base text-fg-secondary">{w.taken(org.taken, org.seats)}</p>
              {voice && <p className="m-0 mt-1 text-base text-fg-primary" data-pilot-voice>{p.voice(voice.goesOn, voice.answers)}</p>}
              {!org.stopped && org.fromRequest && <p className="m-0 mt-1 text-base text-fg-secondary" data-pilot-next={next ?? "none"}>{!org.leadMails ? p.mailsOff : next ? p.next(mailName(next)) : p.nothingNext}</p>}
              {org.hasAdmin && <a href={`/${locale}/org/${org.id}`} className="mt-1 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{p.theirs}</a>}
            </div>
            {r === "sent" && <p role="status" className="m-0 font-medium text-fg-primary">{p.sent}</p>}
            {r === "failed" && <p role="alert" className="m-0 font-medium text-danger">{p.failed}</p>}
            <section className={waiting ? "rounded-control border border-border-strong p-4" : undefined} data-pilot-answer={waiting ? "waits" : "none"}>
              <h3 className="m-0 font-heading text-lg font-semibold text-fg-primary">{waiting ? p.waits : p.write}</h3>
              {waiting && <p className="m-0 mt-2 whitespace-pre-wrap wrap-anywhere text-base text-fg-primary">{waiting.note.body}</p>}
              <details open={Boolean(waiting || nudge)} className="mt-2">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-fg-primary underline underline-offset-4">{waiting ? p.answer : p.write}</summary>
                <form action={send} className="mt-2">
                  {/* New with every page shown: the same form sent twice is one answer. */}
                  <input type="hidden" name="key" value={randomUUID()} />
                  <ReplyBox draft={nudge ?? p.draft(to?.name ?? "", from)} label={p.answer} micT={getDictionary(locale).chat} locale={locale} />
                  <p className="m-0 mt-2 text-sm text-fg-muted">{to ? p.to(to.email) : p.noAddress}</p>
                  <button type="submit" className={`${PRIMARY} mt-3`}>{p.send}</button>
                </form>
              </details>
              {waiting && (
                <form action={close}>
                  <button type="submit" className={`${BUTTON} mt-3`}>{p.done}</button>
                </form>
              )}
            </section>
            <section>
              <h3 className="m-0 font-heading text-lg font-semibold text-fg-primary">{p.story}</h3>
              <ol className="m-0 mt-3 flex list-none flex-col p-0" data-pilot-story>
                {story.toReversed().map((s) => {
                  const { title, text } = line(s);
                  return (
                    <li key={`${s.at}-${s.kind}`} className="border-t border-border-subtle py-3" data-story={s.kind}>
                      <p className="m-0 text-sm text-fg-muted">{formatDate(s.at, lang)}</p>
                      <p className="m-0 text-base text-fg-primary">{title}</p>
                      {text && <p className="m-0 mt-1 whitespace-pre-wrap wrap-anywhere text-sm text-fg-secondary">{text}</p>}
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
