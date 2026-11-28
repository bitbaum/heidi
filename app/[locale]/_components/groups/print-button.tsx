"use client";

/** «Drucken» on a poster: the browser's own print dialog, nothing else. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90">
      {label}
    </button>
  );
}
