import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { OrgWords } from "@/lib/i18n/dictionaries/org-course";
import type { CoursePath, CourseScene } from "@/lib/domain/orgs/journey";
import { CourseStartLink } from "../course/course-row-link";
import { CTA } from "../shared/cta";

export type CourseCardData = {
  course: string;
  name: string;
  check: boolean;
  scenes: readonly CourseScene[];
  path: CoursePath;
  before: { score: number; total: number } | null;
  after: { score: number; total: number } | null;
};

/** Where each thing opens; null in the public example, whose buttons lead nowhere. */
export type CourseLinks = { check: string; scene: (id: string) => string; confirmation: string };

/**
 * One course of a seat, for the person learning: where they are, the one next
 * step as the only filled button, the four steps, and their situations.
 */
export function CourseCard({
  data,
  links,
  w,
  dict,
  date,
  titled,
}: {
  data: CourseCardData;
  links: CourseLinks | null;
  w: OrgWords["course"];
  dict: Dictionary;
  date: (iso: string) => string;
  /** The course's name above it: an organisation with several courses. */
  titled: boolean;
}) {
  const { path, scenes } = data;
  const t = dict.progressCheck;
  const { line, go } = courseNext(data, links, w, dict, date);
  const step = path.step;
  const titleOf = (id: string) => dict.situations.scenes[id as keyof typeof dict.situations.scenes]?.title ?? id;

  const steps = [
    ...(data.check ? [{ title: w.firstTitle, note: data.before ? w.done : "", done: Boolean(data.before), at: step === "first-check" }] : []),
    { title: fill(w.practiseTitle, { goal: String(path.goal) }), note: `${path.reached}/${path.goal}`, done: path.reached >= path.goal, at: step === "practise" },
    ...(data.check ? [{ title: w.secondTitle, note: data.after ? w.done : path.opensAt && step !== "second-check" ? fill(w.opens, { date: date(path.opensAt) }) : "", done: Boolean(data.after), at: step === "wait" || step === "second-check" }] : []),
    { title: w.confirmTitle, note: "", done: step === "done", at: false },
  ];
  const standing: Record<CourseScene["standing"], string> = { new: dict.team.new, met: dict.team.met, steady: dict.team.steady, sure: dict.team.sure };

  return (
    <section data-org-course={data.course} data-course-step={step} className="flex min-w-0 flex-col gap-8">
      <div className="rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
        {titled && <h2 className="kicker m-0 mb-2">{data.name}</h2>}
        <p className="m-0 max-w-measure text-lg font-medium leading-snug text-fg-primary">{line}</p>
        {step === "done" && data.before && data.after && (
          <p className="m-0 mt-2 text-base text-fg-secondary">{fill(t.after, { before: String(data.before.score), after: String(data.after.score), total: String(data.after.total) })}</p>
        )}
        {step === "done" && <p className="m-0 mt-2 max-w-measure text-base text-fg-secondary">{w.finishedBody}</p>}
        {go && (
          <div className="mt-5">
            <Go href={go.href} course={data.course} className={`${CTA} py-2`}>{go.label}</Go>
          </div>
        )}
      </div>

      <ol className="m-0 grid list-none grid-cols-safe gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4" data-course-steps>
        {steps.map((s, i) => (
          <li key={s.title} aria-current={s.at ? "step" : undefined} className={`flex min-w-0 items-start gap-3 border-t-2 pt-3 ${s.done || s.at ? "border-fg-primary" : "border-border-subtle"}`}>
            <span aria-hidden="true" className={`font-mono text-sm ${s.done || s.at ? "text-fg-primary" : "text-fg-muted"}`}>{s.done ? "✓" : i + 1}</span>
            <span className="min-w-0">
              <span className={`block text-base leading-snug ${s.at ? "font-semibold text-fg-primary" : "text-fg-primary"}`}>{s.title}</span>
              {s.note && <span className="block text-sm text-fg-muted">{s.note}</span>}
            </span>
          </li>
        ))}
      </ol>

      <div>
        <h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.scenes}</h3>
        <p className="m-0 mt-1 text-base text-fg-secondary">{w.scenesLead}</p>
        <ul className="m-0 mt-3 list-none divide-y divide-border-subtle border-y border-border-subtle p-0">
          {scenes.map((scene) => (
            <li key={scene.id} data-course-scene={scene.standing}>
              <Go href={links?.scene(scene.id)} course={data.course} className="flex min-h-14 items-center justify-between gap-4 py-2.5 text-fg-primary">
                <span className="min-w-0">
                  <span className="block wrap-anywhere text-base font-medium leading-snug">{titleOf(scene.id)}</span>
                  {scene.standing !== "new" && <span className="block text-sm text-fg-muted">{fill(w.held, { held: String(scene.held), total: String(scene.askable) })}</span>}
                </span>
                <span className="shrink-0 text-sm text-fg-secondary">
                  {(scene.standing === "steady" || scene.standing === "sure") && <span aria-hidden="true">✓ </span>}
                  {standing[scene.standing]}
                </span>
              </Go>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A link that makes the course the learner's first; in the example, the same shape that goes nowhere. */
function Go({ href, course, className, children }: { href: string | undefined; course: string; className: string; children: React.ReactNode }) {
  if (!href) return <span className={className}>{children}</span>;
  return (
    <CourseStartLink course={course} href={href} className={className}>
      {children}
    </CourseStartLink>
  );
}

/** The one next step of a course and the line that says where they are: here and on their home page. */
export function courseNext(data: CourseCardData, links: CourseLinks | null, w: OrgWords["course"], dict: Dictionary, date: (iso: string) => string) {
  const { path, scenes } = data;
  const titleOf = (id: string) => dict.situations.scenes[id as keyof typeof dict.situations.scenes]?.title ?? id;
  const next = scenes.find((scene) => scene.id === path.next);
  const t = dict.progressCheck;
  const step = path.step;
  const line =
    step === "done" ? w.finished : step === "wait" && path.opensAt ? fill(w.waiting, { date: date(path.opensAt) }) : step === "second-check" ? w.secondBody : step === "first-check" ? w.firstBody : fill(w.progress, { n: String(path.reached), goal: String(path.goal) });
  const go =
    step === "first-check" || step === "second-check"
      ? { label: step === "first-check" ? t.start : t.startAfter, href: links?.check }
      : step === "done"
        ? { label: w.confirmation, href: links?.confirmation }
        : next
          ? { label: fill(next.standing === "met" ? w.goOn : w.begin, { scene: titleOf(next.id) }), href: links?.scene(next.id) }
          : null;
  return { line, go };
}

/** The same step on the home page of somebody with a seat, in place of the general one: one filled button there too. */
export function CourseNext({ data, links, org, page, w, dict, date }: { data: CourseCardData; links: CourseLinks; org: string; page: string; w: OrgWords["course"]; dict: Dictionary; date: (iso: string) => string }) {
  const { line, go } = courseNext(data, links, w, dict, date);
  const { step, goal } = data.path;
  const title = step === "first-check" ? w.firstTitle : step === "second-check" ? w.secondTitle : fill(w.practiseTitle, { goal: String(goal) });
  return (
    <section data-home-course={data.path.step} className="rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
      <p className="kicker m-0">{w.eyebrow} · {org}</p>
      <h2 className="m-0 mt-2 max-w-measure font-heading text-xl font-semibold leading-snug text-fg-primary">{title}</h2>
      <p className="m-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{line}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        {go && <Go href={go.href} course={data.course} className={`${CTA} py-2`}>{go.label}</Go>}
        <a href={page} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{w.scenes}</a>
      </div>
    </section>
  );
}
