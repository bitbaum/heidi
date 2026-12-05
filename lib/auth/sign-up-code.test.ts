import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createAuthInstance } from "@bitbaum/accountkit/auth/server";
import * as schema from "../db/schema.ts";
import { heidiAuthMailer } from "./mail.ts";

/**
 * Create an account → «send me a link» is the same link request as Sign in
 * (`/sign-in/magic-link`, which creates the account on first use), so the page
 * after it must offer the same code, and typing it must open the session of
 * the NEW account. Next to `sign-in-code.test.ts`, which proves it for the
 * sign-in page; the page side is `sign-up-code.test.ts` under `_components/auth`.
 */
async function authWithMail() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(new URL(file, `file://${dir}/`), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const site = { url: "https://heidi.orangecat.ch", title: "Heidi", slug: "heidi" };
  const sent: { code?: string }[] = [];
  const mail = { ...heidiAuthMailer(), configured: true, send: async (_k: string, _to: string, _u: string, extra?: { code?: string }) => void sent.push({ code: extra?.code }) };
  const auth = createAuthInstance({ site, database: drizzle(pg, { schema }), mail: mail as never, env: { NODE_ENV: "test", BETTER_AUTH_SECRET: "h".repeat(48) } });
  const post = (path: string, body: unknown) =>
    auth.handler(new Request(`${site.url}/api/auth${path}`, { method: "POST", headers: { "content-type": "application/json", origin: site.url }, body: JSON.stringify(body) }));
  return { pg, sent, post };
}

test("a NEW address: the link request announces the code, and the code creates the account and signs in", async () => {
  const { pg, sent, post } = await authWithMail();
  const asked = await post("/sign-in/magic-link", { email: "neu@example.ch", callbackURL: "/de/chat" });
  assert.equal(asked.status, 200);
  assert.equal(((await asked.json()) as { code?: boolean }).code, true);
  assert.match(sent[0]?.code ?? "", /^\d{6}$/);
  const signed = await post("/sign-in/email-otp", { email: "neu@example.ch", otp: sent[0]!.code });
  assert.equal(signed.status, 200);
  assert.ok(signed.headers.getSetCookie().length > 0, "a session cookie");
  const users = await pg.query<{ email: string; email_verified: boolean }>(`select email, email_verified from "users"`);
  assert.deepEqual(users.rows.map((u) => u.email), ["neu@example.ch"]);
  assert.equal(users.rows[0].email_verified, true, "the code proves the address, as the link does");
  await pg.close();
});

test("a wrong code is refused and signs nobody in", async () => {
  const { pg, sent, post } = await authWithMail();
  await post("/sign-in/magic-link", { email: "neu@example.ch", callbackURL: "/de/chat" });
  const wrong = String((Number(sent[0]!.code) + 1) % 1_000_000).padStart(6, "0");
  const res = await post("/sign-in/email-otp", { email: "neu@example.ch", otp: wrong });
  assert.notEqual(res.status, 200);
  assert.equal(res.headers.getSetCookie().length, 0);
  await pg.close();
});
