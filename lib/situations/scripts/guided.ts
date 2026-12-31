import { courseById, type CourseId } from "../../course/registry.ts";
import type { LearningPath } from "../../domain/paths/path.ts";
import type { Guided } from "../../variety/guided.ts";
import { MOMENT_PATHS, momentById } from "../moments/index.ts";

/** A path is worth its name from this many lessons. */
const ENOUGH = 3;

/** What a course's guided part is with the shared moments it has lines for: their goals, role plays and paths after its own. */
export function withMoments(own: Guided, course: CourseId, scenes: ReadonlySet<string>): Guided {
  const moments = [...scenes].flatMap((id) => momentById(id) ?? []);
  if (moments.length === 0) return own;
  const paths = MOMENT_PATHS.flatMap((path): LearningPath[] => {
    const lessons = path.lessons.filter((id) => scenes.has(id));
    return lessons.length >= ENOUGH && (!path.needs || scenes.has(path.needs)) ? [{ id: path.id, course, title: path.title, reasons: path.reasons, ...(path.roles ? { roles: path.roles } : {}), ...(path.goals ? { goals: path.goals } : {}), lessons }] : [];
  });
  const checkpoints = Object.fromEntries(MOMENT_PATHS.filter((p) => paths.some((made) => made.id === p.id)).map((p) => [p.id, p.checkpoint]));
  const rolePlays = Object.fromEntries(moments.map((m) => [m.id, m.rolePlay]));
  return {
    ...own,
    paths: [...own.paths, ...paths],
    lessons: { ...Object.fromEntries(moments.map((m) => [m.id, { ...m.goal, focus: m.focus, ...(m.after && scenes.has(m.after) ? { after: m.after } : {}) }])), ...own.lessons },
    rolePlays: { ...rolePlays, ...own.rolePlays },
    checkpoints: { ...checkpoints, ...own.checkpoints },
    conversationPrompt: (lesson, checkpoint, language) => {
      const written = own.conversationPrompt(lesson, checkpoint, language);
      if (written) return written;
      const say = courseById(course)?.names[language]?.in ?? courseById(course)?.names.en.in;
      if (typeof checkpoint === "string" && Object.hasOwn(checkpoints, checkpoint)) {
        const task = checkpoints[checkpoint]![language];
        return language === "de"
          ? `Spiele ${say} die andere Rolle in dieser Situation: ${task} Beginne mit deinem ersten Satz und warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
          : `Play the other role ${say} in this situation: ${task} Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
      }
      if (typeof lesson !== "string" || !Object.hasOwn(rolePlays, lesson)) return undefined;
      const task = rolePlays[lesson]![language];
      return language === "de"
        ? `Lass uns dieses Rollenspiel ${say} üben. Übernimm die andere Rolle, sprich so, dass ich dir folgen kann, und warte nach jedem kurzen Beitrag auf meine Antwort. ${task}`
        : `Let's practise this role-play ${say}. Take the other role, speak so that I can follow, and wait for my reply after each short turn. ${task}`;
    },
  };
}
