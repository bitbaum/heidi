import type { Dictionary } from "@/lib/i18n";
import type { LanguageStatus } from "@/lib/config/languages";

/**
 * Whether a language can be learnt today, in one shape wherever it is said.
 *
 * Words, with a check for the one that exists. No filled pill and no colour:
 * black is the screen's one button and red is Swiss German text. "Written"
 * (the course exists and waits for speakers to check it) is a step quieter,
 * "Planned" quieter still — plain facts, not badges to look forward to.
 */
export function LanguageStatusMark({ status, t }: { status: LanguageStatus; t: Dictionary["languages"]["status"] }) {
  const available = status === "available";
  return (
    <span className={`shrink-0 whitespace-nowrap text-sm ${available ? "font-medium text-fg-primary" : status === "written" ? "text-fg-secondary" : "text-fg-muted"}`}>
      {available && <span aria-hidden="true">✓ </span>}
      {t[status]}
    </span>
  );
}
