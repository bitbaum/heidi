import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { BUTTON, Frame } from "../frame";
import { CopyText } from "../copy-text";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

type Job = { id: string; title: string; why: string; done: number; /** Absent where a total means nothing (every sentence in seven languages). */ of?: number; readers?: number; url: string; subject: string; message: string };

/**
 * NEEDS PEOPLE (owner, 2026-12-16: «whatever requires other people, make it
 * easy to share it and send it»). One row per job only somebody else can do,
 * each with how far it is, the link that opens just that job (no account),
 * and a message ready to send by WhatsApp or mail. Messages are in German:
 * the people asked speak Zurich German or are asked in German.
 */
export default async function NeedsPeople({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Frame locale={locale} current="help" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { operatorWords } = await import("@/lib/i18n/dictionaries/operator");
        const { SITE_URL } = await import("@/lib/config/site");
        const { fill } = await import("@/lib/i18n/fill");
        const { ACTIVE_COURSE } = await import("@/lib/course/registry");
        const { LISTENING } = await import("@/lib/domain/practice/published");
        const { listeningStatus } = await import("@/lib/domain/check/listening-voices");
        const { allReviews } = await import("@/lib/domain/review/lines");
        const { uiReviewSummary } = await import("@/lib/domain/review/interface");
        const { SCENES } = await import("@/lib/situations/display");
        const { DISPLAY } = await import("@/lib/variety/display");
        const w = operatorWords(locale).help;
        const copy = operatorWords(locale).copy;

        const jobs: Job[] = [];
        const care = LISTENING.get("care");
        if (care) {
          const status = await listeningStatus(run, ACTIVE_COURSE.id, care, false).catch(() => null);
          const url = `${SITE_URL}/de/situations/review/listening`;
          jobs.push({ id: "record", title: w.record.title, why: w.record.why, done: status?.recorded ?? 0, of: status?.needed ?? care.A.length + care.B.length, url, subject: w.record.subject, message: fill(w.record.text, { url }) });
        }
        const invitation = DISPLAY.reviewInvitations[0];
        if (invitation) {
          const reviews = await allReviews(run, ACTIVE_COURSE.id).catch(() => null);
          const total = SCENES.reduce((n, scene) => n + scene.phrases.length, 0);
          const url = `${SITE_URL}/de/situations/review?via=${invitation.via}`;
          jobs.push({ id: "lines", title: w.lines.title, why: w.lines.why, done: reviews?.lines.length ?? 0, of: total, readers: reviews?.readers, url, subject: invitation.title, message: fill(invitation.text, { url, min: "2" }) });
        }
        const ui = await uiReviewSummary(run).catch(() => []);
        if (ui.length > 0) {
          const url = `${SITE_URL}/de/review/interface`;
          jobs.push({
            id: "ui",
            title: w.ui.title,
            why: w.ui.why,
            done: ui.reduce((n, l) => n + l.answered, 0),
            readers: ui.reduce((n, l) => n + l.readers, 0),
            url,
            subject: w.ui.subject,
            message: fill(w.ui.text, { url }),
          });
        }

        return (
          <div className="max-w-measure">
            <p className="mb-8 text-fg-secondary">{w.lead}</p>
            <ul className="m-0 flex list-none flex-col gap-6 p-0" data-help>
              {jobs.map((job) => {
                const finished = job.of !== undefined && job.done >= job.of;
                return (
                  <li key={job.id} className="rounded-control border border-border-strong p-4" data-help-job={job.id}>
                    <h2 className="mb-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{job.title}</h2>
                    <p className="mb-0 mt-1 text-sm text-fg-secondary">{job.why}</p>
                    <p className="mb-0 mt-2 font-medium text-fg-primary" data-help-progress>
                      {finished ? w.complete : job.of === undefined ? w.answers(String(job.done)) : w.done(String(job.done), String(job.of))}
                      {job.readers !== undefined && job.readers > 0 ? ` · ${w.readers(String(job.readers))}` : ""}
                    </p>
                    {!finished && (
                      <>
                        <p className="mb-1 mt-4 text-sm font-medium text-fg-primary">{w.message}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <CopyText text={job.message} words={copy} />
                          <a className={BUTTON} href={`https://wa.me/?text=${encodeURIComponent(job.message)}`} target="_blank" rel="noopener noreferrer" data-help-whatsapp>
                            {w.whatsapp}
                          </a>
                          <a className={BUTTON} href={`mailto:?subject=${encodeURIComponent(job.subject)}&body=${encodeURIComponent(job.message)}`} data-help-mail>
                            {w.mail}
                          </a>
                          <a className={BUTTON} href={job.url} target="_blank" rel="noopener noreferrer">
                            {w.open}
                          </a>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      }}
    </Frame>
  );
}
