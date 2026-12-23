import Link from "next/link";
import { NavIcon } from "./nav-icon";

/** A short list to tap into: a small heading, then rows with an icon, a name and a chevron. */
export function AppGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 first:mt-0">
      {title && <h2 className="kicker mb-2">{title}</h2>}
      <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">{children}</ul>
    </section>
  );
}

export function AppRow({ href, icon, title, body }: { href: string; icon: string; title: string; body?: string }) {
  return (
    <li className="min-w-0">
      <Link href={href} prefetch={false} className="flex min-h-14 items-center gap-4 py-2.5 text-fg-primary">
        <span className="text-fg-secondary"><NavIcon route={icon} /></span>
        <span className="min-w-0 flex-1">
          <span className="block wrap-anywhere text-base font-medium leading-snug">{title}</span>
          {body && <span className="block text-sm leading-snug text-fg-muted">{body}</span>}
        </span>
        <Chevron />
      </Link>
    </li>
  );
}

export function Chevron({ down = false }: { down?: boolean }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-fg-muted ${down ? "rotate-90" : ""}`}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}
