"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { noteSignedInSurface, reportClientError } from "@/lib/browser/session-monitor";

/**
 * Invisible privacy-preserving monitor mounted once in the locale layout:
 * 1. For signed-in learners only, reports which study surface is being used
 *    (at most once per UTC day per tab — no URLs, content, or guest tracking).
 * 2. Reports uncaught browser errors and unhandled promise rejections to
 *    `/api/metrics/client-error` (scrubbed of PII) so failures surface in
 *    `/manage/health`.
 */
export function SessionMonitor({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname() || "/";

  useEffect(() => {
    if (!signedIn) return;
    noteSignedInSurface(pathname);
  }, [signedIn, pathname]);

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      const err = event.error ?? event.message;
      if (!err) return;
      reportClientError(window.location.pathname, err);
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      if (!event.reason) return;
      reportClientError(window.location.pathname, event.reason);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
