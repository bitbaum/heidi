import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { formatDate } from "@/lib/i18n/dates";
import { Frame } from "../frame";

const registrationAttemptLabel: Record<string, string> = {
  de: "Passwort-Registrierungsversuche (30 Tage)",
  gsw: "Passwort-Registrierungsversuech (30 Täg)",
  en: "Password registration attempts (30 days)",
  fr: "Tentatives d’inscription par mot de passe (30 jours)",
  it: "Tentativi di registrazione con password (30 giorni)",
  rm: "Emprovas da registraziun cun pled-clav (30 dis)",
  ru: "Попытки регистрации с паролем (30 дней)",
};

const signInRequestLabel: Record<string, string> = {
  de: "Anmeldeanfragen (30 Tage)",
  gsw: "Aamäldigsaafrage (30 Täg)",
  en: "Sign-in requests (30 days)",
  fr: "Demandes de connexion (30 jours)",
  it: "Richieste di accesso (30 giorni)",
  rm: "Dumondas d’annunzia (30 dis)",
  ru: "Запросы на вход (30 дней)",
};

const learnerActivityLabel: Record<string, string> = {
  de: "Aktivität eingeloggter Lernender (7 / 30 Tage)",
  gsw: "Aktivität vo iigloggte Lernende (7 / 30 Täg)",
  en: "Signed-in learner activity (7 / 30 days)",
  fr: "Activité des apprenants connectés (7 / 30 jours)",
  it: "Attività degli utenti connessi (7 / 30 giorni)",
  rm: "Activitad da persunas annunziadas (7 / 30 dis)",
  ru: "Активность авторизованных учащихся (7 / 30 дней)",
};

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * Whether everything works, said first in one sentence, then row by row in
 * the words of somebody who runs the product. The version, the provider's
 * state and the raw errors are what a person helping them will ask for: they
 * are one tap down, under «Details for support», not on the screen.
 */
export default async function Health({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Frame locale={locale} current="health" lead="">
      {async (who) => {
        const { GET } = await import("@/app/api/health/route");
        const health = (await (await GET()).json().catch(() => ({}))) as {
          ok?: boolean;
          commit?: string;
          schema?: { state?: string };
          mail?: { state?: string };
          ai?: { openrouter?: string; turns?: { answered: number; failed: number } };
        };
        const { run } = await import("@/lib/db/run");
        const { recentErrors } = await import("@/lib/domain/errors/sink");
        const { surfaceActivitySummary } = await import("@/lib/domain/metrics/activity");
        const { operatorWords, wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const w = operatorWords(locale).health;
        const errors = await recentErrors(run, 20).catch(() => []);
        const activity = await surfaceActivitySummary(run).catch(() => []);
        // Counts are requests, not people: a provider start and callback may each count.
        const access = await run(
          `select step, sum(count)::int as count from funnel_counts where step in ($1, $2) and day >= current_date - 29 group by step`,
          ["auth_password_registration_request", "auth_sign_in_request"],
        ).then((rows) => Object.fromEntries(rows.map((row) => [String(row.step), Number(row.count)]))).catch(() => null);
        const turns = health.ai?.turns;
        const state: Record<keyof typeof w.rows, boolean> = {
          site: health.ok !== false,
          database: health.schema?.state === "ok",
          mail: Boolean(health.mail?.state && health.mail.state !== "unconfigured"),
          // More refused than answered since the last start is "not always"; a single miss is not.
          chat: !turns || turns.failed <= turns.answered,
        };
        const broken = Object.values(state).filter((ok) => !ok).length;
        return (
          <div className="max-w-measure">
            <p className={`mb-0 font-heading text-2xl font-semibold ${broken ? "text-danger" : "text-fg-primary"}`} data-health-verdict={broken ? "bad" : "good"}>
              {broken ? w.bad(broken) : w.good}
            </p>
            <ul className="m-0 mt-6 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-health>
              {(Object.keys(w.rows) as (keyof typeof w.rows)[]).map((key) => {
                const [name, good, bad] = w.rows[key];
                return (
                  <li key={key} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="text-fg-secondary">{name}</span>
                    <span className={`text-right ${state[key] ? "text-fg-primary" : "font-medium text-danger"}`}>{state[key] ? good : bad}</span>
                  </li>
                );
              })}
            </ul>
            {health.ai?.openrouter === "free-tier" && <p className="mt-4 text-sm leading-relaxed text-fg-secondary">{w.freeModels}</p>}
            <details className="mt-8" data-health-support>
              <summary className="cursor-pointer text-sm font-medium text-fg-primary underline underline-offset-4">{w.support}</summary>
              <p className="mb-0 mt-3 text-sm text-fg-secondary">
                {w.version}: <span className="font-mono">{health.commit ?? "?"}</span>
              </p>
              {who.role === "admin" && (
                <p className="mb-0 mt-2 text-sm">
                  <Link href={`/${locale}/owner/models`} prefetch={false} className="text-link underline underline-offset-4">{w.models}</Link>
                </p>
              )}
              {access !== null && (
                <div className="mt-4 text-sm text-fg-secondary">
                  <p className="mb-0">{registrationAttemptLabel[locale] ?? registrationAttemptLabel.en}: {access.auth_password_registration_request ?? 0}</p>
                  <p className="mb-0 mt-1">{signInRequestLabel[locale] ?? signInRequestLabel.en}: {access.auth_sign_in_request ?? 0}</p>
                </div>
              )}
              {activity.length > 0 && (
                <div className="mt-5" data-health-activity>
                  <p className="kicker mb-0">{learnerActivityLabel[locale] ?? learnerActivityLabel.en}</p>
                  <ul className="m-0 mt-1 flex list-none flex-col divide-y divide-border-subtle p-0 text-sm">
                    {activity.map((row) => (
                      <li key={row.surface} className="flex items-baseline justify-between gap-4 py-1.5">
                        <span className="font-mono text-fg-primary">{row.surface}</span>
                        <span className="text-fg-secondary">
                          {row.people7d} / {row.people30d} ({row.days30d}d)
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="kicker mb-0 mt-5">{w.errors}</p>
              {errors.length === 0 ? (
                <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.noErrors}</p>
              ) : (
                <ul className="m-0 mt-1 flex list-none flex-col divide-y divide-border-subtle p-0" data-health-errors>
                  {errors.map((e) => (
                    <li key={`${e.route}:${e.name}:${e.message}`} className="py-2 text-sm">
                      <p className="mb-0 wrap-anywhere text-fg-primary">{e.message || e.name}</p>
                      <p className="mb-0 wrap-anywhere text-fg-muted">{e.route} · {e.count}× · {formatDate(e.lastSeen, wordsLocale(locale))}</p>
                    </li>
                  ))}
                </ul>
              )}
            </details>
          </div>
        );
      }}
    </Frame>
  );
}
