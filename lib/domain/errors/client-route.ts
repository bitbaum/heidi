const LOCALE_SEG = /^\/(de|gsw|en|fr|it|rm|ru)(?=\/|$)/i;
const UUID_SEG = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN_SEG = /^[A-Za-z0-9_-]{18,}$/;
const NUM_SEG = /^\d+$/;

/**
 * Turn a browser pathname into a privacy-safe route pattern for `error_events`:
 * strips query/hash, removes locale prefixes, and replaces dynamic IDs/tokens
 * with `:id` so no personal identifier or token can ever be stored.
 */
export function normalizeClientRoute(raw: unknown): string {
  if (typeof raw !== "string") return "client:/unknown";
  const path = raw.split(/[?#]/)[0]?.trim() ?? "";
  if (!path.startsWith("/")) return "client:/unknown";
  const stripped = path.replace(LOCALE_SEG, "") || "/";
  const parts = stripped
    .split("/")
    .filter(Boolean)
    .slice(0, 5)
    .map((seg) => {
      if (UUID_SEG.test(seg) || TOKEN_SEG.test(seg) || NUM_SEG.test(seg)) return ":id";
      return seg.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || ":id";
    });
  return `client:/${parts.join("/")}`;
}
