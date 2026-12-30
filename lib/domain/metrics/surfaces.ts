/**
 * Pure, browser-safe study surfaces for privacy-preserving daily
 * activity tracking (`activity_days`). Zero database or Node imports.
 */
export const SURFACES = [
  "practice",
  "reading",
  "listening",
  "speaking",
  "chat",
  "play",
  "stammtisch",
  "situations",
  "grammar",
  "vocabulary",
  "progress",
] as const;
export type Surface = (typeof SURFACES)[number];

/** Validate a surface reported by a signed-in browser against the closed list. */
export function browserSurface(raw: unknown): Surface | null {
  return typeof raw === "string" && (SURFACES as readonly string[]).includes(raw)
    ? (raw as Surface)
    : null;
}

const LOCALE_PREFIX = /^\/(de|gsw|en|fr|it|rm|ru)(?=\/|$)/i;

/** Map a pathname (`/[locale]/reading/...`) to its study surface, or null for chrome/static pages. */
export function surfaceForPath(pathname: string): Surface | null {
  const path = pathname.split(/[?#]/)[0]?.replace(LOCALE_PREFIX, "") || "/";
  const first = path.split("/").filter(Boolean)[0]?.toLowerCase() ?? "";
  if (first === "practice" || first === "warmup") return "practice";
  if (first === "reading" || first === "channels") return "reading";
  if (first === "listen") return "listening";
  if (first === "speaking") return "speaking";
  if (first === "chat") return "chat";
  if (first === "play") return "play";
  if (first === "stammtisch" || first === "groups") return "stammtisch";
  if (first === "situations" || first === "lessons") return "situations";
  if (first === "grammar") return "grammar";
  if (first === "vocabulary") return "vocabulary";
  if (first === "progress" || first === "me" || first === "check") return "progress";
  return null;
}
