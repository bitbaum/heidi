import { operatorWords, wordsLocale, type OperatorWords } from "@/lib/i18n/dictionaries/operator";
import { BUTTON } from "./frame";

/** Heidi's own blocks of the back office: the visitor path and the two tests. Moved from the owner page. */

/** One test as its screen says it: what the owner gets, and the one button. */
type TestWords = OperatorWords["quality"]["tests"]["understand"];

/** A visitor's path over the last 28 days (`go:<step>`), as the steps follow one another. */
export async function Path({ locale }: { locale: string }) {
  const { run } = await import("@/lib/db/run");
  const { usageTotals } = await import("@/lib/domain/usage/count");
  const { SECTORS } = await import("@/lib/config/sectors");
  const w = operatorWords(locale).quality.path;
  const lang = wordsLocale(locale);
  const totals = await usageTotals(run, new Date()).catch(() => null);
  if (!totals) return null;
  const n = (step: string) => totals.path[step] ?? 0;
  // `part` rows belong to the row above them and are set in from it.
  const rows: { label: string; value: number; part?: boolean }[] = [
    { label: w.home, value: n("home:view") },
    { label: w.shared, value: n("home:shared"), part: true },
    { label: w.tried, value: n("home:try") },
    { label: w.answered, value: n("home:answer") },
    { label: w.again, value: n("home:more") },
    { label: w.orgs, value: n("org:hub") },
    ...SECTORS.map((sector) => ({ label: sector.name[lang], value: n(`org:${sector.id}`), part: true })),
    { label: w.pilot, value: n("org:pilot") },
    { label: w.teamInvite, value: n("join:view") },
    { label: w.review, value: n("review:open") },
    { label: w.word, value: n("word:view") },
    // The gate's pass rate on texts Heidi writes on request (`/api/reading/write`).
    { label: w.written, value: n("written:interest:passed") },
    { label: w.refused, value: n("written:interest:refused"), part: true },
    { label: w.writtenNews, value: n("written:news:passed") },
    { label: w.refused, value: n("written:news:refused"), part: true },
  ];
  return (
    <div className="mb-8 max-w-measure" data-owner-path>
      <h2 className="kicker">{w.title(totals.days)}</h2>
      <table className="mt-2 w-full text-sm">
        <tbody>
          {rows.map((row, i) => (
            <tr key={`${i}-${row.label}`} className="border-b border-border-subtle">
              <th scope="row" className={`py-2 pr-4 text-left font-normal text-fg-secondary ${row.part ? "pl-4" : ""}`}>{row.label}</th>
              <td className="py-2 text-right align-top font-mono text-fg-primary">{row.value}</td>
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
export function RunBenchmark({ words }: { words: TestWords }) {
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
    <form action={start} className="mt-5" data-owner-bench>
      <h3 className="mb-0 font-medium text-fg-primary">{words.title}</h3>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.body}</p>
      <button type="submit" className={`${BUTTON} mt-3`}>{words.start}</button>
    </form>
  );
}

/**
 * The understanding test (`bench/understand.ts`), on request only: about
 * thirty calls of the free model allowance, so nothing runs it on a timer.
 */
export function RunUnderstand({ words }: { words: TestWords }) {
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
    <form action={start} className="mt-5" data-owner-understand>
      <h3 className="mb-0 font-medium text-fg-primary">{words.title}</h3>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.body}</p>
      <button type="submit" className={`${BUTTON} mt-3`}>{words.start}</button>
    </form>
  );
}
