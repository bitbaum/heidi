"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { signInPath } from "@/lib/auth/paths";
import { REAUTH_EVENT, cameBackToDelete, reauthReturn } from "@/lib/auth/reauth";
import type { Dictionary } from "@/lib/i18n";

/**
 * Under the account panel, whose last control is «delete account».
 *
 * Deleting with a session too old to confirm it was a dead end: the server's
 * 400 `SESSION_EXPIRED` and a sentence, nothing to press (QA, 2026-12-06). When
 * that happens (`REAUTH_EVENT`, from the auth client's own error hook) this
 * says what to do in the page's language and gives the button that does it:
 * sign out, sign in, and land back here (`?confirm=delete`), where one line
 * says the delete can now be confirmed.
 */
export function ReauthNotice({ t, accountPath }: { t: Dictionary["auth"]["reauth"]; accountPath: string }) {
  const [state, setState] = useState<"idle" | "again" | "back">("idle");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Read after mount: the address is the browser's, and the server rendered without it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (cameBackToDelete(window.location.search)) setState("back");
    const onExpired = () => setState("again");
    window.addEventListener(REAUTH_EVENT, onExpired);
    return () => window.removeEventListener(REAUTH_EVENT, onExpired);
  }, []);

  useEffect(() => {
    if (state !== "idle") box.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [state]);

  if (state === "idle") return null;

  const signInAgain = async () => {
    setBusy(true);
    // A new session is what the server asks for: the old one is ended first,
    // or the sign-in page would send a signed-in person straight back.
    await authClient.signOut().catch(() => undefined);
    window.location.assign(signInPath(reauthReturn(accountPath)));
  };

  return (
    <div ref={box} data-reauth={state} className="mt-4 min-w-0 rounded-control border border-border-strong px-4 py-3">
      {state === "back" ? (
        <p role="status" className="mb-0 text-base leading-relaxed text-fg-primary">
          {t.back}
        </p>
      ) : (
        <>
          <p role="alert" className="mb-0 text-base leading-relaxed text-fg-primary">
            {t.again}
          </p>
          <button
            type="button"
            onClick={signInAgain}
            disabled={busy}
            className="mt-3 inline-flex min-h-11 items-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90 disabled:opacity-60"
          >
            {t.action}
          </button>
        </>
      )}
    </div>
  );
}
