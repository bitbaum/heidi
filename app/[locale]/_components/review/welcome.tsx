import type { Dictionary } from "@/lib/i18n";
import { ViaNote } from "./via-note";

/**
 * The first thing a native-speaker reader sees, on whichever review page
 * their link opened.
 *
 * It answers, in this order, what somebody who was sent a link wants to
 * know before giving it a minute: why me, what is this for, what do you
 * want from me, and what happens to what I say. The last is small print on
 * purpose and still on the page, not behind a link.
 */
export function Welcome({ t }: { t: Dictionary["nativeReview"] }) {
  return (
    <div className="mt-6 max-w-measure rounded-control border border-border-subtle bg-surface-raised p-5" data-review-welcome>
      <ViaNote />
      <p className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{t.hello}</p>
      <p className="mt-2 text-base leading-relaxed text-fg-secondary">{t.intro}</p>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">{t.kept}</p>
    </div>
  );
}
