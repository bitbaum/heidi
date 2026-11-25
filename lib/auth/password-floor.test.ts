import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createAuthInstance } from "@bitbaum/accountkit/auth/server";
import * as schema from "../db/schema.ts";
import { authLabels } from "../i18n/auth-labels.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { authSite, heidiAuthMailer } from "./mail.ts";
import { MIN_NEW_PASSWORD_LENGTH, passwordFloor, tooShort } from "./password-floor.ts";

/**
 * A new password has eight characters; an old shorter one still signs in.
 * Run against the real account package and Heidi's own migrations, in memory.
 */
async function heidiDatabase() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  return pg;
}

function runtime(pg: PGlite, floor: boolean) {
  return createAuthInstance({
    site: authSite,
    database: drizzle(pg, { schema }),
    mail: heidiAuthMailer(() => ({ NODE_ENV: "test" })),
    env: { NODE_ENV: "test", BETTER_AUTH_SECRET: "h".repeat(48) },
    ...(floor ? { plugins: [passwordFloor()] } : {}),
  });
}

type Auth = ReturnType<typeof runtime>;

function call(auth: Auth, path: string, body: unknown, cookie = "") {
  return auth.handler(
    new Request(`${authSite.url}/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: authSite.url, ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    }),
  );
}

const cookieOf = (res: Response) =>
  res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");

test("eight characters as a person counts them", () => {
  assert.equal(MIN_NEW_PASSWORD_LENGTH, 8);
  assert.equal(tooShort("a"), true);
  assert.equal(tooShort("1234567"), true);
  assert.equal(tooShort("12345678"), false);
  assert.equal(tooShort("grüezi!!"), false);
  // Four emoji are eight UTF-16 units and four characters.
  assert.equal(tooShort("😀😀😀😀"), true);
  // No password in the request is not this rule's business (a sign-in link, a passkey).
  assert.equal(tooShort(undefined), false);
});

test("sign-up refuses a short password, with the code the forms translate, and accepts eight", async () => {
  const pg = await heidiDatabase();
  try {
    const auth = runtime(pg, true);
    for (const password of ["a", "1234567"]) {
      const refused = await call(auth, "/sign-up/email", { email: "kurz@example.ch", password, name: "" });
      assert.equal(refused.status, 400, password);
      assert.equal(((await refused.json()) as { code?: string }).code, "PASSWORD_TOO_SHORT");
    }
    assert.equal((await call(auth, "/sign-up/email", { email: "kurz@example.ch", password: "12345678", name: "" })).status, 200);
  } finally {
    await pg.close();
  }
});

test("an account made with a shorter password still signs in, and its next password needs eight", async () => {
  const pg = await heidiDatabase();
  try {
    // As accounts were made until today: no floor.
    const before = runtime(pg, false);
    assert.equal((await call(before, "/sign-up/email", { email: "alt@example.ch", password: "abc", name: "" })).status, 200);

    const auth = runtime(pg, true);
    const signedIn = await call(auth, "/sign-in/email", { email: "alt@example.ch", password: "abc" });
    assert.equal(signedIn.status, 200, "the old short password no longer signs in");
    const cookie = cookieOf(signedIn);

    const short = await call(auth, "/change-password", { currentPassword: "abc", newPassword: "abcd" }, cookie);
    assert.equal(short.status, 400);
    assert.equal(((await short.json()) as { code?: string }).code, "PASSWORD_TOO_SHORT");
    assert.equal((await call(auth, "/change-password", { currentPassword: "abc", newPassword: "es längers passwort" }, cookie)).status, 200);
    assert.equal((await call(auth, "/sign-in/email", { email: "alt@example.ch", password: "es längers passwort" })).status, 200);
  } finally {
    await pg.close();
  }
});

test("a reset refuses a short password before it looks at the token", async () => {
  const pg = await heidiDatabase();
  try {
    const refused = await call(runtime(pg, true), "/reset-password", { token: "whatever", newPassword: "short" });
    assert.equal(refused.status, 400);
    assert.equal(((await refused.json()) as { code?: string }).code, "PASSWORD_TOO_SHORT");
  } finally {
    await pg.close();
  }
});

test("every language says how long, and the forms use that sentence", () => {
  for (const locale of LOCALES) {
    const message = getDictionary(locale).auth.passwordTooShort;
    assert.match(message, /8/, `${locale} does not say eight`);
    assert.equal(authLabels(locale).errors.PASSWORD_TOO_SHORT, message);
  }
});
