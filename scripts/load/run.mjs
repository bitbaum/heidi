#!/usr/bin/env node
/**
 * Run the k6 load test (scripts/load/browse.k6.js) against a NON-production
 * Heidi: a local production build, or staging once it exists.
 *
 *   BASE=http://127.0.0.1:3000 pnpm run load              # PROFILE=smoke
 *   BASE=https://<staging> PROFILE=load pnpm run load
 *
 * Refuses production (scripts/lib/production-guard.mjs) before anything
 * starts. Uses a k6 on PATH if there is one, else the official image in
 * Docker (host network, so 127.0.0.1 is this machine). Exits with k6's code:
 * 0 passed, 99 a threshold failed.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { refuseProduction } from "../lib/production-guard.mjs";

const BASE = process.env.BASE ?? "http://127.0.0.1:3000";
const PROFILE = process.env.PROFILE ?? "smoke";
const refusal = refuseProduction(BASE, process.env);
if (refusal) {
  console.error(refusal);
  process.exit(2);
}

const dir = path.dirname(fileURLToPath(import.meta.url));
const has = (cmd) => spawnSync(cmd, ["version"], { stdio: "ignore" }).status === 0;
const env = ["-e", `BASE=${BASE}`, "-e", `PROFILE=${PROFILE}`];

let run;
if (has("k6")) {
  run = spawnSync("k6", ["run", ...env, path.join(dir, "browse.k6.js")], { stdio: "inherit" });
} else if (has("docker")) {
  run = spawnSync("docker", ["run", "--rm", "--network", "host", "-v", `${dir}:/load:ro`, "grafana/k6:latest", "run", ...env, "/load/browse.k6.js"], { stdio: "inherit" });
} else {
  console.error("load: needs k6 (https://grafana.com/docs/k6/latest/set-up/install-k6/) or Docker");
  process.exit(2);
}
process.exit(run.status ?? 1);
