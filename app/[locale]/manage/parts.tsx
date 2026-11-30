/** Heidi's own blocks of the back office: the visitor path and the two tests. Moved from the owner page. */

/** A visitor's path over the last 28 days (`go:<step>`), as the steps follow one another. */
export async function Path() {
  const { run } = await import("@/lib/db/run");
  const { usageTotals } = await import("@/lib/domain/usage/count");
  const { SECTORS } = await import("@/lib/config/sectors");
  const totals = await usageTotals(run, new Date()).catch(() => null);
  if (!totals) return null;
  const n = (step: string) => totals.path[step] ?? 0;
  const rows: [string, number][] = [
    ["Home page opened", n("home:view")],
    ["  of them from a shared answer", n("home:shared")],
    ["Chat tried", n("home:try")],
    ["Chat answered", n("home:answer")],
    ["Asked again", n("home:more")],
    ["Organisations page", n("org:hub")],
    ...SECTORS.map((sector): [string, number] => [`  ${sector.name.en}`, n(`org:${sector.id}`)]),
    ["Pilot requested", n("org:pilot")],
    ["Team invite opened", n("join:view")],
    ["Review page opened", n("review:open")],
    ["Word page opened", n("word:view")],
  ];
  return (
    <div className="mb-8" data-owner-path>
      <h2 className="kicker">Last {totals.days} days</h2>
      <table className="mt-2 w-full max-w-measure text-sm">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-border-subtle">
              <td className="whitespace-pre py-1.5 pr-4 text-fg-secondary">{label}</td>
              <td className="py-1.5 text-right font-mono text-fg-primary">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The chat benchmark, on request only: it spends about thirteen calls of the
 * free model allowance, which is why nothing runs it on a timer.
 */
export function RunBenchmark() {
  async function start() {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if (!(await caller())) return;
    const { lastRunAt } = await import("@/lib/domain/bench/bench");
    const { run } = await import("@/lib/db/run");
    const last = await lastRunAt(run);
    if (last && Date.now() - last.getTime() < 10 * 60 * 1000) return;
    const { after } = await import("next/server");
    const { benchNow } = await import("@/lib/domain/bench/live");
    after(async () => {
      try {
        await benchNow();
      } catch {
        // A failed run leaves no row; /models keeps the last good one.
      }
    });
  }
  return (
    <form action={start} className="mb-8 max-w-measure" data-owner-bench>
      <p className="text-sm text-fg-secondary">
        Chat benchmark: eight messages through the real chat, five of them also through the same models without Heidi. About thirteen calls of the free model allowance; nothing runs it on a schedule. Results appear on /models after about two minutes.
      </p>
      <button type="submit" className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised">
        Run the benchmark now
      </button>
    </form>
  );
}

/**
 * The understanding test (`bench/understand.ts`), on request only: about
 * thirty calls of the free model allowance, so nothing runs it on a timer.
 */
export function RunUnderstand() {
  async function start() {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if (!(await caller())) return;
    const { lastUnderstandAt } = await import("@/lib/domain/bench/understand");
    const { run } = await import("@/lib/db/run");
    const last = await lastUnderstandAt(run);
    if (last && Date.now() - last.getTime() < 10 * 60 * 1000) return;
    const { after } = await import("next/server");
    const { understandNow } = await import("@/lib/domain/bench/understand-live");
    after(async () => {
      try {
        await understandNow();
      } catch {
        // A failed run leaves no row; /models keeps the last good one.
      }
    });
  }
  return (
    <form action={start} className="mb-8 max-w-measure" data-owner-understand>
      <p className="text-sm text-fg-secondary">
        Understanding test: ten real lines from the situations, each explained by Heidi (with that line held back from what Heidi is told) and by the same models without Heidi, then judged against the line&apos;s known meaning. About thirty calls of the free model allowance; nothing runs it on a schedule. Results appear on /models after about four minutes.
      </p>
      <button type="submit" className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised">
        Run the understanding test now
      </button>
    </form>
  );
}
