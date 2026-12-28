import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { OrgWords } from "@/lib/i18n/dictionaries/org-course";
import type { OrgCheck } from "@/lib/domain/orgs/store";
import type { LeadStageId } from "@/lib/domain/orgs/journey";
import { CopyText } from "../../manage/copy-text";
import { CTA } from "../shared/cta";

export type LeadNowData = {
  stage: LeadStageId;
  check: boolean;
  people: number;
  seats: number;
  first: number;
  second: number;
  /** When the second check is due, and when the first person's days end; ISO. */
  secondFrom: string | null;
  ends: string | null;
  /** For `invite`, and for the other messages. */
  joinUrl: string;
  courseUrl: string;
  /** Where «shall we go on?» goes; null in the example. */
  contact: string | null;
};

/**
 * The first thing on the lead's page: what the pilot needs now, the message
 * to forward for it, and three counts. The rest of the page is under it.
 */
export function LeadNow({ data, w, dict, date, children }: { data: LeadNowData; w: OrgWords["lead"]; dict: Dictionary; date: (iso: string) => string; children?: React.ReactNode }) {
  const { stage, people, first, second, check } = data;
  const count = (n: number, total: number) => fill(w.of, { n: String(n), total: String(total) });
  const title = { invite: w.inviteTitle, "first-check": w.firstTitle, practise: w.practiseTitle, "second-check": w.secondTitle, result: w.resultTitle }[stage];
  const body = {
    invite: w.inviteBody,
    "first-check": fill(w.firstBody, { n: String(first), total: String(people) }),
    practise: data.secondFrom ? fill(w.practiseBody, { date: date(data.secondFrom) }) : w.practiseOnly,
    "second-check": fill(w.secondBody, { n: String(second), total: String(people) }),
    result: check ? w.resultBody : w.resultOnly,
  }[stage];
  const message = stage === "invite" ? fill(w.inviteText, { link: data.joinUrl }) : stage === "first-check" ? fill(w.firstText, { link: data.courseUrl }) : stage === "second-check" ? fill(w.secondText, { link: data.courseUrl }) : null;
  const counts = [
    { label: w.joined, value: count(people, data.seats) },
    ...(check && people > 0 ? [{ label: w.first, value: count(first, people) }, { label: w.second, value: count(second, people) }] : []),
  ];
  return (
    <div data-lead-stage={stage} className="flex min-w-0 max-w-3xl flex-col gap-6">
      <div className="rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
        <p className="kicker m-0">{w.now}</p>
        <h2 className="m-0 mt-2 font-heading text-xl font-semibold leading-snug text-fg-primary">{title}</h2>
        <p className="m-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{body}</p>
        {message && (
          <div className="mt-4">
            <p className="m-0 text-sm font-medium text-fg-primary">{w.message}</p>
            <CopyText text={message} words={{ copy: w.copy, copied: dict.play.copied }} />
          </div>
        )}
      </div>
      <dl className="m-0 grid grid-cols-safe gap-3 sm:grid-cols-3">
        {counts.map((c) => (
          <div key={c.label} className="border-t-2 border-border-strong pt-3">
            <dt className="text-sm text-fg-secondary">{c.label}</dt>
            <dd className="m-0 font-heading text-xl font-semibold text-fg-primary">{c.value}</dd>
          </div>
        ))}
      </dl>
      {data.ends && <p className="m-0 text-base text-fg-secondary" data-lead-ends>{fill(w.ends, { date: date(data.ends) })}</p>}
      {children}
      {(stage === "result" || stage === "second-check") && (
        <div className="border-l-2 border-border-strong pl-4" data-lead-go-on>
          <h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.goOnTitle}</h3>
          <p className="m-0 mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{w.goOnBody}</p>
          {data.contact && <a href={data.contact} className={`${CTA} mt-3`}>{w.goOnDo}</a>}
        </div>
      )}
    </div>
  );
}

/** Before, after and the change, as averages: never fewer than three people (`orgCheck`). */
export function CheckFigures({ figures, t, number, signed }: { figures: OrgCheck; t: Dictionary["org"]; number: (x: number) => string; signed: (x: number) => string }) {
  if (!figures.before && !figures.after) return <p className="m-0 mt-3 text-base text-fg-secondary">{t.tooFew}</p>;
  return (
    <ul className="m-0 mt-3 list-none space-y-1 p-0 text-base text-fg-primary" data-org-figures>
      {figures.before && <li>{fill(t.before, { mean: number(figures.before.mean), n: String(figures.before.n) })}</li>}
      {figures.after && <li>{fill(t.after, { mean: number(figures.after.mean), n: String(figures.after.n) })}</li>}
      {figures.change && <li className="font-medium">{fill(t.change, { change: signed(figures.change.mean), n: String(figures.change.n) })}</li>}
    </ul>
  );
}
