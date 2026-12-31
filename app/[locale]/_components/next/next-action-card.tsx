"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { runStore, sessionStore } from "@/lib/browser/practice-stores";
import { useBrowserStore } from "@/lib/browser/store";
import { hasChosen, initialChoice, readChoice, rememberCourse } from "@/lib/course/choice";
import { unwrittenIn } from "@/lib/course/read-in";
import { courseById, type CourseId } from "@/lib/course/registry";
import { createCourseStore } from "@/lib/browser/course-store";
import { decodeStats } from "@/lib/domain/practice/stats";
import { guidedPlan, type GuidedLesson } from "@/lib/domain/paths/guided-plan";
import type { LearningPath } from "@/lib/domain/paths/path";
import { resumableRun, resumableSitting } from "@/lib/domain/paths/resumable";
import { todayCount } from "@/lib/domain/practice/memory";
import { sessionSize } from "@/lib/domain/practice/mode";
import { effortOf, lastAnswered, nextAcrossCourses, nextAction, type CourseNext } from "@/lib/domain/progress/next-action";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import { ActionLink, actionLabel } from "../knowledge/drill-link";
import type { KnowledgeKit } from "../knowledge/knowledge-kit";
import { describeStep } from "../knowledge/next-step";
import { useKnowledge } from "../knowledge/use-knowledge";
import { profileStore } from "../profile/profile-store";
import { usePlacement } from "../profile/use-placement";
import { SessionLink } from "../session/links";
import { SCENE_ACTION } from "../shared/scene";
import type { SituationKit } from "../situations/situation-kit";
import { useMemoryView, useModelView, useStatsView } from "../sync/sync-stores";
import { startWhy } from "../practice/start-why";
import { countdown } from "@/lib/domain/profile/goal";
import { plural } from "@/lib/i18n/plural";
import { textIn, type Texts } from "@/lib/i18n/hand-written";
import { useLean } from "../practice/use-lean";
import type { LeanTable } from "@/lib/domain/practice/lean";
import { lessonPage, withMadeLessons } from "@/lib/domain/made/path";

type Scenes = Readonly<Record<string, { title: string; lines: readonly number[]; lesson: GuidedLesson & Texts }>>;

/**
 * The one next action, as a card: what it helps you do, about how long, and
 * why this one; one filled button, and free conversation one tap beside it.
 * The rules are `lib/domain/progress/next-action.ts`; Home and Practice both
 * render this from `NextActionSection`, so they name the same step.
 */
export function NextActionCard({
  locale,
  course,
  kit,
  situations,
  paths,
  scenes: ofCourse,
  t,
  whyT,
  lean: leanTable,
  multi,
}: {
  locale: Locale;
  course: CourseId;
  /**
   * Present only with `HEIDI_MULTI_COURSE` on (A06): the courses a learner
   * may be in, named in this page's language. Absent, the card is as it was.
   */
  multi?: { courses: readonly { id: CourseId; name: string }[] };
  kit: KnowledgeKit;
  situations: Pick<SituationKit, "outlines" | "warmupScenes" | "warmupLadder">;
  paths: readonly LearningPath[];
  scenes: Scenes;
  t: Dictionary["learning"]["next"];
  /** «Why this round» (`practice.why`), for the steps that start a round. */
  whyT: Dictionary["practice"]["roundWhy"];
  /** What a free round leans toward in this course (`course/lean.ts`). */
  lean?: LeanTable;
}) {
  const knowledge = useKnowledge(kit, situations);
  const profile = useBrowserStore(profileStore);
  const saved = useBrowserStore(sessionStore);
  const run = useBrowserStore(runStore);
  const model = useModelView();
  const memory = useMemoryView();
  const stats = useStatsView();
  const [now] = useState(() => Date.now());
  const scenes = useMemo(() => withMadeLessons(ofCourse, profile?.made), [ofCourse, profile?.made]) as Scenes;
  const placement = usePlacement(profile, situations.warmupScenes, situations.warmupLadder, now);
  const lean = useLean(leanTable);

  const picked = useMemo<CourseNext | null>(() => {
    if (!knowledge.ready) return null;
    const guided = guidedPlan({ paths, course, profile: profile ?? null, model, scenes, sitting: resumableSitting(saved, now), run: resumableRun(run, now), placement });
    const here = nextAction({ guided, plan: knowledge, due: todayCount(memory, new Date(now)) });
    if (!multi) return { kind: "here", course: null, action: here };
    // A06: one candidate per active course, from the one practised least recently, labelled with its course.
    // Nobody chose a course on this device (a team's link, a cleared storage): the page's course is the learner's,
    // not the site's first one. Until 2026-12-24 this sent a High German learner «back» to Zurich German.
    const choice = hasChosen(window.localStorage) ? readChoice(window.localStorage) : initialChoice(course);
    const lastPractised = Object.fromEntries(
      multi.courses.map(({ id }) => {
        const of = courseById(id);
        return [id, of ? lastAnswered(createCourseStore("stats", decodeStats, of).read()) : undefined];
      }),
    );
    return nextAcrossCourses({ multi: true, choice, here: course, action: here, lastPractised });
  }, [knowledge, paths, course, profile, model, scenes, saved, run, memory, now, placement, multi]);

  if (!picked) return <div className="min-h-56" aria-hidden="true" />;
  const courseName = (id: CourseId | null) => (id ? (multi?.courses.find((c) => c.id === id)?.name ?? id) : null);

  if (picked.kind === "course") {
    const name = courseName(picked.course)!;
    return (
      <section aria-labelledby="next-action" className="min-w-0" data-next-action="course" data-next-course={picked.course}>
        <h2 id="next-action" className="mb-0 text-sm font-medium text-fg-secondary">
          {t.title}
        </h2>
        <p className="mb-0 mt-2 text-sm text-fg-secondary" data-next-course-label>
          {fill(t.inCourse, { course: name })}
        </p>
        <p className="headline mt-2 text-title">{name}</p>
        <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-primary" data-next-can>
          {fill(t.can.course, { course: name })}
        </p>
        <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary" data-next-why>
          {t.why.course}
        </p>
        <div className="mt-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Switching is the cookie the server reads (`resolveCourse`), then that course's own progress. */}
          <Link
            href={href(locale, "progress")}
            prefetch={false}
            onClick={() => rememberCourse(picked.course)}
            className={SCENE_ACTION}
          >
            {t.go.course} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    );
  }
  const action = picked.action;
  const labelled = courseName(picked.course);

  const sitting = sessionSize("mixed", profile?.sessionLength);
  const linesOf = (scene: string) => scenes[scene]?.lines.length ?? situations.outlines.find((o) => o.id === scene)?.askable.length ?? sitting;
  // The lesson's goal in the reader's language where the course wrote one (`textIn`).
  const aim = (scene: string) => {
    const lesson = scenes[scene]?.lesson;
    // A step of this page's course (another course's is the card above): `picked.course` is null with one course.
    return lesson ? textIn(lesson, locale, unwrittenIn(course, locale)).text : undefined;
  };
  const sceneTitle = (scene: string) => scenes[scene]?.title ?? kit.names[`scene:${scene}`]?.title ?? scene;

  let title = "";
  let capability = "";
  let why = "";
  let questions = sitting;
  let button: React.ReactNode = null;
  /** For a step that starts a round on everything: what it will hold and why (`why.ts`). */
  let round: string | null = null;
  switch (action.kind) {
    case "resume-run":
    case "resume-sitting": {
      title = sceneTitle(action.scene);
      capability = aim(action.scene) ?? fill(t.can.scene, { title });
      why = t.why.resume;
      questions = action.kind === "resume-sitting" && saved ? Math.max(1, saved.ids.length - saved.at) : linesOf(action.scene);
      button =
        action.kind === "resume-run" ? (
          <Link href={`${href(locale, "situations")}/${action.scene}/run`} prefetch={false} className={SCENE_ACTION}>
            {t.go.resume} <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <SessionLink locale={locale} scope={{ kind: "scene", id: action.scene }} className={SCENE_ACTION}>
            {t.go.resume} <span aria-hidden="true">→</span>
          </SessionLink>
        );
      break;
    }
    case "lesson": {
      title = sceneTitle(action.scene);
      capability = aim(action.scene) ?? fill(t.can.scene, { title });
      why = action.reason === "focus" ? (action.focus === "understand" ? t.why.understand : t.why.respond) : t.why.path;
      questions = linesOf(action.scene);
      button = (
        // The path's next lesson opens as a lesson: warm-up, reading, practice, test (`lessons/lesson.ts`).
        <Link href={href(locale, lessonPage(action.scene))} prefetch={false} className={SCENE_ACTION} data-next-lesson>
          {t.go.start} <span aria-hidden="true">→</span>
        </Link>
      );
      break;
    }
    case "step": {
      const d = describeStep(kit, action.step);
      const w = action.step.why;
      title = d.title;
      why = d.why + (d.words ? ` ${d.words}` : "");
      capability =
        w.kind === "shaky" || w.kind === "situation"
          ? (aim(w.ref) ?? fill(t.can.scene, { title: d.title }))
          : w.kind === "topic"
            ? fill(t.can.topic, { title: d.title })
            : t.can.words;
      questions = action.step.action.kind === "run" ? linesOf(action.step.action.scene) : sitting;
      button = (
        <ActionLink locale={locale} action={action.step.action} className={SCENE_ACTION}>
          {actionLabel(kit.t, action.step.action)} <span aria-hidden="true">→</span>
        </ActionLink>
      );
      break;
    }
    case "review":
      title = t.reviewTitle;
      capability = t.can.review;
      why = fill(t.why.review, { n: String(action.due) });
      questions = Math.min(action.due, sitting);
      round = startWhy(whyT, locale, { kind: "all" }, null, lean);
      button = (
        <SessionLink locale={locale} scope={{ kind: "all" }} className={SCENE_ACTION}>
          {t.go.review} <span aria-hidden="true">→</span>
        </SessionLink>
      );
      break;
    case "round":
      title = t.roundTitle;
      capability = t.can.round;
      why = t.why.round;
      questions = sitting;
      round = startWhy(whyT, locale, { kind: "all" }, null, lean);
      button = (
        <SessionLink locale={locale} scope={{ kind: "all" }} className={SCENE_ACTION}>
          {t.go.round} <span aria-hidden="true">→</span>
        </SessionLink>
      );
      break;
  }
  const effort = effortOf(questions, stats);
  // «6 weeks to your goal» (`profile/goal.ts`): only a goal still ahead.
  const left = countdown(profile?.goal, new Date(now));
  const when = left ? (left.n === 0 ? t.goal.today : plural(left.unit === "weeks" ? t.goal.weeks : t.goal.days, left.n, locale)) : null;
  const goalLine = when ? (profile?.goal?.label ? fill(t.goal.line, { when, label: profile.goal.label }) : fill(t.goal.bare, { when })) : null;

  return (
    <section aria-labelledby="next-action" className="min-w-0" data-next-action={action.kind} data-next-course={picked.course ?? undefined} data-next-scene={"scene" in action ? action.scene : undefined}>
      <h2 id="next-action" className="mb-0 text-sm font-medium text-fg-secondary">
        {t.title}
      </h2>
      {labelled && (
        <p className="mb-0 mt-2 text-sm text-fg-secondary" data-next-course-label>
          {fill(t.inCourse, { course: labelled })}
        </p>
      )}
      <p className="headline mt-2 text-title">{title}</p>
      <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-primary" data-next-can>
        {capability}
      </p>
      <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary" data-next-effort>
        {effort.minutes !== null ? fill(t.effort, { n: String(effort.minutes), q: String(effort.questions) }) : fill(t.effortQuestions, { q: String(effort.questions) })}
      </p>
      <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary" data-next-why>
        {why}
      </p>
      {goalLine && (
        <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary" data-next-goal>
          {goalLine}
        </p>
      )}
      {round && (
        <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary" data-round-why>
          {round}
        </p>
      )}
      <div className="mt-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {button}
        {/* No «Talk with Heidi» link here: «Frag Heidi» is in the bar at the
            foot of every screen, and the link beside the one button made two
            actions where there should be one (owner, 2026-12-16). */}
      </div>
    </section>
  );
}
