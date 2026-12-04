import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createAuthInstance } from "@bitbaum/accountkit/auth/server";
import * as schema from "../db/schema.ts";
import { heidiAuthMailer } from "./mail.ts";
import { renderAuthMail } from "./mail-copy.ts";

/**
 * The sign-in mail says a six-digit code works on another device, so the page
 * after «send me a link» must offer that field and the code must really sign
 * in. The form is the package's (`SignInForm`, field shown when the link
 * request answers `{ code: true }`); this proves the whole path against
 * Heidi's own mailer and migrations: the mail carries a code, the link
 * request announces it, and typing it opens a session.
 */
test("the sign-in code in the mail is announced to the page and signs in", async () => {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(new URL(file, `file://${dir}/`), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const site = { url: "https://heidi.orangecat.ch", title: "Heidi", slug: "heidi" };
  const sent: { url: string; code?: string }[] = [];
  const mail = { ...heidiAuthMailer(), configured: true, send: async (_kind: string, _to: string, url: string, extra?: { code?: string }) => void sent.push({ url, code: extra?.code }) };
  assert.equal(heidiAuthMailer().codes, true);
  const auth = createAuthInstance({
    site,
    database: drizzle(pg, { schema }),
    mail: mail as never,
    env: { NODE_ENV: "test", BETTER_AUTH_SECRET: "h".repeat(48) },
  });
  const post = (path: string, body: unknown) =>
    auth.handler(new Request(`${site.url}/api/auth${path}`, { method: "POST", headers: { "content-type": "application/json", origin: site.url }, body: JSON.stringify(body) }));
  const asked = await post("/sign-in/magic-link", { email: "lerner@example.ch", callbackURL: "/de/chat" });
  assert.equal(asked.status, 200);
  assert.equal(((await asked.json()) as { code?: boolean }).code, true, "the page is told to show the code field");
  assert.match(sent[0]?.code ?? "", /^\d{6}$/);
  const rendered = renderAuthMail("magicLink", sent[0]!.url, { code: sent[0]!.code });
  assert.ok(rendered.text.includes(sent[0]!.code!.slice(0, 3)), "and the mail carries it");
  const signed = await post("/sign-in/email-otp", { email: "lerner@example.ch", otp: sent[0]!.code });
  assert.equal(signed.status, 200);
  assert.ok(signed.headers.getSetCookie().length > 0, "a session cookie");
  await pg.close();
});

test("every language of the site has words for the code field and its button", async () => {
  const { authLabelsFor } = await import("@bitbaum/accountkit/auth");
  const { LOCALES } = await import("../i18n/locales.ts");
  for (const locale of LOCALES) {
    const labels = authLabelsFor(locale === "gsw" ? "de" : locale);
    assert.ok(labels.codePrompt && labels.signInWithCode, locale);
  }
});
