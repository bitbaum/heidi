import { surfaceForPath, type Surface } from "../domain/metrics/surfaces.ts";

const ACTIVITY_KEY = "heidi.activity.v1";
const MAX_ERRORS_PER_PAGE = 5;

const reportedErrors = new Set<string>();
const reportedSurfaces = new Set<string>();

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function sendJson(url: string, payload: Record<string, unknown>): void {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.(url, new Blob([body], { type: "application/json" }))) return;
    void fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Offline or blocked: never affect the learner.
  }
}

/** Record one signed-in study surface at most once per UTC day per tab session. */
export function noteSignedInSurface(pathname: string): Surface | null {
  if (typeof window === "undefined") return null;
  const surface = surfaceForPath(pathname);
  if (!surface) return null;
  const key = `${todayKey()}:${surface}`;
  if (reportedSurfaces.has(key)) return null;
  reportedSurfaces.add(key);
  try {
    const raw = window.sessionStorage.getItem(ACTIVITY_KEY);
    const list: string[] = raw ? (JSON.parse(raw) as string[]) : [];
    if (Array.isArray(list) && list.includes(key)) return null;
    const next = Array.isArray(list) ? [...list.slice(-30), key] : [key];
    window.sessionStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
  } catch {
    // Private mode without storage: still deduplicated in memory for this page.
  }
  sendJson("/api/metrics/activity", { surface });
  return surface;
}

/** Report a browser-side crash or unhandled failure (deduplicated, capped, PII-scrubbed server-side). */
export function reportClientError(pathname: string, error: unknown): void {
  if (typeof window === "undefined") return;
  if (reportedErrors.size >= MAX_ERRORS_PER_PAGE) return;
  const name =
    error instanceof Error
      ? error.name || "Error"
      : typeof error === "string"
        ? "ClientError"
        : "UnhandledRejection";
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Unknown browser error";
  const sig = `${pathname}|${name}|${message.slice(0, 120)}`;
  if (reportedErrors.has(sig)) return;
  reportedErrors.add(sig);
  sendJson("/api/metrics/client-error", {
    route: pathname,
    name: name.slice(0, 60),
    message: message.slice(0, 300),
  });
}
