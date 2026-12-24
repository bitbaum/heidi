import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { textIn } from "@/lib/i18n/hand-written";
import type { Guided } from "@/lib/variety/guided";
import type { SceneTalk } from "../_components/chat/scene-talk";

/** The role play `/chat?lesson=<scene>` opens, or null for a scene the course wrote none for. */
export function sceneTalk(guided: Guided, lesson: unknown, dict: Dictionary, locale: Locale): SceneTalk | null {
  const opening = guided.conversationPrompt(lesson, undefined, locale === "de" ? "de" : "en");
  if (typeof lesson !== "string" || !opening) return null;
  const play = guided.rolePlays[lesson];
  const words = dict.situations.scenes[lesson as keyof typeof dict.situations.scenes];
  if (!play || !words) return null;
  return { scene: lesson, title: words.title, task: textIn(play, locale), opening, words: { begin: dict.situationRun.flow.begin, practise: dict.phone.practise } };
}
