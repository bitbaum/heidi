import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createAuthInstance } from "@bitbaum/accountkit/auth/server";
import * as schema from "../db/schema.ts";

/**
 * Heidi's migrations, applied in order to a real (in-memory) Postgres, carry
 * the account tables better-auth needs: a learner can register with an email
 * and a password, with no OrangeCat account, and is signed in.
 */
test("a learner registers without OrangeCat against Heidi's own migrations", async () => {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const site = { url: "https://heidi.orangecat.ch", title: "Heidi", slug: "heidi" };
  const auth = createAuthInstance({
    site,
    database: drizzle(pg, { schema }),
    mail: { configured: false, send: async () => {} },
    env: { NODE_ENV: "test", BETTER_AUTH_SECRET: "h".repeat(48) },
  });
  const r = await auth.handler(
    new Request(`${site.url}/api/auth/sign-up/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: site.url },
      body: JSON.stringify({ email: "lerner@example.ch", password: "grüezi mitenand zäme", name: "" }),
    }),
  );
  assert.equal(r.status, 200);
  const cookie = r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const session = await (await auth.handler(new Request(`${site.url}/api/auth/get-session`, { headers: { cookie } }))).json();
  assert.equal(session.user.email, "lerner@example.ch");
  await pg.close();
});

/**
 * A signed-in learner can delete their account through the route the account
 * page uses. The cookie is the site's own: `<slug>.session_token`
 * (`__Secure-` in production), NOT better-auth's default `better-auth.…`. A
 * caller who sends the default name has no session at all and gets 401 — that
 * was read as a defect of the route (DHE-17c) and is only the name.
 */
for (const production of [false, true]) {
  test(`delete-user: the site's own session cookie deletes the account (${production ? "production" : "test"} cookie names)`, async () => {
    const pg = new PGlite();
    const dir = join(process.cwd(), "drizzle");
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
      for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await pg.exec(statement);
      }
    }
    const site = { url: "https://heidi.orangecat.ch", title: "Heidi", slug: "heidi" };
    const auth = createAuthInstance({
      site,
      database: drizzle(pg, { schema }),
      mail: { configured: false, send: async () => {} },
      env: { NODE_ENV: production ? "production" : "test", BETTER_AUTH_SECRET: "h".repeat(48) },
    });
    const post = (path: string, body: unknown, cookie = "") =>
      auth.handler(
        new Request(`${site.url}/api/auth/${path}`, {
          method: "POST",
          headers: { "content-type": "application/json", origin: site.url, ...(cookie ? { cookie } : {}) },
          body: JSON.stringify(body),
        }),
      );
    const password = "grüezi mitenand zäme";
    const up = await post("sign-up/email", { email: "weg@example.ch", password, name: "" });
    assert.equal(up.status, 200);
    const cookies = up.headers.getSetCookie().map((c) => c.split(";")[0]!);
    const real = production ? "__Secure-heidi.session_token" : "heidi.session_token";
    assert.ok(cookies.some((c) => c.startsWith(`${real}=`)), `the session cookie is ${real}: ${cookies.map((c) => c.split("=")[0]).join(", ")}`);
    const cookie = cookies.join("; ");

    // A cookie under better-auth's default name is no session: 401, and nothing is deleted.
    const wrongName = cookies.map((c) => c.replace(/^(__Secure-)?heidi\./, "$1better-auth.")).join("; ");
    assert.equal((await post("delete-user", { password }, wrongName)).status, 401);

    // The right cookie, a wrong password: refused, the account stays.
    assert.notEqual((await post("delete-user", { password: "nicht das richtige" }, cookie)).status, 200);
    const still = await (await auth.handler(new Request(`${site.url}/api/auth/get-session`, { headers: { cookie } }))).json();
    assert.equal(still?.user?.email, "weg@example.ch");

    // The right cookie and password: gone.
    const gone = await post("delete-user", { password }, cookie);
    assert.equal(gone.status, 200, await gone.clone().text());
    const after = await (await auth.handler(new Request(`${site.url}/api/auth/get-session`, { headers: { cookie } }))).json();
    assert.equal(after, null);
    await pg.close();
  });
}
