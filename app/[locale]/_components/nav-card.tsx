import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href, type Route } from "@/lib/i18n/routes";
import { NavIcon } from "./nav-icon";

/**
 * One page as a card: icon, name, and a line saying what is behind it.
 *
 * The header's panels and the «Über Heidi» hub on `/about` both list pages
 * this way, and a page listed in two places must look like the same page in
 * both — so the card is written once, here.
 */
export function NavCard({
  route,
  locale,
  dict,
  current = false,
  onPick,
}: {
  route: Route;
  locale: Locale;
  dict: Dictionary;
  current?: boolean;
  /** Closes the panel the card sits in, when it sits in one. */
  onPick?: () => void;
}) {
  const blurb = (dict.nav.blurbs as Record<string, string>)[route.key];
  return (
    <Link
      href={href(locale, route.segment)}
      prefetch={false}
      onClick={onPick}
      aria-current={current ? "page" : undefined}
      className={`group flex h-full gap-3 rounded-control border p-4 transition-colors hover:border-border-strong hover:bg-surface-raised ${
        current ? "border-border-strong" : "border-border-subtle"
      }`}
    >
      <NavIcon route={route.key} className="mt-0.5 text-fg-muted group-hover:text-accent" />
      <span className="min-w-0">
        <span className="block font-medium text-fg-primary">{dict.nav[route.key]}</span>
        {blurb && <span className="mt-0.5 block text-sm leading-snug text-fg-secondary">{blurb}</span>}
      </span>
    </Link>
  );
}
