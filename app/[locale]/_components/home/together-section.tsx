import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PlanArt } from "../../plans/plan-art";
import { SectionHeading } from "../shared/section-heading";

/**
 * «Learn together», on the public home page: the Stammtisch and a round
 * against somebody, with a picture and ONE button.
 *
 * G, 2026-12-06: "Heidi multiplayer is very important, and all those
 * additional things that we add, that makes us super unique, because
 * multiplayer indeed does need to be reflected in the marketing pages,
 * homepage." Both existed and the home page named neither.
 *
 * The button is the round (`/play`): it needs no account, so a visitor can
 * act on it from here. The Stammtisch needs one (people talk to each other
 * there), so it is the quiet link beside it and says so.
 *
 * One column on a phone, picture beside the words from `lg`, on
 * `grid-cols-safe` like every grid whose base is one column.
 */
export function TogetherSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.home.together;
  return (
    <section className="reveal border-t border-border-subtle py-14 sm:py-24" aria-labelledby="together" data-home-together>
      <div className="grid grid-cols-safe items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
        <div className="min-w-0">
          <SectionHeading id="together" kicker={dict.nav.groupTogether} title={t.title} lead={t.lead} />
          <ul className="m-0 mt-8 flex list-none flex-col gap-5 p-0">
            {[
              { title: dict.nav.play, body: t.play },
              { title: dict.nav.stammtisch, body: t.stammtisch },
            ].map((point) => (
              <li key={point.title} className="min-w-0 border-l-2 border-border-strong pl-4">
                <p className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{point.title}</p>
                <p className="mb-0 mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{point.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={href(locale, "play")} className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90" data-together-cta>
              {t.cta} →
            </Link>
            <Link href={href(locale, "stammtisch")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
              {dict.nav.stammtisch}
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-72 text-fg-primary lg:max-w-none">
          <PlanArt id="together" />
        </div>
      </div>
    </section>
  );
}
