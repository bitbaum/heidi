import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import type { CourseData } from "@/lib/course/data";
import { courseDictionary } from "@/lib/course/words";
import { glossLocales, sideLocales } from "@/lib/variety/packs/glosses";
import { warmupLadder, warmupScenes } from "../../warmup/items";
import { situationDomains } from "../situations/situation-domains";
import type { ProfileKit } from "./use-profile";

/**
 * What the profile's screens need, gathered on the server for the request's
 * course (`pageCourseData`): the packs do not travel to the browser, only the
 * titles and the one small map the warm-up's portrait is read with.
 */
export function profileKit(locale: Locale, session: { signedIn: boolean; canMail: boolean; accounts: boolean }, course: CourseData): ProfileKit {
  const dict = courseDictionary(locale, course.course, course.situations);
  const { display } = course;
  const scenes = dict.situations.scenes;
  return {
    locale,
    t: dict.profile,
    placementT: dict.placement,
    meaningT: dict.meaning,
    streakT: dict.streak,
    situationsT: dict.mySituations,
    freshT: dict.practice.fresh,
    levels: dict.progressBy.levels,
    knownT: dict.vocabulary.known,
    kinLanguages: display.kinLanguages,
    glossLanguages: glossLocales(course.course.id),
    sideLanguages: sideLocales(course.course.id),
    domains: situationDomains(dict.situations, course),
    sceneTitles: Object.fromEntries(course.scenes.map((s) => [s.id, scenes[s.id as keyof typeof scenes]?.title ?? s.id])),
    sceneOfItem: warmupScenes(course),
    warmupLadder: warmupLadder(course),
    signedIn: session.signedIn,
    canMail: session.canMail,
    signUpHref: session.accounts && !session.signedIn ? href(locale, "sign-up") : null,
    micT: dict.chat,
    dialectAreas: display.areas.map((a) => ({ id: a.id, endonym: a.endonym, town: a.town, lang: display.tag })),
    readingHref: `${href(locale, "reading")}#for-you`,
    stammtischHref: href(locale, "stammtisch"),
  };
}
