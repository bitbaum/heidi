import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { OFFERED_MODES, FLOWS, type Mode, type Flow } from "@/lib/domain/practice/mode";
import { modeLabels } from "../../practice/mode-label";
import type { Scope } from "@/lib/domain/practice/scope";
import { sittingQuery } from "@/lib/domain/practice/sitting";

/**
 * The two choices, before anything is asked.
 *
 * LINKS, NOT A FORM, AND NOT A SETTING. Each button is a URL, so the choice is
 * shareable, bookmarkable, back-buttonable, and works before any JavaScript
 * arrives — and a scoped session keeps its scope through every one of them,
 * because the query is rebuilt rather than replaced. A preferences panel would
 * have hidden the same choice behind a page nobody visits and made it
 * invisible from the link somebody sends a colleague.
 *
 * THEY ARE TWO ROWS AND NOT ONE, because they are genuinely two questions —
 * what your hands do, and when you find out. Eight combined buttons would be
 * the cross product presented as if it were a list, which is how a simple
 * choice starts looking like a configuration screen.
 *
 * ON A PHONE EACH IS ONE ROW AND THE NOTE DISAPPEARS. The one-line description under
 * each label is what makes the choice legible the first time; from the second
 * time it is noise, and at 360px it is three lines of it per button. So it is
 * shown from `sm:` up, where the row has room for it.
 */
export function PracticeChooser({
  mode,
  flow,
  scope,
  t,
  locale,
  base = href(locale, "practice"),
  keep,
  replace = false,
  available,
  className = "mb-8",
  quick = false,
}: {
  mode: Mode;
  flow: Flow;
  scope: Scope;
  t: Dictionary["practice"];
  locale: Locale;
  /** Where the links point: `/practice`, or the session screen itself. */
  base?: string;
  /** Parameters every link carries unchanged — the session's way back. */
  keep?: Record<string, string>;
  /** Inside the session a choice replaces the sitting rather than adding a step to go back through. */
  replace?: boolean;
  /** The choices that have questions in this scope; the rest are not offered. */
  available?: { modes: readonly Mode[]; test: boolean };
  className?: string;
  /** Shown under the practice builder: only the quick round's mix. */
  quick?: boolean;
}) {

  /**
   * One link's URL: this row's new value, the other row's current value, and
   * whatever scope is already in force.
   *
   * Built here rather than in the two callers so the scope cannot be dropped
   * from one of them — which is exactly the bug shape that would show up as
   * "choosing cards silently throws away the topic I was practising".
   */
  function link(next: { mode?: Mode; flow?: Flow }): string {
    /**
     * A TEST CARRIES NO MODE (`sittingQuery`), and that rule is the whole of a
     * dead end that would otherwise be one tap away.
     *
     * A test may only ask what can be marked outright (`markableInTest`), and
     * every writing and card kind is self-marked. So `?mode=write&flow=test`
     * selects the empty intersection — a learner in the writing mode who
     * pressed "test" would land on a page with no questions and no way to see
     * why. Dropping the mode makes that press mean the obvious thing instead:
     * the test you can actually take.
     */
    const params = new URLSearchParams(sittingQuery({ scope, mode: next.mode ?? mode, flow: next.flow ?? flow }));
    for (const [key, value] of Object.entries(keep ?? {})) params.set(key, value);
    const query = params.toString();
    return query ? `${base}?${query}` : base;
  }

  const flows = FLOWS.filter((value) => value !== "test" || (available?.test ?? true));
  // The mode in the URL stays visible even when it is not one the chooser
  // offers (`tap`), so the current choice is never missing from its own row.
  const modes = [...OFFERED_MODES, ...(OFFERED_MODES.includes(mode) ? [] : [mode])].filter(
    (value) => available?.modes.includes(value) ?? true,
  );

  const modeLabel = modeLabels(t);

  const flowLabel: Record<Flow, { label: string; note: string }> = {
    practice: { label: t.flowPractice, note: t.flowPracticeNote },
    test: { label: t.flowTest, note: t.flowTestNote },
  };

  return (
    <div className={`${className} flex flex-col gap-6`}>
      {/* Under «Was willst du üben?» (`quick`), the builder already offers
          a test and its own subjects: this row is only how the quick round at
          the top mixes, so it says that, and the test row is not repeated. */}
      {!quick && flows.length > 1 && (
      <Row title={t.flowTitle}>
        {flows.map((value) => (
          <Choice
            key={value}
            href={link({ flow: value })}
            replace={replace}
            current={value === flow}
            label={flowLabel[value].label}
            note={flowLabel[value].note}
          />
        ))}
      </Row>
      )}

      {/*
        NO MODE ROW IN A TEST, and saying so beats greying four buttons out.

        Every mode but `tap` is made of self-marked kinds, and a test cannot
        ask those — §6 again: nobody may grade a typed dialect answer, and a
        card the learner marks themselves measures nothing. So in a test the
        four buttons would be one live option and three that do nothing, which
        is a worse interface than one sentence explaining the constraint.
      */}
      {flow === "test" ? (
        <p className="max-w-measure text-sm leading-relaxed text-fg-muted">{t.testOnlyObjective}</p>
      ) : modes.length > 1 && (
        <Row title={quick ? t.quickTitle : t.modeTitle}>
          {modes.map((value) => (
            <Choice
              key={value}
              href={link({ mode: value })}
              replace={replace}
              current={value === mode}
              label={modeLabel[value].label}
              note={modeLabel[value].note}
            />
          ))}
        </Row>
      )}
    </div>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h2 className="kicker">{title}</h2>
      {/* ONE ROW, never a wrapping heap: two choices share it; six scroll
          sideways under the thumb, inside their own column (a row bled to
          the screen's edge made every box around it wider than itself), and a choice
          never shrinks below its own word (`shrink-0`). */}
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">{children}</div>
    </div>
  );
}

function Choice({
  href: to,
  current,
  label,
  note,
  replace,
}: {
  href: string;
  current: boolean;
  label: string;
  note: string;
  replace?: boolean;
}) {
  return (
    <Link href={to} replace={replace} aria-current={current ? "page" : undefined} className="choice flex min-h-11 shrink-0 flex-col justify-center px-4 py-2 text-left">
      <span className="block whitespace-nowrap font-heading text-base font-semibold tracking-display">{label}</span>
      <span className="mt-0.5 hidden text-sm leading-snug text-fg-muted sm:block">
        {note}
      </span>
    </Link>
  );
}
