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
import { DISPLAY } from "../variety/display.ts";
import { SITUATIONS } from "../situations/active.ts";
import { SCENES as DISPLAY_SCENES } from "../situations/display.ts";
import { INVENTORY } from "../domain/inventory/current.ts";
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
export const METRICS_READ_ON = "30 November 2026";

export const ADVERTISED_TEST_FILES = 270;

/** Counted from the packs the pages render, so these cannot drift from the product. */
const SCENES = SITUATIONS.flatMap((pack) => pack.situations);
const LINES = SCENES.reduce((sum, scene) => sum + scene.phrases.length, 0);
const CARE = SITUATIONS.find((pack) => pack.id === "care")?.situations ?? [];
const CARE_LINES = CARE.reduce((sum, scene) => sum + scene.phrases.length, 0);
/** Lines a native speaker has read, as the pack's provenance says — the figure the scene pages print. */
const REVIEWED = DISPLAY_SCENES.reduce((sum, scene) => sum + scene.review.reviewed, 0);

/** Where the source can be read without an account: the forge's public mirror. */
const SOURCE = SOURCE_URL.replace("https://", "");

export const METRICS: readonly Metric[] = [
  { label: "Live at", value: SITE_HOST, verify: "Open it." },
  { label: "Built since", value: "10 September 2026", verify: "git log" },
  { label: "Merged pull requests", value: "387", verify: SOURCE },
  { label: "Automated tests", value: `2462 across ${ADVERTISED_TEST_FILES} files`, verify: "pnpm verify" },
  { label: "Chat benchmark, live, 29 Nov 2026", value: "8 of 8 answered, median 0.7 s", verify: "/models" },
  { label: "Zurich lines passing the rule check, 29 Nov 2026", value: "5 of 5 with Heidi; 3 of 5 for the same models without it", verify: "/models" },
  { label: "Model cost today", value: "CHF 0: free model tiers only", verify: "/models" },
  { label: "Situations, with per-situation mastery", value: String(SCENES.length), verify: "/situations" },
  { label: "Lines in the situations", value: `${LINES}, of which ${CARE_LINES} in ${CARE.length} care scenes`, verify: "/situations" },
  { label: "Lines read by a native speaker", value: `${REVIEWED} of ${LINES}; review tool live since 28 Nov 2026`, verify: "/situations/review" },
  { label: "Practice questions", value: String(INVENTORY.questions), verify: "/practice" },
  { label: "Vocabulary entries", value: String(INVENTORY.vocabulary.words), verify: "/vocabulary" },
  { label: "Interface languages", value: "7", verify: "The language switcher." },
  { label: "Paying users", value: "None yet: passes are built, prices not yet set", verify: "/pass" },
];

export type Section = {
  id: string;
  title: string;
  body: readonly string[];
  /** Pages on this site that demonstrate the claim rather than describe it. */
  links?: readonly { label: string; href: string }[];
};

export const SECTIONS: readonly Section[] = [
  {
    id: "problem",
    title: "The trap",
    body: [
      "An adult moves to Zurich with good German and cannot follow a lunch table. The mechanism that would fix that is exposure — and the environment withdraws exposure precisely when it detects they need it. The Swiss switch to Hochdeutsch or English the moment they notice you struggling.",
      "So the learner is denied the input because they are a learner. That sentence is the entire reason a product is justified here rather than a recommendation to watch local television.",
      "The second consequence is commercially the interesting one: the learner cannot audit what they are sold. They are buying Zurich German because they do not know Zurich German. Hand them Bernese forms or Standard German and they will never find out. Language models do exactly that, which is why the deterministic check in this product exists at all.",
    ],
  },
  {
    id: "built",
    title: "What exists today",
    body: [
      "A chat that does the job people arrive with: paste the message you got, or a screenshot of it, and Heidi explains it; say what you want to answer and Heidi writes it in Zurich German. One tap switches between \"translate this\" and \"talk to me about it\". Every Zurich line passes a fixed rule check before anybody sees it; Standard German words and forms from other dialects are caught, repaired where the rule is unambiguous, and marked where they are not.",
      `Situations, the unit the product teaches in: ${SCENES.length} of them with ${LINES} lines, from the tram and the Gemeinde to ${CARE.length} scenes of a care-home shift. Each is a guided run: follow the conversation, take your turn by tapping words into place, say it aloud. Practice in twenty-one kinds of question, asked in both directions (Zurich German to meaning and meaning to Zurich German), with near-miss wrong answers built from the pack's own rules and spaced review in a different form each time.`,
      "Native-speaker review, built for organisations: anyone who speaks Zurich German can check a scene line by line in about ten minutes, without an account. Disagreements between readers are kept apart as variants and corrections, and invitation codes tell one care home's staff from a link passed among friends.",
      "Accounts with progress across devices, certificates per situation that anyone can check, team groups, passes payable by card, TWINT or Bitcoin, and organisation passes issued as codes. Seven interface languages.",
    ],
    links: [
      { label: "The chat", href: "/de/chat" },
      { label: "Situations", href: "/de/situations" },
      { label: "Native-speaker review", href: "/de/situations/review" },
      { label: "Which model answers, measured", href: "/de/models" },
      { label: "Source", href: SOURCE_URL },
    ],
  },
  {
    id: "engine",
    title: "The part that is not about Swiss German",
    body: [
      "The language being taught is DATA, not code. A variety pack carries the forms, the correspondences, the grammar topics, the vocabulary and the rules the checker enforces; the engine names no language anywhere, and the model's instructions are generated from the pack.",
      "There is a second pack in the repository — Ukrainian — and it exists to keep that abstraction honest: a contract with one implementation is a guess. It has already forced two fields that Swiss German alone would never have revealed.",
      "The next markets are the same shape: other Swiss dialects first (Bern and Basel), then every place where the language people speak is not the one schools teach.",
    ],
    links: [{ label: "How the method works", href: "/de/method" }],
  },
  {
    id: "market",
    title: "Who needs this",
    body: [
      "Switzerland has over nine million permanent residents, and a little more than a quarter of them are foreign nationals (Federal Statistical Office, population stock and development). Over 40% of residents aged 15 and over have a migration background (FSO, integration).",
      "Swiss German is the language of work: in 2024, 61% of the employed population usually spoke Swiss German at work, against 36% Standard German. Yet among people learning a language for work, 32% learn German and 6% Swiss German (FSO, languages). Courses teach the language that is written; the job runs in the one that is spoken.",
      "Two kinds of customer for one product. Individuals: a free daily allowance and a pass for more. Organisations: care homes, hospitals, relocation firms and employers of international staff, who pay for seats and for situation packs of their own workplace. An employer cannot judge a language level, but it can judge whether someone follows a handover — and the situation is the unit Heidi teaches in.",
    ],
    links: [
      { label: "FSO: population stock and development", href: "https://statistik.admin.ch/de/themen/bevoelkerung/bevoelkerungsstand-entwicklung" },
      { label: "FSO: languages", href: "https://statistik.admin.ch/de/themen/bevoelkerung/sprachen" },
      { label: "FSO: integration", href: "https://statistik.admin.ch/de/themen/bevoelkerung/integration" },
      { label: "For organisations", href: "/de/organisations" },
    ],
  },
  {
    id: "stage",
    title: "Where it stands, plainly",
    body: [
      "Pre-launch. The product is live and complete enough to use every day; it has not yet been put in front of users at scale, so there are no usage or retention figures worth printing yet. The numbers page that will show weekly active accounts, retention and passes sold is built.",
      "The chat runs on free model tiers, at zero model cost. On the live benchmark of 29 November 2026 it answered 8 of 8 messages, median 0.7 seconds; capacity on free tiers is the limit, and a paid fallback is built and switched off until there is revenue or funding.",
      `${REVIEWED === 0 ? "None" : `${REVIEWED}`} of the ${LINES} lines has yet been read by a native speaker. The review tool to fix that went live on 28 November 2026, and the pages say so openly.`,
      "The next six weeks: a soft launch to 30–50 people reached personally, prices switched on, native review of the care scenes, and one care-home pilot.",
    ],
    links: [{ label: "What changed, including what was broken", href: "/de/changelog" }],
  },
  {
    id: "speech",
    title: "Speech and the technology position",
    body: [
      "Dictation is live: a learner says what they want to say and Heidi writes it down. After saying a line aloud in a situation, one tap shows what a recogniser understood — in Standard German, because no recogniser writes Zurich German, and the page says so. A register of fifty-six Swiss programmes, films and podcasts says for each one whether it is actually dialect.",
      "Swiss German speech data is scarce, and most of it is licensed for research only. Heidi keeps a public, cited map of which corpora and models can be used commercially — the knowledge a competitor would have to rebuild before shipping anything with a voice.",
    ],
    links: [{ label: "What the field can do, with citations", href: "/de/technology" }],
  },
  {
    id: "verify",
    title: "How to check all of this",
    body: [
      "Open the site and paste a real Swiss German message into it. Read the source. Run the test suite. Every number on this page has a command or a URL beside it.",
      "If something here turns out to be overstated, that is a defect and we would like to hear about it — the project keeps a written register of claims it must not make, for exactly this reason.",
    ],
    links: [
      { label: "Source", href: SOURCE_URL },
      { label: "How it is built, and how to check it", href: "/de/paper" },
    ],
  },
];
