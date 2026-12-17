import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { LOCALE_NAMES, MENU_ORDER } from "@/lib/i18n/locales";
import { href, navGroups, WELCOME, type NavGroup, type Route, type RouteKey } from "@/lib/i18n/routes";
import { FeedbackLink } from "./feedback-link";
import { LanguageLink } from "./language-link";

const LINK = "inline-flex min-h-11 min-w-11 items-center text-sm text-fg-secondary hover:text-fg-primary";
const HEADING = "font-mono text-caption uppercase tracking-caps text-fg-muted";

/**
 * The footer: the same groups as the menu, said once.
 *
 * It is the site's own structure (`navGroups()`, the function the header
 * calls), so the footer cannot drift from the menu and a new route appears in
 * both by existing. What changed, and why:
 *
 *   - NO «Benutzen» COLUMN. It held two links, Start and Chat. The wordmark
 *     above is the start page and the chat is the first entry under «Üben»,
 *     so the column was a heading over two things already on the screen.
 *   - NO BOXED «Für Organisationen» BUTTON above the columns. It was the
 *     only bordered box in the footer and the same link was in the «Über
 *     Heidi» column under it: one page offered twice, once shouting.
 *   - TWO BALANCED COLUMNS on a phone: what you learn and what you do with it
 *     on the left, everything about the project on the right. Four headings
 *     in a two-by-two grid left a ragged hole under the short ones.
 *
 * The bottom row is what people come to a footer for — feedback, settings,
 * privacy, the Impressum. Settings has a reason to be here that is not
 * taste: signed in it lives in the avatar menu, a client component, so with
 * JavaScript off a footer link is the only route to it.
 *
 * A server component: nothing here reacts to anything.
 */
/**
 * `endonym`: the request's course's own name for itself (`DisplayVariety.endonym`), handed down by the layout.
 * `hidden`: the menu's pages that course has nothing on (`course/offers.ts`).
 */
export function SiteFooter({ locale, dict, endonym, hidden = [] }: { locale: Locale; dict: Dictionary; endonym: string; hidden?: readonly RouteKey[] }) {
  const year = new Date().getFullYear();
  const groups = navGroups(hidden);
  const of = (group: NavGroup) => groups.find((g) => g.group === group)?.routes ?? [];
  // The chat is something you do: first under «Üben». Start is the wordmark.
  const practise = [...of("use").filter((r) => r.key !== "home"), ...of("practise")];

  return (
    <footer className="border-t border-border-subtle bg-surface-raised">
      <div className="mx-auto w-full max-w-shell px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 min-w-0 lg:col-span-1">
            <Link href={href(locale, "")} prefetch={false} className="inline-flex min-h-11 items-center font-heading text-xl font-semibold tracking-display text-fg-primary">
              Heidi
            </Link>
            <p className="mb-0 max-w-[36ch] text-sm leading-relaxed text-fg-secondary">{dict.footer.tagline}</p>
            <p className="mb-0 mt-3 font-mono text-caption uppercase tracking-caps text-fg-muted">
              {endonym} · {dict.footer.place}
            </p>
          </div>
          <div className="flex min-w-0 flex-col gap-8 lg:contents">
            <Column id="footer-learn" title={dict.nav.groupLearn} routes={of("learn")} locale={locale} dict={dict} />
            <Column id="footer-practise" title={dict.nav.groupPractise} routes={practise} locale={locale} dict={dict} />
          </div>
          {/* Together, and under it the page a visitor sees: signed in, `/`
              is the dashboard, and this is the way back to the home page. */}
          <div className="flex min-w-0 flex-col gap-8 lg:contents">
            <Column id="footer-together" title={dict.nav.groupTogether} routes={of("together")} locale={locale} dict={dict} />
            <Column
              id="footer-about"
              title={dict.nav.groupAbout}
              routes={of("about")}
              locale={locale}
              dict={dict}
              first={{ href: href(locale, WELCOME), label: dict.nav.welcome }}
            />
          </div>
        </div>

        <nav aria-labelledby="footer-languages" className="mt-8 border-t border-border-subtle pt-6">
          <h2 id="footer-languages" className={HEADING}>
            {dict.footer.languageTitle}
          </h2>
          {/* Two columns on a phone, one row from a tablet: seven known names,
              each given a column wide enough that none is cut mid-word. */}
          <ul className="mt-1 grid grid-cols-2 gap-x-6 sm:flex sm:flex-wrap sm:gap-x-6">
            {MENU_ORDER.map((l) => (
              <li key={l}>
                <LanguageLink
                  language={l}
                  href={href(l, "")}
                  keepPage
                  hrefLang={l}
                  /* `lang` as well as `hrefLang`: the text is the language's
                     own name for itself, so a screen reader switches voice. */
                  lang={l}
                  prefetch={false}
                  aria-current={l === locale ? "true" : undefined}
                  className={`inline-flex min-h-11 min-w-11 items-center break-words text-sm hover:text-fg-primary ${
                    l === locale ? "font-semibold text-fg-primary" : "text-fg-secondary"
                  }`}
                >
                  {LOCALE_NAMES[l]}
                </LanguageLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 border-t border-border-subtle pt-4">
          <nav aria-label={dict.footer.projectTitle} className="flex flex-wrap items-center gap-x-6">
            <FeedbackLink label={dict.shell.feedback} className="text-sm text-fg-secondary hover:text-fg-primary" />
            {/* `plans` always: the page says what is true, and while nothing is
                sold it offers to tell people when. `investors` is here because
                it was reachable from nowhere else. */}
            {(["plans", "organisations", "settings", "privacy", "impressum", "investors"] as const).map((key) => (
              <Link key={key} href={href(locale, key)} prefetch={false} className={LINK}>
                {dict.nav[key]}
              </Link>
            ))}
          </nav>
          <p className="mb-0 mt-3 text-sm leading-relaxed text-fg-muted">
            © {year} · {dict.footer.rights} · {dict.footer.builtOn} {dict.footer.openSource}: {dict.footer.openSourceNote}
          </p>
        </div>
      </div>
    </footer>
  );
}

function Column({
  id,
  title,
  routes,
  locale,
  dict,
  first,
}: {
  id: string;
  title: string;
  routes: readonly Route[];
  locale: Locale;
  dict: Dictionary;
  /** A link that is not one of the group's routes, shown before them. */
  first?: { href: string; label: string };
}) {
  return (
    <nav aria-labelledby={id} className="min-w-0">
      <h2 id={id} className={HEADING}>
        {title}
      </h2>
      <ul className="mt-1 flex flex-col">
        {first && (
          <li>
            <Link href={first.href} prefetch={false} className={LINK} data-footer-welcome>
              {first.label}
            </Link>
          </li>
        )}
        {routes.map((route) => (
          <li key={route.key}>
            {/* No prefetch down here: the header already has these routes. */}
            <Link href={href(locale, route.segment)} prefetch={false} className={LINK}>
              {dict.nav[route.key]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
