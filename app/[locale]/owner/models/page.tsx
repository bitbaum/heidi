import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { adminLang } from "@/lib/i18n/admin-lang";
import { ownerActor } from "@/lib/domain/owner/session";
import { chainFor } from "@/lib/domain/model/chain";
import { openRouterKeyStatus } from "@/lib/domain/model/openrouter-key";
import { modelStats } from "@/lib/domain/model/stats";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { toolWords } from "../tool-words";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: toolWords(adminLang(locale)).models.title, noindex: true });
}

/**
 * The owner's view of the models: what OpenRouter says about the key this
 * server uses, and each model's last refusal in the vendor's own words.
 *
 * Owner only, in the back office's languages (`tool-words.ts`); what a vendor
 * answered stays as it came. The public `/models` shows the numbers; this adds
 * what only the owner should read.
 */
export default async function OwnerModelsPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!(await ownerActor())) notFound();
  const lang = adminLang((await params).locale);
  const w = toolWords(lang).models;
  const key = await openRouterKeyStatus();
  const chain = [...new Set(chainFor(false).map((l) => `${l.provider.id}: ${l.model}`))];
  const { since, models } = modelStats();

  return (
    <Shell>
      <div lang={lang}>
        <PageHeader title={w.title} lead={w.lead} />
        <Section title={w.key}>
          {key.state === "unset" && <p className="text-fg-primary">{w.noKey}</p>}
          {key.state === "error" && <p lang="en" className="text-fg-primary">{key.message}.</p>}
          {key.state === "ok" && (
            <dl className="grid max-w-measure grid-cols-safe gap-2 text-sm sm:grid-cols-2">
              <dt className="text-fg-secondary">{w.label}</dt>
              <dd className="m-0 wrap-anywhere font-mono text-fg-primary">{key.label || "—"}</dd>
              <dt className="text-fg-secondary">{w.freeTier}</dt>
              <dd data-free-tier={String(key.freeTier)} className="m-0 font-mono text-fg-primary">
                {key.freeTier === null ? w.freeTierIs.unknown : key.freeTier ? w.freeTierIs.yes : w.freeTierIs.no}
              </dd>
              <dt className="text-fg-secondary">{w.usage}</dt>
              <dd className="m-0 font-mono text-fg-primary">{key.usage ?? "—"}</dd>
              <dt className="text-fg-secondary">{w.limit}</dt>
              <dd className="m-0 font-mono text-fg-primary">
                {key.limit ?? w.noLimit} / {key.limitRemaining ?? "—"}
              </dd>
            </dl>
          )}
        </Section>
        <Section title={w.order}>
          <ol className="list-decimal pl-5 font-mono text-sm text-fg-primary">
            {chain.map((c) => (
              <li key={c} className="wrap-anywhere">{c}</li>
            ))}
          </ol>
        </Section>
        <Section title={w.since(new Date(since).toISOString().slice(0, 16).replace("T", " "))}>
          <ul className="max-w-measure divide-y divide-border-subtle border-y border-border-subtle text-sm">
            {models.map((m) => (
              <li key={m.model} className="py-3">
                <p className="wrap-anywhere font-mono text-fg-primary">{m.model}</p>
                <p className="mt-1 text-fg-secondary">
                  {w.tally(m.answers, m.failures)}
                  {m.lastFailure ? ` · ${w.last(m.lastFailure)}` : ""}
                </p>
                {m.lastMessage && <p className="mt-1 wrap-anywhere font-mono text-caption text-fg-muted">{m.lastMessage}</p>}
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </Shell>
  );
}
