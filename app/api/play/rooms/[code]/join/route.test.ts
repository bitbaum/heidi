import { test, mock } from "node:test";
import assert from "node:assert/strict";

/**
 * Joining a room, with the database, the limit and the service mocked: the
 * nickname is cleaned before anything is stored, a signed-in player's own
 * name wins, and the limit is asked first.
 */
const joined: string[] = [];
let allowed = true;
let signedIn: string | null = null;
let result: unknown = { ok: true, token: "t".repeat(32) };

mock.module(new URL("../../../../../../lib/db/index.ts", import.meta.url).href, { namedExports: { dbConfigured: () => true } });
mock.module(new URL("../../../../../../lib/db/run.ts", import.meta.url).href, { namedExports: { run: async () => [] } });
mock.module(new URL("../../../../../../lib/domain/limits.ts", import.meta.url).href, {
  namedExports: {
    allow: async () => ({ allowed }),
    playJoin: {},
    tooMany: () => new Response(null, { status: 429 }),
  },
});
mock.module(new URL("../../../../../../lib/domain/play/who.ts", import.meta.url).href, { namedExports: { signedInName: async () => signedIn } });
mock.module(new URL("../../../../../../lib/domain/play/service.ts", import.meta.url).href, {
  namedExports: {
    joinRoom: async (_run: unknown, _code: string, nickname: string) => {
      joined.push(nickname);
      return result;
    },
  },
});

const { POST } = await import("./route.ts");

function join(body: unknown, code = "123456") {
  return POST(new Request(`https://heidi.invalid/api/play/rooms/${code}/join`, { method: "POST", body: JSON.stringify(body) }), {
    params: Promise.resolve({ code }),
  });
}

test("the nickname is trimmed and capped before it is stored, and comes back as stored", async () => {
  const response = await join({ nickname: `   ${"Ä".repeat(30)}  ` });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.nickname, "Ä".repeat(24));
  assert.equal(joined.at(-1), "Ä".repeat(24));
});

test("no nickname is a 400 and stores nothing; a signed-in player plays under their own name", async () => {
  const before = joined.length;
  assert.equal((await join({ nickname: " ​ " })).status, 400);
  assert.equal((await join({})).status, 400);
  assert.equal(joined.length, before);

  signedIn = "Maria";
  await join({ nickname: "Someone else" });
  assert.equal(joined.at(-1), "Maria");
  signedIn = null;
});

test("refusals keep their codes: taken and full are 409, gone 404, and the limit comes first", async () => {
  result = { ok: false, error: "taken" };
  const taken = await join({ nickname: "Bo" });
  assert.equal(taken.status, 409);
  assert.deepEqual(await taken.json(), { error: "taken" });
  result = { ok: false, error: "gone" };
  assert.equal((await join({ nickname: "Bo" })).status, 404);

  allowed = false;
  const before = joined.length;
  assert.equal((await join({ nickname: "Bo" })).status, 429);
  assert.equal(joined.length, before, "a refused caller reaches nothing");
  allowed = true;

  assert.equal((await join({ nickname: "Bo" }, "12x456")).status, 404);
});
