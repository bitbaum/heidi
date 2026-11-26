import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { ownerActor } from "@/lib/domain/owner/session";
import { chainFor } from "@/lib/domain/model/chain";
import { openRouterKeyStatus } from "@/lib/domain/model/openrouter-key";
import { modelStats } from "@/lib/domain/model/stats";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: "Models", noindex: true });
}

/**
 * The owner's view of the models: what OpenRouter says about the key this
 * server uses, and each model's last refusal in the vendor's own words.
 *
 * Owner only, English only, like `/owner/payments`. The public `/models`
 * shows the numbers; this adds what only the owner should read.
 */
export default async function OwnerModelsPage() {
  if (!(await ownerActor())) notFound();
  const key = await openRouterKeyStatus();
  const chain = [...new Set(chainFor(false).map((l) => `${l.provider.id}: ${l.model}`))];
  const { since, models } = modelStats();

  return (
    <Shell>
      <div lang="en">
        <PageHeader title="Models" lead="The key this server uses at OpenRouter, the order models are tried in, and why each was last skipped." />
        <Section title="OpenRouter key">
          {key.state === "unset" && <p className="text-fg-primary">No OpenRouter key is set on this server (OPENROUTER_API_KEY).</p>}
          {key.state === "error" && <p className="text-fg-primary">{key.message}.</p>}
          {key.state === "ok" && (
            <dl className="grid max-w-measure grid-cols-safe gap-2 text-sm sm:grid-cols-2">
              <dt className="text-fg-secondary">Label on OpenRouter</dt>
              <dd className="m-0 wrap-anywhere font-mono text-fg-primary">{key.label || "—"}</dd>
              <dt className="text-fg-secondary">Free tier (never bought credit)</dt>
              <dd data-free-tier={String(key.freeTier)} className="m-0 font-mono text-fg-primary">
                {key.freeTier === null ? "not reported" : key.freeTier ? "yes: 50 free-model requests a day" : "no: credit bought"}
              </dd>
              <dt className="text-fg-secondary">Usage (USD)</dt>
              <dd className="m-0 font-mono text-fg-primary">{key.usage ?? "—"}</dd>
              <dt className="text-fg-secondary">Key limit / remaining</dt>
              <dd className="m-0 font-mono text-fg-primary">
                {key.limit ?? "none"} / {key.limitRemaining ?? "—"}
              </dd>
            </dl>
          )}
        </Section>
        <Section title="Order tried">
          <ol className="list-decimal pl-5 font-mono text-sm text-fg-primary">
            {chain.map((c) => (
              <li key={c} className="wrap-anywhere">{c}</li>
            ))}
          </ol>
        </Section>
        <Section title={`Since ${new Date(since).toISOString().slice(0, 16).replace("T", " ")} UTC`}>
          <ul className="max-w-measure divide-y divide-border-subtle border-y border-border-subtle text-sm">
            {models.map((m) => (
              <li key={m.model} className="py-3">
                <p className="wrap-anywhere font-mono text-fg-primary">{m.model}</p>
                <p className="mt-1 text-fg-secondary">
                  answered {m.answers} · skipped {m.failures}
                  {m.lastFailure ? ` · last: ${m.lastFailure}` : ""}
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
