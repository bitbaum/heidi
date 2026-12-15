import { BYOK_PROVIDERS } from "./providers.ts";
import { chainFor } from "./chain.ts";

/**
 * WHICH PROVIDER SERVED A TURN (AI02), by vendor name only.
 *
 * An answer records the model that wrote it (`Answer.model`); the provider is
 * read from the chains this deployment actually runs, so it is true the
 * moment a link is swapped and no model id is written here. A `-pass` link is
 * the same vendor on the pass's own key. Unknown: null, and the screen says
 * nothing rather than guess.
 */
type Env = Record<string, string | undefined>;

/** Vendor names for the managed links, by ai-kit provider id; a reader's own key uses ai-kit's BYOK labels. */
const MANAGED: Readonly<Record<string, string>> = { groq: "Groq", openrouter: "OpenRouter", google: "Google", cerebras: "Cerebras", mistral: "Mistral", xai: "xAI", anthropic: "Anthropic" };

export function vendorLabel(providerId: string): string {
  const id = providerId.replace(/-pass$/, "");
  return MANAGED[id] ?? BYOK_PROVIDERS.find((p) => p.id === id)?.label ?? id;
}

/** The vendor that serves `model` on any tier of this deployment, or null. */
export function servedBy(model: unknown, env: Env = process.env): string | null {
  if (typeof model !== "string" || !model || model.length > 200) return null;
  for (const tier of ["free", "plus", "max"] as const) {
    const link = chainFor(tier, env).find((l) => l.model === model);
    if (link) return vendorLabel(link.provider.id);
  }
  return null;
}
