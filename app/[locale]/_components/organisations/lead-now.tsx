import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { PilotPageWords } from "@/lib/config/pilot-words";
import type { OrgWords } from "@/lib/i18n/dictionaries/org-course";
import { MIN_FOR_AVERAGE, type OrgCheck } from "@/lib/domain/orgs/store";
import type { TeamVoice } from "@/lib/domain/orgs/voice";
import type { LeadStageId } from "@/lib/domain/orgs/journey";
import { ShareMessage } from "./share-message";

export type LeadNowData = {
  stage: LeadStageId;
  check: boolean;
  people: number;
  seats: number;
  first: number;
  second: number;
  figures: OrgCheck | null;
  /** When the second check is due, and when the first person's days end; ISO. */
  secondFrom: string | null;
  ends: string | null;
  /** For `invite`, and for the other messages. */
  joinUrl: string;
  courseUrl: string;
  /** The team's two answers as totals (`voice.ts`), and the example page the report links to. */
  voice: TeamVoice | null;
  org: string;
  exampleUrl: string;
};

/**
 * The first thing on the lead's page: what the pilot needs now with the
 * message to forward for it, the team's first number as soon as there is one
 * (how far it is until then), and the four steps from here to the result.
 *
 * `say` is the message's words: a team in Lugano gets it in Italian although
 * the page around it speaks to a decision-maker in German or English.
 */
export function LeadNow({ data, w, p, say, dict, date, number, children }: { data: LeadNowData; w: OrgWords["lead"]; p: PilotPageWords; say: OrgWords["lead"]; dict: Dictionary; date: (iso: string) => string; number: (x: number) => string; children?: React.ReactNode }) {
  const { stage, people, first, second, check, figures } = data;
  const title = { invite: w.inviteTitle, "first-check": w.firstTitle, practise: w.practiseTitle, "second-check": w.secondTitle, result: w.resultTitle }[stage];
  const body = {
    invite: w.inviteBody,
    "first-check": fill(w.firstBody, { n: String(first), total: String(people) }),
    practise: data.secondFrom ? fill(w.practiseBody, { date: date(data.secondFrom) }) : w.practiseOnly,
    "second-check": fill(w.secondBody, { n: String(second), total: String(people) }),
    result: check ? w.resultBody : w.resultOnly,
  }[stage];
  const message = stage === "invite" ? fill(say.inviteText, { link: data.joinUrl }) : stage === "first-check" ? fill(say.firstText, { link: data.courseUrl }) : stage === "second-check" ? fill(say.secondText, { link: data.courseUrl }) : null;
  const voice = data.voice ? [p.voiceGoOn(data.voice.goesOn, data.voice.answers), p.voiceHelps(data.voice.helps, data.voice.answers)] : [];
  // Only those who did both: the two averages alone compare different people.
  const change = figures?.change ? `${figures.change.mean > 0 ? "+" : ""}${number(figures.change.mean)}` : null;
  const report = p.reportText({ org: data.org, people, figure: change && figures?.change ? p.reportFigure(change, figures.change.n) : null, voice: voice.map((line) => `${line}.`), link: data.exampleUrl });
  const missing = MIN_FOR_AVERAGE - first;
  const now = stage === "invite" ? 0 : stage === "first-check" ? 1 : stage === "practise" ? 2 : 3;
  const steps = [
    { title: p.invite, detail: p.joined(people, data.seats), done: people > 0, now: now === 0 },
    ...(check
      ? [
          { title: p.first, detail: people > 0 ? p.of(first, people) : "", done: people > 0 && first >= people, now: now === 1 },
          { title: p.practise, detail: data.secondFrom ? p.until(date(data.secondFrom)) : p.weeks, done: now > 2, now: now === 2 },
          { title: p.result, detail: now === 3 ? p.of(second, people) : data.secondFrom ? p.from(date(data.secondFrom)) : "", done: stage === "result", now: now === 3 && stage !== "result" },
        ]
      : [{ title: p.practise, detail: p.weeks, done: stage === "result", now: stage === "practise" }]),
  ];
  return (
    <div data-lead-stage={stage} className="flex min-w-0 max-w-3xl flex-col gap-8">
      <div className="rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
        <p className="kicker m-0">{w.now}</p>
        <h2 className="m-0 mt-2 font-heading text-xl font-semibold leading-snug text-fg-primary">{title}</h2>
        <p className="m-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{body}</p>
        {message && <ShareMessage text={message} subject={w.message} words={{ share: p.share, copy: w.copy, copied: dict.play.copied, byMail: p.byMail }} />}
      </div>
      {check && people > 0 && (
        <div data-lead-figure={figures?.change ? "change" : figures?.before ? "start" : "wait"}>
          <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{figures?.change ? p.changeTitle : p.startTitle}</h2>
          {figures?.before ? (
            <p className="m-0 mt-2 flex max-w-measure flex-wrap items-baseline gap-x-3 text-base text-fg-secondary">
              <span className="font-heading text-4xl font-semibold tracking-display text-fg-primary">{change ?? number(figures.before.mean)}</span>
              <span className="min-w-0">{figures.change ? p.changeFigure(figures.change.n) : p.startFigure(figures.before.n)}</span>
            </p>
          ) : (
            missing > 0 && <p className="m-0 mt-2 max-w-measure text-base text-fg-secondary">{p.startWait(missing)}</p>
          )}
        </div>
      )}
      {data.voice && (
        <div data-lead-voice>
          <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{p.voiceTitle}</h2>
          <ul className="m-0 mt-2 list-none p-0 text-base text-fg-primary">
            {voice.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>
      )}
      {/* With the first change there is something to show upstairs: not held back by the one person still missing. */}
      {(stage === "result" || figures?.change) && (
        <div data-lead-report>
          <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{p.report}</h2>
          <ShareMessage quiet text={report} subject={p.reportSubject(data.org)} words={{ share: p.share, copy: w.copy, copied: dict.play.copied, byMail: p.byMail }} />
        </div>
      )}
      <div>
        <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{p.way}</h2>
        <ol className="m-0 mt-3 flex list-none flex-col p-0" data-lead-way>
          {steps.map((step, i) => (
            <li key={step.title} aria-current={step.now ? "step" : undefined} className="flex items-baseline gap-3 border-t border-border-subtle py-3">
              <span aria-hidden="true" className={`w-5 shrink-0 text-center font-semibold ${step.done ? "text-correct" : "text-fg-muted"}`}>{step.done ? "✓" : i + 1}</span>
              <span className={`min-w-0 flex-1 text-base ${step.now ? "font-semibold text-fg-primary" : "text-fg-secondary"}`}>{step.title}</span>
              <span className="text-right text-sm text-fg-muted">{step.detail}</span>
            </li>
          ))}
        </ol>
        {data.ends && <p className="m-0 mt-2 text-sm text-fg-muted" data-lead-ends>{fill(w.ends, { date: date(data.ends) })}</p>}
      </div>
      {children}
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
