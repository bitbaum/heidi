#!/usr/bin/env node
/**
 * Upload `public/photos/*` to an S3-compatible bucket (Cloudflare R2), so the
 * photographs can be served from object storage instead of the app box.
 *
 *   node scripts/media/upload-photos.mjs            # dry run: says what it would do
 *   node scripts/media/upload-photos.mjs --upload   # does it
 *
 * The settings are named like Solon's place photographs (`PHOTOS_S3_*`):
 *
 *   PHOTOS_S3_ENDPOINT           https://<account>.r2.cloudflarestorage.com
 *   PHOTOS_S3_BUCKET             the bucket
 *   PHOTOS_S3_ACCESS_KEY_ID      an R2 API token's key id
 *   PHOTOS_S3_SECRET_ACCESS_KEY  and its secret
 *   PHOTOS_S3_REGION             optional; R2 takes "auto"
 *
 * Each file goes to `photos/<file>` with its Content-Type and a year-long,
 * immutable Cache-Control: a photograph that changes gets a new file name.
 * IDEMPOTENT: a file whose object is already there with the same bytes (the
 * ETag of a single PUT is the MD5) is skipped, so a second run uploads
 * nothing. A dry run with the settings present also asks the bucket, so it
 * says exactly which files would go.
 *
 * Only once every file is there is `NEXT_PUBLIC_MEDIA_BASE` set to the
 * bucket's public address and the site built again (`lib/config/media.ts`).
 *
 * No SDK: the requests are signed with AWS Signature Version 4 by hand, with
 * node:crypto, so this script adds no dependency to the app.
 */
import { createHash, createHmac } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("../../public/photos/", import.meta.url));
const PREFIX = "photos/";
const CACHE_CONTROL = "public, max-age=31536000, immutable";
const TYPES = { ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };

export function contentTypeOf(file) {
  return TYPES[extname(file).toLowerCase()] ?? null;
}

/** @param {Record<string, string | undefined>} env */
export function settings(env = process.env) {
  const endpoint = env.PHOTOS_S3_ENDPOINT?.trim();
  const bucket = env.PHOTOS_S3_BUCKET?.trim();
  const accessKeyId = env.PHOTOS_S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.PHOTOS_S3_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null;
  return { endpoint: endpoint.replace(/\/+$/u, ""), bucket, accessKeyId, secretAccessKey, region: env.PHOTOS_S3_REGION?.trim() || "auto" };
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

export function photoFiles(dir = DIR) {
  return readdirSync(dir)
    .filter((file) => statSync(join(dir, file)).isFile() && contentTypeOf(file))
    .sort();
}

async function send(request) {
  return fetch(request.url, { method: request.method, headers: request.headers, body: request.body });
}

/** Whether the bucket already holds these bytes under this key. */
async function alreadyThere(s, key, md5) {
  const response = await send(signedRequest(s, "HEAD", key));
  if (response.status === 404) return false;
  if (!response.ok) throw new Error(`HEAD ${key}: ${response.status}`);
  return response.headers.get("etag")?.replaceAll('"', "") === md5;
}

async function main() {
  const upload = process.argv.includes("--upload");
  const s = settings();
  const files = photoFiles();
  if (upload && !s) {
    console.error("PHOTOS_S3_ENDPOINT, PHOTOS_S3_BUCKET, PHOTOS_S3_ACCESS_KEY_ID and PHOTOS_S3_SECRET_ACCESS_KEY are needed to upload.");
    process.exitCode = 1;
    return;
  }
  if (!s) console.log("Dry run without bucket settings: listing what would be uploaded.");
  else if (!upload) console.log(`Dry run against ${s.bucket}: nothing is written. Add --upload to write.`);
  let sent = 0;
  let skipped = 0;
  for (const file of files) {
    const body = readFileSync(join(DIR, file));
    const key = `${PREFIX}${file}`;
    const md5 = createHash("md5").update(body).digest("hex");
    const type = contentTypeOf(file);
    if (s && (await alreadyThere(s, key, md5))) {
      skipped++;
      console.log(`same   ${key}`);
      continue;
    }
    if (!upload) {
      console.log(`would  ${key}  ${type}  ${Math.round(body.length / 1024)} KB`);
      continue;
    }
    const response = await send(signedRequest(s, "PUT", key, { body, headers: { "content-type": type, "cache-control": CACHE_CONTROL, "content-length": body.length } }));
    if (!response.ok) throw new Error(`PUT ${key}: ${response.status} ${await response.text()}`);
    sent++;
    console.log(`put    ${key}  ${type}  ${Math.round(body.length / 1024)} KB`);
  }
  console.log(`${files.length} files: ${upload ? `${sent} uploaded` : `${files.length - skipped} to upload`}, ${skipped} already there.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
