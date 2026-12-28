import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { LEARNING_SEGMENTS, courseAskAllowed, segmentOf } from "./ask.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * «Which language do you want to learn?» covered «Create an account» on
 * /en/sign-up (overnight QA, 2026-12-16). It may open on a learning page and
 * nowhere else; these are the pages it must never open on, in every locale,
 * signed in or not.
 */
const NEVER = [
  "/sign-in",
  "/sign-up",
  "/auth/error",
  "/account",
  "/privacy",
  "/impressum",
  "/help",
  "/sag/abc123",
  "/sag/abc123/card",
  "/organisations",
  "/organisations/care",
  "/org/x",
  "/welcome",
  "/plans",
  "/gift",
  "/pass",
  "/invite/x",
  "/join/x",
  "/unsubscribe",
  "/about",
  "/method",
  "/paper",
  "/investors",
  "/profile",
  "/settings",
  "/manage",
];

test("never on a door, a legal page, a shared phrase or the organisations pages", () => {
  for (const locale of LOCALES) {
    for (const path of NEVER) {
      for (const signedIn of [false, true]) {
        assert.equal(courseAskAllowed(`/${locale}${path}`, signedIn), false, `${locale}${path} (signed ${signedIn ? "in" : "out"})`);
      }
    }
  }
});

test("the home page asks only signed in: signed out it is the public home", () => {
  for (const locale of LOCALES) {
    assert.equal(courseAskAllowed(`/${locale}`, false), false);
    assert.equal(courseAskAllowed(`/${locale}/`, false), false);
    assert.equal(courseAskAllowed(`/${locale}`, true), true);
  }
});

test("asks on a learning page: practice, chat, a lesson, a situation", () => {
  for (const path of ["/de/practice", "/en/chat", "/fr/lessons/writing/greetings", "/it/situations/handover/run", "/rm/grammar"]) {
    assert.equal(courseAskAllowed(path, false), true, path);
  }
});

test("not over an exercise opened from a page for organisations", () => {
  assert.equal(courseAskAllowed("/de/situations/handover/run", false, "?back=%2Fde%2Forganisations%2Fcare"), false);
  assert.equal(courseAskAllowed("/de/situations/handover/run", false, "?back=%2Fde%2Fme%2Fcourse%2F1"), true);
});

test("every page it may ask on exists, so a renamed page cannot quietly stop asking", () => {
  for (const segment of LEARNING_SEGMENTS) {
    assert.ok(existsSync(new URL(`../../app/[locale]/${segment}`, import.meta.url)), `app/[locale]/${segment} is gone`);
  }
});

test("the segment below the locale", () => {
  assert.equal(segmentOf("/de/practice/x"), "practice");
  assert.equal(segmentOf("/de"), "");
  assert.equal(segmentOf("/practice"), "practice");
});
