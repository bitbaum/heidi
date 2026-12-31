import { LIMITS, type Channel, type Post } from "@bitbaum/adminkit/growth";
import { POST_WORDS, type PostKind, type PostLocale } from "./post-words.ts";
import { INDUSTRY_OFFERS } from "./industry-offers/index.ts";
import { SECTORS } from "./sectors.ts";
import { ASSISTANT_NAME, SITE_URL } from "./site.ts";
import { courseName } from "../course/choice.ts";
import { courseData } from "../course/data.ts";
import { courseUrl } from "../course/link.ts";
import { COURSES, offered, type Course } from "../course/registry.ts";
import { loadGlosses } from "../variety/packs/glosses/index.ts";
import { tracked } from "../domain/growth/links.ts";
import { EXAMS } from "../exams/exams.ts";
import { EDITION } from "../exams/recognition.ts";
import { QUESTIONS } from "../exams/citizenship/questions.ts";
import { countsLine, examWords, levelRange } from "../exams/view.ts";
import { fill } from "../i18n/fill.ts";
import { MOMENTS } from "../situations/moments/index.ts";

/**
 * WHAT CAN BE POSTED, made from the content: a new conversation, industry,
 * exam or course has its posts the day it is there. Four kinds, each in the
 * language of whoever reads it. Nothing is claimed that the page behind the
 * link does not show, and nothing is posted by a machine: the owner copies,
 * posts and marks it (`/manage/growth/posts`).
 */
/** The lines and texts are our own; there is no outside fact to check. */
const OWN_LINES = ASSISTANT_NAME;
const nameOf = (id: string, locale: PostLocale) => SECTORS.find((s) => s.id === id)!.name[locale];
const url = (locale: string, path: string) => `${SITE_URL}/${locale}/${path}`;
const link = (to: string, channel: Channel, campaign: string, content: string) => tracked(to, { source: channel, medium: "social", campaign, content });
const fits = (post: Post): boolean => post.body.replace(/https?:\/\/\S+/g, post.channel === "x" ? "x".repeat(23) : "$&").length <= LIMITS[post.channel];

/** To employers: the scene their people know, what it costs, and the page with the situations. */
function employerPosts(locale: PostLocale): Post[] {
  const t = POST_WORDS[locale];
  return INDUSTRY_OFFERS.map((offer) => {
    const to = link(url(locale, `organisations/${offer.id}`), "linkedin", "industries", `${offer.id}-${locale}`);
    const body = [offer.moment[locale], "", offer.stake[locale], "", offer.offer[locale], "", `${fill(t.employers, { industry: nameOf(offer.id, locale) })}: ${to}`].join("\n");
    return { id: `industry:${offer.id}:${locale}:linkedin`, channel: "linkedin" as const, language: locale, audience: "employers", body, link: to, source: OWN_LINES };
  }).filter(fits);
}

/** To learners: four lines somebody hears in one conversation, each with its meaning. */
async function conversationPosts(locale: PostLocale, course: Course): Promise<Post[]> {
  const t = POST_WORDS[locale];
  const data = courseData(course.id);
  const glosses = course.bridge === locale ? null : (await loadGlosses(course.id, locale))?.phrases;
  // A course without meanings in this language has no post in it: the post would explain one foreign language in another.
  if (course.bridge !== locale && !glosses) return [];
  const scenes = new Map(data.situations.flatMap((pack) => pack.situations).map((scene) => [scene.id, scene]));
  return MOMENTS.flatMap((moment) => {
    const scene = scenes.get(moment.id);
    const heard = (scene?.phrases ?? [])
      .filter((phrase) => phrase.direction === "hear")
      .map((phrase) => ({ target: phrase.target, means: course.bridge === locale ? phrase.bridge : glosses![phrase.bridge] }))
      .filter((line) => line.means)
      .slice(0, 4);
    if (heard.length < 3) return [];
    const to = link(courseUrl(url(locale, `situations/${moment.id}`), course.id), "linkedin", "conversations", `${course.id}-${moment.id}-${locale}`);
    const words = moment.words[locale];
    const body = [`${words.title}. ${fill(t.hear, { language: courseName(course, locale) })}`, "", ...heard.map((line) => `«${line.target}»\n→ ${line.means}`), "", `${t.practise}: ${to}`].join("\n");
    return [{ id: `talk:${course.id}:${moment.id}:${locale}:linkedin`, channel: "linkedin" as const, language: locale, audience: "learners", body, link: to, source: OWN_LINES }].filter(fits);
  });
}

/** Whether an exam counts for a permit and the passport: the question everybody has, answered with its source. */
function examPosts(locale: PostLocale): Post[] {
  const t = POST_WORDS[locale];
  const words = examWords(locale);
  return EXAMS.flatMap((exam) =>
    (["linkedin", "x"] as const).map((channel) => {
      const to = link(url(locale, `exams/${exam.id}`), channel, "exams", `${exam.id}-${locale}`);
      const body = [`${exam.name} ${levelRange(exam.levels)} (${exam.provider}): ${countsLine(exam, words).text}.`, "", `${t.exam}: ${to}`].join("\n");
      return { id: `exam:${exam.id}:${locale}:${channel}`, channel, language: locale, audience: "learners", body, link: to, source: EDITION.url };
    }),
  ).filter(fits);
}

/** One question about Switzerland a post, with the four answers and not the right one: that is behind the link. */
function citizenshipPosts(locale: PostLocale): Post[] {
  const t = POST_WORDS[locale];
  return QUESTIONS.flatMap((q, at) =>
    (["x", "linkedin"] as const).map((channel) => {
      const to = link(url(locale, "exams/citizenship"), channel, "citizenship", `${q.id}-${locale}`);
      const answers = [q.right, ...q.wrong].map((a) => a[locale]);
      // Where the right one stands follows from the question's place, so the same post is the same text every time.
      const turned = [...answers.slice(at % 4), ...answers.slice(0, at % 4)];
      const body = [q.ask[locale], "", ...turned.map((a, n) => `${"ABCD"[n]}) ${a}`), "", `${fill(t.citizenship, { n: String(QUESTIONS.length - 1) })}: ${to}`].join("\n");
      return { id: `citizen:${q.id}:${locale}:${channel}`, channel, language: locale, audience: "learners", body, link: to, source: q.source.url };
    }),
  ).filter(fits);
}

/** A path from somebody's own work: one post per course they may need it in. */
async function workPosts(locale: PostLocale): Promise<Post[]> {
  const t = POST_WORDS[locale];
  // Only courses explained in this language: the post would offer Italian to somebody reading Italian otherwise.
  const explained = await Promise.all(COURSES.filter(offered).map(async (course) => (course.bridge === locale || (await loadGlosses(course.id, locale)) ? [course] : [])));
  return explained.flat().flatMap((course) =>
    (["linkedin", "x"] as const).map((channel) => {
      const to = link(courseUrl(url(locale, "practice/path"), course.id), channel, "own-work", `${course.id}-${locale}`);
      return { id: `work:${course.id}:${locale}:${channel}`, channel, language: locale, audience: "learners", body: `${fill(t.work, { language: courseName(course, locale) })}: ${to}`, link: to, source: OWN_LINES };
    }),
  ).filter(fits);
}

/** The posts of one kind in one language. */
export async function postsOf(kind: PostKind, locale: PostLocale): Promise<Post[]> {
  if (kind === "work") return workPosts(locale);
  if (kind === "employers") return employerPosts(locale);
  if (kind === "exams") return examPosts(locale);
  if (kind === "citizenship") return citizenshipPosts(locale);
  return (await Promise.all(COURSES.filter(offered).map((course) => conversationPosts(locale, course)))).flat();
}

/** One post by its id, for the log (`posted`); null for an id nothing here makes. */
export async function postById(id: string): Promise<Post | null> {
  const [prefix, ...rest] = id.split(":");
  const kind = ({ work: "work", industry: "employers", talk: "conversations", exam: "exams", citizen: "citizenship" } as const)[prefix as "industry"];
  const locale = rest.at(-2);
  if (!kind || !locale || !(locale in POST_WORDS)) return null;
  return (await postsOf(kind, locale as PostLocale)).find((post) => post.id === id) ?? null;
}
