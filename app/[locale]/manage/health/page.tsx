import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { formatDate } from "@/lib/i18n/dates";
import { Frame } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** Is it up, which version, does mail work, what the models allow, recent errors. */
export default async function Health({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Frame locale={locale} current="health" lead="Whether the site is working, and what went wrong lately.">
      {async (who) => {
        const { GET } = await import("@/app/api/health/route");
        const health = (await (await GET()).json().catch(() => ({}))) as {
          commit?: string;
          schema?: { state?: string; problems?: { table: string; problem: string }[] };
          mail?: { state?: string; from?: string };
          ai?: { openrouter?: string; turns?: { answered: number; failed: number } };
        };
        const { run } = await import("@/lib/db/run");
        const { recentErrors } = await import("@/lib/domain/errors/sink");
        const errors = await recentErrors(run, 8).catch(() => []);
        const rows: [string, string, boolean][] = [
          ["Version live", health.commit ?? "unknown", Boolean(health.commit)],
          ["Database", health.schema?.state === "ok" ? "Everything the site needs is there" : (health.schema?.problems ?? []).map((p) => `${p.table}: ${p.problem}`).join("; ") || "Not answering", health.schema?.state === "ok"],
          ["Mail", health.mail?.state && health.mail.state !== "unconfigured" ? `Sending as ${health.mail.from ?? "the site"}` : "Not set up: nothing the site sends arrives", Boolean(health.mail?.state && health.mail.state !== "unconfigured")],
          ["Chat models", health.ai?.openrouter === "free-tier" ? "Free allowance only: the chat can run out on a busy day" : (health.ai?.openrouter ?? "unknown"), health.ai?.openrouter !== undefined],
          ["Chat since the last restart", health.ai?.turns ? `${health.ai.turns.answered} answered, ${health.ai.turns.failed} failed` : "unknown", (health.ai?.turns?.failed ?? 0) === 0],
        ];
        return (
          <div className="max-w-measure">
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-health>
              {rows.map(([name, value, ok]) => (
                <li key={name} className="py-3">
                  <p className="mb-0 text-sm text-fg-secondary">{name}</p>
                  <p className={`mb-0 wrap-anywhere ${ok ? "text-fg-primary" : "font-medium text-danger"}`}>{value}</p>
                </li>
              ))}
            </ul>
            {who.role === "admin" && (
              <p className="mt-4 text-sm">
                <Link href={`/${locale}/owner/models`} prefetch={false} className="text-link underline underline-offset-4">What the model provider says about Heidi&apos;s key →</Link>
              </p>
            )}
            <h2 className="kicker mt-10">Recent errors</h2>
            {errors.length === 0 ? (
              <p className="mt-2 text-fg-secondary">None recorded.</p>
            ) : (
              <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-health-errors>
                {errors.map((e) => (
                  <li key={`${e.route}:${e.name}:${e.message}`} className="py-3 text-sm">
                    <p className="mb-0 wrap-anywhere text-fg-primary">{e.message || e.name}</p>
                    <p className="mb-0 wrap-anywhere text-fg-muted">{e.route} · {e.count}× · last {formatDate(e.lastSeen, "en")}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      }}
    </Frame>
  );
}
