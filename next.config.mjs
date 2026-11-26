import { execSync } from "node:child_process";

/** Short commit SHA baked in at build time so /api/health can say which build is live. */
function commitSha() {
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "unknown";
  }
}

/** @type {import('next').NextConfig} */
/** @type {import('next').NextConfig['redirects']} */
async function redirects() {
  return [
    {
      // `/:locale/check` was a real, indexed page until the checker became
      // evidence on the method page. Links to it exist in the wild and in
      // Google's index, so it moves permanently rather than 404s — a retired
      // URL that answers 404 throws away whatever standing it had.
      // The locale is spelled out rather than left as `:locale`. A bare
      // wildcard matches ANY first segment — including `api`, so `/api/check`
      // 308'd to `/api/method` and the checker silently stopped working while
      // the page around it still rendered perfectly. `lib/i18n/routes.test.ts`
      // asserts this list equals LOCALES so the two cannot drift.
      // Research merged into Method — the evidence is the argument FOR the
      // method rather than a peer of it. It was indexed and cited, so it moves
      // permanently and lands on the evidence section rather than the top.
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/research",
      destination: "/:locale/method#facts",
      permanent: true,
    },
    {
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/check",
      destination: "/:locale/method",
      permanent: true,
    },
  ];
}

const nextConfig = {
  redirects,
  // The box's launch.sh looks for a server.js — see sync-infra.sh.
  output: "standalone",
  reactStrictMode: true,
  // A URL that matches no route at all (a typo, a removed page, `/xx/…`) used
  // to get Next's bare English «404 This page could not be found.» with no
  // header and no way home, because the root layout lives under `[locale]`.
  // See `app/global-not-found.tsx`.
  experimental: { globalNotFound: true },
  // 75 is the default; 85 is what a scene photograph is served at
  // (`SCENE_QUALITY` in shared/scene.tsx). Next 16 refuses any quality that
  // is not listed here.
  images: { qualities: [75, 85] },
  env: { COMMIT_SHA: commitSha() },
};
export default nextConfig;
