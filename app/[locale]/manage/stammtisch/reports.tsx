"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OperatorWords } from "@/lib/i18n/dictionaries/operator";

// Restated from `../frame`: that is a server module, and a client file must not pull it in.
const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";

type Words = OperatorWords["stammtisch"]["reports"];
/** Where a report came from: a Stammtisch table, an exchange profile, or a private exchange conversation. */
export type ReportSource = "table" | "exchange" | "exchange-conversation" | "group" | "play";
type Row = { id: string; name: string; reason: string; source: ReportSource; excerpt: { body: string; flag: string }[] };

/**
 * The reports waiting for a decision: where from, who, why, what they last
 * wrote, and the two answers. A report from the language exchange says so,
 * and its second answer is not the Stammtisch's hours out but removal from
 * the exchange for good.
 */
export function Reports({ w, hours, reports }: { w: Words; hours: number; reports: Row[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function decide(id: string, resolution: "dismissed" | "suspended" | "removed") {
    setBusy(id);
    setFailed(false);
    try {
      const response = await fetch("/api/owner/stammtisch/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, resolution }),
      });
      if (!response.ok && response.status !== 404) setFailed(true);
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="st-reports" data-stammtisch-reports>
      <h2 id="st-reports" className="mb-1 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
      {failed && <p role="alert" className="mb-0 mt-2 text-sm font-medium text-danger">{w.failed}</p>}
      {reports.length === 0 ? (
        <p className="mb-0 mt-2 text-fg-secondary">{w.none}</p>
      ) : (
        <ul className="m-0 mt-4 flex max-w-measure list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
          {reports.map((r) => (
            <li key={r.id} className="py-4">
              {r.source !== "table" && <p className="kicker mb-1" data-report-source={r.source}>{w.sources[r.source]}</p>}
              <p className="mb-0 font-medium text-fg-primary wrap-anywhere">
                {w.about.replace("{name}", r.name)} · {(w.reasons as Record<string, string>)[r.reason] ?? w.reasons.other}
              </p>
              <p className="kicker mb-0 mt-3">{w.said}</p>
              {r.excerpt.length === 0 ? (
                <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.nothing}</p>
              ) : (
                <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
                  {r.excerpt.map((line, i) => (
                    <li key={i} className="text-sm text-fg-primary wrap-anywhere" data-report-note={line.flag.startsWith("note") ? "" : undefined}>
                      {/* The reporter's own words (`exchange/service.ts`, REPORT_NOTE_FLAG), told apart from what the reported person wrote. */}
                      {line.flag.startsWith("note") && <span className="mr-2 font-medium text-fg-muted">{w.note}</span>}
                      {line.body}
                      {line.flag !== "ok" && line.flag !== "note" && <span className="ml-2 text-fg-muted">({w.filtered})</span>}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={BUTTON} disabled={busy === r.id} onClick={() => decide(r.id, "dismissed")}>{w.dismiss}</button>
                {r.source === "table" ? (
                  <button type="button" className={BUTTON} disabled={busy === r.id} onClick={() => decide(r.id, "suspended")}>{w.suspend.replace("{h}", String(hours))}</button>
                ) : (
                  <button type="button" className={BUTTON} disabled={busy === r.id} onClick={() => decide(r.id, "removed")}>{r.source === "group" ? w.removeGroup : r.source === "play" ? w.removePlay : w.remove}</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
