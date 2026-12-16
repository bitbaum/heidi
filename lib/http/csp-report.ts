/**
 * What a browser's Content-Security-Policy report says, reduced to the two
 * facts worth keeping: WHICH rule would have blocked, and WHAT kind of source
 * it was (a host, or inline/eval/data/blob). Never the page's address or the
 * blocked URL's path and query, which can carry what a person typed.
 *
 * Two shapes arrive: the old `report-uri` body
 * (`{"csp-report": {"violated-directive": …, "blocked-uri": …}}`) and the
 * Reporting API's (`[{type: "csp-violation", body: {effectiveDirective, blockedURL}}]`).
 */

export type Violation = { directive: string; source: string };

/** Extensions inject into every page they see; their reports are about the reader's browser, not Heidi. */
const NOISE = /^(chrome|moz|safari|safari-web|ms-browser)-extension:|^about:|^chrome:|^webkit-masked-url:/i;

/** `script-src-elem` → `script-src-elem`; anything odd → null. */
function directiveOf(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const first = raw.trim().split(/\s+/)[0] ?? "";
  return /^[a-z-]{3,40}$/.test(first) ? first : null;
}

/** A blocked source as a host or a keyword, never a path. */
export function sourceOf(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return "unknown";
  if (NOISE.test(value)) return null;
  if (/^(inline|eval|wasm-eval|trusted-types-policy|trusted-types-sink)$/i.test(value)) return value.toLowerCase();
  if (/^(data|blob|filesystem|mediastream):?/i.test(value)) return value.split(":")[0]!.toLowerCase();
  try {
    const url = new URL(value);
    return url.hostname ? url.hostname.toLowerCase() : url.protocol.replace(/:$/, "");
  } catch {
    return "unknown";
  }
}

function one(body: Record<string, unknown>): Violation | null {
  const directive = directiveOf(body["effective-directive"] ?? body["effectiveDirective"] ?? body["violated-directive"] ?? body["violatedDirective"]);
  const source = sourceOf(body["blocked-uri"] ?? body["blockedURL"] ?? body["blockedUri"]);
  if (!directive || !source) return null;
  return { directive, source };
}

/** At most `max` violations from a report body; an unreadable body is none. */
export function violationsOf(text: string, max = 5): Violation[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return [];
  }
  const bodies: Record<string, unknown>[] = [];
  if (Array.isArray(parsed)) {
    for (const entry of parsed) {
      if (entry && typeof entry === "object" && (entry as { type?: unknown }).type === "csp-violation") {
        const body = (entry as { body?: unknown }).body;
        if (body && typeof body === "object") bodies.push(body as Record<string, unknown>);
      }
    }
  } else if (parsed && typeof parsed === "object") {
    const body = (parsed as Record<string, unknown>)["csp-report"];
    if (body && typeof body === "object") bodies.push(body as Record<string, unknown>);
  }
  const out: Violation[] = [];
  for (const body of bodies.slice(0, max)) {
    const v = one(body);
    if (v) out.push(v);
  }
  return out;
}
