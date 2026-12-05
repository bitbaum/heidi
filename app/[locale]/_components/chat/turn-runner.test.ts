import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { createTurnRunner, TURN_TIMEOUT_MS, type Env, type RunnerState, type Transport } from "./turn-runner.ts";
import { TURN_BUDGET_MS } from "../../../../lib/domain/chat/respond.ts";
import type { ChatMessage } from "../../../../lib/domain/chat/types.ts";
import type { SendResult } from "./transports.ts";

const ME = "learner";
const words = { failed: "FAILED", unreachable: "UNREACHABLE", notConfigured: "NOCONF", dailyLimit: "LIMIT", cannotSeePicture: "BLIND", stopped: "STOPPED" };
const heidi = (text: string): SendResult => ({
  status: "ok",
  messages: [{ id: `h-${text}`, authorId: "heidi", body: text, createdAt: "2026-12-05T10:00:00.000Z" } as ChatMessage],
});
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function make(transport: Transport, opts: { timeoutMs?: number; expectReply?: boolean } = {}) {
  const env: Env = { transport, locale: "en", byok: null, words, me: ME };
  const seen: RunnerState[] = [];
  const runner = createTurnRunner({ env, onChange: (s) => seen.push(s), expectReply: true, ...opts });
  return { runner, seen };
}
const errors = (r: ReturnType<typeof make>["runner"]) => r.state().messages.filter((m) => m.error);
const bodies = (r: ReturnType<typeof make>["runner"]) => r.state().messages.map((m) => m.error ?? m.body);

describe("consecutive turns", () => {
  test("six turns in a row each append exactly one reply, and the gate opens every time", async () => {
    let n = 0;
    const { runner } = make(async () => heidi(`answer ${++n}`));
    for (const ask of ["How are you?", "Und wie sage ich das höflicher?", "And in English?", "ok", "danke", "again"]) {
      await runner.send(ask);
      assert.equal(runner.state().busy, false);
    }
    const m = runner.state().messages;
    assert.equal(m.length, 12);
    assert.equal(m.filter((x) => x.authorId === "heidi").length, 6);
    assert.equal(errors(runner).length, 0);
  });

  test("a send while a turn is running is ignored, not doubled", async () => {
    let calls = 0;
    const { runner } = make(async () => {
      calls += 1;
      await wait(20);
      return heidi("one");
    });
    const first = runner.send("a");
    void runner.send("b");
    await first;
    assert.equal(calls, 1);
    assert.deepEqual(bodies(runner), ["a", "one"]);
  });
});

describe("a failed turn", () => {
  test("shows the failed copy under the question; Try again asks the SAME message once and the answer takes its place", async () => {
    const asked: string[] = [];
    let fail = true;
    const { runner } = make(async ({ text }) => {
      asked.push(text);
      return fail ? { status: "error", kind: "failed" } : heidi("here");
    });
    await runner.send("Wie sage ich das höflicher?");
    assert.deepEqual(bodies(runner), ["Wie sage ich das höflicher?", "FAILED"]);
    assert.equal(errors(runner).length, 1);
    fail = false;
    await runner.retry();
    assert.deepEqual(asked, ["Wie sage ich das höflicher?", "Wie sage ich das höflicher?"]);
    assert.deepEqual(bodies(runner), ["Wie sage ich das höflicher?", "here"], "no failed row, no second copy of the question");
  });

  test("a second failure on retry is again ONE failed row", async () => {
    const { runner } = make(async () => ({ status: "error", kind: "failed" }));
    await runner.send("x");
    await runner.retry();
    await runner.retry();
    assert.deepEqual(bodies(runner), ["x", "FAILED"]);
  });

  test("Try again with no failure on screen does nothing", async () => {
    let calls = 0;
    const { runner } = make(async () => (calls++, heidi("fine")));
    await runner.send("x");
    await runner.retry();
    assert.equal(calls, 1);
  });

  test("typing something new replaces the failure: never two Try again buttons", async () => {
    let fail = true;
    const { runner } = make(async () => (fail ? { status: "error", kind: "failed" } : heidi("ok")));
    await runner.send("one");
    await runner.send("two");
    assert.equal(errors(runner).length, 1);
    fail = false;
    await runner.send("three");
    assert.equal(errors(runner).length, 0);
    assert.deepEqual(bodies(runner), ["one", "two", "three", "ok"]);
  });

  test("each failure kind says its own sentence", async () => {
    for (const [kind, text] of [["unreachable", "UNREACHABLE"], ["unconfigured", "NOCONF"], ["limit", "LIMIT"], ["blind", "BLIND"], ["failed", "FAILED"]] as const) {
      const { runner } = make(async () => ({ status: "error", kind }));
      await runner.send("q");
      assert.equal(errors(runner)[0].error, text);
    }
  });

  test("a transport that THROWS ends in the failure, and the next send still goes out", async () => {
    let first = true;
    const { runner } = make(async () => {
      if (first) {
        first = false;
        throw new Error("decode");
      }
      return heidi("back");
    });
    await runner.send("a");
    assert.equal(errors(runner).length, 1);
    assert.equal(runner.state().busy, false);
    await runner.send("b");
    assert.equal(runner.state().messages.at(-1)?.body, "back");
  });

  test("a reply with nothing from Heidi in it is a failure, not silence", async () => {
    const { runner } = make(async () => ({ status: "ok", messages: [] }));
    await runner.send("a");
    assert.deepEqual(bodies(runner), ["a", "FAILED"]);
  });

  test("…unless no reply is owed (a group): silence stays silence", async () => {
    const { runner } = make(async () => ({ status: "silent" }), { expectReply: false });
    await runner.send("a");
    assert.deepEqual(bodies(runner), ["a"]);
  });
});

describe("a turn that never answers", () => {
  test("times out into the failed state, clears the typing indicator, aborts the request, and the next turn works", async () => {
    let signal: AbortSignal | undefined;
    let calls = 0;
    const { runner } = make(
      async (a) => {
        calls += 1;
        if (calls === 1) {
          signal = a.signal;
          return new Promise<SendResult>(() => {}); // never settles
        }
        return heidi("second");
      },
      { timeoutMs: 30 },
    );
    await runner.send("slow one");
    assert.deepEqual(bodies(runner), ["slow one", "FAILED"]);
    assert.equal(runner.state().busy, false);
    assert.equal(runner.state().streaming, "");
    assert.equal(signal?.aborted, true);
    await runner.retry();
    assert.deepEqual(bodies(runner), ["slow one", "second"]);
  });

  test("a LATE reply of a timed-out turn is ignored", async () => {
    let release: (r: SendResult) => void = () => {};
    const { runner } = make(() => new Promise<SendResult>((r) => (release = r)), { timeoutMs: 20 });
    await runner.send("a");
    release(heidi("too late"));
    await wait(10);
    assert.deepEqual(bodies(runner), ["a", "FAILED"]);
  });

  test("a reply that lands after New conversation is dropped", async () => {
    let release: (r: SendResult) => void = () => {};
    const { runner } = make(() => new Promise<SendResult>((r) => (release = r)));
    const turn = runner.send("old question");
    runner.reset();
    release(heidi("old answer"));
    await turn;
    assert.deepEqual(runner.state().messages, []);
    assert.equal(runner.state().busy, false);
  });

  test("Stop leaves the question and ONE bubble with Try again; the unchecked partial is not kept", async () => {
    const { runner } = make(
      ({ signal, onText }) =>
        new Promise<SendResult>((resolve) => {
          onText?.("half an expl");
          signal?.addEventListener("abort", () => resolve({ status: "error", kind: "unreachable" }));
        }),
    );
    const turn = runner.send("q");
    runner.stop();
    await turn;
    assert.deepEqual(bodies(runner), ["q", "STOPPED"]);
    assert.equal(runner.state().streaming, "");
  });
});

describe("the client outlasts the server (DHE-19)", () => {
  test("the client's window is longer than everything the server may spend on a turn", () => {
    // The server: its budget for the links and the busy retry, then the variety gate's second look (20 s).
    assert.ok(TURN_TIMEOUT_MS > TURN_BUDGET_MS + 20_000, `${TURN_TIMEOUT_MS} must exceed ${TURN_BUDGET_MS + 20_000}`);
  });

  test("a slow answer inside the window still lands as the one reply", async () => {
    const { runner } = make(async () => {
      await wait(60);
      return heidi("slow but here");
    }, { timeoutMs: 200 });
    await runner.send("q");
    assert.deepEqual(bodies(runner), ["q", "slow but here"]);
  });

  test("Try again tells the server it is a retry; a first send does not", async () => {
    const flags: (boolean | undefined)[] = [];
    let fail = true;
    const { runner } = make(async ({ retry }) => {
      flags.push(retry);
      return fail ? { status: "error", kind: "failed" } : heidi("here");
    });
    await runner.send("q");
    fail = false;
    await runner.retry();
    assert.deepEqual(flags, [false, true]);
    assert.deepEqual(bodies(runner), ["q", "here"]);
  });

  test("exactly one error row per failed turn, however many times it fails", async () => {
    const { runner } = make(async () => ({ status: "error", kind: "failed" }));
    await runner.send("q");
    await runner.retry();
    await runner.retry();
    assert.equal(errors(runner).length, 1);
    assert.equal(runner.state().messages.filter((m) => m.authorId === ME).length, 1);
  });
});
