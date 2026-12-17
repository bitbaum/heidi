"use client";

import { useEffect } from "react";
import { funnelStep } from "@/lib/browser/funnel";
import type { FunnelStep } from "@/lib/domain/metrics/funnel";

/** A funnel step reached by showing a page (`lib/browser/funnel.ts`), once per tab session. Draws nothing. */
export function FunnelView({ step }: { step: FunnelStep }) {
  useEffect(() => {
    funnelStep(step);
  }, [step]);
  return null;
}
