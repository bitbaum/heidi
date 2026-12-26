/**
 * THE EXCHANGE AS A MESSENGER TRANSPORT. `@bitbaum/chatkit/messenger` draws
 * the list and the conversation; this file is the thin shim between it and
 * the exchange's own routes. Every rule stays on the server
 * (`domain/exchange/service.ts`: who may read, the contact filter, the early
 * rule, the tone gate, the caps, blocks). Nothing here decides anything.
 *
 * What the transport does NOT have, on purpose, so the kit never offers it:
 *   upload    no attachments, no paperclip. A VOICE NOTE is Heidi's own
 *             recorder in a sheet (`voice-note.tsx`), posted to its own
 *             route; it comes back here as a line with one audio attachment,
 *             which the kit plays, and `transcribe` gives its words on a tap
 *   forward   would copy a person's words to someone they did not write to
 *   edit      would bypass the contact filter and the tone gate
 *   remove    a reported line must stay available to the report
 *   people, open, search, typing, receipts, markDelivered, react
 *
 * THE TONE GATE lives in `send`. The server answers `nicer` (two kind
 * versions, nothing stored) or `held` (nothing stored); the typed line then
 * leaves the screen at once (`message-removed`), the writer picks a version
 * or gets their words back in the box, and what the kit finally draws is the
 * STORED line the server returned, never the typed one.
 *
 * There is no realtime channel: `subscribe` polls (4 s the open
 * conversation, 15 s the list) and rests while the tab is hidden.
 *
 * Ids: the reader is `VIEWER`, the other person their public id, a message
 * `<conversation>:<seq>`. No account id reaches the browser.
 */
import type { MessengerAttachment, MessengerConversation, MessengerDraft, MessengerEvent, MessengerMessage, MessengerTransport } from "@bitbaum/chatkit/messenger";

export const VIEWER = "me";
export const OPEN_EVERY_MS = 4_000;
export const LIST_EVERY_MS = 15_000;

type Quote = { seq: number; mine: boolean; text: string };
export type WireLine = {
  seq: number;
  mine: boolean;
  text: string;
  flags: string[];
  nicer: boolean;
  at: number;
  replyTo: Quote | null;
  clientId: string | null;
  /** A voice note (`voice-note.ts`): its length, and its type while the audio is kept (null once it expired). */
  voice?: { ms: number; mime: string | null } | null;
};
type Other = { publicId: string; handle: string; avatar: string };
export type WireItem = {
  id: string;
  other: Other;
  lastAt: number;
  lastSeq: number;
  createdAt: number;
  last: { seq: number; mine: boolean; body: string; at: number; voice?: boolean } | null;
  unread: number;
  pinned: boolean;
  muted: boolean;
  otherRead: number;
  readAt: number | null;
  otherReadAt: number | null;
};
export type WireView = {
  id: string;
  other: Other & { city: string | null };
  lines: WireLine[];
  last: number;
  early: boolean;
  read: number;
  otherRead: number;
  readAt: number | null;
  otherReadAt: number | null;
  pinned: boolean;
  muted: boolean;
  createdAt: number;
  older: number | null;
  /** The languages the two exchange (`activity.ts`, `practiceLanguages`). */
  practice?: string[];
};
export type ToneOption = { text: string; ticket: string };

/** What the screen does around a send. The shim calls these; it draws nothing itself. */
export type Gate = {
  /** A line is being read: the box is closed for that moment. */
  checking(on: boolean): void;
  /** Rude as written. The answer is the version the writer picked, or null: they change it themselves. */
  choose(original: string, options: ToneOption[]): Promise<ToneOption | null>;
  /** Nothing was stored. The words go back into the box, with one calm line (`code` is a dictionary key). */
  back(text: string, code: string | null): void;
};

export type Words = {
  /** The reader's own name in the kit ("You"). */
  you: string;
  /** The caption on a line Heidi made friendlier. It rides the kit's one caption slot above a bubble. */
  flaggedTitle: string;
  /** The name of a voice note's file, and what a note past its time says instead of playing. */
  voiceName?: string;
  voiceGone?: string;
};

/** Where a voice note's audio is served, for the two people of its conversation only. */
export const voiceUrl = (conversation: string, seq: number, base = "/api/stammtisch/exchange/conversations") => `${base}/${conversation}/voice/${seq}`;

export type Options = {
  base?: string;
  fetch?: typeof fetch;
  gate: Gate;
  words: Words;
  /** What a conversation says about itself beyond the kit's shape: still early (contact details refused), the partner. */
  onView?: (view: WireView, fresh: boolean) => void;
  /** A line was stored: the reader's own is now the last one. */
  onSent?: (conversationId: string) => void;
  hidden?: () => boolean;
  every?: (run: () => void, ms: number) => () => void;
};

/** The emoji a person chose, as a picture the kit's avatar can draw. */
export function emojiAvatar(emoji: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text x="32" y="34" font-size="44" text-anchor="middle" dominant-baseline="central">${emoji.replace(/[<>&]/g, "")}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const messageId = (conversation: string, seq: number) => `${conversation}:${seq}`;
/** The number of a stored message; null for a line that is not stored (its id is the browser's own). */
export function seqOf(id: string | undefined | null): number | null {
  const at = id ? id.lastIndexOf(":") : -1;
  const seq = at > 0 ? Number(id!.slice(at + 1)) : NaN;
  return Number.isInteger(seq) && seq > 0 ? seq : null;
}

export function toMessage(conversation: string, other: string, line: WireLine, words: Words, base?: string): MessengerMessage {
  const flagged = !line.mine && line.flags.length > 0;
  const voice = line.voice ?? null;
  // Typed on its own: the kit's message is `Message & {…}`, and a literal inside it is checked
  // against the narrower `Attachment`, which has no `url`.
  const audio: MessengerAttachment | null = voice?.mime
    ? { id: `voice-${line.seq}`, kind: "audio", name: words.voiceName ?? "voice", mimeType: voice.mime, bytes: 0, durationMs: voice.ms, url: voiceUrl(conversation, line.seq, base) }
    : null;
  return {
    id: messageId(conversation, line.seq),
    threadId: conversation,
    authorId: line.mine ? VIEWER : other,
    body: voice && !voice.mime ? (words.voiceGone ?? "") : line.text,
    // A voice note: one audio file, played by the kit, its words on a tap (`transcribe`).
    ...(audio ? { attachments: [audio] } : {}),
    createdAt: new Date(line.at),
    ...(line.clientId ? { clientId: line.clientId } : {}),
    ...(line.replyTo ? { replyTo: { id: messageId(conversation, line.replyTo.seq), authorId: line.replyTo.mine ? VIEWER : other, body: line.replyTo.text } } : {}),
    // The kit has one caption slot on a bubble (`forwarded`); nothing is ever forwarded here, so it says
    // "Heidi made it a bit nicer" (the label is replaced in the screen's `labels`).
    ...(line.nicer ? { forwarded: true } : {}),
    // Contact details somebody else sent: the reader's warning, under the line.
    ...(flagged ? { card: { kind: "contact-flag", title: words.flaggedTitle, tone: "negative" as const } } : {}),
  };
}

export function toConversation(item: WireItem | WireView, words: Words): MessengerConversation {
  const joinedAt = new Date(item.createdAt);
  const last = "lines" in item ? null : item.last;
  return {
    id: item.id,
    createdAt: joinedAt,
    participants: [
      { actorId: VIEWER, kind: "human", joinedAt, name: words.you, ...(item.readAt ? { lastReadAt: new Date(item.readAt) } : {}) },
      { actorId: item.other.publicId, kind: "human", joinedAt, name: item.other.handle, avatarUrl: emojiAvatar(item.other.avatar), ...(item.otherReadAt ? { lastReadAt: new Date(item.otherReadAt) } : {}) },
    ],
    ...(last ? { last: { body: last.body, authorId: last.mine ? VIEWER : item.other.publicId, createdAt: new Date(last.at), ...(last.voice ? { attachments: ["audio" as const] } : {}) } } : {}),
    ...("lines" in item ? {} : { unread: item.unread }),
    pinned: item.pinned,
    muted: item.muted,
  } as MessengerConversation;
}

/** Thrown when the server said no: `code` is a key of the exchange's `errors`. */
export class Refused extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.name = "Refused";
    this.code = code;
  }
}

/** The codes after which the typed words go back into the box instead of staying as a "Not sent" bubble. */
const BACK_IN_BOX = new Set(["held", "heldCap", "heldUnchecked", "busy", "contact", "payment", "too-long", "empty", "early"]);

export function exchangeTransport(options: Options): MessengerTransport & { stop(): void; refresh(conversationId: string): void; drop(publicId: string): void; relist(): void } {
  const base = options.base ?? "/api/stammtisch/exchange/conversations";
  const call: typeof fetch = (...args) => (options.fetch ?? fetch)(...args);
  const { gate, words } = options;
  const listeners = new Set<(event: MessengerEvent) => void>();
  const emit = (event: MessengerEvent) => listeners.forEach((on) => on(event));
  /** Per conversation: the other person, the newest line seen, and how far they had read at the last look. */
  const known = new Map<string, { other: string; seq: number; at: number; otherReadAt: number | null }>();
  let listed = new Map<string, string>();
  /** Counts what was taken off the list here: a poll that was already on its way must not put it back. */
  let taken = 0;
  /** The writer changed a line after seeing the kind versions: said once with the next send (a code in the log). */
  const edited = new Set<string>();

  const json = async (response: Response) => (await response.json().catch(() => null)) as Record<string, unknown> | null;
  const get = async (url: string, signal?: AbortSignal) => {
    const response = await call(url, { cache: "no-store", signal });
    const parsed = await json(response);
    if (!response.ok || !parsed) throw new Refused(typeof parsed?.error === "string" ? parsed.error : response.status === 404 ? "gone" : "network");
    return parsed;
  };
  const patch = async (id: string, body: Record<string, unknown>) => {
    const response = await call(`${base}/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) throw new Refused(response.status === 404 ? "gone" : "network");
  };

  const note = (view: WireView, fresh = false) => {
    const before = known.get(view.id);
    const newest = view.lines[view.lines.length - 1];
    known.set(view.id, {
      other: view.other.publicId,
      seq: Math.max(before?.seq ?? 0, newest?.seq ?? 0),
      at: newest && newest.seq >= (before?.seq ?? 0) ? newest.at : (before?.at ?? 0),
      otherReadAt: view.otherReadAt,
    });
    options.onView?.(view, fresh);
  };
  const signature = (item: WireItem) => [item.lastSeq, item.last?.seq ?? 0, item.unread, item.pinned, item.muted, item.otherRead, item.other.handle, item.other.avatar].join("|");

  const conversations = async (signal?: AbortSignal) => {
    const { conversations: items } = (await get(base, signal)) as unknown as { conversations: WireItem[] };
    for (const item of items) if (!known.has(item.id)) known.set(item.id, { other: item.other.publicId, seq: 0, at: 0, otherReadAt: item.otherReadAt });
    return items;
  };

  async function post(id: string, body: Record<string, unknown>): Promise<{ status: "sent"; line: WireLine } | { status: "nicer"; original: string; options: ToneOption[] } | { status: "refused"; code: string }> {
    let response: Response;
    try {
      response = await call(`${base}/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    } catch {
      return { status: "refused", code: "network" };
    }
    const parsed = await json(response);
    if (response.ok && parsed?.status === "sent" && parsed.line) return { status: "sent", line: parsed.line as WireLine };
    if (response.ok && parsed?.status === "nicer" && Array.isArray(parsed.options)) return { status: "nicer", original: String(parsed.original ?? ""), options: parsed.options as ToneOption[] };
    const error = typeof parsed?.error === "string" ? parsed.error : "network";
    if (error === "held") return { status: "refused", code: parsed?.code === "cap" ? "heldCap" : "heldUnchecked" };
    return { status: "refused", code: error === "unavailable" || error === "rate" ? "network" : error };
  }

  async function send(id: string, draft: MessengerDraft): Promise<MessengerMessage> {
    const typed = draft.body;
    const replyTo = seqOf(draft.replyTo?.id);
    const unsent = (code: string | null): never => {
      // The typed line leaves the screen: it was not stored, and it is not what gets sent.
      emit({ type: "message-removed", conversationId: id, messageId: draft.clientId });
      gate.back(typed, code);
      throw new Refused(code ?? "changed");
    };
    gate.checking(true);
    try {
      let body: Record<string, unknown> = { text: typed, clientId: draft.clientId, ...(replyTo ? { replyTo } : {}), ...(edited.has(id) ? { edited: true } : {}) };
      // The typed line, then at most the picked version; a version that is itself refused ends it.
      for (let round = 0; round < 3; round += 1) {
        const got = await post(id, body);
        if (got.status === "sent") {
          edited.delete(id);
          options.onSent?.(id);
          const seen = known.get(id);
          const other = seen?.other ?? "";
          if (seen && got.line.seq > seen.seq) known.set(id, { ...seen, seq: got.line.seq, at: got.line.at });
          return toMessage(id, other, { ...got.line, clientId: draft.clientId }, words, base);
        }
        if (got.status === "nicer") {
          gate.checking(false);
          const picked = got.options.length > 0 ? await gate.choose(got.original, got.options) : null;
          if (!picked) {
            edited.add(id);
            return unsent(null);
          }
          gate.checking(true);
          body = { text: picked.text, pick: picked.ticket, clientId: draft.clientId, ...(replyTo ? { replyTo } : {}) };
          continue;
        }
        // No answer at all: the kit keeps the line as "Not sent. Try again", and a retry meets the gate again.
        if (!BACK_IN_BOX.has(got.code)) throw new Refused(got.code);
        return unsent(got.code);
      }
      return unsent("heldUnchecked");
    } finally {
      gate.checking(false);
    }
  }

  async function pollOpen(id: string) {
    const seen = known.get(id);
    const asked = taken;
    let view: WireView;
    try {
      view = (await get(`${base}/${id}?after=${seen?.seq ?? 0}`)) as unknown as WireView;
    } catch (error) {
      // Gone: blocked, reported, or the conversation no longer exists. Off the screen at once.
      if (error instanceof Refused && error.code === "gone") {
        known.delete(id);
        listed.delete(id);
        emit({ type: "conversation-removed", conversationId: id });
      }
      return;
    }
    if (asked !== taken) return;
    note(view);
    for (const line of view.lines) emit({ type: "message", message: toMessage(id, view.other.publicId, line, words, base) });
    if (view.otherReadAt && view.otherReadAt !== seen?.otherReadAt) emit({ type: "read", conversationId: id, actorId: view.other.publicId, at: new Date(view.otherReadAt) });
  }

  async function pollList() {
    const asked = taken;
    let items: WireItem[];
    try {
      items = await conversations();
    } catch {
      return;
    }
    if (asked !== taken) return;
    const next = new Map(items.map((item) => [item.id, signature(item)]));
    for (const item of items) if (listed.get(item.id) !== next.get(item.id)) emit({ type: "conversation", conversation: toConversation(item, words) });
    for (const id of listed.keys()) if (!next.has(id)) emit({ type: "conversation-removed", conversationId: id });
    listed = next;
  }

  const every = options.every ?? ((run, ms) => {
    const timer = setInterval(run, ms);
    return () => clearInterval(timer);
  });
  const hidden = options.hidden ?? (() => typeof document !== "undefined" && document.visibilityState === "hidden");
  const stops = new Set<() => void>();

  return {
    async conversations({ signal }) {
      const items = await conversations(signal);
      listed = new Map(items.map((item) => [item.id, signature(item)]));
      return items.map((item) => toConversation(item, words));
    },
    async conversation(id, { signal }) {
      const view = (await get(`${base}/${id}?page=1`, signal)) as unknown as WireView;
      note(view);
      return toConversation(view, words);
    },
    async messages(id, { before, signal }) {
      const below = before ? Number(before) : NaN;
      const view = (await get(`${base}/${id}?page=1${Number.isInteger(below) && below > 0 ? `&before=${below}` : ""}`, signal)) as unknown as WireView;
      if (!before) note(view, true);
      return { messages: view.lines.map((line) => toMessage(id, view.other.publicId, line, words, base)), before: view.older === null ? null : String(view.older) };
    },
    send,
    async markRead(id, at) {
      const seen = known.get(id);
      // Read up to the newest line on screen, by its number; a moment only when that is not known.
      await patch(id, seen && seen.seq > 0 && at.getTime() >= seen.at ? { read: seen.seq } : { readAt: at.getTime() }).catch(() => undefined);
    },
    async hide(message) {
      const seq = seqOf(message.id);
      if (seq) await patch(message.threadId, { hide: seq });
    },
    /**
     * The words of a voice note, ONLY on the listener's tap (the kit's «show
     * words»): the server sends it once to the transcription vendor and keeps
     * nothing. The screen labels them as the machine's interpretation.
     */
    async transcribe(attachment) {
      const response = await call(attachment.url, { method: "POST" });
      const parsed = await json(response);
      if (!response.ok || typeof parsed?.text !== "string") throw new Refused(response.status === 404 ? "gone" : "network");
      return parsed.text;
    },
    pin: (id, pinned) => patch(id, { pinned }),
    mute: (id, muted) => patch(id, { muted }),
    async leave(ids) {
      for (const id of ids) {
        await patch(id, { clear: true });
        listed.delete(id);
        taken += 1;
      }
    },
    subscribe(scope, on) {
      listeners.add(on);
      const open = scope.conversationId;
      let last = 0;
      const stop = every(
        () => {
          if (hidden()) return;
          if (open) void pollOpen(open);
          const now = Date.now();
          if (now - last >= LIST_EVERY_MS - 500) {
            last = now;
            void pollList();
          }
        },
        open ? OPEN_EVERY_MS : LIST_EVERY_MS,
      );
      stops.add(stop);
      return () => {
        listeners.delete(on);
        stops.delete(stop);
        stop();
      };
    },
    /** Something was stored outside `send` (a voice note): read the open conversation now, not at the next tick. */
    refresh(id) {
      void pollOpen(id);
    },
    /** This person was just reported or blocked: their conversation leaves the list now, not at the next poll. */
    drop(publicId) {
      taken += 1;
      for (const [id, seen] of [...known]) {
        if (seen.other !== publicId) continue;
        known.delete(id);
        listed.delete(id);
        emit({ type: "conversation-removed", conversationId: id });
      }
    },
    /** A block was taken back: read the list now. */
    relist() {
      void pollList();
    },
    stop() {
      stops.forEach((stop) => stop());
      stops.clear();
      listeners.clear();
    },
  };
}
