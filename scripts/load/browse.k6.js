/**
 * k6: people reading Heidi, and the uptime probe, at once.
 *
 * Run it through `node scripts/load/run.mjs` (`pnpm run load`), never k6
 * directly: the wrapper refuses production (.loki/lane-rules.md: no load tests
 * against production; the box is shared with every other app) and finds k6.
 *
 * WHAT IS LOADED, AND WHAT IS NOT. Server-rendered pages (each reads the
 * database for the course, the reader and the counts) and `/api/health`.
 * NOT the model routes (`/api/chat`, `/api/check`, `/api/speak`,
 * `/api/transcribe`...): every call spends the shared free model allowance the
 * learners' own chat lives on, and their latency is the provider's, not ours.
 *
 * PROFILES (PROFILE=…):
 *   smoke  1 reader for 20 s: proves the script and the target, costs nothing.
 *   load   readers ramp 0 → 20 → 50 over four minutes, think time 1–3 s,
 *          beside the uptime probe at 2 requests a second.
 *
 * FIRST MEASUREMENT, 2026-12-16, a local production build on a 4-core sandbox
 * shared with k6 and Postgres (so a floor, not the box): `load` served about
 * 10 requests a second with 0 failures, but page p95 4.1 s and health p99
 * 2.3 s at 50 readers: rendering is CPU-bound, and health waits behind it in
 * the same Node process. `smoke`: page p95 0.26 s, health p99 0.08 s.
 *
 * It FAILS (k6 exits 99) when: more than 1% of requests fail; a page's p95
 * passes 1.5 s; health's p99 passes 500 ms (the uptime sweep would start
 * calling a slow box down long before that).
 */
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = (__ENV.BASE || "http://127.0.0.1:3000").replace(/\/$/, "");
const PROFILE = __ENV.PROFILE || "smoke";

const LOCALES = ["de", "en", "fr", "ru"];
const PAGES = ["", "/listen", "/vocabulary", "/situations", "/situations/handover", "/grammar", "/grammar/no-preterite", "/practice", "/speaking", "/plans", "/privacy", "/about"];

const PROFILES = {
  smoke: {
    browse: { executor: "constant-vus", vus: 1, duration: "20s", exec: "browse" },
    health: { executor: "constant-arrival-rate", rate: 1, timeUnit: "1s", duration: "20s", preAllocatedVUs: 1, exec: "health" },
  },
  load: {
    browse: {
      executor: "ramping-vus",
      exec: "browse",
      startVUs: 0,
      stages: [
        { duration: "1m", target: 20 },
        { duration: "1m", target: 20 },
        { duration: "1m", target: 50 },
        { duration: "1m", target: 50 },
        { duration: "20s", target: 0 },
      ],
      gracefulRampDown: "10s",
    },
    health: { executor: "constant-arrival-rate", rate: 2, timeUnit: "1s", duration: "4m20s", preAllocatedVUs: 4, exec: "health" },
  },
};

if (!PROFILES[PROFILE]) throw new Error(`PROFILE must be one of ${Object.keys(PROFILES).join(", ")}`);

export const options = {
  scenarios: PROFILES[PROFILE],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    "http_req_duration{kind:page}": ["p(95)<1500"],
    "http_req_duration{kind:health}": ["p(99)<500"],
  },
  // A summary without the per-URL noise; the tags above carry the split.
  summaryTrendStats: ["avg", "med", "p(95)", "p(99)", "max"],
};

export function browse() {
  const locale = LOCALES[Math.floor(Math.random() * LOCALES.length)];
  const page = PAGES[Math.floor(Math.random() * PAGES.length)];
  const res = http.get(`${BASE}/${locale}${page}`, { tags: { kind: "page", name: `/{locale}${page}` }, redirects: 3 });
  check(res, {
    "page 200": (r) => r.status === 200,
    "page has a heading": (r) => typeof r.body === "string" && /<h1[\s>]/.test(r.body),
  });
  sleep(1 + Math.random() * 2);
}

export function health() {
  const res = http.get(`${BASE}/api/health`, { tags: { kind: "health" } });
  check(res, { "health ok": (r) => r.status === 200 && r.json("ok") === true });
}
