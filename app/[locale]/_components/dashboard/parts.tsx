import { getDictionary } from "@/lib/i18n";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { askableLines } from "@/lib/domain/practice/situation-strength";
import { type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { suggested } from "@/lib/listening/suggested";
import { CourseMastery } from "../mastery/course-mastery";
import { CoachPanel } from "../profile/coach-panel";
import { CourseMap } from "../profile/course-map";
import { UsagePanel } from "../profile/usage-panel";
import { RowLink, RowList } from "../shared/rows";
import { ReviewPanel } from "../vocabulary/review-panel";
import { SavedWords } from "../vocabulary/saved-words";

/**
 * Two pieces of the personal page that are screens of their own on a phone
 * (`/me/habits`, `/me/words`): written once, drawn in both places.
 */

/** Where the learner stands in the course, how the weeks went, and one observation. */
export async function HabitsPart({ locale }: { locale: Locale }) {
  const data = await pageCourseData();
  const { domains: DOMAINS, display: DISPLAY } = data;
  const PRACTISABLE = data.pool.practisable;
  const dict = await pageDictionary(locale);
  const titles = getDictionary(locale).situations.scenes as Record<string, { title: string } | undefined>;
  const scenes = DOMAINS.flatMap((domain) => domain.scenes.map((scene) => ({ id: scene.id, title: titles[scene.id]?.title ?? scene.id })));
  const askableByScene = Object.fromEntries([...askableLines(data.bank.items)].map(([scene, lines]) => [scene, [...lines].sort((a, b) => a - b)]));
  return (
    <>
      <CourseMap
        scenes={scenes}
        askable={askableByScene}
        t={dict.profile.map}
        resume={dict.shell.resumeOpen}
        reading={{ texts: data.reading.shelf.map((text) => ({ id: text.id })), t: { map: dict.reading.map, mapOf: dict.reading.mapOf, mapStart: dict.reading.mapStart, home: dict.reading.home } }}
        locale={locale}
        overall={<CourseMastery t={dict.mastery} />}
      />
      {/* A second «Dein nächster Schritt» stood here (`NextStep`), from a
          different selector than the one at the top, and named a different
          situation: two next steps on one page. The top one is the step;
          the whole picture is one row away. */}
      <RowList className="max-w-measure">
        <RowLink href={href(locale, "progress")} title={dict.knowledge.practiceLink.title} body={dict.knowledge.practiceLink.body} />
      </RowList>
      <UsagePanel
        t={dict.profile.usage}
        locale={locale}
        scenes={scenes.filter((scene) => PRACTISABLE.scene.includes(scene.id))}
        firstSkill={DISPLAY.frontDoor}
        listening={{
          t: dict.listening.forYou,
          options: dict.profile.interests.options,
          channelsT: dict.channels,
          spokenT: dict.listening.spoken,
          candidates: suggested(data.pack).map(({ candidate, source }) => ({ ...candidate, name: source.name, publisher: source.publisher, url: source.url, spoken: source.spoken })),
        }}
      />
      <CoachPanel
        t={dict.profile.coach}
        usageT={dict.profile.usage}
        locale={locale}
        topics={Object.fromEntries(DISPLAY.grammar.map((topic) => [topic.id, (dict.grammar.topics as Record<string, { title: string } | undefined>)[topic.id]?.title ?? topic.id]))}
        scenes={Object.fromEntries(scenes.map((scene) => [scene.id, scene.title]))}
        skills={dict.progressBy.skills}
      />
    </>
  );
}

/** The learner's own words: the ones due are asked first, then the whole list. It works signed out; it all lives in this browser. */
export async function WordsPart({ locale }: { locale: Locale }) {
  const dict = await pageDictionary(locale);
  return (
    <section aria-labelledby="words-heading" id="words" className="scroll-mt-anchor">
      <h2 id="words-heading" className="subhead">
        {dict.saved.title}
      </h2>
      <p className="mb-5 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{dict.saved.lead}</p>
      <ReviewPanel t={dict.review} />
      <div className="mt-6">
        <SavedWords t={dict.saved} locale={locale} />
      </div>
    </section>
  );
}
