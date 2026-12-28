"use client";

import { formatDate } from "@/lib/i18n/dates";
import type { Locale } from "@/lib/i18n/locales";
import { planBadgeProps, resolvePlan, type PlanFacts, type PlanWords } from "@/lib/pay/plan-badge";
import { useByok } from "../byok/use-byok";
import { PlanBadge } from "./plan-badge";

/**
 * Heidi's plan badge: the server's facts, plus the own key only this browser
 * knows, through the product-free `PlanBadge`. The server renders it as if no
 * key were saved; a saved key turns a Free badge into "own key" once the page
 * has hydrated.
 */
export function PlanBadgeLive({
  facts,
  words,
  locale,
  upgradeHref,
  layout,
}: {
  facts: Omit<PlanFacts, "ownKey">;
  words: PlanWords;
  locale: Locale;
  upgradeHref: string;
  layout?: "row" | "stack";
}) {
  const { config } = useByok();
  const plan = resolvePlan({ ...facts, ownKey: Boolean(config) });
  return <PlanBadge {...planBadgeProps(plan, words, { org: facts.org, upgradeHref, formatDate: (iso) => formatDate(iso, locale), layout })} />;
}
