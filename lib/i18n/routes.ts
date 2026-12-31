import type { Dictionary } from "./dictionaries/de.ts";
import type { Locale } from "./locales.ts";

/**
 * Every page of the site, once. Navigation, footer and sitemap all read this,
 * so a page cannot exist in the menu and be missing from the sitemap — which
 * is the usual way a site quietly stops being crawlable.
 *
 * The path segments stay in English across all locales (`/fr/method`, not
 * `/fr/methode`). Translating URLs multiplies the routing surface by five,
 * breaks every link anyone has shared the moment a translation is reworded,
 * and buys approximately nothing: nobody reads a URL to decide whether to
 * click it.
 */
export type RouteKey =
  | "home"
  | "roadmap"
  | "changelog"
  | "paper"
  | "chat"
  | "speaking"
  | "practice"
  | "warmup"
  | "prepare"
  | "listen"
  | "channels"
  | "dialect"
  | "essays"
  | "vocabulary"
  | "languages"
  | "situations"
  | "exams"
  | "culture"
  | "reading"
  | "grammar"
  | "method"
  | "technology"
  | "contribute"
  | "about"
  | "portal"
  | "progress"
  | "settings"
  | "privacy"
  | "impressum"
  | "help"
  | "organisations"
  | "investors"
  | "pass"
  | "plans"
  | "gift"
  | "models"
  | "stammtisch"
  | "play";

/**
 * `use`       the two things always on the bar: your start, and the chat.
 * `learn`     the material — situations, grammar, words, dialects.
 * `practise`  the things you DO with it — exercises, speaking, listening.
 * `about`     why it works this way, who is doing it, and the writing.
 *
 * WHAT THIS REPLACED, and why the old cut was wrong. It was `use` (start,
 * chat, speaking, practice, listen), `reference` (grammar, dialects, words,
 * situations), `why` and `project`.
 *
 * Two faults, both reported by a reader rather than found here. «Nachschlagen»
 * — "look up" — was the label on what had quietly become the entire teaching
 * material: eleven grammar topics, eighty-three words, fourteen scenes. It
 * described the section as a dictionary at the point where it stopped being
 * one. And `practice` sat under `use`, one panel away from the material it
 * practises, so the loop the product is built on was split across two menus.
 *
 * The new cut is the honest one: **what there is to learn**, **what you do
 * with it**, and **the two doors that are always open**. `why` and `project`
 * merged because the header already drew them as one panel — the split existed
 * only in this file.
 */
export type NavGroup = "use" | "learn" | "practise" | "together" | "about";

/**
 * The subheadings inside the `about` panel, in the order they render.
 *
 * `how`     — how the thing works, and whether to believe it
 * `record`  — what we have said and what we will do
 * `who`     — who is behind it and how to take part
 */
export type NavSectionKey = "how" | "record" | "who";

export const NAV_SECTIONS: readonly NavSectionKey[] = ["how", "record", "who"];

export const NAV_GROUPS: readonly NavGroup[] = ["use", "learn", "practise", "together", "about"];

export type Route = {
  key: RouteKey;
  /** Path below the locale segment. Empty string is the locale root. */
  segment: string;
  /** Which heading it sits under, or absent to stay out of the menu. */
  group?: NavGroup;
  /**
   * A subheading WITHIN a group, for a panel that has grown past scanning.
   *
   * `about` reached nine entries — blog, white paper, roadmap, changelog,
   * method, technology, contribute, about, for organisations — in a flat
   * column, and was reported as "way too many unstructured entries". It is
   * right: nine is past the point where a reader scans and into the point
   * where they read, and a menu that has to be read is a menu that gets
   * closed.
   *
   * A FIFTH TOP-LEVEL GROUP WAS THE OBVIOUS FIX AND IS THE WRONG ONE — the
   * header note in `site-header.tsx` records the bar overflowing by 10px at
   * 1024 in three languages, and another heading is how that returns. A
   * subheading inside the panel costs no bar width at all.
   *
   * Absent means the route sits ungrouped at the top of its panel, which is
   * what every other group still does. Only `about` is subdivided, because
   * only `about` is nine.
   */
  section?: NavSectionKey;
  /**
   * Belongs in the sitemap. A personal space is noindex, and a sitemap that
   * advertises it contradicts the page's own robots meta — a disagreement
   * search engines treat as a reason to distrust both signals.
   */
  indexed: boolean;
  /** Relative weight for the sitemap, highest first. */
  priority: number;
};

export const ROUTES: readonly Route[] = [
  // Named in the bar rather than left as a wordmark nobody realises is a link.
  // Signed in this is the dashboard, NOT the chat — see the note on the page.
  { key: "home", segment: "", group: "use", indexed: true, priority: 1 },
  // ALWAYS ON THE BAR, never inside a panel. The chat is how most people use
  // this product, and a door you have to open a menu to find is a door most
  // people do not open. Indexed, because "Swiss German chat" is a real search
  // — but an individual thread at /chat/<id> is not a route and carries its
  // own noindex.
  { key: "chat", segment: "chat", group: "use", indexed: true, priority: 0.9 },
  // Speaking, listening and the exercises are one group, because they are the
  // same act on different channels. Indexed: a scheduled conversation group is
  // a public thing, and somebody searching for one in Zurich wants this page.
  { key: "speaking", segment: "speaking", group: "practise", indexed: true, priority: 0.85 },
  // The centre of `practise`, and it sits one menu away from `learn` on
  // purpose: the material and the drill are two halves of one loop, and every
  // page in `learn` now links into this one scoped to itself.
  //
  // Indexed, and not shy about it: "Schweizerdeutsch üben" is a real search
  // with a bad answer everywhere else — a quiz that scores you out of ten on a
  // language whose spelling is not settled. The page is useful signed out,
  // because the pack's own items need no account.
  { key: "practice", segment: "practice", group: "practise", indexed: true, priority: 0.85 },
  // Out of the menu: it is offered where a newcomer already is (home, the
  // dashboard, practice) rather than being one more page to find. Indexed,
  // because "how much Zurich German do I understand" is a question people ask.
  { key: "warmup", segment: "warmup", indexed: true, priority: 0.7 },
  // «Steht bald etwas an?» (L09): what a learner prepares for is theirs, so
  // it is out of the menu and the sitemap like `/progress`, and reached from
  // the learning path and the profile's «coming up» question.
  { key: "prepare", segment: "prepare", indexed: false, priority: 0.3 },
  // Somewhere you GO and spend twenty minutes, not something you look up
  // mid-sentence. Indexed and high, because "Swiss German podcasts" is a real
  // search whose unanswered half is which programmes are actually dialect.
  { key: "listen", segment: "listen", group: "practise", indexed: true, priority: 0.85 },
  // TOGETHER: the two ways to use Heidi with other people, in the menu under
  // their own heading. G, 2026-12-06: "I don't see Stammtisch, I don't see
  // opportunity to do the multiplayer. Heidi multiplayer is very important."
  // Both pages existed and nothing in the navigation led to them: the table
  // was reached from a line under /play, and /play from the end of a sitting.
  // Indexed: both pages are public and neither sets `noindex`.
  { key: "stammtisch", segment: "stammtisch", group: "together", indexed: true, priority: 0.6 },
  { key: "play", segment: "play", group: "together", indexed: true, priority: 0.6 },
  // The channels a person follows — a personal page, so out of the menu like
  // the dashboard and settings, and reached from `/listen`, the dashboard and
  // a notification. Not indexed: it is nobody's page but theirs.
  { key: "channels", segment: "channels", indexed: false, priority: 0.3 },
  // FIRST in `learn`, above grammar and the word list, because it is the one
  // that answers "what will actually be said to me" rather than "what is this
  // language like". The scene is the material; the DOING is `/practice`, which
  // every scene links into, scoped to itself.
  //
  // Indexed and above the rest of the group: "Schweizerdeutsch Pflege" is
  // a real search by a real person with a shift tomorrow, and it currently has
  // no good answer anywhere.
  { key: "situations", segment: "situations", group: "learn", indexed: true, priority: 0.75 },
  // What a certificate or the passport asks for, which exam counts, and the
  // conversations that prepare for it. Indexed high: «fide B1», «Einbürgerungstest
  // üben» are what people type before they know that a course is what they need.
  { key: "exams", segment: "exams", group: "learn", indexed: true, priority: 0.8 },
  // Right after the situations, because it is made of them: what a line means
  // beyond its words, the scenes where that is the whole difficulty, and the
  // words that give a place away (`/culture`, `lib/config/culture.ts`).
  // Indexed: «Schweizer Höflichkeit» and «was meinen Schweizer mit» are real
  // searches, mostly answered by lists nobody sourced.
  { key: "culture", segment: "culture", group: "learn", indexed: true, priority: 0.7 },
  // Beside the situations, because it is the same lines read rather than
  // heard, and then prose by people who write the dialect. Indexed: «Zürich-
  // deutsch lesen» has no good answer, since most of what is online mixes
  // spellings and nobody says so.
  { key: "reading", segment: "reading", group: "learn", indexed: true, priority: 0.7 },
  // `learn` is the material itself. You reach for these mid-conversation when
  // an answer turned on something you did not know, AND you read them straight
  // through — which is why "look up" was the wrong word for the whole group.
  { key: "grammar", segment: "grammar", group: "learn", indexed: true, priority: 0.7 },
  { key: "dialect", segment: "dialect", group: "learn", indexed: true, priority: 0.7 },
  { key: "vocabulary", segment: "vocabulary", group: "learn", indexed: true, priority: 0.7 },
  // LAST in `learn`: the five languages of the country, which one Heidi
  // teaches today and which are planned (`lib/config/languages.ts`). It is in
  // the menu because it answers "is my language here?" before a reader has to
  // ask — and it is indexed, because that is a question people search for.
  // The segment is English like every other (see the note at the top).
  { key: "languages", segment: "languages", group: "learn", indexed: true, priority: 0.7 },
  // `why`, beside the method: both answer "why does it work like this", and an
  // essay about how the dialect landscape came to be is the long form of the
  // sentence the dialect page states in a paragraph. Indexed and high: "warum
  // spricht die Schweiz Dialekt" is a real search with a lot of bad answers.
  { key: "essays", segment: "essays", group: "about", section: "record", indexed: true, priority: 0.75 },
  /**
   * The public record: the argument in one document, what is coming, and what
   * changed.
   *
   * IN `about` RATHER THAN A GROUP OF THEIR OWN. All three answer the same
   * question the method and technology pages answer — "should I believe this"
   * — and a fifth menu heading holding three pages would be a menu that
   * reflects our filing cabinet rather than anybody's question.
   *
   * INDEXED, unlike `/investors`. These are the pages a journalist, a
   * researcher, a school or a procurement officer looks for by name, and a
   * project whose whole argument is "check us" cannot hide the pages that
   * make checking possible.
   */
  { key: "paper", segment: "paper", group: "about", section: "how", indexed: true, priority: 0.8 },
  { key: "roadmap", segment: "roadmap", group: "about", section: "record", indexed: true, priority: 0.7 },
  { key: "changelog", segment: "changelog", group: "about", section: "record", indexed: true, priority: 0.65 },
  { key: "method", segment: "method", group: "about", section: "how", indexed: true, priority: 0.8 },
  // Beside the method, not inside it. `/method` argues how Heidi teaches; this
  // reports what a computer can currently do with this language at all — a
  // different kind of claim, and the public form of §8's refusal to say Heidi
  // transcribes dialect. Indexed, because somebody searching for "Swiss German
  // speech recognition" is looking for exactly this and will otherwise find a
  // vendor selling them Swiss Standard German.
  { key: "technology", segment: "technology", group: "about", section: "how", indexed: true, priority: 0.65 },
  { key: "contribute", segment: "contribute", group: "about", section: "who", indexed: true, priority: 0.6 },
  { key: "about", segment: "about", group: "about", section: "who", indexed: true, priority: 0.5 },
  // Reached from the account control, not the menu: a personal space listed in
  // the nav of a site you are not signed in to reads as a locked door.
  { key: "portal", segment: "portal", indexed: false, priority: 0.3 },
  { key: "settings", segment: "settings", indexed: false, priority: 0.3 },
  // «Was du kannst»: the learner's own map of what holds and what does not.
  // Personal like the two above, so out of the menu and the sitemap: it is
  // reached from the avatar menu, the personal page's card and `/practice`.
  { key: "progress", segment: "progress", indexed: false, priority: 0.3 },
  // Reached from the footer rather than the menu. INDEXED, unlike the personal
  // pages: an institution checking whether this is a serious project looks for
  // exactly these two, and a privacy page a search engine cannot see is a
  // privacy page nobody finds when it matters.
  { key: "privacy", segment: "privacy", indexed: true, priority: 0.4 },
  { key: "impressum", segment: "impressum", indexed: true, priority: 0.4 },
  // The questions people have, and the address for the rest. In the footer, first: whoever needs it is looking for it.
  { key: "help", segment: "help", indexed: true, priority: 0.5 },
  // Not indexed and not in the sitemap: it is a password-gated room, and a
  // sitemap entry advertising it would contradict its own robots meta — the
  // disagreement search engines treat as a reason to distrust both signals.
  // NO `group`, so it stays out of the header — and that is a measurement
  // rather than a preference. Added under `project` first, it made an eleventh
  // nav item and the French header overflowed at 1024px: the page scrolled
  // sideways, which is the exact headroom the note above this list warns about.
  //
  // It is also the right answer on its own terms. A care-home director is not
  // on the learning path, and a sales page in the row a learner reads is the
  // nav answering a question nobody browsing asked. Indexed and in the sitemap,
  // linked from the footer beside privacy and the Impressum — which is where
  // an institution already looks.
  /**
   * IN THE MENU, under `about`, after being reachable only from the footer.
   *
   * Reported as "a lot of the pages are not accessible from anywhere, e.g. for
   * organisations" — and it was true: this page had no `group`, so it appeared
   * in no menu on any screen. A school, a clinic or an employer had to find it
   * by scrolling to the bottom of something else.
   *
   * `about` rather than a fifth group or a standalone link, and the reason is
   * measured rather than aesthetic: the header note in `site-header.tsx`
   * records the bar overflowing by 10px at 1024 in three languages, and a
   * sixth top-level item is how that happens again. A dropdown entry costs no
   * width at all, reaches the mobile menu and the footer column for free, and
   * the white paper and the home page now both link to it directly — which is
   * where an institutional reader actually arrives.
   */
  // Its own door, not a row under `about` (owner, 2026-12-01: "there's a
  // Heidi which is directly B2C, and there should be Heidi for
  // organisations"). The bar links it beside the about hub, and the phone
  // menu gives it a section listing each kind of organisation.
  { key: "organisations", segment: "organisations", indexed: true, priority: 0.8 },
  { key: "investors", segment: "investors", indexed: false, priority: 0.1 },
  // How Heidi is paid. In the footer beside the legal pages, and crawlable:
  // it is a public page with one action.
  // `/pass` only redirects to `/plans` now (the checkout lives under it), so it
  // is out of the sitemap: a redirect advertised there is a contradiction.
  { key: "pass", segment: "pass", indexed: false, priority: 0.4 },
  // The plans: Free, Heidi Pass, Organisations, and where a pass is bought.
  // On the bar, one link beside the organisations door.
  { key: "plans", segment: "plans", indexed: true, priority: 0.8 },
  // Give Heidi: a pass bought for somebody else. Linked from the plans page, under the other ways.
  { key: "gift", segment: "gift", indexed: true, priority: 0.4 },
  // Which models answer, and how well they do here — reached from the chat's
  // model sheet, where the choice is made. Out of the menu; not indexed, since
  // its numbers belong to this deployment and move every hour.
  { key: "models", segment: "models", indexed: false, priority: 0.1 },
];

/**
 * What the avatar menu in the header offers, in order.
 *
 * HERE rather than in the component, for the reason this whole file exists:
 * these are pages, and a menu that names a page the site does not have is the
 * same defect as a nav item missing from the sitemap. Typed as a tuple of
 * `RouteKey` so an entry that is not a real route is a build error, and so the
 * dictionary can carry one description per entry and no more.
 *
 * Both are `indexed: false` personal routes, which is why they are not in
 * `navGroups()` — a personal space listed in the nav of a site you are not
 * signed in to reads as a locked door. The account control is the door.
 */
/**
 * `portal` left this list when the dashboard moved back to the locale root.
 *
 * It pointed at a second address for the page the wordmark already opens, so
 * the menu offered "my space" to somebody standing in it. The route still
 * exists and redirects, for the bookmarks; the MENU entry was the part that
 * was misleading.
 */
/**
 * THE DASHBOARD IS FIRST, and its absence was the complaint.
 *
 * The avatar menu said who you were signed in as and offered Settings. The
 * one thing it did not offer was the page the avatar implies — your own
 * space, which is the locale root when signed in. "Dashboard should be
 * accessible from the dropdown from my icon top right; right now it just says
 * I am signed in as cato and settings."
 *
 * `portal` is the LABEL key and `""` is the segment: the dashboard moved back
 * to the locale root when `/` and `/portal` were found rendering the same
 * page, and `/portal` now only redirects. `redirect-links.test.ts` forbids
 * navigating through it, which is why this carries the two separately rather
 * than reusing the route's own segment.
 */
export const ACCOUNT_MENU_KEYS = ["portal", "progress", "settings"] as const;
export type AccountMenuKey = (typeof ACCOUNT_MENU_KEYS)[number];

/** The account menu, resolved to routes. Throws at build if one goes missing. */
export function accountMenu(): { key: AccountMenuKey; segment: string }[] {
  return ACCOUNT_MENU_KEYS.map((key) => {
    // `portal` names the dashboard but must not LINK through the redirect.
    if (key === "portal") return { key, segment: "" };
    const route = ROUTES.find((r) => r.key === key);
    // Not a soft failure: a menu that silently drops an entry when a route is
    // renamed is how the only link to settings disappears without a test
    // noticing. This runs at render on the server, so it fails loudly and early.
    if (!route) throw new Error(`account menu names a route that does not exist: ${key}`);
    return { key, segment: route.segment };
  });
}

/** `/de`, `/fr/method`. Never a trailing slash, so links and canonicals agree. */
export function href(locale: Locale, segment: string): string {
  return segment ? `/${locale}/${segment}` : `/${locale}`;
}

/** The label for a route in the reader's language. */
export function label(dict: Dictionary, key: RouteKey): string {
  return dict.nav[key];
}

/**
 * THE MENU, as opposed to the site map.
 *
 * `navGroups()` is every navigable page and is what the footer and the
 * sitemap list. The MENU — the phone sheet and the desktop bar — is for the
 * learner: what there is to learn, what to do with it, and their own space.
 * The ten pages about the project are one entry there, which opens the hub
 * (`ABOUT_HUB`); they keep their addresses and their place in the footer.
 */
export type MenuGroup = Extract<NavGroup, "learn" | "practise" | "together">;
export const MENU_GROUPS: readonly MenuGroup[] = ["learn", "practise", "together"];

/**
 * Where a menu heading's own URL lands. The headings are buttons, never links
 * (`header-nav.tsx`, `menu-sheet.tsx`, `site-footer.tsx`), but `/en/practise`
 * and `/en/learn` were typed from the heading's word on the walk of 9f8de40
 * (2026-12-05) and answered 404. They redirect (`next.config.mjs`) to the page
 * at the centre of their group; `nav-parents.test.ts` holds the two together.
 * «Together» is a page of its own (`app/[locale]/together`): one of the
 * phone's five buttons.
 */
export const GROUP_LANDING: Readonly<Record<MenuGroup, string>> = { learn: "situations", practise: "practice", together: "stammtisch" };

/**
 * The public home page, for somebody signed in. `/` is their dashboard, so
 * the page a visitor sees had no address they could reach (G, 2026-12-06:
 * "there is no way for me to go to the homepage if I'm logged in"). This is
 * the same page at its own path (`app/[locale]/welcome/page.tsx`), linked
 * from the menu and the footer; the logo still leads to the dashboard.
 */
export const WELCOME = "welcome";

/** The page that lists every page about the project. */
export const ABOUT_HUB = "about";

/**
 * The learner's own space in the menu: where they stand, and their settings.
 *
 * The first is the locale root — the dashboard when signed in, the start page
 * with its welcome-back card when not — under its own name, `home`: `/portal`
 * only redirects there, and `redirect-links.test.ts` forbids linking through
 * it.
 */
export const OWN_MENU: readonly Route[] = (["home", "settings"] as const).map((key) => {
  const route = ROUTES.find((r) => r.key === key);
  if (!route) throw new Error(`the menu names a route that does not exist: ${key}`);
  return route;
});

export const NAV_ROUTES = ROUTES.filter((r) => r.group !== undefined);
export const INDEXED_ROUTES = ROUTES.filter((r) => r.indexed);

/**
 * The menu, in reading order, with its headings. `hidden`: the pages the
 * request's course has nothing on (`course/offers.ts`), left out of the
 * phone sheet, the wide bar and the footer alike.
 */
export function navGroups(hidden: readonly RouteKey[] = []): { group: NavGroup; routes: Route[] }[] {
  return NAV_GROUPS.map((group) => ({
    group,
    routes: ROUTES.filter((r) => r.group === group && !hidden.includes(r.key)),
  }));
}
