import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createAuthClient } from "better-auth/react";
import { authClientPlugins } from "@bitbaum/accountkit/auth/client";
import { DEFAULT_AUTH_LABELS } from "@bitbaum/accountkit/auth/react";
import { signUpClient } from "./sign-up-client.ts";
import type { CodeClient } from "./sign-up-code.tsx";
import type { AuthClientLike } from "@bitbaum/accountkit/auth/react";
import ts from "typescript";

const read = (name: string) => readFileSync(fileURLToPath(new URL(name, import.meta.url)), "utf8");


describe("the field is Sign in's field", () => {
  const code = read("./sign-up-code.tsx");
  test("same id, same labels, the same verify call", () => {
    assert.match(code, /id="acct-sign-in-code"/);
    assert.match(code, /labels\.codePrompt/);
    assert.match(code, /labels\.signInWithCode/);
    assert.match(code, /signIn\.emailOtp!?\(/);
    assert.match(code, /autoComplete="one-time-code"/);
  });
  test("one primary button", () => {
    assert.equal((code.match(/<button/g) ?? []).length, 1);
  });
  test("the sign-up screen shows it once a code was announced, under the package's notice", () => {
    const screens = read("./auth-screens.tsx");
    const up = screens.slice(screens.indexOf("export function HeidiSignUp"), screens.indexOf("export function HeidiAccount"));
    assert.match(up, /signUpClient\(authClient, setCodeFor\)/);
    assert.doesNotMatch(screens, /new Proxy/);
    assert.match(up, /codeFor && \(\s*<SignUpCode/);
    assert.ok(up.indexOf("<SignUpForm") < up.indexOf("<SignUpCode"));
  });
});

describe("on the REAL auth client, which is a chain of proxies over functions", () => {
  // The defects of 0806475 and #472, which plain-object tests could not see:
  // `typeof authClient.signIn` is "function", and wrapping it sent `fetch` a
  // promise as its method.
  const seen: { url: string; method: string; body: unknown }[] = [];
  const real = (answer: unknown) => {
    seen.length = 0;
    return createAuthClient({
      baseURL: "https://heidi.test",
      plugins: authClientPlugins(),
      fetchOptions: {
        customFetchImpl: async (input: unknown, init?: { method?: string; body?: unknown }) => {
          seen.push({ url: String(input), method: String(init?.method), body: init?.body });
          return new Response(JSON.stringify(answer), { status: 200, headers: { "content-type": "application/json" } });
        },
      },
    }) as unknown as AuthClientLike;
  };

  test("the real client's signIn is not a plain object", () => {
    assert.equal(typeof (real({}) as unknown as { signIn: unknown }).signIn, "function");
  });

  test("the link request is a POST to magic-link with the JSON body, never a fetch-options URL", async () => {
    const told: string[] = [];
    const client = signUpClient(real({ status: true, code: true }), (e) => told.push(e));
    const result = await client.signIn.magicLink({ email: "neu@example.ch", callbackURL: "/" });
    assert.equal(seen.length, 1);
    assert.equal(seen[0].method, "POST");
    assert.match(seen[0].url, /\/api\/auth\/sign-in\/magic-link$/);
    assert.ok(!seen[0].url.includes("fetch-options"));
    assert.equal((JSON.parse(String(seen[0].body)) as { email: string }).email, "neu@example.ch");
    assert.equal(result.error, null);
    assert.deepEqual(told, ["neu@example.ch"], "{ code: true } names the address");
  });

  test("a link request without a code announces nothing", async () => {
    const told: string[] = [];
    await signUpClient(real({ status: true }), (e) => told.push(e)).signIn.magicLink({ email: "neu@example.ch" });
    assert.equal(seen[0].method, "POST");
    assert.deepEqual(told, []);
  });

  test("create-account and the code check reach the real client too", async () => {
    const raw = real({});
    const client = signUpClient(raw, () => {});
    await client.signUp.email({ name: "N", email: "neu@example.ch", password: "pw-pw-pw-pw" });
    assert.equal(seen[0].method, "POST");
    assert.match(seen[0].url, /\/api\/auth\/sign-up\/email$/);
    assert.equal(typeof (raw.signIn as { emailOtp?: unknown }).emailOtp, "function");
  });
});

/**
 * The component, compiled here: node's test runner reads no `.tsx`, and the
 * repo has no DOM library. TypeScript turns the file into a module, its bare
 * imports are pointed at where this process resolves them, and the module is
 * loaded from a data URL.
 */
async function loadSignUpCode(): Promise<{ SignUpCode: (props: Record<string, unknown>) => unknown }> {
  const out = ts.transpileModule(read("./sign-up-code.tsx"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const pointed = out.replace(/from "([^"./][^"]*)"/g, (_m, spec: string) => `from "${import.meta.resolve(spec)}"`);
  return import(`data:text/javascript;base64,${Buffer.from(pointed).toString("base64")}`);
}

describe("the sign-up waiting state after a mocked send", () => {
  test("the code field and its submit button are in the HTML", async () => {
    const { SignUpCode } = await loadSignUpCode();
    const client = { signIn: { emailOtp: async () => ({}) } } as unknown as CodeClient;
    const html = renderToStaticMarkup(
      createElement(SignUpCode as never, { client, email: "neu@example.ch", labels: DEFAULT_AUTH_LABELS, classes: {}, next: "/", signInPath: "/sign-in" }),
    );
    assert.match(html, /id="acct-sign-in-code"/);
    assert.match(html, /autoComplete="one-time-code"|autocomplete="one-time-code"/);
    assert.match(html, /<button[^>]*type="submit"/);
    assert.ok(html.includes(DEFAULT_AUTH_LABELS.signInWithCode as string));
  });
});
