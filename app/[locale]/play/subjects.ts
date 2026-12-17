import type { Dictionary } from "@/lib/i18n";
import { subjectChoices, type PlayCourse } from "@/lib/domain/play/subject";

/** One thing a round or a challenge can be about, named for the reader. */
export type SubjectOption = { key: string; label: string; group: "all" | "topic" | "area" | "scene" };

/**
 * What a subject is called: the SAME names the situations pages print (the
 * domain's title, the scene's title), never a second set written for here.
 */
export function subjectLabel(dict: Dictionary, key: string): string {
  const [kind, id] = key.split(":", 2);
  if (kind === "area") return dict.situations.domains[id as keyof typeof dict.situations.domains]?.title ?? id ?? key;
  if (kind === "scene") return dict.situations.scenes[id as keyof typeof dict.situations.scenes]?.title ?? id ?? key;
  // A topic is an interest: named as the profile names it, where it was chosen.
  if (kind === "topic") return dict.profile.interests.options[id as keyof typeof dict.profile.interests.options] ?? id ?? key;
  return dict.play.everything;
}

/**
 * Everything, then each topic (I05), each area, each situation of the
 * request's course, with enough questions for `size`. Server-side: it reads
 * the packs. `dict` is the same course's (`pageDictionary`), so a scene is
 * named by the title it has in that course.
 */
export function subjectOptions(dict: Dictionary, size: number, data: PlayCourse): SubjectOption[] {
  const { areas, scenes, topics } = subjectChoices(size, data);
  return [
    { key: "all", label: dict.play.everything, group: "all" },
    ...topics.map((id): SubjectOption => ({ key: `topic:${id}`, label: subjectLabel(dict, `topic:${id}`), group: "topic" })),
    ...areas.map((id): SubjectOption => ({ key: `area:${id}`, label: subjectLabel(dict, `area:${id}`), group: "area" })),
    ...scenes.map(({ id }): SubjectOption => ({ key: `scene:${id}`, label: subjectLabel(dict, `scene:${id}`), group: "scene" })),
  ];
}
