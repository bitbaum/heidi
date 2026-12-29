import Link from "next/link";
import { SiteFooter as Footer, type LinkProps } from "@bitbaum/sitekit/react";
import { brandChrome } from "@bitbaum/design-tokens/brand";
import { brand } from "@/lib/config/brand";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { LOCALE_NAMES, MENU_ORDER } from "@/lib/i18n/locales";
import { href, navGroups, WELCOME, type NavGroup, type Route, type RouteKey } from "@/lib/i18n/routes";
import { FeedbackLink } from "./feedback-link";
import { LanguageLink } from "./language-link";

const HEADING = "font-mono text-caption uppercase tracking-caps text-fg-muted";

/** No prefetch down here: the header already has these routes. */
function FooterLink(props: LinkProps) {
  return <Link prefetch={false} {...props} />;
}

/**
 * The footer: the same groups as the menu, said once. @bitbaum/sitekit's
 * `SiteFooter`, given Heidi's groups, words and tokens (`--sk-*`).
 *
 * It is the site's own structure (`navGroups()`, the function the header
 * calls), so the footer cannot drift from the menu and a new route appears in
 * both by existing. What changed, and why:
 *
 *   - NO «Benutzen» COLUMN. It held two links, Start and Chat. The wordmark
 *     above is the start page and the chat is the first entry under «Üben»,
 *     so the column was a heading over two things already on the screen.
 *   - NO BOXED «Für Organisationen» BUTTON above the columns: the same link
 *     is in the row at the foot.
 *   - TWO BALANCED COLUMNS on a phone (`footerNarrowFlow: "column"`): what
 *     you learn and what you do with it on the left, everything about the
 *     project on the right. Four headings in a two-by-two grid left a ragged
 *     hole under the short ones.
 *
 * The bottom rows are what people come to a footer for — the languages, then
 * feedback, settings, privacy, the Impressum — and the copyright line last.
 * Settings has a reason to be here that is not taste: signed in it lives in
 * the avatar menu, a client component, so with JavaScript off a footer link
 * is the only route to it.
 *
 * A server component: nothing here reacts to anything.
 *
 * `endonym`: the request's course's own name for itself (`DisplayVariety.endonym`), handed down by the layout.
 * `hidden`: the menu's pages that course has nothing on (`course/offers.ts`).
 */
export function SiteFooter({ locale, dict, endonym, hidden = [] }: { locale: Locale; dict: Dictionary; endonym: string; hidden?: readonly RouteKey[] }) {
  const year = new Date().getFullYear();
  const groups = navGroups(hidden);
  const of = (group: NavGroup) => groups.find((g) => g.group === group)?.routes ?? [];
  const links = (routes: readonly Route[]) => routes.map((route) => ({ href: href(locale, route.segment), label: dict.nav[route.key] }));
  // The chat is something you do: first under «Üben». Start is the wordmark.
  const practise = [...of("use").filter((r) => r.key !== "home"), ...of("practise")];

  return (
    <Footer
      appearance="application"
      chrome={{ ...brandChrome(brand), tagline: dict.footer.tagline, footerNote: dict.footer.tagline }}
      Link={FooterLink}
      label={dict.nav.menu}
      brandHref={href(locale, "")}
      brand={<span className="font-heading text-xl font-semibold tracking-display text-fg-primary">{brand.name}</span>}
      brandExtra={
        <span className="block font-mono text-caption uppercase tracking-caps text-fg-muted">
          {endonym} · {dict.footer.place}
        </span>
      }
      brandColumn
      footerColumns={5}
      footerNarrowFlow="column"
      groups={[
        { label: dict.nav.groupLearn, links: links(of("learn")) },
        { label: dict.nav.groupPractise, links: links(practise) },
        { label: dict.nav.groupTogether, links: links(of("together")) },
        // Together, and under it the page a visitor sees: signed in, `/` is
        // the dashboard, and this is the way back to the home page.
        {
          label: dict.nav.groupAbout,
          links: [{ href: href(locale, WELCOME), label: dict.nav.welcome, data: { "data-footer-welcome": "" } }, ...links(of("about"))],
        },
      ]}
      copyright={
        <span className="block text-sm leading-relaxed text-fg-muted">
          © {year} · {dict.footer.rights} · {dict.footer.builtOn} {dict.footer.openSource}: {dict.footer.openSourceNote}
        </span>
      }
      extra={
        <>
          <div role="navigation" aria-labelledby="footer-languages" className="order-first basis-full">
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
                    data-langkit-exception={`language-name-${l}`}
                    prefetch={false}
                    aria-current={l === locale ? "true" : undefined}
                    className="inline-flex min-h-11 min-w-11 items-center break-words text-sm"
                  >
                    <span className={l === locale ? "font-semibold text-fg-primary" : "text-fg-secondary hover:text-fg-primary"}>{LOCALE_NAMES[l]}</span>
                  </LanguageLink>
                </li>
              ))}
            </ul>
          </div>
          <div
            role="navigation"
            aria-label={dict.footer.projectTitle}
            className="order-first flex basis-full flex-wrap items-center gap-x-6 border-t border-border-subtle pt-4 text-fg-secondary"
          >
            <FeedbackLink label={dict.shell.feedback} className="text-sm text-fg-secondary hover:text-fg-primary" />
            {/* `plans` always: the page says what is true, and while nothing is
                sold it offers to tell people when. `investors` is here because
                it was reachable from nowhere else. */}
            {(["help", "plans", "organisations", "settings", "privacy", "impressum", "investors"] as const).map((key) => (
              <Link key={key} href={href(locale, key)} prefetch={false} className="inline-flex min-h-11 min-w-11 items-center text-sm hover:text-fg-primary">
                {dict.nav[key]}
              </Link>
            ))}
          </div>
        </>
      }
    />
  );
}
