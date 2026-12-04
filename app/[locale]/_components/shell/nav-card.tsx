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
  narrow = false,
}: {
  route: Route;
  locale: Locale;
  dict: Dictionary;
  current?: boolean;
  /** Closes the panel the card sits in, when it sits in one. */
  onPick?: () => void;
  /**
   * Five cards across a 1024px panel leave a label 116px, and «Gepflogenheiten»
   * is 128: it was drawn clipped the day the page was added. A narrow card puts
   * the icon above the words until the panel is wide enough for both side by side.
   */
  narrow?: boolean;
}) {
  const blurb = (dict.nav.blurbs as Record<string, string>)[route.key];
  return (
    <Link
      href={href(locale, route.segment)}
      prefetch={false}
      onClick={onPick}
      aria-current={current ? "page" : undefined}
      className={`group flex h-full rounded-control border p-4 ${narrow ? "flex-col gap-2 xl:flex-row xl:gap-3" : "gap-3"} transition-colors hover:border-border-strong hover:bg-surface-raised ${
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
