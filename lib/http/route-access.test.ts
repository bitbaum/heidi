import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { OPEN_UNLIMITED, ROUTE_ACCESS } from "./route-access.ts";

const API = join(import.meta.dirname, "..", "..", "app", "api");

function routes(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...routes(path));
    else if (name === "route.ts") out.push(relative(API, dir).split("\\").join("/"));
  }
  return out;
}

const FOUND = routes(API).sort();
const source = (route: string) =>
  readFileSync(join(API, route, "route.ts"), "utf8")
    // Comments say what a route used to do; only code counts.
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
const writes = (src: string) => /export\s+(async\s+)?function\s+(POST|PUT|PATCH|DELETE)\b|export\s+const\s+(POST|PUT|PATCH|DELETE)\b/.test(src);

const OWNER = /callerIsOwner\(|ownerActor\(/;
const SECRET = /authorised\(|bearerMatches\(|answerMetrics\(|checkReviewToken\(|readWithKey\(/;
const SIGNATURE = /signature|verifyWebhook|constructEvent|handleWebhook|webhook|readReceipt\(/i;
const SESSION = /requireActor\(|\bready\(request|\bwho\(request|\bcaller\(\)|auth\(\)|organiserGroup\(|callerTier\(/;
const LIMITED = /\ballow\(|\bready\(request,\s*[A-Za-z]|\bwho\(request,\s*[A-Za-z]/;

test("every API route is listed, and nothing listed is gone", () => {
  const listed = Object.keys(ROUTE_ACCESS).sort();
  assert.deepEqual(FOUND.filter((r) => !(r in ROUTE_ACCESS)), [], "a new route: decide who may call it in lib/http/route-access.ts");
  assert.deepEqual(listed.filter((r) => !FOUND.includes(r)), [], "a listed route no longer exists");
});

test("each route's code does what its line says", () => {
  const wrong: string[] = [];
  for (const [route, access] of Object.entries(ROUTE_ACCESS)) {
    if (!FOUND.includes(route)) continue;
    const src = source(route);
    if (access === "owner" && !OWNER.test(src)) wrong.push(`${route}: listed owner, never asks callerIsOwner/ownerActor`);
    if (access === "secret" && !SECRET.test(src)) wrong.push(`${route}: listed secret, checks no bearer`);
    if (access === "signature" && !SIGNATURE.test(src)) wrong.push(`${route}: listed signature, verifies nothing`);
    if (access === "session" && !SESSION.test(src)) wrong.push(`${route}: listed session, reads no session`);
  }
  assert.deepEqual(wrong, []);
});

test("an open route that writes is rate-limited, or says why a flood is harmless", () => {
  const unlimited = Object.entries(ROUTE_ACCESS)
    .filter(([route, access]) => access === "open" && FOUND.includes(route))
    .filter(([route]) => writes(source(route)) && !LIMITED.test(source(route)))
    .map(([route]) => route)
    .filter((route) => !OPEN_UNLIMITED[route]?.trim());
  assert.deepEqual(unlimited, [], "call allow() from lib/domain/limits.ts, or add a reason to OPEN_UNLIMITED");
  for (const route of Object.keys(OPEN_UNLIMITED)) assert.equal(ROUTE_ACCESS[route], "open", `${route} is exempted but not open`);
});

test("the pattern is not vacuous: an owner route without its check would be caught", () => {
  assert.equal(OWNER.test("export async function GET() { return Response.json(await numbers()); }"), false);
  assert.equal(LIMITED.test("export async function POST(request: Request) { await spend(); }"), false);
});
