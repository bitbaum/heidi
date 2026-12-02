/**
 * THE MASTER SWITCH FOR TAKING MONEY.
 *
 *   HEIDI_SALES_ENABLED   `1`, `true`, `on` or `yes` to sell passes; anything
 *                         else, or nothing, keeps every sale off
 *
 * OFF IS THE DEFAULT, and off beats everything: with the switch off, /pass
 * shows its "not on sale yet" state, `POST /api/pay/checkout` answers 503 and
 * no invoice is ever created, even when prices are set. Setting prices is
 * therefore safe to do first; selling starts with this one line.
 *
 * WHAT IT DOES NOT TOUCH: a payment that was already made. An invoice created
 * while the switch was on still settles after it is turned off (the webhook
 * and the checkout page's poll never read this switch), because the buyer paid
 * in good faith and the days are owed. Pass codes are not a sale either and
 * work the same with the switch on or off.
 */
type Env = Record<string, string | undefined>;

const ON = new Set(["1", "true", "on", "yes"]);

export function salesEnabled(env: Env = process.env): boolean {
  return ON.has(env.HEIDI_SALES_ENABLED?.trim().toLowerCase() ?? "");
}
