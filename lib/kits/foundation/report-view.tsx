import type { CSSProperties } from "react";
import { DESCRIPTION_PARTS, totals, type FinalReport } from "./report.ts";
import { FOUNDATION_ENGLISH, type FoundationWords } from "./words.ts";

export { FOUNDATION_ENGLISH, type FoundationWords };

/**
 * THE FINAL REPORT AS A PRINTABLE DOCUMENT, in the order of the funder's
 * form: header and holder, the description (with the reach figures under
 * statistics, each with its status), media reports, final accounts against
 * the budget with every variance and its comment, the funders with their
 * contributions and the funding balance. Server-rendered, no client code;
 * prints to A4 from the browser. Colours are `--mk-*` custom properties.
 * `money` formats minor units, `day` a `YYYY-MM-DD` day, both in the reader's
 * language (no formatter is built here).
 */

const C = { ink: "var(--mk-ink, inherit)", ink2: "var(--mk-ink-2, inherit)", line: "var(--mk-line, currentColor)" };
const h2: CSSProperties = { margin: "18px 0 6px", fontSize: 16, fontWeight: 600 };
const h3: CSSProperties = { margin: "12px 0 4px", fontSize: 14, fontWeight: 600 };
const p: CSSProperties = { margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap", overflowWrap: "anywhere" };
const th: CSSProperties = { textAlign: "left", fontWeight: 500, fontSize: 12, color: C.ink2, padding: "6px 8px 6px 0", borderBottom: `1px solid ${C.line}` };
const td: CSSProperties = { padding: "6px 8px 6px 0", borderBottom: `1px solid ${C.line}`, verticalAlign: "top", fontSize: 13 };
const num: CSSProperties = { ...td, textAlign: "right", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" };

export function FinalReportView({ report: r, words: w = FOUNDATION_ENGLISH, money, day = (d) => d }: { report: FinalReport; words?: FoundationWords; money: (minor: number) => string; day?: (iso: string) => string }) {
  const t = totals(r);
  const signed = (v: number) => (v > 0 ? `+${money(v)}` : v < 0 ? `−${money(-v)}` : money(0));
  return (
    <article style={{ color: C.ink, maxWidth: 820 }}>
      <header>
        <p style={{ ...p, color: C.ink2, fontSize: 12 }}>
          {w.finalReport} · {r.funder}
        </p>
        <h1 style={{ margin: "4px 0", fontSize: 22, fontWeight: 600 }}>{r.title || "–"}</h1>
        <p style={p}>
          {w.projectNumber}: {r.projectNumber || "–"} · {r.from && r.until ? w.duration(day(r.from), day(r.until)) : "–"}
        </p>
        <p style={{ ...p, marginTop: 8 }}>
          <strong>{w.holder}:</strong> {r.holder.name}
          {r.holder.address ? `, ${r.holder.address}` : ""}
          {r.holder.contact ? ` · ${w.contact}: ${r.holder.contact}` : ""}
          {r.holder.partners ? ` · ${w.partners}: ${r.holder.partners}` : ""}
        </p>
      </header>

      <h2 style={h2}>{w.descriptionTitle}</h2>
      {DESCRIPTION_PARTS.map((k) =>
        r.description[k] || (k === "statistics" && r.reach.length) ? (
          <section key={k}>
            <h3 style={h3}>{w.parts[k]}</h3>
            {r.description[k] ? <p style={p}>{r.description[k]}</p> : null}
            {k === "statistics" && r.reach.length ? (
              <>
                <table style={{ borderCollapse: "collapse", width: "100%", marginTop: 6 }}>
                  <tbody>
                    {r.reach.map((f) => (
                      <tr key={f.label}>
                        <td style={td}>{f.label}</td>
                        <td style={num}>{f.status === "measured" || f.status === "few" ? f.value : "–"}</td>
                        <td style={{ ...td, color: C.ink2, fontSize: 12 }}>
                          {w.status[f.status]}
                          {f.why && f.status !== "measured" ? `: ${f.why}` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {r.reachAsOf ? <p style={{ ...p, fontSize: 12, color: C.ink2, marginTop: 4 }}>{w.reachAsOf(day(r.reachAsOf))}</p> : null}
              </>
            ) : null}
          </section>
        ) : null,
      )}

      {r.media.length ? (
        <>
          <h2 style={h2}>{w.mediaTitle}</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
            {r.media.map((m) => (
              <li key={m.url || m.title}>
                {m.url ? (
                  <a href={m.url} style={{ color: "inherit" }}>
                    {m.title || m.url}
                  </a>
                ) : (
                  m.title
                )}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <h2 style={h2}>
        {w.accountsTitle} ({r.currency})
      </h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={th}>{w.line}</th>
            <th style={{ ...th, textAlign: "right" }}>{w.budget}</th>
            <th style={{ ...th, textAlign: "right" }}>{w.actual}</th>
            <th style={{ ...th, textAlign: "right" }}>{w.variance}</th>
            <th style={th}>{w.comment}</th>
          </tr>
        </thead>
        <tbody>
          {r.budget.map((l) => (
            <tr key={l.line}>
              <td style={td}>{l.line}</td>
              <td style={num}>{money(l.budget)}</td>
              <td style={num}>{money(l.actual)}</td>
              <td style={num}>{signed(l.actual - l.budget)}</td>
              <td style={{ ...td, fontSize: 12 }}>{l.comment ?? ""}</td>
            </tr>
          ))}
          <tr>
            <td style={{ ...td, fontWeight: 600 }}>{w.total}</td>
            <td style={{ ...num, fontWeight: 600 }}>{money(t.budget)}</td>
            <td style={{ ...num, fontWeight: 600 }}>{money(t.actual)}</td>
            <td style={{ ...num, fontWeight: 600 }}>{signed(t.variance)}</td>
            <td style={td} />
          </tr>
        </tbody>
      </table>

      <h2 style={h2}>{w.fundingTitle}</h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={th}>{w.funder}</th>
            <th style={{ ...th, textAlign: "right" }}>{w.amount}</th>
            <th style={th} />
          </tr>
        </thead>
        <tbody>
          {r.funders.map((f) => (
            <tr key={f.name}>
              <td style={{ ...td, fontWeight: f.addressee ? 600 : 400 }}>
                {f.name}
                {f.addressee ? ` (${w.thisFunder})` : ""}
              </td>
              <td style={num}>{money(f.amount)}</td>
              <td style={{ ...td, fontSize: 12, color: C.ink2 }}>{f.confirmed ? w.confirmed : w.pending}</td>
            </tr>
          ))}
          <tr>
            <td style={{ ...td, fontWeight: 600 }}>{w.totalFunding}</td>
            <td style={{ ...num, fontWeight: 600 }}>{money(t.funded)}</td>
            <td style={td} />
          </tr>
          <tr>
            <td style={td}>{w.balance}</td>
            <td style={num}>{signed(t.balance)}</td>
            <td style={td} />
          </tr>
        </tbody>
      </table>
      {r.surplus ? (
        <>
          <h3 style={h3}>{w.surplusTitle}</h3>
          <p style={p}>{r.surplus}</p>
        </>
      ) : null}
    </article>
  );
}
