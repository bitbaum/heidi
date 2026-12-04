import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ENDING_QUIET } from "../shared/ending";

/**
 * «Zusammen üben» on the practice page: challenge somebody, or run a live
 * round. Two doors and nothing else; each opens its own page. `subject` is
 * what this practice page is about, so a challenge made from a situation's
 * practice is about that situation.
 */
/** The exercises' primary button (`PRIMARY` in exercises/actions), restated:
 * that module is a client module, and a server component reading a constant
 * from it gets a client reference, not the string. */
const DOOR =
  "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90";

export function PlayTogether({ t, locale, subject, stammtisch }: { t: Dictionary["play"]; locale: Locale; subject?: string; stammtisch?: Dictionary["stammtisch"] }) {
  const challenge = `${href(locale, "play/new")}${subject && subject !== "all" ? `?subject=${encodeURIComponent(subject)}` : ""}`;
  return (
    <section aria-labelledby="play-together" className="mb-10 border-t border-border-subtle pt-10" data-play-together>
      <h2 id="play-together" className="mb-2 font-heading text-2xl font-semibold tracking-display text-fg-primary">
        {t.title}
      </h2>
      <p className="mb-6 max-w-measure text-base leading-relaxed text-fg-secondary">{t.lead}</p>
      <div className="grid-cols-safe grid gap-6 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <h3 className="mb-0 font-heading text-lg font-semibold text-fg-primary">{t.challengeTitle}</h3>
          <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.challengeLead}</p>
          <Link href={challenge} className={`${DOOR} self-start`}>
            {t.challengeCreate}
          </Link>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <h3 className="mb-0 font-heading text-lg font-semibold text-fg-primary">{t.liveTitle}</h3>
          <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.liveLead}</p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            <Link href={href(locale, "play/host")} className={DOOR}>
              {t.liveHost}
            </Link>
            <Link href={href(locale, "play")} className={ENDING_QUIET}>
              {t.liveJoin}
            </Link>
          </div>
        </div>
      </div>
      {stammtisch && (
        <div className="mt-8 flex min-w-0 flex-col gap-3" data-stammtisch-door>
          <h3 className="mb-0 font-heading text-lg font-semibold text-fg-primary">{stammtisch.doorTitle}</h3>
          <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{stammtisch.doorLead}</p>
          <Link href={href(locale, "stammtisch")} className={`${DOOR} self-start`}>
            {stammtisch.door}
          </Link>
        </div>
      )}
    </section>
  );
}
