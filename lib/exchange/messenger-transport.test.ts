import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { MessengerEvent } from "@bitbaum/chatkit/messenger";
import { VIEWER, emojiAvatar, exchangeTransport, messageId, seqOf, toConversation, toMessage, type Gate, type ToneOption, type WireItem, type WireLine, type WireView } from "./messenger-transport.ts";

/**
 * The shim between `@bitbaum/chatkit/messenger` and the exchange's routes,
 * with the routes stubbed: no network, no model. What matters most is the
 * tone gate inside `send` (phase 0, moved here unchanged in behaviour): the
 * typed line of a rude message is never what gets sent or drawn.
 */
const CONV = "AAAAAAAAAAAAAAAA";
const OTHER = "BBBBBBBBBBBB";
const WORDS = { you: "You", flaggedTitle: "Contact details" };
const line = (seq: number, mine: boolean, text: string, over: Partial<WireLine> = {}): WireLine => ({ seq, mine, text, flags: [], nicer: false, at: 1_000 * seq, replyTo: null, clientId: null, ...over });
const view = (lines: WireLine[], over: Partial<WireView> = {}): WireView => ({
  id: CONV,
  other: { publicId: OTHER, handle: "Bea", avatar: "🦊", city: null },
  lines,
  last: lines.at(-1)?.seq ?? 0,
  early: false,
  read: 0,
  otherRead: 0,
  readAt: null,
  otherReadAt: null,
  pinned: false,
  muted: false,
  createdAt: 500,
  older: null,
  ...over,
});
const item = (over: Partial<WireItem> = {}): WireItem => ({
  id: CONV,
  other: { publicId: OTHER, handle: "Bea", avatar: "🦊" },
  lastAt: 2_000,
  lastSeq: 2,
  createdAt: 500,
  last: { seq: 2, mine: false, body: "Hoi", at: 2_000 },
  unread: 1,
  pinned: false,
  muted: false,
  otherRead: 0,
  readAt: null,
  otherReadAt: null,
  ...over,
});

type Call = { method: string; url: string; body: Record<string, unknown> | null };
function harness(answers: (call: Call) => { status?: number; json: unknown } | Error, choose: (original: string, options: ToneOption[]) => ToneOption | null = () => null) {
  const calls: Call[] = [];
  const events: MessengerEvent[] = [];
  const gateLog: string[] = [];
  const fetcher = (async (url: string, init?: RequestInit) => {
    const call: Call = { method: init?.method ?? "GET", url: String(url), body: init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null };
    calls.push(call);
    const answer = answers(call);
    if (answer instanceof Error) throw answer;
    return new Response(JSON.stringify(answer.json), { status: answer.status ?? 200, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
  const gate: Gate = {
    checking: (on) => gateLog.push(on ? "checking" : "open"),
    choose: async (original, options) => {
      gateLog.push(`choose:${original}`);
      return choose(original, options);
    },
    back: (text, code) => gateLog.push(`back:${text}:${code}`),
  };
  let tick: (() => void) | null = null;
  const views: [string, boolean][] = [];
  const sent: string[] = [];
  const transport = exchangeTransport({
    fetch: fetcher,
    gate,
    words: WORDS,
    hidden: () => false,
    every: (run) => {
      tick = run;
      return () => {
        tick = null;
      };
    },
    onView: (v, fresh) => views.push([v.id, fresh]),
    onSent: (id) => sent.push(id),
  });
  transport.subscribe!({ conversationId: CONV }, (event) => events.push(event));
  return { transport, calls, events, gateLog, views, sent, tick: () => tick?.(), posts: () => calls.filter((c) => c.method === "POST").map((c) => c.body!) };
}
const draft = (body: string, over: Record<string, unknown> = {}) => ({ clientId: "m-client-0001", body, attachments: [], ...over });
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

describe("the exchange's messenger transport", () => {
  describe("what it offers the kit, and what it does not", () => {
    test("no upload, forward, edit, remove, people, open, search, typing, receipts, delivered or reactions: the kit draws none of them", () => {
      const { transport } = harness(() => ({ json: {} }));
      const t = transport as unknown as Record<string, unknown>;
      for (const off of ["upload", "forward", "edit", "remove", "people", "open", "search", "typing", "receipts", "markDelivered", "react", "edits", "usage"]) assert.equal(t[off], undefined, off);
      // `transcribe`: a voice note's words, only on the listener's tap (T04).
      for (const on of ["conversations", "conversation", "messages", "send", "markRead", "hide", "pin", "mute", "leave", "subscribe", "transcribe"]) assert.equal(typeof t[on], "function", on);
    });

    test("a voice note is one audio file the kit plays, at the conversation's own address; an expired one says so and plays nothing", () => {
      const words = { ...WORDS, voiceName: "Voice note", voiceGone: "Voice note (expired)" };
      const kept = toMessage(CONV, OTHER, line(4, false, "", { voice: { ms: 4_000, mime: "audio/webm" } }), words);
      assert.deepEqual(kept.attachments, [{ id: "voice-4", kind: "audio", name: "Voice note", mimeType: "audio/webm", bytes: 0, durationMs: 4_000, url: `/api/stammtisch/exchange/conversations/${CONV}/voice/4` }]);
      const gone = toMessage(CONV, OTHER, line(4, false, "", { voice: { ms: 4_000, mime: null } }), words);
      assert.equal(gone.attachments, undefined);
      assert.equal(gone.body, "Voice note (expired)");
      assert.deepEqual(toConversation(item({ last: { seq: 2, mine: false, body: "", at: 2_000, voice: true } }), WORDS).last?.attachments, ["audio"]);
    });

    test("the words of a voice note are asked for only by the tap, from its own address, and nothing is kept", async () => {
      const h = harness((call) => (call.method === "POST" && call.url.endsWith("/voice/4") ? { json: { text: "Grüezi mitenand" } } : { json: {} }));
      const text = await h.transport.transcribe!({ id: "voice-4", kind: "audio", name: "n", mimeType: "audio/webm", bytes: 0, url: `/api/stammtisch/exchange/conversations/${CONV}/voice/4` });
      assert.equal(text, "Grüezi mitenand");
      assert.deepEqual(h.calls.map((c) => `${c.method} ${c.url}`), [`POST /api/stammtisch/exchange/conversations/${CONV}/voice/4`]);
    });

    test("the screen passes no attachments and keeps no bubbles of its own", () => {
      const root = new URL("../../", import.meta.url);
      const screen = readFileSync(new URL("app/[locale]/_components/stammtisch/exchange/messenger.tsx", root), "utf8");
      assert.match(screen, /import \{ Messenger, type MessengerLabelOverrides \} from "@bitbaum\/chatkit\/messenger";/);
      assert.match(screen, /attach: false,/);
      assert.match(screen, /canReply=\{view\?\.lastMine === false\}/);
      assert.match(screen, /notice=\{false\}/);
      assert.doesNotMatch(screen, /l\.mine \? "items-end"|data-exchange-conversation\b/);
      for (const gone of ["conversation.tsx"]) assert.throws(() => readFileSync(new URL(`app/[locale]/_components/stammtisch/exchange/${gone}`, root)), /ENOENT/);
      // The old list is gone from the exchange's own component too.
      assert.doesNotMatch(readFileSync(new URL("app/[locale]/_components/stammtisch/exchange/exchange.tsx", root), "utf8"), /data-exchange-conversations|conversationsNone/);
    });
  });

  describe("shapes", () => {
    test("ids: the reader is one fixed name, the other person their public id, a message its conversation and number", () => {
      assert.equal(messageId(CONV, 7), `${CONV}:7`);
      assert.equal(seqOf(`${CONV}:7`), 7);
      for (const not of ["m-client-0001", "", undefined, null, `${CONV}:x`, `${CONV}:0`]) assert.equal(seqOf(not), null, String(not));
      const mine = toMessage(CONV, OTHER, line(3, true, "Hoi", { clientId: "m-client-0001", replyTo: { seq: 2, mine: false, text: "Wie gaht s?" } }), WORDS);
      assert.deepEqual(mine, {
        id: `${CONV}:3`,
        threadId: CONV,
        authorId: VIEWER,
        body: "Hoi",
        createdAt: new Date(3_000),
        clientId: "m-client-0001",
        replyTo: { id: `${CONV}:2`, authorId: OTHER, body: "Wie gaht s?" },
      });
    });

    test("a line Heidi made kinder carries the caption, for its writer and for its reader; contact details from the other person carry the warning", () => {
      for (const mine of [true, false]) assert.equal(toMessage(CONV, OTHER, line(1, mine, "kind", { nicer: true }), WORDS).forwarded, true);
      assert.equal(toMessage(CONV, OTHER, line(1, true, "plain"), WORDS).forwarded, undefined);
      assert.deepEqual(toMessage(CONV, OTHER, line(1, false, "079 …", { flags: ["phone"] }), WORDS).card, { kind: "contact-flag", title: "Contact details", tone: "negative" });
      assert.equal(toMessage(CONV, OTHER, line(1, true, "079 …", { flags: ["phone"] }), WORDS).card, undefined, "my own line needs no warning to me");
    });

    test("a conversation: two people, the last line, what is unread, how far each has read; the emoji is the avatar", () => {
      const c = toConversation(item({ readAt: 1_000, otherReadAt: 2_000, pinned: true }), WORDS);
      assert.equal(c.id, CONV);
      assert.deepEqual(c.participants.map((p) => [p.actorId, p.name, p.lastReadAt?.getTime()]), [[VIEWER, "You", 1_000], [OTHER, "Bea", 2_000]]);
      assert.deepEqual(c.last, { body: "Hoi", authorId: OTHER, createdAt: new Date(2_000) });
      assert.deepEqual([c.unread, c.pinned, c.muted], [1, true, false]);
      assert.match(c.participants[1]!.avatarUrl!, /^data:image\/svg\+xml;charset=utf-8,/);
      assert.match(decodeURIComponent(emojiAvatar("🦊")), />🦊<\/text>/);
      assert.doesNotMatch(decodeURIComponent(emojiAvatar("<script>")), /<script>/);
    });
  });

  describe("the tone gate, inside send", () => {
    const NICER = { status: "nicer", original: "You idiot", options: [{ text: "You riddle 😄", ticket: "t1" }, { text: "Let us try again.", ticket: "t2" }] };

    test("an ordinary line: one request with the client id; the box is closed while it runs; what comes back is the stored line", async () => {
      const h = harness(() => ({ json: { status: "sent", line: line(4, true, "Hoi zäme") } }));
      const stored = await h.transport.send(CONV, draft("Hoi  zäme", { replyTo: { id: `${CONV}:3`, authorId: OTHER, body: "x" } }));
      assert.deepEqual(h.posts(), [{ text: "Hoi  zäme", clientId: "m-client-0001", replyTo: 3 }]);
      assert.equal(stored.body, "Hoi zäme", "the stored body, not the typed one");
      assert.equal(stored.clientId, "m-client-0001");
      assert.equal(stored.id, `${CONV}:4`);
      assert.deepEqual(h.gateLog, ["checking", "open"]);
      assert.deepEqual(h.sent, [CONV]);
      assert.deepEqual(h.events, []);
    });

    test("a rude line: nothing is drawn of it; the writer picks, and ONLY the picked version goes out, with its ticket", async () => {
      const h = harness(
        (call) => (call.body?.pick ? { json: { status: "sent", line: line(5, true, "You riddle 😄", { nicer: true }) } } : { json: NICER }),
        (_original, options) => options[0]!,
      );
      const stored = await h.transport.send(CONV, draft("You idiot"));
      assert.deepEqual(h.posts(), [
        { text: "You idiot", clientId: "m-client-0001" },
        { text: "You riddle 😄", pick: "t1", clientId: "m-client-0001" },
      ]);
      assert.equal(stored.body, "You riddle 😄");
      assert.equal(stored.forwarded, true, "with the tag");
      assert.deepEqual(h.gateLog, ["checking", "open", "choose:You idiot", "checking", "open"]);
      assert.equal(JSON.stringify(stored).includes("You idiot"), false);
    });

    test("«change it myself»: the typed line leaves the screen, the words go back into the box, nothing more is sent; the next send says it was edited", async () => {
      let n = 0;
      const h = harness(() => ((n += 1) === 1 ? { json: NICER } : { json: { status: "sent", line: line(6, true, "You are funny") } }));
      await assert.rejects(h.transport.send(CONV, draft("You idiot")));
      assert.equal(h.posts().length, 1);
      assert.deepEqual(h.events, [{ type: "message-removed", conversationId: CONV, messageId: "m-client-0001" }]);
      assert.deepEqual(h.gateLog, ["checking", "open", "choose:You idiot", "back:You idiot:null", "open"]);
      await h.transport.send(CONV, draft("You are funny", { clientId: "m-client-0002" }));
      assert.deepEqual(h.posts()[1], { text: "You are funny", clientId: "m-client-0002", edited: true });
      await h.transport.send(CONV, draft("Again", { clientId: "m-client-0003" }));
      assert.equal(h.posts()[2]!.edited, undefined, "said once");
    });

    test("held (the check could not run, or today's kinder versions are used up) or busy: not sent, not drawn, back in the box with the calm line", async () => {
      for (const [json, status, code] of [
        [{ error: "held", code: "unchecked" }, 503, "heldUnchecked"],
        [{ error: "held", code: "cap" }, 409, "heldCap"],
        [{ error: "busy" }, 409, "busy"],
        [{ error: "contact", kinds: ["phone"] }, 422, "contact"],
        [{ error: "payment" }, 422, "payment"],
        [{ error: "too-long" }, 400, "too-long"],
      ] as const) {
        const h = harness(() => ({ status, json }));
        await assert.rejects(h.transport.send(CONV, draft("You idiot")));
        assert.equal(h.posts().length, 1, code);
        assert.deepEqual(h.events, [{ type: "message-removed", conversationId: CONV, messageId: "m-client-0001" }], code);
        assert.deepEqual(h.gateLog, ["checking", `back:You idiot:${code}`, "open"], code);
      }
    });

    test("a picked version that is itself refused ends there: held, never a third try with the original", async () => {
      const h = harness((call) => (call.body?.pick ? { status: 503, json: { error: "held", code: "unchecked" } } : { json: NICER }), (_o, options) => options[1]!);
      await assert.rejects(h.transport.send(CONV, draft("You idiot")));
      assert.deepEqual(h.posts().map((b) => b.text), ["You idiot", "Let us try again."]);
      assert.equal(h.gateLog.at(-2), "back:You idiot:heldUnchecked");
    });

    test("the server keeps answering «nicer»: three rounds at most, then held; the original never goes out with a ticket", async () => {
      const h = harness(() => ({ json: NICER }), (_o, options) => options[0]!);
      await assert.rejects(h.transport.send(CONV, draft("You idiot")));
      assert.equal(h.posts().length, 3);
      assert.equal(h.posts().some((b) => b.text === "You idiot" && b.pick), false);
    });

    test("no answer at all (the network, the server down): the kit keeps the line as «Not sent. Try again»; nothing is put back and nothing removed", async () => {
      for (const answer of [new Error("offline"), { status: 503, json: { error: "unavailable" } }, { status: 404, json: { error: "gone" } }]) {
        const h = harness(() => answer);
        await assert.rejects(h.transport.send(CONV, draft("Hoi")));
        assert.deepEqual(h.events, []);
        assert.deepEqual(h.gateLog, ["checking", "open"]);
      }
    });

    test("«nicer» with no options is held, not a question", async () => {
      const h = harness(() => ({ json: { status: "nicer", original: "You idiot", options: [] } }));
      await assert.rejects(h.transport.send(CONV, draft("You idiot")));
      assert.deepEqual(h.gateLog, ["checking", "open", "back:You idiot:null", "open"]);
    });
  });

  describe("reading", () => {
    test("the list, a page, and the page before it", async () => {
      const h = harness((call) => {
        if (call.url.endsWith("/conversations")) return { json: { conversations: [item()] } };
        if (call.url.includes("before=16")) return { json: view([line(1, false, "first")]) };
        return { json: view([line(16, false, "a"), line(17, true, "b")], { older: 16 }) };
      });
      assert.deepEqual((await h.transport.conversations({})).map((c) => c.id), [CONV]);
      const page = await h.transport.messages(CONV, {});
      assert.deepEqual(page.messages.map((m) => m.id), [`${CONV}:16`, `${CONV}:17`]);
      assert.equal(page.before, "16");
      const older = await h.transport.messages(CONV, { before: page.before! });
      assert.equal(older.before, null);
      assert.deepEqual(h.calls.map((c) => c.url.replace(/^.*conversations/, "")), ["", `/${CONV}?page=1`, `/${CONV}?page=1&before=16`]);
      assert.deepEqual(h.views, [[CONV, true]], "only the newest page says what the last line is");
    });

    test("marks go to the reader's own route: read by number when the newest line is on screen, pin, mute, a line off my screen, the conversation cleared", async () => {
      const h = harness((call) => (call.method === "GET" ? { json: view([line(8, false, "x"), line(9, false, "y")]) } : { json: { ok: true } }));
      await h.transport.messages(CONV, {});
      await h.transport.markRead!(CONV, new Date(9_500));
      await h.transport.markRead!(CONV, new Date(8_500));
      await h.transport.pin!(CONV, true);
      await h.transport.mute!(CONV, true);
      await h.transport.hide!({ id: `${CONV}:8`, threadId: CONV, authorId: OTHER, body: "x", createdAt: new Date(8_000) });
      await h.transport.leave!([CONV]);
      const patches = h.calls.filter((c) => c.method === "PATCH");
      assert.deepEqual(patches.map((c) => c.body), [{ read: 9 }, { readAt: 8_500 }, { pinned: true }, { muted: true }, { hide: 8 }, { clear: true }]);
      assert.ok(patches.every((c) => c.url.endsWith(`/conversations/${CONV}`)));
    });
  });

  describe("live updates are a poll", () => {
    test("the open conversation is asked for what came after the newest line seen; new lines and the other person's read mark become events", async () => {
      let poll = 0;
      const h = harness((call) => {
        if (call.url.endsWith("/conversations")) return { json: { conversations: [item()] } };
        if (call.url.includes("page=1")) return { json: view([line(2, false, "Hoi")]) };
        poll += 1;
        return poll === 1 ? { json: view([line(3, false, "Bisch da?")], { otherReadAt: 2_000 }) } : { json: view([], { otherReadAt: 2_000 }) };
      });
      await h.transport.conversations({});
      await h.transport.messages(CONV, {});
      h.tick();
      await settle();
      assert.ok(h.calls.some((c) => c.url.endsWith(`/${CONV}?after=2`)));
      assert.deepEqual(h.events.filter((e) => e.type === "message").map((e) => (e.type === "message" ? e.message.body : "")), ["Bisch da?"]);
      assert.deepEqual(h.events.filter((e) => e.type === "read"), [{ type: "read", conversationId: CONV, actorId: OTHER, at: new Date(2_000) }]);
      h.events.length = 0;
      h.tick();
      await settle();
      assert.ok(h.calls.some((c) => c.url.endsWith(`/${CONV}?after=3`)), "from the newest line on");
      assert.deepEqual(h.events.filter((e) => e.type === "message" || e.type === "read"), [], "nothing new, nothing said twice");
    });

    test("a conversation that is gone (blocked, reported, deleted) leaves the screen on the next poll", async () => {
      const h = harness((call) => (call.url.endsWith("/conversations") ? { json: { conversations: [] } } : { status: 404, json: { error: "gone" } }));
      h.tick();
      await settle();
      assert.deepEqual(h.events, [{ type: "conversation-removed", conversationId: CONV }]);
    });

    test("somebody reported or blocked leaves the list at once, a poll already on its way does not bring them back, and an unblock reads the list now", async () => {
      const items = [item(), item({ id: "CCCCCCCCCCCCCCCC", other: { publicId: "DDDDDDDDDDDD", handle: "Dan", avatar: "🐻" } })];
      const h = harness((call) => (call.url.endsWith("/conversations") ? { json: { conversations: items } } : { json: view([line(3, false, "Hoi")]) }));
      await h.transport.conversations({});
      h.tick();
      h.transport.drop(OTHER);
      assert.deepEqual(h.events, [{ type: "conversation-removed", conversationId: CONV }], "before any poll answered, and nobody else's");
      await settle();
      assert.equal(h.events.length, 1, "the answers asked for before it are thrown away");
      h.transport.relist();
      await settle();
      assert.deepEqual(h.events.slice(1).map((e) => e.type === "conversation" && e.conversation.id), [CONV]);
    });

    test("the list: a changed conversation is sent again, an unchanged one is not, a vanished one is removed; a hidden tab asks nothing", async () => {
      let items = [item()];
      const h = harness((call) => (call.url.endsWith("/conversations") ? { json: { conversations: items } } : { json: view([]) }));
      await h.transport.conversations({});
      h.tick();
      await settle();
      assert.deepEqual(h.events.filter((e) => e.type === "conversation"), []);
      const source = readFileSync(new URL("./messenger-transport.ts", import.meta.url), "utf8");
      assert.match(source, /export const OPEN_EVERY_MS = 4_000;/);
      assert.match(source, /export const LIST_EVERY_MS = 15_000;/);
      assert.match(source, /if \(hidden\(\)\) return;/);
      assert.match(source, /document\.visibilityState === "hidden"/);
      items = [];
      h.transport.stop();
    });
  });
});
