import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { Frame } from "../frame";
import { Reports } from "./reports";
import { RuleEditor } from "./editor";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

type Unit = "count" | "share" | "per100" | "seconds";

function shown(value: number | null, unit: Unit, none: string): string {
  if (value === null) return none;
  if (unit === "share") return `${Math.round(value * 100)} %`;
  if (unit === "seconds") return `${Math.round(value)} s`;
  if (unit === "per100") return (Math.round(value * 10) / 10).toString();
  return String(Math.round(value));
}

/**
 * The Stammtisch, run from one screen: the numbers it is steered by, the
 * rules that move them, a place to try a message against the rules before
 * saving, and the reports waiting for a decision.
 *
 * A number that is off its target names the rules that move it, and each
 * name is a link to that rule further down: reading and turning are one
 * page, because they are one act.
 */
export default async function StammtischManage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Frame locale={locale} current="stammtisch" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { dbConfigured } = await import("@/lib/db");
        const { ACTIVE_COURSE } = await import("@/lib/course/registry");
        const { METRICS, onTarget, weekly } = await import("@/lib/domain/stammtisch/metrics");
        const { DEFAULT_RULEBOOK, parseRulebook } = await import("@/lib/domain/stammtisch/rulebook");
        const store = await import("@/lib/domain/stammtisch/store");
        const { operatorWords } = await import("@/lib/i18n/dictionaries/operator");
        const w = operatorWords(locale).stammtisch;
        const db = dbConfigured();
        const { recentModeration } = await import("@/lib/domain/exchange/moderation");
        const [stored, weeks, reports, log] = await Promise.all([
          db ? store.readRules(run, ACTIVE_COURSE.id).catch(() => null) : null,
          db ? weekly(run, new Date().getTime()).catch(() => null) : null,
          db ? store.openReports(run).catch(() => []) : [],
          // Empty where the exchange's tables are not there yet.
          db ? recentModeration(run, 100).catch(() => []) : [],
        ]);
        const sourceOf = (tableId: string) =>
          tableId === "exchange" ? "exchange" : tableId.startsWith("exchange:") ? "exchange-conversation" : tableId.startsWith("group:") ? "group" : tableId.startsWith("play:") ? "play" : "table";
        const short = (id: string | null) => (id ? id.slice(0, 8) : "–");
        const rules = parseRulebook(stored);
        const fieldName = (path: string) => (w.fields as Record<string, readonly string[]>)[path]?.[0] ?? path;
        const counts = weeks?.current.counts;
        return (
          <div className="flex flex-col gap-14">
            <section aria-labelledby="st-metrics" data-stammtisch-metrics>
              <h2 id="st-metrics" className="mb-1 font-heading text-2xl font-semibold text-fg-primary">{w.metricsTitle}</h2>
              <p className="mb-0 max-w-measure text-sm text-fg-secondary">{w.weekNote}</p>
              {counts && (
                <p className="mb-0 mt-1 max-w-measure text-sm text-fg-muted">
                  {w.counts
                    .replace("{entered}", String(counts.entered))
                    .replace("{talked}", String(counts.talked))
                    .replace("{tables}", String(counts.tables))
                    .replace("{said}", String(counts.said))}
                </p>
              )}
              {(["north-star", "driver", "guardrail"] as const).map((role) => (
                <div key={role} className="mt-6">
                  <h3 className="kicker mb-0">{w.roles[role]}</h3>
                  <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                    {METRICS.filter((m) => m.role === role).map((m) => {
                      const now = weeks?.current.values[m.id] ?? null;
                      const before = weeks?.previous.values[m.id] ?? null;
                      const ok = onTarget(m, now);
                      const [name, what] = w.metrics[m.id];
                      return (
                        <li key={m.id} className="py-4" data-metric={m.id} data-on-target={ok === null ? "none" : String(ok)}>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                            <p className="mb-0 min-w-0 font-medium text-fg-primary">{name}</p>
                            <p className="mb-0 flex items-baseline gap-3">
                              <span className={`font-heading font-semibold ${role === "north-star" ? "text-4xl" : "text-2xl"} ${ok === false ? "text-danger" : "text-fg-primary"}`}>
                                {shown(now, m.unit, "–")}
                              </span>
                              <span className="text-sm text-fg-muted">
                                {w.target} {m.better === "up" ? "≥" : "≤"} {shown(m.target, m.unit, "")} · {w.before} {shown(before, m.unit, "–")}
                              </span>
                            </p>
                          </div>
                          <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary">{what}</p>
                          <p className={`mb-0 mt-1 text-sm ${ok === false ? "font-medium text-danger" : "text-fg-muted"}`}>
                            {ok === null ? w.noData : ok ? w.good : w.bad}
                          </p>
                          {ok === false && (
                            <p className="mb-0 mt-1 max-w-measure text-sm text-fg-secondary">
                              {w.turn}{" "}
                              {m.levers.map((path, i) => (
                                <span key={path}>
                                  {i > 0 && ", "}
                                  <a href={`#rule-${path}`} className="text-link underline underline-offset-4">{fieldName(path)}</a>
                                </span>
                              ))}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </section>

            <RuleEditor initial={rules} defaults={DEFAULT_RULEBOOK} w={w} />

            <Reports
              w={w.reports}
              hours={rules.safety.suspendHours}
              reports={reports.map((r) => ({ id: r.id, name: r.reportedName, reason: r.reason, source: sourceOf(r.tableId), excerpt: r.excerpt.map((e) => ({ body: e.body, flag: e.flag })) }))}
            />

            {/* The exchange's moderation log, read only: when, what (a code), who to whom (the start of an account id), a code. Never text. */}
            <section aria-labelledby="st-moderation" data-exchange-moderation>
              <h2 id="st-moderation" className="mb-1 font-heading text-2xl font-semibold text-fg-primary">{w.moderation.title}</h2>
              <p className="mb-0 max-w-measure text-sm text-fg-secondary">{w.moderation.lead}</p>
              {log.length === 0 ? (
                <p className="mb-0 mt-2 text-fg-secondary">{w.moderation.none}</p>
              ) : (
                <ul className="m-0 mt-4 flex max-w-measure list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {log.map((row) => (
                    <li key={row.id} className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1 py-2 text-sm">
                      <time dateTime={new Date(row.at).toISOString()} className="text-fg-muted">{new Date(row.at).toISOString().slice(0, 16).replace("T", " ")}</time>
                      <span className="font-medium text-fg-primary">{row.action}</span>
                      <span className="min-w-0 font-mono text-fg-secondary wrap-anywhere">
                        {short(row.actorId)} → {short(row.targetId)}
                      </span>
                      {row.detail && <span className="min-w-0 text-fg-secondary wrap-anywhere">{row.detail}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
