import { test } from "node:test";
import assert from "node:assert/strict";
import { PASS_MS, PREVIEW_COOKIE, passCookieLine, passFor, passHolder } from "./preview-pass.ts";

/**
 * The preview pass is an HMAC over the user and the expiry: one made here
 * reads back as its user until it expires, and anything else (forged,
 * altered, expired, malformed, signed with another secret) is no pass.
 */
const SECRET = "a-session-secret-of-forty-characters-xx";
const OTHER = "another-secret-also-forty-characters-yy";
const T0 = Date.parse("2026-12-17T08:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const pass = passFor(SECRET, "user-1", T0)!;

test("a pass reads back as its user until it expires, and not after", () => {
  assert.equal(passHolder(SECRET, pass, T0), "user-1");
  assert.equal(passHolder(SECRET, pass, T0 + 29 * DAY), "user-1");
  assert.equal(passHolder(SECRET, pass, T0 + PASS_MS - 1), "user-1");
  assert.equal(passHolder(SECRET, pass, T0 + PASS_MS), null, "expired at its expiry");
  assert.equal(passHolder(SECRET, pass, T0 + PASS_MS + DAY), null);
  assert.equal(PASS_MS, 30 * DAY);
});

test("a forged or altered pass is no pass", () => {
  const [user, expires, mac] = pass.split(".");
  const other = Buffer.from("admin-2").toString("base64url");
  const flip = (s: string) => (s[0] === "A" ? "B" : "A") + s.slice(1);
  const forged = [
    `${other}.${expires}.${mac}`, // another user, the first user's signature
    `${user}.${Number(expires) + DAY}.${mac}`, // a later expiry
    `${user}.${expires}.${flip(mac)}`, // a changed signature
    `${user}.${expires}.${mac.slice(0, -2)}`, // a cut signature
    `${user}.${expires}.`, // no signature
    `${user}.${expires}`, // two parts
    `${pass}.x`, // four parts
    `${user}=.${expires}.${mac}`, // the same user spelled another way
    `${user}.0${expires}.${mac}`, // the same expiry spelled another way
    `${user}.NaN.${mac}`, // no expiry at all
    `${user}.${expires}.${mac}${"A".repeat(600)}`, // far too long to be one
    passFor(OTHER, "user-1", T0)!, // made with another secret
    "",
    "...",
    "user-1",
  ];
  for (const token of forged) assert.equal(passHolder(SECRET, token, T0), null, token.slice(0, 80));
  for (const token of [undefined, null, 7, {}, ["a", "b"]]) assert.equal(passHolder(SECRET, token, T0), null, String(token));
});

test("a pass dated further ahead than a pass is ever made for is refused", () => {
  // Made «tomorrow» and read today: its expiry is 31 days away, which no pass made today could be.
  assert.equal(passHolder(SECRET, passFor(SECRET, "user-1", T0 + DAY)!, T0), null);
});

test("without a session secret long enough to sign with, nothing is made and nothing is accepted", () => {
  assert.equal(passFor("", "user-1", T0), null);
  assert.equal(passFor("too-short", "user-1", T0), null);
  assert.equal(passFor(SECRET, "", T0), null);
  assert.equal(passHolder("", pass, T0), null);
  assert.equal(passHolder(SECRET.slice(0, 31), pass, T0), null);
});

test("the cookie is HttpOnly, SameSite=Lax, site-wide, 30 days, Secure on https; off clears it", () => {
  assert.equal(passCookieLine(pass, true), `${PREVIEW_COOKIE}=${pass}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax; Secure`);
  assert.equal(passCookieLine(pass, false), `${PREVIEW_COOKIE}=${pass}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax`);
  assert.equal(passCookieLine(null, true), `${PREVIEW_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure`);
  // A pass needs no encoding in a cookie: base64url, digits and dots only.
  assert.match(pass, /^[A-Za-z0-9_-]+\.\d+\.[A-Za-z0-9_-]+$/);
});
