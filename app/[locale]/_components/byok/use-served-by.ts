"use client";

import { useEffect, useState } from "react";
import { findProvider } from "@/lib/domain/model/providers";
import type { ByokConfig } from "@/lib/domain/model/byok";

/**
 * The vendor that served the last turn (AI02), for the picker's advanced
 * view: the reader's own key names its vendor itself; a managed turn is
 * asked of `/api/model/served-by`, which reads the chains this deployment
 * runs. Vendor names only. Unknown: null, and nothing is shown.
 */
const known = new Map<string, string | null>();

export function useServedBy(served: string, byok: ByokConfig | null): { provider: string | null; own: boolean } {
  const own = Boolean(byok && served && byok.model === served);
  const [, setAsked] = useState(0);
  useEffect(() => {
    if (!served || own || known.has(served)) return;
    let gone = false;
    fetch(`/api/model/served-by?model=${encodeURIComponent(served)}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { provider?: unknown } | null) => {
        known.set(served, typeof body?.provider === "string" ? body.provider : null);
        if (!gone) setAsked((n) => n + 1);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [served, own]);
  const provider = !served ? null : own ? (findProvider(byok!.provider)?.label ?? null) : (known.get(served) ?? null);
  return { provider, own };
}
