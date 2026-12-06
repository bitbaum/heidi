import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { createAuthClient } from "better-auth/react";
import { authClientPlugins } from "@bitbaum/accountkit/auth/client";
import { authErrorText } from "@bitbaum/accountkit/auth/react";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { authLabels } from "../i18n/auth-labels.ts";
import { signInPath } from "./paths.ts";
import { cameBackToDelete, needsSignInAgain, reauthFetchOptions, reauthReturn } from "./reauth.ts";

/**
 * Deleting an account after the session went stale (QA, 2026-12-06): the
 * server's 400 `SESSION_EXPIRED` becomes «please sign in again to confirm», in
 * the page's language, with the way to sign-in and back to the delete step.
 */

describe("which failure means «sign in again»", () => {
  test("the delete request, refused for an old session", () => {
    assert.equal(needsSignInAgain({ url: "https://heidi.test/api/auth/delete-user", status: 400, code: "SESSION_EXPIRED" }), true);
    assert.equal(needsSignInAgain({ url: "/api/auth/delete-user?x=1", status: 400, code: "SESSION_EXPIRED" }), true);
    assert.equal(needsSignInAgain({ url: "/api/auth/delete-user", code: "SESSION_EXPIRED" }), true);
  });
  test("nothing else: another refusal of the delete, the same code on another request, a server fault", () => {
    assert.equal(needsSignInAgain({ url: "/api/auth/delete-user", status: 400, code: "INVALID_PASSWORD" }), false);
    assert.equal(needsSignInAgain({ url: "/api/auth/delete-user", status: 400 }), false);
    assert.equal(needsSignInAgain({ url: "/api/auth/change-password", status: 400, code: "SESSION_EXPIRED" }), false);
    assert.equal(needsSignInAgain({ url: "/api/auth/delete-user/callback", status: 400, code: "SESSION_EXPIRED" }), false);
    assert.equal(needsSignInAgain({ url: "/api/auth/delete-user", status: 500, code: "SESSION_EXPIRED" }), false);
    assert.equal(needsSignInAgain({}), false);
  });
});

describe("on the real auth client", () => {
  const client = (status: number, body: unknown, announce: () => void) =>
    createAuthClient({
      baseURL: "https://heidi.test",
      plugins: authClientPlugins(),
      fetchOptions: {
        ...reauthFetchOptions(announce),
        customFetchImpl: async () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
      },
    });

  test("a delete refused with 400 SESSION_EXPIRED is announced once, and the caller still gets the error", async () => {
    let announced = 0;
    const { error } = await client(400, { code: "SESSION_EXPIRED", message: "Session expired. Re-authenticate to perform this action." }, () => announced++).deleteUser({});
    assert.equal(announced, 1);
    assert.equal(error?.status, 400);
    assert.equal((error as { code?: string } | null)?.code, "SESSION_EXPIRED");
  });

  test("a wrong password on the delete, or an old session on another request, is not", async () => {
    let announced = 0;
    await client(400, { code: "INVALID_PASSWORD", message: "Invalid password" }, () => announced++).deleteUser({ password: "x" });
    await client(400, { code: "SESSION_EXPIRED", message: "Session expired." }, () => announced++).changePassword({ currentPassword: "a", newPassword: "bbbbbbbbbb" });
    assert.equal(announced, 0);
  });

  test("a delete that goes through announces nothing", async () => {
    let announced = 0;
    const { error } = await client(200, { success: true, message: "User deleted" }, () => announced++).deleteUser({});
    assert.equal(error, null);
    assert.equal(announced, 0);
  });
});

describe("what the person reads, and where they are sent", () => {
  test("in every language: the sentence, the button and the line on the way back, each its own", () => {
    const english = getDictionary("en").auth.reauth;
    for (const locale of LOCALES) {
      const t = getDictionary(locale).auth.reauth;
      for (const key of ["again", "action", "back"] as const) {
        assert.ok(t[key].trim().length > 0, `${locale}.${key}`);
        assert.doesNotMatch(t[key], /SESSION_EXPIRED|400/, `${locale}.${key}`);
        if (locale !== "en") assert.notEqual(t[key], english[key], `${locale}.${key} is still English`);
      }
    }
  });

  test("the account screen's own line for that code is the same sentence, so one language is on screen", () => {
    for (const locale of LOCALES) {
      const again = getDictionary(locale).auth.reauth.again;
      const labels = { ...authLabels(locale), errors: { ...authLabels(locale).errors, SESSION_EXPIRED: again } };
      assert.equal(authErrorText(labels, { status: 400, code: "SESSION_EXPIRED" }), again);
    }
  });

  test("sign-in leads back to the account page at the delete step, in the page's language", () => {
    for (const locale of LOCALES) {
      const back = reauthReturn(`/${locale}/account`);
      assert.equal(back, `/${locale}/account?confirm=delete`);
      const to = new URL(signInPath(back), "https://heidi.test");
      assert.equal(to.pathname, `/${locale}/sign-in`);
      assert.equal(to.searchParams.get("next"), back);
      assert.equal(cameBackToDelete(new URL(back, "https://heidi.test").search), true);
    }
    assert.equal(cameBackToDelete(""), false);
    assert.equal(cameBackToDelete("?confirm=other"), false);
  });
});
