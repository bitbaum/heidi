/**
 * The data room, as data.
 *
 * WHY THIS FILE IS IN A PUBLIC REPOSITORY, AND WHAT THAT MEANS. `bitbaum/heidi`
 * is MIT and public. Everything here is world-readable whether or not the page
 * asks for a password, so nothing goes in that would harm anyone if read by a
 * stranger: no financials, no cap table, no personal circumstances, no names of
 * people who have not agreed to be named. The password keeps the page from
 * being stumbled upon and indexed. It is not a secret store, and treating it as
 * one would be the most expensive mistake available here.
 *
 * WHY IT IS IN ENGLISH ONLY. The rest of the site is seven languages because
 * its readers are learners in Switzerland. This is one document for one kind of
 * conversation, and a pitch translated seven ways by a machine is seven
 * documents nobody has checked. The chrome around it stays localised.
 *
 * THE RULE THAT SHAPES EVERY LINE, revised 2026-09-25. Nothing is claimed that
 * is not true today and checkable by the reader, and nothing is inflated — a
 * founder caught inflating one number has told an investor what the others
 * are worth. Within that, the page leads with what EXISTS and where it is
 * GOING. It used to lead with absences ("customers: none", "what is wrong
 * with it", "what money would buy"); George's direction is that this is a
 * company building something, and it reads as one. Omitting a figure is not
 * claiming it — revenue, users and capital simply are not metrics here yet.
 */

/** A figure a reader can verify themselves, and where. */
import { SITUATIONS } from "../situations/active.ts";
import { SCENES as DISPLAY_SCENES } from "../situations/display.ts";
import { explainedIn } from "../course/explained.ts";
import { COURSES } from "../course/registry.ts";
import { EXAMS } from "../exams/exams.ts";
import { QUESTIONS } from "../exams/citizenship/questions.ts";
import { INDUSTRY_IDS } from "../situations/industries/names.ts";
import { INDUSTRY_OFFERS } from "./industry-offers/index.ts";
import { INVENTORY } from "../domain/inventory/current.ts";
import { SUBSCRIPTION_PRICE_DEFAULTS as PRICES } from "./payments.ts";
import { SITE_HOST, SOURCE_URL } from "./site.ts";

export type Metric = {
  label: string;
  value: string;
  /** How to check it. A metric without this is an assertion. */
  verify: string;
};

/**
 * WHEN THESE WERE COUNTED — and it belongs on the page, not in this comment.
 *
 * It used to live only here. So a reader saw "65 merged pull requests" with
 * nothing saying when, and five days later the true figure was 92. An undated
 * number on a page whose entire argument is "every claim has a URL" is the
 * worst kind of wrong: quietly stale, in a document asking to be trusted
 * specifically about numbers.
 *
 * Dated, a stale figure is merely old. Undated, it is false.
 */
export const METRICS_READ_ON = "23 December 2026";

export const ADVERTISED_TEST_FILES = 614;

/**
 * The two figures nothing in the build can count: merged changes live on the
 * forge, and the number of tests is known only by running them. They are a
 * dated record, read on `METRICS_READ_ON`, typed ONCE here and said with that
 * day wherever they appear. Both are in the claims list (`claims.json`,
 * `numbers`) with that day, and `check:claims` turns red when the reading is
 * older than `METRICS_MAX_AGE_DAYS`, so an old figure is re-read or removed
 * rather than left standing. Change a figure, the day or the age here and in
 * the list in the same commit: `claims.test.ts` holds the two equal.
 */
export const MERGED_CHANGES_READ = 500;
export const TESTS_READ_AT_LEAST = 4500;
/**
 * 60 days. Between two readings a month apart both figures roughly doubled
 * (387 to 500 merged changes, 2,462 to over 4,500 tests), so after two months
 * the page would understate the project by more than half: still not false,
 * but no longer a description of it.
 */
export const METRICS_MAX_AGE_DAYS = 60;

/** Counted from the packs the pages render, so these cannot drift from the product. */
const SCENES = SITUATIONS.flatMap((pack) => pack.situations);
const LINES = SCENES.reduce((sum, scene) => sum + scene.phrases.length, 0);
const OPEN = COURSES.filter((course) => course.status !== "building");
const CARE = SITUATIONS.find((pack) => pack.id === "care")?.situations ?? [];
const CARE_LINES = CARE.reduce((sum, scene) => sum + scene.phrases.length, 0);
/** Lines a native speaker has read, as the pack's provenance says — the figure the scene pages print. */
const REVIEWED = DISPLAY_SCENES.reduce((sum, scene) => sum + scene.review.reviewed, 0);

/** Where the source can be read without an account: the forge's public mirror. */
const SOURCE = SOURCE_URL.replace("https://", "");

const priceLine = (d: { month: string; year: string }) => `CHF ${d.month} a month or CHF ${d.year} a year`;

export const METRICS: readonly Metric[] = [
  { label: "Live at", value: SITE_HOST, verify: "Open it." },
  { label: "Built since", value: "10 September 2026", verify: "git log" },
  { label: `Merged changes, counted ${METRICS_READ_ON}`, value: String(MERGED_CHANGES_READ), verify: SOURCE },
  { label: `Automated tests, counted ${METRICS_READ_ON}`, value: `Over ${TESTS_READ_AT_LEAST.toLocaleString("en-US")} across ${ADVERTISED_TEST_FILES} files`, verify: "pnpm verify" },
  { label: "Chat benchmark, live, 29 Nov 2026", value: "8 of 8 answered, median 0.7 s", verify: "/models" },
  { label: "Zurich lines passing the rule check: a sample of five lines, 29 Nov 2026", value: "5 of 5 with Heidi; 3 of 5 for the same models without it", verify: "/models" },
  { label: "Model cost today", value: "CHF 0: free models only", verify: "/models" },
  { label: "Courses open", value: String(OPEN.length), verify: "/languages" },
  { label: "Situations, with per-situation mastery", value: String(SCENES.length), verify: "/situations" },
  { label: "Lines in the situations", value: `${LINES}, of which ${CARE_LINES} in ${CARE.length} care scenes`, verify: "/situations" },
  { label: "Lines read by a native speaker", value: `${REVIEWED} of ${LINES}`, verify: "/situations/review" },
  { label: "Practice questions", value: String(INVENTORY.questions), verify: "/practice" },
  { label: "Vocabulary entries", value: String(INVENTORY.vocabulary.words), verify: "/vocabulary" },
  { label: "Interface languages", value: "7", verify: "The language switcher." },
  { label: "Paying users", value: "None yet: prices are set, sales are not switched on", verify: "/plans" },
];

export type Section = {
  id: string;
  /** The short name over the headline, and the section's title in the room on OrangeCat. */
  title: string;
  /** What this page of the presentation says, in one sentence. */
  headline: string;
  body: readonly string[];
  /** Short facts set side by side under the text. */
  points?: readonly { title: string; text: string }[];
  /** Large figures. */
  figures?: readonly { value: string; label: string }[];
  /** Pages on this site that demonstrate the claim rather than describe it. */
  links?: readonly { label: string; href: string }[];
};

/**
 * One page of the presentation each (`app/[locale]/investors/presentation.tsx`),
 * in the order it is told. Short on purpose: somebody reads it on a phone,
 * from a link in a message.
 */
export const SECTIONS: readonly Section[] = [
  {
    id: "problem",
    title: "The problem",
    headline: "The Swiss switch to Standard German or English the moment they notice you struggling.",
    body: [
      "An adult moves to Zurich with good German and cannot follow a lunch table. What would fix that is hearing the language, and the people around them take it away exactly when they see it is needed.",
      "The learner also cannot check what they are sold. Hand them Bernese forms or Standard German as Zurich German and they will never find out. Language models do exactly that, which is why Heidi checks every line it shows.",
    ],
  },
  {
    id: "product",
    title: "The product, live today",
    headline: "Paste the message you got. Understand it. Answer it.",
    body: [],
    points: [
      { title: "Ask Heidi", text: "Paste a message in dialect, or a screenshot of it, and Heidi explains it. Say what you want to answer and Heidi writes it in the language you are learning." },
      { title: "Situations", text: `${SCENES.length} real situations with ${LINES} lines, from the tram and the Gemeinde to ${CARE.length} scenes of a care-home shift: follow the conversation, take your turn, say it aloud.` },
      { title: "Five courses", text: "Zurich German for people who already have German. Swiss Standard German, Swiss French, Swiss Italian and English from the very beginning, with their own situations, grammar and listening questions." },
      { title: "For one's own work", text: `${INDUSTRY_IDS.length} industries, from banking to the building site, each with its interviews and its everyday conversations, in every open course. A new industry is one record; the learner's path, the employer's page and the sales guide follow from it.` },
      { title: "From a job description to a course", text: "Paste a job description or the address of a workplace, and a path of spoken conversations is made for it: the ones that exist, and new ones with that work's own tasks and words, at the learner's level. The engine is the same for every course, so it works in all five." },
      { title: "Exams and the Swiss passport", text: `${EXAMS.length} language certificates with what each asks and whether it counts for a permit, conversations for the speaking part, and ${QUESTIONS.length} questions for the citizenship test, each with its official source.` },
      { title: "In the learner's own language", text: `${OPEN.map((course) => `${course.names.en.name} is explained in ${explainedIn(course.id, "en").replace(/ or /, " and ")}`).join(". ")}.` },
      { title: "Practice", text: "Twenty-one kinds of question that come back before you forget, speaking practice, reading, and a game against a friend." },
      { title: "For teams", text: `Places, teams and join links for an organization, with a check before and after that shows what a team can follow at work. There are pages and situations for care homes, hospitals, schools and relocation, and for ${INDUSTRY_OFFERS.length} industries from banks to building firms.` },
    ],
    links: [
      { label: "Try the chat", href: "/en/chat" },
      { label: "Situations", href: "/en/situations" },
      { label: "For organizations", href: "/en/organisations" },
    ],
  },
  {
    id: "check",
    title: "What makes it different",
    headline: "Same models. With Heidi’s rules, every Zurich line passed.",
    body: [
      "Every line of Zurich German passes a fixed rule check before anybody sees it. Standard German and forms from other dialects are caught, repaired where the rule is clear, and marked where it is not.",
      "A small sample, said plainly: five lines on the live site on 29 November 2026, the same free models with and without Heidi. All 8 messages of that run were answered, in 0.7 seconds at the median.",
    ],
    figures: [
      { value: "5 of 5", label: "lines without a finding, with the rules (five lines, 29 Nov 2026)" },
      { value: "3 of 5", label: "the same models without them" },
    ],
    links: [{ label: "Every line and every verdict", href: "/en/models" }],
  },
  {
    id: "market",
    title: "Who needs this",
    headline: "Work runs in several languages at once. Courses teach one at a time.",
    body: [
      "Switzerland has over nine million permanent residents, a little more than a quarter of them foreign nationals. Over 40% of residents aged 15 and over have a migration background.",
    ],
    figures: [
      { value: "61%", label: "of employed people usually speak Swiss German at work (2024)" },
      { value: "36%", label: "usually speak Standard German at work" },
      { value: "24%", label: "usually speak English at work (2024)" },
      { value: "32%", label: "of people learning a language for work learn German" },
      { value: "6%", label: "learn Swiss German" },
    ],
    links: [
      { label: "Federal Statistical Office: languages", href: "https://statistik.admin.ch/de/themen/bevoelkerung/sprachen" },
      { label: "Population", href: "https://statistik.admin.ch/de/themen/bevoelkerung/bevoelkerungsstand-entwicklung" },
      { label: "Integration", href: "https://statistik.admin.ch/de/themen/bevoelkerung/integration" },
    ],
  },
  {
    id: "business",
    title: "How it earns",
    headline: "Free to start. Plus and Max for more. Places for organizations.",
    body: [
      "Models are paid for only out of what a subscriber paid: at most 12% of each payment, so 88% stays before payment fees, hosting and tax. People who do not pay get free models. The owner can allow a loss up to a set amount; today that amount is zero.",
    ],
    points: [
      { title: "Plus", text: `${priceLine(PRICES.plus)}.` },
      { title: "Max", text: `${priceLine(PRICES.max)}: about three times the allowance of Plus.` },
      { title: "Organizations", text: "Banks, pharma, retail, logistics, public offices, hospitality, construction, care and every employer of international staff: places for their people, and situations written for their own workplace. The price is agreed with the first ones." },
    ],
    links: [{ label: "The plans, side by side", href: "/en/plans" }],
  },
  {
    id: "engine",
    title: "Beyond Zurich",
    headline: "The language is data, not code.",
    body: [
      "A course is a pack: its forms, vocabulary, situations and the rules the checker enforces. The engine names no language. A situation is described once for every language, and each course adds only its lines, so an industry written for one language is open work, not new engineering, in the next. That is how four more Swiss courses were written on it: Swiss Standard German, Swiss French, Swiss Italian and Romansh. Swiss Standard German, Swiss French and Swiss Italian are open; Romansh opens next. English, the first course explained in German, is open too.",
      "Next come the other Swiss dialects, then every place where the language people speak is not the one schools teach.",
    ],
    links: [
      { label: "Languages, today and planned", href: "/en/languages" },
      { label: "How the method works", href: "/en/method" },
    ],
  },
  {
    id: "built",
    title: "What exists",
    headline: "Counted from the product itself.",
    body: [],
    figures: [
      { value: String(SCENES.length), label: "situations" },
      { value: LINES.toLocaleString("en-US"), label: "lines in them" },
      { value: INVENTORY.questions.toLocaleString("en-US"), label: "practice questions" },
      { value: String(INVENTORY.vocabulary.words), label: "vocabulary entries" },
      { value: "7", label: "interface languages" },
      { value: String(MERGED_CHANGES_READ), label: `merged changes, 10 September to ${METRICS_READ_ON}` },
      { value: `${TESTS_READ_AT_LEAST.toLocaleString("en-US")}+`, label: `automated tests, counted ${METRICS_READ_ON}` },
      { value: "CHF 0", label: "spent on models" },
    ],
    links: [
      { label: "The source", href: SOURCE_URL },
      { label: "What changed, and when", href: "/en/changelog" },
    ],
  },
  {
    id: "stage",
    title: "Where it stands, plainly",
    headline: "Before launch: complete enough to use every day, no paying users yet.",
    body: [],
    points: [
      { title: "Users", text: "Not yet put in front of people at scale, so there are no usage or retention figures worth printing. The page that will show them is built." },
      { title: "Native speakers", text: `${REVIEWED} of ${LINES} lines have been read by somebody who grew up with the dialect. The checking page is live, and the site says so openly.` },
      { title: "Sales", text: "Prices are set and the checkout is built. Selling is not switched on." },
      { title: "Next", text: "A launch to people reached personally, a first pilot with an employer, Romansh opened, and sales switched on." },
    ],
    links: [{ label: "Roadmap", href: "/en/roadmap" }],
  },
];

/** What a link was made for (`domain/owner/investor-links.ts`): it decides how the presentation ends. */
export type Interest = "invest" | "buy" | "both";

/**
 * The last page, by what the reader is here for. No price, no valuation and no
 * terms: this file is public, and those belong in a conversation.
 */
export const OFFERS: Record<"invest" | "buy", { title: string; text: string; points: readonly string[] }> = {
  invest: {
    title: "Investing",
    text: "What money would speed up, in this order:",
    points: [
      "The first organizations: pilots, and situations written for their workplace",
      "Speakers reading and recording the lines, starting with the care scenes",
      "Romansh opened, then the next dialects",
    ],
  },
  buy: {
    title: "Taking it over",
    text: "What a buyer would run from the first day:",
    points: [
      "The live product with its address, its accounts and its admin area",
      "The courses: situations, exercises, vocabulary and the dialect rules",
      "The engine, ready for further languages. The code is open source (MIT), so its value is in the content, the name and running it",
      "The full history: every change, its tests and its documentation",
    ],
  },
};

/** Which offers a reader sees. */
export const offersFor = (interest: Interest) => (interest === "both" ? [OFFERS.invest, OFFERS.buy] : [OFFERS[interest]]);
