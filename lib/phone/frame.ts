/**
 * THE PHONE IS AN APP, NOT THE WEBSITE MADE NARROW.
 *
 * Below 48rem there is no site header, menu or footer (`globals.css`, «The
 * phone's frame»): five buttons at the foot of the screen, and on every
 * screen below one of them a way back at the top. This file decides both from
 * the path alone, so the frame is in the server's first HTML and a new page
 * gets a place by existing.
 *
 * SITE pages keep the website's header and footer: they are opened from a
 * link by somebody who is not a learner here (an investor, a guest, a person
 * who checks our lines), and a tab bar would offer them five rooms they did
 * not come for.
 */
export type Tab = "today" | "practise" | "heidi" | "together" | "me";

export const TABS: readonly { id: Tab; segment: string; icon: string }[] = [
  { id: "today", segment: "", icon: "home" },
  { id: "practise", segment: "practice", icon: "practice" },
  { id: "heidi", segment: "chat", icon: "chat" },
  { id: "together", segment: "together", icon: "stammtisch" },
  { id: "me", segment: "me", icon: "about" },
];

const SITE = ["investors", "owner", "review", "invite", "join", "sag", "unsubscribe", "org/join", "org/admin", "situations/review"];

/** The rooms of each tab, by first path segment. Whatever is not here is under «me». */
const ROOMS: Readonly<Record<string, Tab>> = {
  practice: "practise", situations: "practise", reading: "practise", listen: "practise", speaking: "practise", grammar: "practise",
  vocabulary: "practise", dialect: "practise", culture: "practise", warmup: "practise", prepare: "practise", lessons: "practise", check: "practise", languages: "practise",
  chat: "heidi",
  together: "together", play: "together", stammtisch: "together", groups: "together",
};

/** First segments that are no page themselves: back from below them goes to their tab. */
const NO_INDEX_PAGE = ["lessons", "check", "groups", "auth", "org"];

/** The back office's own five buttons (`manage/frame.tsx`); its other screens are one tap behind «More». */
export const MANAGE_TABS = ["", "promote", "inbox", "money", "more"] as const;

export type Place =
  | { frame: "site" }
  /** `back`: the segment one level up, or null on a screen that is itself a button. */
  | { frame: "app"; area: "learner" | "manage" | "org"; tab: Tab; back: string | null };

export function placeOf(rest: string): Place {
  const parts = rest.split("/").filter(Boolean);
  const path = parts.join("/");
  if (SITE.some((s) => path === s || path.startsWith(`${s}/`))) return { frame: "site" };
  const [first = "", second] = parts;
  if (first === "manage") return { frame: "app", area: "manage", tab: "me", back: manageBack(parts.slice(1)) };
  if (first === "org") return { frame: "app", area: "org", tab: "me", back: null };

  const tab: Tab = first === "" ? "today" : (ROOMS[first] ?? "me");
  const root = TABS.find((t) => t.id === tab)!.segment;
  const app = (back: string | null): Place => ({ frame: "app", area: "learner", tab, back });
  // A conversation is still the chat: its own list is the way to the others.
  if (path === root || first === "chat") return app(null);
  if (parts.length === 1 || NO_INDEX_PAGE.includes(first)) return app(root);
  // A situation's lines and its run go back to the situation.
  if (first === "situations" && parts.length > 2) return app(`${first}/${second}`);
  return app(first);
}

function manageBack(parts: readonly string[]): string | null {
  if (parts.length === 0) return "me";
  if (parts.length > 1) return `manage/${parts[0]}`;
  return (MANAGE_TABS as readonly string[]).includes(parts[0]!) ? null : "manage/more";
}
