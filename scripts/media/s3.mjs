/**
 * The bucket: Cloudflare R2 through its S3 API, signed with AWS Signature
 * Version 4 by hand (node:crypto), so the scripts add no SDK to the app.
 * Settings are named like Solon's (`PHOTOS_S3_*`). Imports nothing from the app.
 */
import { createHash, createHmac } from "node:crypto";
import { extname } from "node:path";

export const CACHE_CONTROL = "public, max-age=31536000, immutable";
const TYPES = { ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };

/** @param {string} file */
export function contentTypeOf(file) {
  return TYPES[extname(file).toLowerCase()] ?? null;
}

/**
 * The bucket's settings, or null unless all four are there.
 * @param {Record<string, string | undefined>} env
 */
export function settings(env = process.env) {
  const endpoint = env.PHOTOS_S3_ENDPOINT?.trim();
  const bucket = env.PHOTOS_S3_BUCKET?.trim();
  const accessKeyId = env.PHOTOS_S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.PHOTOS_S3_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null;
  return { endpoint: endpoint.replace(/\/+$/u, ""), bucket, accessKeyId, secretAccessKey, region: env.PHOTOS_S3_REGION?.trim() || "auto" };
}

/** The names of the PHOTOS_S3_* settings that are missing. */
export function missingSettings(env = process.env) {
  return ["PHOTOS_S3_ENDPOINT", "PHOTOS_S3_BUCKET", "PHOTOS_S3_ACCESS_KEY_ID", "PHOTOS_S3_SECRET_ACCESS_KEY"].filter((name) => !env[name]?.trim());
}

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const hmac = (key, data) => createHmac("sha256", key).update(data).digest();

/** RFC 3986 encoding of one path segment, as SigV4 wants it. */
const encode = (segment) => encodeURIComponent(segment).replace(/[!'()*]/gu, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/**
 * Sign one request with AWS Signature Version 4 (the S3 flavour: the payload hash is a header).
 * @param {{ method: string; url: string; headers?: Record<string, string | number>; body?: Buffer }} request
 * @param {{ accessKeyId: string; secretAccessKey: string; region: string }} credentials
 * @returns {Record<string, string>}
 */
export function sign({ method, url, headers = {}, body = Buffer.alloc(0) }, { accessKeyId, secretAccessKey, region }, now = new Date()) {
  const at = new URL(url);
  const amzDate = now.toISOString().replace(/[-:]/gu, "").replace(/\.\d{3}/u, "");
  const day = amzDate.slice(0, 8);
  const payloadHash = sha256(body);
  const all = { ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v).trim()])), host: at.host, "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate };
  const names = Object.keys(all).sort();
  const canonical = [method, at.pathname, at.search.slice(1), names.map((n) => `${n}:${all[n]}\n`).join(""), names.join(";"), payloadHash].join("\n");
  const scope = `${day}/${region}/s3/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonical)].join("\n");
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${secretAccessKey}`, day), region), "s3"), "aws4_request");
  const signature = createHmac("sha256", signingKey).update(toSign).digest("hex");
  // fetch sets Host itself; it is signed, not sent.
  const sent = Object.fromEntries(Object.entries(all).filter(([name]) => name !== "host"));
  return { ...sent, authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope},SignedHeaders=${names.join(";")},Signature=${signature}` };
}

/**
 * A path-style request for one object of the bucket, signed.
 * @param {{ endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string; region: string }} s
 * @param {string} method
 * @param {string} key
 * @param {{ body?: Buffer; headers?: Record<string, string | number> }} [options]
 * @returns {{ url: string; method: string; headers: Record<string, string>; body: Buffer | undefined }}
 */
export function signedRequest(s, method, key, { body = Buffer.alloc(0), headers = {} } = {}, now = new Date()) {
  const url = `${s.endpoint}/${encode(s.bucket)}/${key.split("/").map(encode).join("/")}`;
  return { url, method, headers: sign({ method, url, headers, body }, s, now), body: method === "PUT" ? body : undefined };
}

/** The sources in `public/photos/`: what the variants are rendered from. */
/** Send a signed request, giving up after `ms`. */
export async function send(request, ms = 30_000) {
  return fetch(request.url, { method: request.method, headers: request.headers, body: request.body, signal: AbortSignal.timeout(ms) });
}

/** Whether the bucket holds this key (with these bytes, when an MD5 is given: the ETag of a single PUT). */
export async function exists(s, key, md5) {
  const response = await send(signedRequest(s, "HEAD", key));
  if (response.status === 404) return false;
  if (!response.ok) throw new Error(`HEAD ${key}: ${response.status}`);
  return md5 ? response.headers.get("etag")?.replaceAll('"', "") === md5 : true;
}

/**
 * Put one object with its content type, immutable unless told otherwise: an
 * index that changes from run to run (`upload-audio.mjs`) passes its own type
 * and cache rule.
 */
export async function put(s, key, body, { type = contentTypeOf(key), cacheControl = CACHE_CONTROL } = {}) {
  const response = await send(signedRequest(s, "PUT", key, { body, headers: { "content-type": type, "cache-control": cacheControl, "content-length": body.length } }), 120_000);
  if (!response.ok) throw new Error(`PUT ${key}: ${response.status} ${await response.text()}`);
}
