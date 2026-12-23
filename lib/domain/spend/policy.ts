import { NO_LOSS, readPolicy, type MoneyPolicy } from "@bitbaum/adminkit/spend";
import { MODEL_SHARE, spendCapMicro } from "../../config/spend.ts";
import type { Tier } from "../../pay/tier.ts";

/**
 * THE OWNER'S MONEY POLICY (`@bitbaum/adminkit/spend`): how much of every
 * payment is kept, and the most that may be lost on people who do not pay.
 * Set on `/manage/money/policy`, stored with the payment settings, read here
 * and nowhere else. Until it is set, and whenever it cannot be read,
 * `NO_LOSS`: nothing may be lost, and the share is `MODEL_SHARE` as before.
 */
export const POLICY_SETTING = "AI_MONEY_POLICY";

export type PolicyOf = () => Promise<MoneyPolicy>;

export const moneyPolicy: PolicyOf = async () => {
  const { payEnv } = await import("../../pay/settings.ts");
  return payEnv().then(
    (env) => readPolicy(env[POLICY_SETTING]),
    () => NO_LOSS,
  );
};

/** A plan's ceiling under this policy: the decided one (`spendCapMicro`), moved in step with the share the owner gives models. */
export function planCeilingMicro(tier: Tier, policy: MoneyPolicy = NO_LOSS): number {
  return Math.floor((spendCapMicro(tier) * (100 - policy.keepPercent)) / (MODEL_SHARE * 100) + 1e-6);
}
