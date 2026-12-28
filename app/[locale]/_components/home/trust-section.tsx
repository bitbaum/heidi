import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import type { DisplayVariety } from "@/lib/variety/display";
import { SectionHeading } from "../shared/section-heading";

/**
 * Why a reader can believe the Zurich German on this site — the one thing
 * that sets Heidi apart from asking a general chatbot, and until 2026-11-28
 * it was said nowhere on the home page.
 *
 * Three cards, each a thing that exists and a page that shows it: the check
 * between the model and the reader, the native speakers who read the lines,
 * and the page where the measured numbers are.
 *
 * THE EXAMPLES ARE REAL. Both were caught on live answers on 2026-11-26 and
 * are recorded in the pack (`caught`) and in `lib/variety/repair.ts`: a
 * Standard German word in a line labelled Zurich German, replaced by the
 * form the pack names. Nothing here is a made-up showcase.
 *
 * A DIALECT COURSE'S SECTION: the front page draws it for a course taught
 * beside a language its learner knows (`home-view.tsx`), with that course's
 * own words (`variety.caught`: the words, from the pack; what replaced them,
 * from the repair itself).
 */
export function TrustSection({ locale, t, variety }: { locale: Locale; t: Dictionary["home"]["trust"]; variety: Pick<DisplayVariety, "caught" | "tag" | "dir"> }) {
  const cards = [
    { title: t.checkTitle, body: t.checkBody, cta: t.checkCta, href: href(locale, "method"), example: true },
    // To the situations, where «Not right?» sits under every line: the line review itself is by invitation from /manage.
    { title: t.nativeTitle, body: t.nativeBody, cta: t.nativeCta, href: href(locale, "situations"), example: false },
    { title: t.openTitle, body: t.openBody, cta: t.openCta, href: href(locale, "models"), example: false },
  ];
  return (
    <section className="reveal border-t border-border-subtle py-14 sm:py-24" aria-labelledby="trust" data-home-trust>
      <SectionHeading id="trust" title={t.title} lead={t.lead} />
      <ul className="mt-10 grid grid-cols-safe gap-4 p-0 lg:grid-cols-3">
        {cards.map((card) => (
          <li key={card.title} className="flex min-w-0 list-none flex-col rounded-control border border-border-subtle bg-surface-raised p-5">
            <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{card.title}</h3>
            <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{card.body}</p>
            {card.example && variety.caught.length > 0 && (
              <div className="mt-4">
                <p className="kicker mb-2">{t.caught}</p>
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {variety.caught.map((pair) => (
                    <li key={pair.from} className="font-heading text-lg">
                      <s lang="de" className="text-fg-muted">{pair.from}</s>
                      <span aria-hidden="true" className="px-2 text-fg-muted">→</span>
                      <span className="sr-only"> → </span>
                      <span lang={variety.tag} dir={variety.dir} className="font-semibold text-dialect">{pair.to}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {card.href && (
              <Link href={card.href} className="mt-auto inline-flex min-h-11 items-center pt-4 text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
                {card.cta} →
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
