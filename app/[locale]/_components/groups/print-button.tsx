"use client";

import { CTA } from "../shared/cta";

/** «Drucken» on a poster: the browser's own print dialog, nothing else. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={CTA}>
      {label}
    </button>
  );
}
