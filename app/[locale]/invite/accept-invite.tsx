"use client";

import { useState } from "react";
import Link from "next/link";

/**
 * «Accept the invitation»: one button that tells the server which link
 * brought this signed-in person (`POST /api/invite`), then says what
 * happened in one calm line. Nothing is granted here: the days come when a
 * first practice session is finished (`lib/pay/invites.ts`).
 */
export type AcceptWords = { accept: string; busy: string; failed: string; start: string; outcomes: Record<string, string> };

const KEY: Record<string, string> = {
  accepted: "accepted",
  self: "self",
  "same-person": "samePerson",
  "already-invited": "alreadyInvited",
  "already-qualified": "alreadyQualified",
  unknown: "unknown",
  paused: "paused",
};

export function AcceptInvite({ code, words, startHref }: { code: string; words: AcceptWords; startHref: string }) {
  const [state, setState] = useState<{ kind: "idle" | "busy" | "failed" } | { kind: "done"; outcome: string }>({ kind: "idle" });

  async function accept() {
    setState({ kind: "busy" });
    try {
      const response = await fetch("/api/invite", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
      const body = (await response.json().catch(() => null)) as { outcome?: string } | null;
      setState(response.ok && body?.outcome ? { kind: "done", outcome: body.outcome } : { kind: "failed" });
    } catch {
      setState({ kind: "failed" });
    }
  }

  if (state.kind === "done") {
    return (
      <div className="flex min-w-0 flex-col gap-4" data-invite-outcome={state.outcome}>
        <p role="status" className="m-0 rounded-control border border-border-strong p-4 leading-relaxed text-fg-primary">
          {words.outcomes[KEY[state.outcome] ?? "unknown"]}
        </p>
        <Link href={startHref} className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90">
          {words.start}
        </Link>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <button
        type="button"
        onClick={accept}
        disabled={state.kind === "busy"}
        aria-busy={state.kind === "busy"}
        data-invite="accept"
        className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90 disabled:opacity-60"
      >
        {state.kind === "busy" ? words.busy : words.accept}
      </button>
      {state.kind === "failed" && (
        <p role="alert" className="m-0 text-sm leading-relaxed text-danger">
          {words.failed}
        </p>
      )}
    </div>
  );
}
