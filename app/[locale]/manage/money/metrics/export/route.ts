/**
 * The statements as a spreadsheet (`@bitbaum/adminkit/metrics, sheet.ts`): every
 * statement as one Excel workbook (`?format=xlsx`), or one statement as CSV
 * (`?format=csv&sheet=pnl`, `&sep=semicolon` for a spreadsheet set to a
 * decimal comma). Computed when asked; nothing is stored or sent. Admins
 * only: anybody else gets 404, like the back office's pages.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller().catch(() => null);
  if (!who || who.role !== "admin") return new Response("Not found", { status: 404 });
  const url = new URL(request.url);
  const format = url.searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const { run } = await import("@/lib/db/run");
  const { heidiFacts } = await import("@/lib/domain/owner/metrics-source");
  const { planLines } = await import("@/lib/domain/owner/plan");
  const { readout } = await import("@bitbaum/adminkit/metrics");
  const { ties } = await import("@bitbaum/adminkit/metrics");
  const { planAgainstActual } = await import("@bitbaum/adminkit/metrics");
  const { statementSheets, toCsv, toXlsx } = await import("@bitbaum/adminkit/metrics");
  const now = new Date();
  const facts = await heidiFacts(run, now).catch(() => null);
  if (!facts) return new Response("The figures could not be read just now.", { status: 503 });
  const read = readout(facts, now, 12);
  const lines = await planLines(run).catch(() => []);
  const sheets = statementSheets(read, { plan: planAgainstActual(read.report, lines), ties: ties(read) });
  const day = now.toISOString().slice(0, 10);
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (format === "csv") {
    // A statement that is not there (no plan entered yet) is said so, never swapped for another.
    const sheet = sheets.find((s) => s.id === (url.searchParams.get("sheet") ?? "pnl"));
    if (!sheet) return new Response("There is nothing in this statement yet.", { status: 404, headers });
    return new Response(toCsv(sheet, url.searchParams.get("sep") === "semicolon" ? ";" : ","), {
      headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="heidi-${sheet.id}-${day}.csv"` },
    });
  }
  const body = toXlsx(sheets);
  return new Response(body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) as ArrayBuffer, {
    headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="heidi-statements-${day}.xlsx"` },
  });
}
