import Image from "next/image";
import { CONTACT_EMAIL, SITE_HOST, SITE_URL } from "@/lib/config/site";
import { brand } from "@/lib/config/brand";
import { METRICS, METRICS_READ_ON, offersFor, SECTIONS, type Interest, type Section } from "@/lib/config/investors";
import { PrintButton } from "../_components/groups/print-button";
import { SlidesButton } from "./slides-button";

/**
 * THE PRESENTATION, one component for both doors: the password page
 * (`/investors`) and a personal link (`/investors/<token>`).
 *
 * Every word and figure comes from `lib/config/investors.ts`, where they are
 * checked, so there is nothing to update twice. `about` and `ask` are the
 * owner's own words, written on `/manage/investors` and kept in the database:
 * the repository is public and they are nobody else's business. Empty, their
 * page is not shown.
 *
 * ENGLISH, and marked so (`lang`), whatever language the site around it is in.
 *
 * ON PAPER each part is one landscape page (`[data-deck]` in globals.css), so
 * "Save as PDF" gives a file somebody can forward. FULL SCREEN each part is one
 * slide (`slides-button.tsx`). `numbers` is where the costs and the 24-month
 * model are, for this reader.
 */
export function Presentation({ interest, preparedFor, numbers, about, ask }: { interest: Interest; preparedFor?: string; numbers: string; about?: string; ask?: string }) {
  return (
    <div lang="en" data-deck>
      <header data-slide className="grid grid-cols-safe items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.4fr_1fr] print:grid-cols-[1.6fr_1fr] print:py-0">
        <div className="min-w-0">
          <p className="kicker m-0">{preparedFor ? `Prepared for ${preparedFor}` : "Presentation"} · {METRICS_READ_ON}</p>
          <h1 className="headline mt-3 max-w-[16ch] text-title">Understand Swiss German.</h1>
          <p className="mb-0 mt-5 max-w-measure text-lead leading-relaxed text-fg-secondary">
            {brand.name} is for people who know German and still cannot follow what is said at work, at the doctor’s or in the school chat.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={`${SITE_URL}/en`} className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90">
              Try it: {SITE_HOST}
            </a>
            <span data-screen-only className="flex flex-wrap gap-x-6 print:hidden">
              <a href={numbers} className="inline-flex min-h-12 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
                The numbers
              </a>
              <SlidesButton />
              <PrintButton label="Save as PDF" quiet />
            </span>
          </div>
        </div>
        <figure className="m-0 justify-self-center lg:justify-self-end">
          <Image
            src="/investors/home-phone.webp"
            alt="The start page on a phone: a message in dialect, and what it means"
            width={780}
            height={1688}
            priority
            unoptimized
            className="h-auto w-[17rem] rounded-control border border-border-subtle shadow-lift print:w-[62mm]"
          />
        </figure>
      </header>

      {SECTIONS.map((section) => (
        <Slide key={section.id} section={section} />
      ))}

      {(about || ask) && (
        <section data-slide id="people" className={SLIDE}>
          {about && (
            <>
              <h2 className={HEADLINE}>Who is behind it</h2>
              <p className={TEXT}>{about}</p>
            </>
          )}
          {ask && (
            <>
              <h2 className={`${HEADLINE} ${about ? "mt-12" : ""}`}>What we are looking for</h2>
              <p className={TEXT}>{ask}</p>
            </>
          )}
        </section>
      )}

      <section data-slide id="next" className={SLIDE}>
        <p className="kicker m-0">The next step</p>
        <h2 className={`${HEADLINE} mt-3`}>{interest === "both" ? "Two ways in. Both start with a conversation." : "It starts with a conversation."}</h2>
        <div className={`mt-8 grid grid-cols-safe gap-8 ${interest === "both" ? "md:grid-cols-2 print:grid-cols-2" : ""}`}>
          {offersFor(interest).map((offer) => (
            <div key={offer.title} className="min-w-0 border-t border-border-strong pt-4">
              <h3 className="m-0 font-heading text-xl font-semibold text-fg-primary">{offer.title}</h3>
              <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{offer.text}</p>
              <ul className="mb-0 mt-3 grid max-w-measure gap-2 pl-5 text-base leading-relaxed text-fg-secondary">
                {offer.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-8 text-base">
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-link underline underline-offset-4 hover:text-accent">
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>

      <section data-slide id="check-it" className={SLIDE}>
        <p className="kicker m-0">How to check all of this</p>
        <h2 className={`${HEADLINE} mt-3`}>Every figure, and where to see it.</h2>
        <dl className="m-0 mt-8 grid grid-cols-safe gap-x-10 sm:grid-cols-2 print:mt-5 print:grid-cols-3">
          {METRICS.map((metric) => (
            <div key={metric.label} className="min-w-0 border-t border-border-subtle py-3 print:py-2">
              <dt className="text-sm text-fg-secondary">{metric.label}</dt>
              <dd className="m-0 wrap-anywhere font-medium text-fg-primary">
                {metric.value} <span className="block text-sm font-normal text-fg-muted">{metric.verify}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mb-0 mt-6 text-sm text-fg-muted">Counted {METRICS_READ_ON}. If something here is overstated, that is a mistake: please tell us.</p>
      </section>
    </div>
  );
}

const SLIDE = "scroll-mt-anchor border-t border-border-subtle py-12 sm:py-20 print:border-0 print:py-0";
const HEADLINE = "headline mb-0 max-w-[24ch] text-title";
const TEXT = "mb-0 mt-5 max-w-measure whitespace-pre-line text-lead leading-relaxed text-fg-secondary";

function Slide({ section }: { section: Section }) {
  const many = (section.figures?.length ?? 0) > 2;
  return (
    <section data-slide id={section.id} aria-labelledby={`${section.id}-title`} className={SLIDE}>
      <p className="kicker m-0">{section.title}</p>
      <h2 id={`${section.id}-title`} className={`${HEADLINE} mt-3`}>
        {section.headline}
      </h2>
      {section.figures && (
        <dl className={`m-0 mt-8 grid grid-cols-2 gap-x-6 gap-y-8 ${many ? "lg:grid-cols-4 print:grid-cols-4" : "max-w-measure"}`}>
          {section.figures.map((figure) => (
            <div key={figure.label} className="flex min-w-0 flex-col-reverse justify-end">
              <dt className="mt-1 text-sm leading-snug text-fg-secondary">{figure.label}</dt>
              <dd className="m-0 font-heading text-title font-semibold leading-none text-fg-primary">{figure.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {section.body.map((paragraph) => (
        <p key={paragraph.slice(0, 40)} className={TEXT}>
          {paragraph}
        </p>
      ))}
      {section.points && (
        <dl className="m-0 mt-8 grid grid-cols-safe gap-x-10 gap-y-6 md:grid-cols-2 print:grid-cols-2">
          {section.points.map((point) => (
            <div key={point.title} className="min-w-0 border-t border-border-strong pt-3">
              <dt className="font-heading text-xl font-semibold text-fg-primary">{point.title}</dt>
              <dd className="m-0 mt-1 text-base leading-relaxed text-fg-secondary">{point.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {section.links && (
        <ul className="m-0 mt-8 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
          {section.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} rel={link.href.startsWith("http") ? "noreferrer" : undefined} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
                {link.label} →
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
