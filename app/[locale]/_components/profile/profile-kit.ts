import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { sceneLookup } from "@/lib/domain/warmup/run";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { glossLocales, sideLocales } from "@/lib/variety/packs/glosses";
import { SCENES } from "@/lib/situations/display";
import { DISPLAY } from "@/lib/variety/display";
import { WARMUP_ITEMS } from "../../warmup/items";
import { situationDomains } from "../situations/situation-domains";
import type { ProfileKit } from "./use-profile";

/**
 * What the profile's screens need, gathered on the server: the packs do not
 * travel to the browser, only the titles and the one small map the warm-up's
 * portrait is read with.
 */
export function profileKit(locale: Locale, session: { signedIn: boolean; canMail: boolean; accounts: boolean }): ProfileKit {
  const dict = getDictionary(locale);
  const sceneOf = sceneLookup(WARMUP_ITEMS);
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
    kinLanguages: DISPLAY.kinLanguages,
    glossLanguages: glossLocales(ACTIVE_COURSE.id),
    sideLanguages: sideLocales(ACTIVE_COURSE.id),
    domains: situationDomains(locale),
    sceneTitles: Object.fromEntries(SCENES.map((s) => [s.id, scenes[s.id as keyof typeof scenes]?.title ?? s.id])),
    sceneOfItem: Object.fromEntries(WARMUP_ITEMS.flatMap((item) => (sceneOf(item.id) ? [[item.id, sceneOf(item.id)!]] : []))),
    signedIn: session.signedIn,
    canMail: session.canMail,
    signUpHref: session.accounts && !session.signedIn ? href(locale, "sign-up") : null,
    micT: dict.chat,
    dialectAreas: DISPLAY.areas.map((a) => ({ id: a.id, endonym: a.endonym, town: a.town, lang: DISPLAY.tag })),
    readingHref: `${href(locale, "reading")}#for-you`,
    stammtischHref: href(locale, "stammtisch"),
  };
}
