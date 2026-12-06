/**
 * Which plan this person is on, and one way up.
 *
 * SELF-CONTAINED ON PURPOSE. This file imports nothing from the app — no `@/`,
 * no relative path into Heidi — so it can be lifted into `@bitbaum/accountkit`
 * as it stands. Everything it shows arrives as props: the product decides what
 * the plan is called (`lib/pay/plan-badge.ts` in Heidi), this file only decides
 * how a plan looks.
 *
 * No hooks and no client state, so it renders the same on the server (the
 * account page) and inside a client component (the account menu).
 *
 * ONE PRIMARY CONTROL. The Upgrade link is the filled button and the badge is
 * an outline, so the eye has one thing to press. `upgradeHref: null` means the
 * person is on the highest plan: the link is not rendered at all, rather than
 * rendered disabled, because a button that cannot be pressed is still a thing
 * to read.
 *
 * FITS 390 PX: the row wraps (`flex-wrap`), the name may shrink (`min-w-0`),
 * and the detail line breaks between words rather than inside them.
 */

export type PlanBadgeStatus =
  /** Nothing held. */
  | "free"
  /** A plan or pass that runs. */
  | "active"
  /** A plan or pass that ends within days. */
  | "expires-soon"
  /** A seat an organisation paid for. */
  | "org"
  /** Free, with the person's own model key in this browser. */
  | "own-key";

export type PlanBadgeProps = {
  /** The plan's name as the person should read it: "Free", "Heidi Plus", … */
  planName: string;
  status: PlanBadgeStatus;
  /** Where Upgrade goes. Null on the highest plan: no Upgrade at all. */
  upgradeHref: string | null;
  /** Upgrade's words. */
  upgradeLabel: string;
  /** A short second line, e.g. "until 3 January 2027". Optional. */
  detail?: string | null;
  /** The small caption above, e.g. "Your plan". Optional. */
  caption?: string | null;
  /** `row`: badge and button side by side (a page). `stack`: the menu's narrow column. */
  layout?: "row" | "stack";
};

const TONE: Record<PlanBadgeStatus, string> = {
  free: "border-border-subtle text-fg-secondary",
  active: "border-border-strong text-fg-primary",
  "expires-soon": "border-border-strong text-fg-primary",
  org: "border-border-strong text-fg-primary",
  "own-key": "border-border-subtle text-fg-secondary",
};

export function PlanBadge({ planName, status, upgradeHref, upgradeLabel, detail, caption, layout = "row" }: PlanBadgeProps) {
  return (
    <div data-plan-badge={status} className="min-w-0">
      {caption && <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{caption}</p>}
      <div className={`flex min-w-0 flex-wrap items-center gap-2 ${caption ? "mt-1.5" : ""} ${layout === "stack" ? "justify-between" : ""}`}>
        <span className="flex min-w-0 flex-col">
          <span
            data-plan-name=""
            className={`inline-flex max-w-full items-center self-start rounded-control border px-2 py-0.5 text-sm font-medium ${TONE[status]}`}
          >
            {planName}
          </span>
          {detail && (
            <span data-plan-detail="" className={`mt-1 text-xs ${status === "expires-soon" ? "font-medium text-fg-primary" : "text-fg-muted"}`}>
              {detail}
            </span>
          )}
        </span>
        {upgradeHref && (
          <a
            href={upgradeHref}
            data-plan-upgrade=""
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-action px-4 text-sm font-medium text-on-action transition-opacity hover:opacity-90"
          >
            {upgradeLabel}
          </a>
        )}
      </div>
    </div>
  );
}
