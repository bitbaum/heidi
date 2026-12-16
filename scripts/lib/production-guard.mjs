/**
 * Never load production by accident (.loki/lane-rules.md: no chat soaks and
 * no load tests against production). Every soaked turn spends the shared free
 * model allowance the learners' own chat lives on, and a load test against the
 * box slows every app on it. A person who means it says so.
 */
export const PRODUCTION_HOSTS = ["fragheidi.ch", "www.fragheidi.ch", "heidi.orangecat.ch"];

/**
 * Why a run against `base` must not start, or null when it may.
 * @param {string} base
 * @param {Record<string, string | undefined>} [env]
 * @returns {string | null}
 */
export function refuseProduction(base, env = process.env) {
  let host;
  try {
    host = new URL(base).hostname.toLowerCase();
  } catch {
    return `not an address: ${base}`;
  }
  if (PRODUCTION_HOSTS.includes(host) && env.I_MEAN_PRODUCTION !== "1") {
    return `refusing ${base}: production. Point BASE at a local or staging build, or set I_MEAN_PRODUCTION=1 if the owner asked for it.`;
  }
  return null;
}
