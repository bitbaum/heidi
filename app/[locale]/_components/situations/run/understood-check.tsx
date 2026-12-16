"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { understood, type Understood } from "@/lib/domain/speaking/understood";
import { useDisplay } from "../../course/use-display";

type State = { at: "idle" } | { at: "busy" } | { at: "failed" } | { at: "done"; heard: string; verdict: Understood };

/**
 * «Did a machine understand me?» after a line was said aloud
 * (`lib/domain/speaking/understood.ts` for what it can and cannot say).
 *
 * ON A TAP, NEVER BY ITSELF. A dialect take stays on the device; that is the
 * rule of the speaking screen and it holds here until the learner presses
 * this, with what pressing it does printed beside it: this one recording is
 * sent once to be written down, and is not kept. Declared on the privacy
 * page (`spokenLineHeard`).
 *
 * WHAT COMES BACK IS STANDARD GERMAN, and the screen says so before and
 * after, with the way to the page that explains why. It is shown as what the
 * machine understood, never as what the learner said.
 */
export function UnderstoodCheck({ url, meant, t, locale }: { url: string; meant: string; t: Dictionary["situationRun"]["turn"]; locale: Locale }) {
  const display = useDisplay();
  const [state, setState] = useState<State>({ at: "idle" });

  async function ask() {
    setState({ at: "busy" });
    try {
      // The take as the page already holds it for playback: read once, sent once.
      const audio = await (await fetch(url)).blob();
      const body = new FormData();
      body.set("audio", audio);
      // The language the recogniser WRITES. There is no code for the dialect, and no model that writes it.
      body.set("locale", "de");
      const response = await fetch("/api/transcribe", { method: "POST", body });
      const data = (await response.json()) as { text?: unknown };
      if (!response.ok || typeof data.text !== "string") return setState({ at: "failed" });
      setState({ at: "done", heard: data.text, verdict: understood(meant, data.text) });
    } catch {
      setState({ at: "failed" });
    }
  }

  const why = (
    <Link href={href(locale, "technology")} className="text-link underline underline-offset-4 hover:text-accent">
      {t.understoodWhy}
    </Link>
  );

  return (
    <div className="mt-6 border-t border-border-subtle pt-5" data-understood={state.at}>
      {state.at !== "done" && (
        <>
          <button
            type="button"
            onClick={() => void ask()}
            disabled={state.at === "busy"}
            className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-60"
          >
            {state.at === "busy" ? t.understoodBusy : t.understoodAsk}
          </button>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-muted">
            {state.at === "failed" ? t.understoodFailed : t.understoodNote} {why}
          </p>
        </>
      )}
      {state.at === "done" && (
        <div role="status">
          <p className="kicker mb-0">{t.understoodHeard}</p>
          {state.verdict === "nothing" ? (
            <p className="mb-0 mt-2 text-base leading-relaxed text-fg-primary">{t.understoodNone}</p>
          ) : (
            <>
              <p lang={display.bridgeTag} className="mb-0 mt-2 wrap-anywhere text-lg leading-snug text-fg-primary">
                «{state.heard}»
              </p>
              <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary" data-understood-verdict={state.verdict}>
                {state.verdict === "same" ? `✓ ${t.understoodYes}` : fill(t.understoodPart, { meaning: meant.replace(/[.!?…]+$/u, "") })}
              </p>
            </>
          )}
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-muted">
            {t.understoodStandard} {why}
          </p>
        </div>
      )}
    </div>
  );
}
