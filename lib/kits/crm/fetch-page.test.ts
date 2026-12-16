import { test } from "node:test";
import assert from "node:assert/strict";
import { checkedLookup, fetchPage, isPrivateAddress } from "./fetch-page.ts";

test("only public addresses are reachable", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "::", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "not-an-ip"]) assert.ok(isPrivateAddress(ip), ip);
  for (const ip of ["83.150.2.1", "172.32.0.1", "2a00:1450:4001::1", "::ffff:8.8.8.8"]) assert.ok(!isPrivateAddress(ip), ip);
});

const page = (body: string, init: ResponseInit = {}) => new Response(body, { headers: { "content-type": "text/html; charset=utf-8" }, ...init });

test("a page is read; a private address, a bad scheme, a redirect inward or a huge page is refused", async () => {
  const publicDns = async () => ["83.150.2.1"];
  assert.deepEqual(await fetchPage("https://haus.example/kontakt", { resolve: publicDns, fetch: (async () => page("<title>Haus</title>")) as typeof fetch }), { ok: true, url: "https://haus.example/kontakt", html: "<title>Haus</title>" });
  assert.deepEqual(await fetchPage("http://127.0.0.1/admin", { resolve: publicDns }), { ok: false, why: "private" });
  assert.deepEqual(await fetchPage("https://intranet.example", { resolve: async () => ["10.0.0.5"] }), { ok: false, why: "private" });
  assert.deepEqual(await fetchPage("file:///etc/passwd"), { ok: false, why: "address" });
  assert.deepEqual(await fetchPage("https://haus.example:8080/"), { ok: false, why: "address" });
  let calls = 0;
  const redirectInward = (async () => (calls++ === 0 ? new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest" } }) : page("secret"))) as typeof fetch;
  assert.deepEqual(await fetchPage("https://haus.example/", { resolve: publicDns, fetch: redirectInward }), { ok: false, why: "private" });
  const huge = (async () => page("x".repeat(1_600_000))) as typeof fetch;
  assert.deepEqual(await fetchPage("https://haus.example/", { resolve: publicDns, fetch: huge }), { ok: false, why: "too-big" });
  const pdf = (async () => new Response("%PDF", { headers: { "content-type": "application/pdf" } })) as typeof fetch;
  assert.deepEqual(await fetchPage("https://haus.example/a.pdf", { resolve: publicDns, fetch: pdf }), { ok: false, why: "type" });
});

test("at the connection, a name that now answers with a private address is refused (no rebinding)", async () => {
  const answering = (addresses: { address: string; family: number }[]) =>
    ((_host: string, _options: unknown, callback: (e: Error | null, a: unknown) => void) => callback(null, addresses)) as never;
  const ask = (lookup: ReturnType<typeof checkedLookup>, all: boolean) =>
    new Promise<{ error?: string; address?: unknown }>((done) => lookup("haus.example", { all }, (error, address) => done(error ? { error: (error as NodeJS.ErrnoException).code } : { address })));
  assert.deepEqual(await ask(checkedLookup(answering([{ address: "10.0.0.5", family: 4 }])), false), { error: "EPRIVATE" });
  assert.deepEqual(await ask(checkedLookup(answering([{ address: "83.150.2.1", family: 4 }, { address: "::1", family: 6 }])), true), { error: "EPRIVATE" }, "one private address among public ones");
  assert.deepEqual(await ask(checkedLookup(answering([{ address: "83.150.2.1", family: 4 }])), false), { address: "83.150.2.1" });
  assert.deepEqual(await ask(checkedLookup(answering([{ address: "83.150.2.1", family: 4 }])), true), { address: [{ address: "83.150.2.1", family: 4 }] });
});
