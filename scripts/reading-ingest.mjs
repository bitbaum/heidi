#!/usr/bin/env node
/**
 * Run the sourced-article ingest once, by hand or from a timer:
 *
 *   BASE=https://fragheidi.ch CRON_SECRET=… node scripts/reading-ingest.mjs
 *
 * It calls `POST /api/cron/reading` (`app/api/cron/reading/route.ts`) with the
 * app's own CRON_SECRET as a bearer token and prints the route's report
 * (read, stored, refused, retold, gated, failed). The secret is never printed.
 */
const base = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const secret = process.env.CRON_SECRET?.trim();
if (!secret) {
  console.error("CRON_SECRET is not set.");
  process.exit(2);
}
const response = await fetch(`${base}/api/cron/reading`, { method: "POST", headers: { authorization: `Bearer ${secret}` } });
console.log(response.status, await response.text());
process.exit(response.ok ? 0 : 1);
