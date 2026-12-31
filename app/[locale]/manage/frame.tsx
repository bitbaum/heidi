import Link from "next/link";
import { notFound } from "next/navigation";
import { NavScroll } from "@bitbaum/adminkit/react";
import { caller, claimFirstAdmin, type Caller } from "@/lib/domain/admin/access";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { AppTabs } from "../_components/shell/phone-frame";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { MANAGE_TABS } from "@/lib/phone/frame";
import { adminLang } from "@/lib/i18n/admin-lang";
import { promoteWords } from "@/lib/i18n/dictionaries/promote";

/**
 * The back office's frame (fleet AGENTS.md, "The back office"): the gate, the
 * five screens every product has in the same order, then this product's own.
 * Anybody who may not enter gets 404. English for now, like the owner pages
 * before it.
 */
export const SCREENS: readonly { id: string; title: string; admin?: boolean }[] = [
  { id: "", title: "Overview" },
  { id: "promote", title: "Promote" },
  { id: "inbox", title: "Inbox" },
  { id: "orgs", title: "Organizations", admin: true },
  { id: "people", title: "People", admin: true },
  { id: "help", title: "Needs people", admin: true },
  { id: "health", title: "Health" },
  { id: "money", title: "Money", admin: true },
  // Heidi's own.
  { id: "investors", title: "Investors", admin: true },
  { id: "quality", title: "Quality" },
  { id: "content", title: "Content" },
  { id: "growth", title: "Growth" },
  { id: "stammtisch", title: "Stammtisch", admin: true },
];

/** The phone's fifth button: the screens that are not one of the first four. */
const MORE = { id: "more", title: "More", admin: false };
const ICONS: Readonly<Record<string, string>> = { "": "home", inbox: "chat", promote: "promote", money: "plans", more: "settings" };

export async function Frame({
  locale,
  current,
  lead,
  sub = false,
  children,
}: {
  locale: string;
  current: string;
  /** Used where the words catalogue has no lead for this screen yet. */
  lead: string;
  /** A page inside a screen, with its own heading: on a phone the bar's way back already names the screen, so its title is only read aloud there. */
  sub?: boolean;
  children: (who: Caller) => React.ReactNode | Promise<React.ReactNode>;
}) {
  // The first admin's old way in (env, the earlier owner link) becomes the role here, once.
  await claimFirstAdmin().catch(() => undefined);
  const who = await caller();
  const screen = current === MORE.id ? MORE : SCREENS.find((s) => s.id === current);
  if (!who || !screen || (screen.admin && who.role !== "admin")) notFound();
  const w = operatorWords(locale);
  const titleOf = (id: string) => (w.screens as Record<string, string>)[id] ?? SCREENS.find((s) => s.id === id)?.title ?? MORE.title;
  const allowed = (id: string) => !SCREENS.find((s) => s.id === id)?.admin || who.role === "admin";
  const today = getDictionary(isLocale(locale) ? locale : DEFAULT_LOCALE).phone.today;
  // A screen that is not a button itself was opened from «More».
  const tab = (MANAGE_TABS as readonly string[]).includes(current) ? current : MORE.id;
  return (
    <Shell>
      <div lang={wordsLocale(locale)} data-manage={current || "overview"}>
        <div className={sub ? "max-md:sr-only" : undefined}>
          <PageHeader eyebrow={w.eyebrow} title={titleOf(current)} lead={(w.leads as Record<string, string>)[current] ?? lead} />
        </div>
        {/* ONE ROW THAT SCROLLS, never pills wrapping into a box (fleet "One
            shape per kind"): six screens do not fit a phone. `NavScroll`
            brings the screen somebody is on into view; no browser does that
            for `aria-current` by itself, as this comment used to claim. */}
        <nav aria-label={w.eyebrow} data-nav-scroll className="-mx-5 overflow-x-auto border-b border-border-subtle px-5 py-3 max-md:hidden sm:mx-0 sm:px-0">
          <ul className="m-0 flex w-max list-none gap-2 p-0">
            {SCREENS.filter((s) => !s.admin || who.role === "admin").map((s) => (
              <li key={s.id}>
                <Link
                  href={`/${locale}/manage${s.id ? `/${s.id}` : ""}`}
                  prefetch={false}
                  aria-current={s.id === current ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-control border px-4 text-sm font-medium ${
                    s.id === current ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-subtle text-fg-primary hover:border-border-strong"
                  }`}
                >
                  {titleOf(s.id)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <NavScroll />
        <div className="py-6 md:py-8">{await children(who)}</div>
        <AppTabs
          label={w.eyebrow}
          items={MANAGE_TABS.filter(allowed).map((id) => ({ href: `/${locale}/manage${id ? `/${id}` : ""}`, label: id === "" ? today : id === "promote" ? promoteWords(adminLang(locale)).tab : titleOf(id), icon: ICONS[id]!, current: id === tab }))}
        />
      </div>
    </Shell>
  );
}

export const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";
export const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90";
