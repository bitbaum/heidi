"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { RecordingStatus } from "@/lib/domain/review/recordings";

/** Approve or decline one recording, after listening; the list is read again from the server. */
export function DecideRecording({ id, status, approve, reject }: { id: string; status: RecordingStatus; approve: string; reject: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function decide(next: "approved" | "rejected") {
    setBusy(true);
    try {
      const response = await fetch("/api/owner/recordings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, status: next }),
      });
      if (response.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const button = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-60";
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {status !== "approved" && (
        <button type="button" data-decide="approved" disabled={busy} onClick={() => void decide("approved")} className={button}>
          ✓ {approve}
        </button>
      )}
      {status !== "rejected" && (
        <button type="button" data-decide="rejected" disabled={busy} onClick={() => void decide("rejected")} className={button}>
          ✗ {reject}
        </button>
      )}
    </div>
  );
}
