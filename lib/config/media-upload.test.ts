import { test } from "node:test";
import assert from "node:assert/strict";
import { PHOTOS, PHOTO_IDS } from "./photos.ts";
import { photoFiles } from "../../scripts/media/upload-photos.mjs";
import { contentTypeOf, settings, sign, signedRequest } from "../../scripts/media/s3.mjs";

test("the signer reproduces AWS's published SigV4 example for S3", () => {
  // «GET Object» from the AWS Signature Version 4 documentation for S3.
  const headers = sign(
    { method: "GET", url: "https://examplebucket.s3.amazonaws.com/test.txt", headers: { Range: "bytes=0-9" } },
    { accessKeyId: "AKIAIOSFODNN7EXAMPLE", secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY", region: "us-east-1" },
    new Date("2013-05-24T00:00:00Z"),
  );
  assert.match(headers.authorization, /Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41$/);
});

test("no bucket without all four settings; R2's region by default", () => {
  assert.equal(settings({}), null);
  assert.equal(settings({ PHOTOS_S3_ENDPOINT: "https://x.r2.cloudflarestorage.com", PHOTOS_S3_BUCKET: "b", PHOTOS_S3_ACCESS_KEY_ID: "k" }), null);
  const s = settings({ PHOTOS_S3_ENDPOINT: "https://x.r2.cloudflarestorage.com/", PHOTOS_S3_BUCKET: "b", PHOTOS_S3_ACCESS_KEY_ID: "k", PHOTOS_S3_SECRET_ACCESS_KEY: "s" });
  assert.deepEqual(s, { endpoint: "https://x.r2.cloudflarestorage.com", bucket: "b", accessKeyId: "k", secretAccessKey: "s", region: "auto" });
  const put = signedRequest(s!, "PUT", "photos/zurich-tram.webp", { body: Buffer.from("x"), headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable" } });
  assert.equal(put.url, "https://x.r2.cloudflarestorage.com/b/photos/zurich-tram.webp");
  assert.equal(put.headers["content-type"], "image/webp");
  assert.match(put.headers.authorization, /SignedHeaders=cache-control;content-type;host;x-amz-content-sha256;x-amz-date,/);
});

test("every registered photograph is a source the variants are rendered from", () => {
  const files = new Set(photoFiles());
  for (const id of PHOTO_IDS) {
    const file = PHOTOS[id].src.replace(/^\/photos\//, "");
    assert.ok(files.has(file), `${id}: ${file} is not in public/photos`);
    assert.equal(contentTypeOf(file), "image/webp");
  }
  assert.equal(contentTypeOf("photos/x.0123456789ab/640.avif"), "image/avif");
  // And nothing lies in the folder that no page uses.
  assert.deepEqual([...files].filter((f) => !PHOTO_IDS.some((id) => PHOTOS[id].src === `/photos/${f}`)), []);
});
