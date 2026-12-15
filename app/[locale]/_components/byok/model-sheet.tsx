"use client";

import { useEffect, useState } from "react";
import { ModelSheet as Sheet, type ModelCheck, type ModelVendor } from "@bitbaum/chatkit/react";

import type { ByokConfig } from "@/lib/domain/model/byok";
import { BYOK_PROVIDERS, type ProviderId } from "@/lib/domain/model/providers";
import type { Dictionary } from "@/lib/i18n";
import { pickFreeModel } from "./free-pick";
import { setChatPrefs, shortModel, useChatPrefs, useLastServed } from "../chat/chat-prefs";
import { useServedBy } from "./use-served-by";

/**
 * Connect your own model: chatkit's `ModelSheet`, with Heidi's words, vendor
 * allowlist, key check (`/api/model/check`), free models (`/api/model/free`)
 * and the free model the reader picked (chat prefs). The screen is the
 * package's (AGENTS.md, "The experience belongs to the package").
 *
 * What the sheet keeps from Heidi's own: it never says "saved" without a real
 * call first, it shows the vendor's own words when a key fails, and it says
 * where the key goes above everything else.
 */
const VENDORS: readonly ModelVendor[] = BYOK_PROVIDERS.map((p) => ({
  id: p.id,
  label: p.label,
  keyUrl: p.keysUrl,
  keyHint: p.keyHint,
  modelExample: p.modelExample,
}));

async function check(vendor: string, key: string): Promise<ModelCheck> {
  try {
    const res = await fetch("/api/model/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider: vendor, key }),
    });
    return (await res.json()) as ModelCheck;
  } catch {
    return { ok: false, reachable: false };
  }
}

export function ModelSheet({
  t,
  current,
  onSave,
  onClear,
  onClose,
  modelsHref,
  passHref,
}: {
  t: Dictionary["model"];
  /** `/pass`: the third way, a pass, shown beside the free models and the reader's own key. */
  passHref?: string;
  /** `/models`, where the free models are compared on what they actually did. */
  modelsHref?: string;
  current: ByokConfig | null;
  onSave: (config: ByokConfig) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  // What answers without a key, so the choice has two sides. Asked once per
  // opening; absent, the sheet has no free choice.
  const [free, setFree] = useState<string[]>([]);
  useEffect(() => {
    let gone = false;
    fetch("/api/model/free")
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { models?: unknown } | null) => {
        if (!gone && Array.isArray(body?.models)) setFree(body.models.filter((m): m is string => typeof m === "string").slice(0, 12));
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, []);
  const prefs = useChatPrefs();
  // Whether this reader already holds a pass, so the sheet says so instead of offering one.
  const [hasPass, setHasPass] = useState(false);
  useEffect(() => {
    if (!passHref) return;
    let gone = false;
    fetch("/api/pay/state")
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { pass?: unknown } | null) => {
        if (!gone && body?.pass === true) setHasPass(true);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [passHref]);

  // The advanced view (AI02): which vendor served the last turn and through whose key. Never under the answer itself.
  const served = useLastServed();
  const by = useServedBy(served, current);
  const servedLine =
    served && by.provider ? t.served.line.replace("{model}", shortModel(served)).replace("{provider}", by.provider).replace("{payer}", by.own ? t.served.ownKey : t.served.heidi) : "";

  return (
    <Sheet
      open
      onClose={onClose}
      vendors={VENDORS}
      current={current ? { vendor: current.provider, key: current.key, model: current.model } : null}
      check={check}
      onSave={(choice) => onSave({ provider: choice.vendor as ProviderId, key: choice.key, model: choice.model })}
      onClear={onClear}
      freeModels={free}
      freePick={prefs.model}
      onFreePick={(model) => pickFreeModel(model, setChatPrefs, onClose)}
      compareHref={modelsHref}
      plan={passHref ? { href: passHref, active: hasPass } : undefined}
      format={shortModel}
      labels={{
        title: t.connectTitle,
        lead: servedLine ? `${t.connectLead} ${servedLine}` : t.connectLead,
        close: t.close,
        vendor: t.providerLabel,
        getKey: t.getKey,
        key: t.keyLabel,
        keyPlaceholder: t.keyPlaceholder,
        pasteHint: t.pasteHint,
        checking: t.testing,
        model: t.modelLabel,
        strongest: t.strongest,
        use: t.test,
        connected: t.connected,
        connectedWith: t.connectedWith,
        failed: t.failed,
        unreachable: t.unreachable,
        vendorSaid: t.vendorSaid,
        remove: t.disconnect,
        pickTitle: t.pickTitle,
        pickHint: t.pickHint,
        auto: t.auto,
        autoHint: t.autoHint,
        // What «Auto» decides across text, picture and speech (AI03, `lib/domain/model/auto-route.ts`).
        freeNote: t.served.auto,
        compare: t.compare,
        answeredBy: t.answeredBy,
        safetyTitle: t.safetyTitle,
        safetyBody: t.safetyBody,
        whyTitle: t.whyTitle,
        whyBody: t.whyBody,
        planTitle: t.planTitle,
        planBody: t.planBody,
        planAction: t.planAction,
        planActive: t.planActive,
      }}
    />
  );
}
