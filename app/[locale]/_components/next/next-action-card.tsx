"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { runStore, sessionStore } from "@/lib/browser/practice-stores";
import { useBrowserStore } from "@/lib/browser/store";
import type { CourseId } from "@/lib/course/registry";
import { guidedPlan, type GuidedLesson } from "@/lib/domain/paths/guided-plan";
import type { LearningPath } from "@/lib/domain/paths/path";
import { resumableRun, resumableSitting } from "@/lib/domain/paths/resumable";
import { todayCount } from "@/lib/domain/practice/memory";
import { sessionSize } from "@/lib/domain/practice/mode";
import { effortOf, nextAction, type NextAction } from "@/lib/domain/progress/next-action";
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

type Scenes = Readonly<Record<string, { title: string; lines: readonly number[]; lesson: GuidedLesson & { de: string; en: string } }>>;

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
  scenes,
  t,
  talk,
}: {
  locale: Locale;
  course: CourseId;
  kit: KnowledgeKit;
  situations: Pick<SituationKit, "outlines" | "warmupScenes">;
  paths: readonly LearningPath[];
  scenes: Scenes;
  t: Dictionary["learning"]["next"];
  talk: { label: string };
}) {
  const knowledge = useKnowledge(kit, situations);
  const profile = useBrowserStore(profileStore);
  const saved = useBrowserStore(sessionStore);
  const run = useBrowserStore(runStore);
  const model = useModelView();
  const memory = useMemoryView();
  const stats = useStatsView();
  const [now] = useState(() => Date.now());
  const placement = usePlacement(profile, situations.warmupScenes, now);

  const action = useMemo<NextAction | null>(() => {
    if (!knowledge.ready) return null;
    const guided = guidedPlan({ paths, course, profile: profile ?? null, model, scenes, sitting: resumableSitting(saved, now), run: resumableRun(run, now), placement });
    return nextAction({ guided, plan: knowledge, due: todayCount(memory, new Date(now)) });
  }, [knowledge, paths, course, profile, model, scenes, saved, run, memory, now, placement]);

  if (!action) return <div className="min-h-56" aria-hidden="true" />;

  const language = locale === "de" ? "de" : "en";
  const sitting = sessionSize("mixed", profile?.sessionLength);
  const linesOf = (scene: string) => scenes[scene]?.lines.length ?? situations.outlines.find((o) => o.id === scene)?.askable.length ?? sitting;
  const aim = (scene: string) => scenes[scene]?.lesson?.[language];
  const sceneTitle = (scene: string) => scenes[scene]?.title ?? kit.names[`scene:${scene}`]?.title ?? scene;

  let title = "";
  let capability = "";
  let why = "";
  let questions = sitting;
  let button: React.ReactNode = null;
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
        <Link href={`${href(locale, "situations")}/${action.scene}`} prefetch={false} className={SCENE_ACTION}>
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
      button = (
        <SessionLink locale={locale} scope={{ kind: "all" }} className={SCENE_ACTION}>
          {t.go.round} <span aria-hidden="true">→</span>
        </SessionLink>
      );
      break;
  }
  const effort = effortOf(questions, stats);

  return (
    <section aria-labelledby="next-action" className="min-w-0" data-next-action={action.kind} data-next-scene={"scene" in action ? action.scene : undefined}>
      <h2 id="next-action" className="kicker mb-0">
        {t.title}
      </h2>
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
      <div className="mt-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {button}
        {/* Free conversation, one tap away whatever the step is. */}
        <Link href={`${href(locale, "chat")}?talk=1`} prefetch={false} data-next-talk className="inline-flex min-h-11 items-center text-base font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2">
          {talk.label} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
