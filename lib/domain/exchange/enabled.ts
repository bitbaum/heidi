/**
 * THE EXCHANGE'S OWN SWITCH: `HEIDI_EXCHANGE_ENABLED`. Anything but `1` or
 * `true` is off, and off is the default, so a deployment that never heard of
 * the name does not serve language exchange.
 *
 * While it is off the exchange pages answer 404, every exchange route and the
 * writing-help route answer 404 before anything is read (`http.ts`,
 * `exchangeGate`), and the Stammtisch shows neither the way in nor the
 * writing buttons. It exists so that merging is not launching: it is turned
 * on as soon as the release checks are done, and nothing a visitor reads
 * mentions it.
 *
 * Tutors have their own switch (`tutors.ts`, `HEIDI_TUTORS_ENABLED`), also
 * off by default. Turning this one on does not turn that one on; tutors need
 * both, because a tutor is somebody with an exchange profile.
 */
export function exchangeEnabled(env: Record<string, string | undefined> = process.env): boolean {
  const value = (env.HEIDI_EXCHANGE_ENABLED ?? "").trim().toLowerCase();
  return value === "1" || value === "true";
}
