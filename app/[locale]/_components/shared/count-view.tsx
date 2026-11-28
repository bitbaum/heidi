"use client";

import { useEffect } from "react";
import { count } from "@/lib/browser/count";

/**
 * One step of a visitor's path, counted once when the page is shown
 * (`go:<step>` in `lib/domain/usage/keys.ts`). Draws nothing.
 */
export function CountView({ step }: { step: string }) {
  useEffect(() => {
    count(`go:${step}`);
  }, [step]);
  return null;
}
