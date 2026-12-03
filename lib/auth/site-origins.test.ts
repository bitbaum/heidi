import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createAuthInstance } from "@bitbaum/accountkit/auth/server";
import * as schema from "../db/schema.ts";
import { authSite } from "./mail.ts";

/**
 * During the move to fragheidi.ch both hosts must pass sign-in's origin check,
 * whichever one the site address is set to; a stranger's origin must not.
 */
test("sign-in accepts the origin of each Heidi host and refuses an unrelated one", async () => {
  const pg = new PGlite();
  const auth = createAuthInstance({
    site: { ...authSite, url: "https://fragheidi.ch" },
    database: drizzle(pg, { schema }),
    mail: { configured: false, send: async () => {} },
    env: { NODE_ENV: "test", BETTER_AUTH_SECRET: "h".repeat(48) },
  });
  const signIn = async (origin: string) => {
    const r = await auth.handler(
      new Request("https://fragheidi.ch/api/auth/sign-in/email", {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify({ email: "nobody@example.ch", password: "grüezi mitenand zäme" }),
      }),
    );
    return { status: r.status, text: await r.text() };
  };
  for (const origin of ["https://fragheidi.ch", "https://heidi.orangecat.ch"]) {
    const r = await signIn(origin);
    assert.ok(!r.text.includes("INVALID_ORIGIN"), `${origin}: ${r.text}`);
    assert.notEqual(r.status, 403, origin);
  }
  const stranger = await signIn("https://evil.example");
  assert.equal(stranger.status, 403);
  assert.ok(stranger.text.includes("INVALID_ORIGIN"), stranger.text);
  await pg.close();
});
