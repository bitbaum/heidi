"use client";

import { CTA } from "../shared/cta";

const QUIET = "inline-flex min-h-12 items-center text-sm text-link underline underline-offset-4 hover:text-accent";

/** «Drucken» on a poster: the browser's own print dialog, nothing else. */
export function PrintButton({ label, quiet = false }: { label: string; /** A text link, beside a page's own main action. */ quiet?: boolean }) {
  return (
    <button type="button" onClick={() => window.print()} className={quiet ? QUIET : CTA}>
      {label}
    </button>
  );
}
