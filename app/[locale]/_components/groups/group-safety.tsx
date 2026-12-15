"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { ModalSheet } from "../shared/modal-sheet";
import { ReportBox, type Reported } from "../stammtisch/exchange/report-box";

type T = Dictionary["groups"]["safety"];
type Other = { actorId: string; displayName: string; blocked: boolean };

const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const LINK = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent";

/**
 * The people in a study group, each with «report or block», and the way out
 * of the group (PRD T01, T03). The report form is the exchange's own
 * (`ReportBox`), sent to the group's route (`/api/groups/<id>/report`). Leaving
 * keeps nothing from coming back: the invite link brings a member in again.
 */
export function GroupSafety({
  groupId,
  t,
  reasons,
  micT,
  locale,
  others,
  back,
}: {
  groupId: string;
  t: T;
  reasons: Dictionary["stammtisch"]["exchange"];
  micT: Dictionary["chat"];
  locale: Locale;
  others: readonly Other[];
  back: string;
}) {
  const router = useRouter();
  const [reporting, setReporting] = useState<Other | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function leave() {
    if (!window.confirm(t.leaveConfirm)) return;
    setBusy(true);
    setFailed(false);
    const response = await fetch(`/api/groups/${groupId}/leave`, { method: "POST" }).catch(() => null);
    setBusy(false);
    if (response?.ok) router.push(back);
    else setFailed(true);
  }

  const done: Record<Reported, string> = { reported: t.reported, reportedBlocked: t.reportedBlocked, blockedOnly: t.blockedOnly };

  return (
    <div className="flex min-w-0 max-w-measure flex-col gap-4" data-group-safety>
      {others.length > 0 && (
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
          {others.map((m) => (
            <li key={m.actorId} className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 py-2">
              <span className="min-w-0 wrap-anywhere text-base text-fg-primary">
                {m.displayName}
                {m.blocked && <span className="ml-2 text-sm text-fg-muted">({t.blocked})</span>}
              </span>
              <button type="button" className={LINK} onClick={() => setReporting(m)} data-group-report={m.actorId}>
                {fill(t.report, { name: m.displayName })}
              </button>
            </li>
          ))}
        </ul>
      )}
      {notice && <p role="status" className="mb-0 text-sm text-fg-secondary">{notice}</p>}
      <div>
        <p className="mb-2 text-sm text-fg-secondary">{t.leaveLead}</p>
        <button type="button" className={`${QUIET} text-danger`} disabled={busy} onClick={leave} data-group-leave>
          {t.leave}
        </button>
        {failed && <p role="alert" className="mb-0 mt-2 text-sm font-medium text-danger">{t.failed}</p>}
      </div>

      {reporting && (
        <ModalSheet title={fill(t.report, { name: reporting.displayName })} closeLabel={reasons.cancel} onClose={() => setReporting(null)}>
          <ReportBox
            t={reasons}
            micT={micT}
            locale={locale}
            name={reporting.displayName}
            profile=""
            lead={fill(t.reportLead, { name: reporting.displayName })}
            post={async (fields) => {
              const response = await fetch(`/api/groups/${groupId}/report`, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ member: reporting.actorId, ...fields }),
              });
              return response.ok;
            }}
            onCancel={() => setReporting(null)}
            onDone={(what) => {
              setReporting(null);
              setNotice(done[what]);
              // A block hides their messages from the thread: read it again.
              router.refresh();
            }}
          />
        </ModalSheet>
      )}
    </div>
  );
}
