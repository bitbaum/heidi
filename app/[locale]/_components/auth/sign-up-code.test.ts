import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { announceCode, type CodeClient } from "./announce-code.ts";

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
