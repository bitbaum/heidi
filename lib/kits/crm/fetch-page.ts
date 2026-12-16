import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { lookup } from "node:dns/promises";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { Readable } from "node:stream";

/**
 * READ ONE PUBLIC WEB PAGE, because a person pasted its address. Never a
 * crawl: one page, on a button press, with a size and time limit.
 *
 * The server must not be turned into a way to reach what only it can reach,
 * so every address the name resolves to must be public (no loopback,
 * private, link-local, carrier-grade NAT, multicast or reserved range,
 * IPv4 or IPv6), and each redirect is checked again before it is followed.
 *
 * CHECKED TWICE, the second time at the connection. A name could answer
 * with a public address for the check and a private one a moment later for
 * the request (DNS rebinding); the request therefore resolves through
 * `checkedLookup`, which refuses the connection itself if any address it is
 * given is private. The page is only read, never executed.
 */

export const MAX_PAGE_BYTES = 1_500_000;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10_000;

function v4Private(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number) as [number, number];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

/** Whether an address is one only the server's own network could reach. */
export function isPrivateAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return v4Private(ip);
  if (kind !== 6) return true;
  const low = ip.toLowerCase();
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(low);
  if (mapped) return v4Private(mapped[1]!);
  return low === "::" || low === "::1" || /^f[cd]/.test(low) || /^fe[89ab]/.test(low) || low.startsWith("ff") || low.startsWith("64:ff9b") || low.startsWith("2001:db8");
}

/**
 * A `lookup` for `http.request` that refuses private addresses at the
 * moment of connecting (`dns.lookup` by default; another for tests).
 */
export function checkedLookup(resolve: typeof dnsLookup = dnsLookup): LookupFunction {
  return (host, options, callback) => {
    resolve(host, { ...options, all: true, verbatim: true }, (error, found) => {
      const list = found as unknown as LookupAddress[];
      if (error) return callback(error, "", 0);
      if (!list?.length || list.some((a) => isPrivateAddress(a.address))) return callback(Object.assign(new Error(`${host}: not a public address`), { code: "EPRIVATE" }), "", 0);
      if (options.all) return (callback as unknown as (e: null, a: LookupAddress[]) => void)(null, list);
      callback(null, list[0]!.address, list[0]!.family);
    });
  };
}

/** One GET through `checkedLookup`, as a `Response`; redirects are returned, not followed. */
const checkedFetch = ((input: URL, init?: RequestInit) =>
  new Promise<Response>((done, fail) => {
    const url = new URL(String(input));
    const request = (url.protocol === "https:" ? httpsRequest : httpRequest)(
      url,
      { method: "GET", headers: init?.headers as Record<string, string>, lookup: checkedLookup(), ...(init?.signal ? { signal: init.signal } : {}) },
      (response) => {
        const headers = new Headers();
        for (const [name, value] of Object.entries(response.headers)) if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(", ") : value);
        const status = response.statusCode ?? 502;
        const empty = status === 204 || status === 304 || status < 200;
        if (empty) response.resume();
        done(new Response(empty ? null : (Readable.toWeb(response) as ReadableStream<Uint8Array>), { status: status < 200 ? 502 : status, headers }));
      },
    );
    request.on("error", fail);
    request.end();
  })) as typeof fetch;

export type Resolve = (host: string) => Promise<string[]>;
const resolveAll: Resolve = async (host) => (await lookup(host, { all: true, verbatim: true })).map((a) => a.address);

export type PageResult = { ok: true; url: string; html: string } | { ok: false; why: "address" | "private" | "status" | "type" | "too-big" | "failed" };

export async function fetchPage(address: string, deps: { fetch?: typeof fetch; resolve?: Resolve } = {}): Promise<PageResult> {
  const get = deps.fetch ?? checkedFetch;
  const resolve = deps.resolve ?? resolveAll;
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return { ok: false, why: "address" };
  }
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || (url.port && !["80", "443"].includes(url.port))) return { ok: false, why: "address" };
    const host = url.hostname.replace(/^\[|\]$/g, "");
    try {
      const addresses = isIP(host) ? [host] : await resolve(host);
      if (addresses.length === 0 || addresses.some(isPrivateAddress)) return { ok: false, why: "private" };
    } catch {
      return { ok: false, why: "failed" };
    }
    let response: Response;
    try {
      response = await get(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { accept: "text/html,text/plain;q=0.8", "user-agent": "Mozilla/5.0 (compatible; back-office page reader)" },
      });
    } catch {
      return { ok: false, why: "failed" };
    }
    if (response.status >= 300 && response.status < 400) {
      const next = response.headers.get("location");
      if (!next) return { ok: false, why: "status" };
      url = new URL(next, url);
      continue;
    }
    if (!response.ok) return { ok: false, why: "status" };
    if (!/text\/(html|plain)|application\/xhtml/i.test(response.headers.get("content-type") ?? "text/html")) return { ok: false, why: "type" };
    const declared = Number(response.headers.get("content-length") ?? 0);
    if (declared > MAX_PAGE_BYTES) return { ok: false, why: "too-big" };
    const reader = response.body?.getReader();
    if (!reader) return { ok: true, url: url.toString(), html: await response.text() };
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_PAGE_BYTES) {
        await reader.cancel();
        return { ok: false, why: "too-big" };
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let at = 0;
    for (const c of chunks) {
      bytes.set(c, at);
      at += c.length;
    }
    const charset = /charset=([\w-]+)/i.exec(response.headers.get("content-type") ?? "")?.[1] ?? "utf-8";
    let html: string;
    try {
      html = new TextDecoder(charset).decode(bytes);
    } catch {
      html = new TextDecoder("utf-8").decode(bytes);
    }
    return { ok: true, url: url.toString(), html };
  }
  return { ok: false, why: "status" };
}
