import Link from "next/link";

/**
 * A list, as rows: hairlines between them and no box around any.
 *
 * Every list on the site was a stack or a grid of bordered cards — five boxes
 * to a screen, each as loud as the next, and a border on things nobody can
 * press. A row is separated from its neighbours by a line and by room; a
 * border is kept for what can be tapped or typed into.
 */
export function RowList({ children, className = "", ordered = false }: { children: React.ReactNode; className?: string; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag className={`flex flex-col divide-y divide-border-subtle border-y border-border-subtle ${className}`}>{children}</Tag>;
}

/**
 * One row that goes somewhere: the whole row is the link.
 *
 * `title` is what it is, `body` one quieter line about it, `meta` a small
 * fact at its foot, `mark` something before the title (a number, a state).
 * The arrow says "this opens" and moves a little under the pointer.
 */
export function RowLink({
  href,
  title,
  body,
  meta,
  mark,
  lang,
}: {
  href: string;
  title: React.ReactNode;
  body?: React.ReactNode;
  meta?: React.ReactNode;
  mark?: React.ReactNode;
  /** The language of `title`, when it is not the page's. */
  lang?: string;
}) {
  return (
    <li className="min-w-0">
      <Link href={href} className="group flex min-h-16 items-center gap-4 py-4 sm:gap-6 sm:py-5">
        {mark && <span className="kicker w-8 shrink-0 self-start pt-1.5">{mark}</span>}
        <span className="min-w-0 flex-1">
          <span lang={lang} className="block font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
            {title}
          </span>
          {body && <span className="mt-1 block max-w-measure text-base leading-relaxed text-fg-secondary">{body}</span>}
          {meta && <span className="kicker mt-2 block">{meta}</span>}
        </span>
        <span aria-hidden="true" className="shrink-0 text-xl text-fg-muted transition-transform group-hover:translate-x-1 group-hover:text-fg-primary motion-reduce:transition-none">
          →
        </span>
      </Link>
    </li>
  );
}

/**
 * One row that is CHOSEN rather than followed: the same shape as `RowLink`
 * (title, a quieter line, a small fact at its foot), a button instead of a
 * link, and a round mark where the arrow is — empty, or ticked when chosen.
 * The pressed state is the attribute a screen reader hears (`aria-pressed`).
 */
export function RowChoice({
  pressed,
  onPress,
  title,
  body,
  meta,
  lang,
}: {
  pressed: boolean;
  onPress: () => void;
  title: React.ReactNode;
  body?: React.ReactNode;
  meta?: React.ReactNode;
  lang?: string;
}) {
  return (
    <li className="min-w-0">
      <button type="button" aria-pressed={pressed} onClick={onPress} className="group flex min-h-16 w-full items-center gap-4 py-4 text-left sm:gap-6">
        <span className="min-w-0 flex-1">
          <span lang={lang} className="block font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
            {title}
          </span>
          {body && <span className="mt-1 block max-w-measure text-base leading-relaxed text-fg-secondary">{body}</span>}
          {meta && <span className="kicker mt-2 block">{meta}</span>}
        </span>
        <span
          aria-hidden="true"
          className={`grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${pressed ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-transparent group-hover:border-fg-primary"}`}
        >
          ✓
        </span>
      </button>
    </li>
  );
}
