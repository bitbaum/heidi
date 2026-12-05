import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createAuthClient } from "better-auth/react";
import { authClientPlugins } from "@bitbaum/accountkit/auth/client";
import { DEFAULT_AUTH_LABELS } from "@bitbaum/accountkit/auth/react";
import { announceCode, type CodeClient } from "./announce-code.ts";
import ts from "typescript";

const read = (name: string) => readFileSync(fileURLToPath(new URL(name, import.meta.url)), "utf8");

function fake(answer: { data?: unknown; error?: unknown }) {
  const calls: string[] = [];
  const client = {
    other: "kept",
    signIn: {
      emailOtp: async () => ({ data: {} }),
      magicLink: async (args: { email: string }) => {
        calls.push(args.email);
        return answer;
      },
    },
  } as unknown as CodeClient & { other: string };
  return { client, calls };
}

describe("the create-account page learns that a code was sent", () => {
  test("a link request answering { code: true } names the address", async () => {
    const { client, calls } = fake({ data: { status: true, code: true } });
    const told: string[] = [];
    const wrapped = announceCode(client, (e) => told.push(e));
    const result = await wrapped.signIn.magicLink({ email: "neu@example.ch" });
    assert.deepEqual(told, ["neu@example.ch"]);
    assert.deepEqual(calls, ["neu@example.ch"], "the real request still goes out, once");
    assert.deepEqual(result, { data: { status: true, code: true } }, "its answer is passed on unchanged");
  });

  test("no code in the answer, or an error: nothing is announced", async () => {
    for (const answer of [{ data: { status: true } }, { data: { code: false } }, { error: { status: 500 }, data: { code: true } }, {}]) {
      const { client } = fake(answer);
      const told: string[] = [];
      await announceCode(client, (e) => told.push(e)).signIn.magicLink({ email: "x@example.ch" });
      assert.deepEqual(told, []);
    }
  });

  test("everything else on the client is the client's own", () => {
    const { client } = fake({});
    const wrapped = announceCode(client, () => {});
    assert.equal(wrapped.other, "kept");
    assert.equal(wrapped.signIn.emailOtp, client.signIn.emailOtp);
  });
});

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
    assert.match(up, /announceCode\(authClient/);
    assert.match(up, /codeFor && \(\s*<SignUpCode/);
    assert.ok(up.indexOf("<SignUpForm") < up.indexOf("<SignUpCode"));
  });
});

describe("on the REAL auth client, which is a chain of proxies over functions", () => {
  // The defect of 0806475, which the tests above could not see: they use plain
  // objects, and `typeof authClient.signIn` is "function".
  const real = (answer: unknown) =>
    createAuthClient({
      baseURL: "https://heidi.test",
      plugins: authClientPlugins(),
      fetchOptions: { customFetchImpl: async () => new Response(JSON.stringify(answer), { status: 200, headers: { "content-type": "application/json" } }) },
    });

  test("the real client's signIn is not a plain object", () => {
    assert.equal(typeof real({}).signIn, "function");
  });

  test("a link request that answers { code: true } is announced with the address", async () => {
    const told: string[] = [];
    const wrapped = announceCode(real({ status: true, code: true }), (e) => told.push(e));
    const result = await wrapped.signIn.magicLink({ email: "neu@example.ch", callbackURL: "/" });
    assert.deepEqual(told, ["neu@example.ch"]);
    assert.equal(result.error, null);
  });

  test("a link request without a code announces nothing", async () => {
    const told: string[] = [];
    await announceCode(real({ status: true }), (e) => told.push(e)).signIn.magicLink({ email: "neu@example.ch" });
    assert.deepEqual(told, []);
  });

  test("the rest of signIn still works through the wrapper", () => {
    const wrapped = announceCode(real({}), () => {});
    assert.equal(typeof wrapped.signIn.emailOtp, "function");
    assert.equal(typeof wrapped.signIn.email, "function");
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
    const client = { signIn: { magicLink: async () => ({}), emailOtp: async () => ({}) } } as unknown as CodeClient;
    const html = renderToStaticMarkup(
      createElement(SignUpCode as never, { client, email: "neu@example.ch", labels: DEFAULT_AUTH_LABELS, classes: {}, next: "/", signInPath: "/sign-in" }),
    );
    assert.match(html, /id="acct-sign-in-code"/);
    assert.match(html, /autoComplete="one-time-code"|autocomplete="one-time-code"/);
    assert.match(html, /<button[^>]*type="submit"/);
    assert.ok(html.includes(DEFAULT_AUTH_LABELS.signInWithCode as string));
  });
});
