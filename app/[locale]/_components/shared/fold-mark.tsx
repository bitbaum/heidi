/**
 * The mark on a line that unfolds (`<details className="group">`): it turns
 * over when the line is open. One drawing for every fold-out on the site.
 */
export function FoldMark() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 transition-transform group-open:rotate-180">
      <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
