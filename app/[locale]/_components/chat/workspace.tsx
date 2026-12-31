"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ChatApp, ThreadDivider, type ChatAppHandle } from "@bitbaum/chatkit/react";
import { decodeAnswer } from "@/lib/domain/chat/answer";
import { type Occasion, occasionToday } from "@/lib/domain/chat/occasions";
import type { ChromeWords } from "@/lib/i18n/chrome-words";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { explainedInLabel, type ExplanationsInLabels } from "@/lib/i18n/explained-in";
import { useDisplay } from "../course/use-display";
import { useByok } from "../byok/use-byok";
import { noteServed, useChatPrefs, useLastServed } from "./chat-prefs";
import type { Intent } from "@/lib/domain/chat/intent";
import { ModelChip } from "../byok/model-chip";
import { PathOffer } from "../made/path-offer";
import { ModelSheet } from "../byok/model-sheet";
import { useKeyboardViewport } from "../shared/use-keyboard-viewport";
import { composerOptions } from "./composer";
import { practiceTag } from "@/lib/domain/speaking/chat-mic";
import { SceneTalkBar, SceneTalkStart, type SceneTalk } from "./scene-talk";
import { PasteButton } from "./paste-button";
import { AnswerFooter } from "./transcript";
import { WordPick } from "./word-pick";
import { EarlierRow } from "./earlier-row";
import { postFeedback } from "./feedback";
import { AdoptPrompt } from "./adopt-prompt";
import { GuestPrompt } from "./guest-prompt";
import { ChatCap } from "./chat-cap";
import { capOf } from "./chat-cap-kind";
import type { HeidiMessage } from "./chat-app";
import { useWorkspaceTransport } from "./use-workspace-transport";
import { chatAppLabels, chatStarters, threadLabels } from "./workspace-words";
import { OPEN_CHAT_KEY, deviceStore, serverStore } from "./stores";
import { useSpeakArrival } from "./use-spoken-answers";
import { useAdoptOffer, useDraftHandoff } from "./use-earlier-writing";

/**
 * The chat with room to be a chat — chatkit's `ChatApp`, the fleet's one chat
 * app: the header, the list of conversations (a drawer on a phone, a rail from
 * 64rem), New chat, Temporary chat, rename and delete, the queue, Stop, and
 * reopening the conversation that was open. Heidi supplies its transport and
 * its words and draws its own answer under chatkit's (`AnswerFooter`).
 *
 * The transport is `use-workspace-transport.ts`, the words handed to ChatApp
 * are `workspace-words.ts`, and the offer to keep a browser conversation
 * after signing in is `adopt-prompt.tsx`.
 *
 * Two modes, and the difference is still only where things go:
 *
 *   SIGNED OUT — the stateless `/api/chat`, streamed; conversations kept in
 *     this browser (`deviceStore`). No conversation reaches the database; only
 *     a guest's count of answers does (`chat/guest.ts`), and after the second
 *     answer the footer offers a free account that keeps the conversation.
 *   SIGNED IN  — the server remembers (`serverStore`). The conversation row is
 *     created on the FIRST MESSAGE, so pressing New chat and changing your mind
 *     leaves nothing behind. A temporary chat goes to the stateless route and
 *     is never written anywhere.
 *
 * HEIDI'S OWN RULES, said through ChatApp's props:
 *   - Stop DISCARDS the half answer (`stopKeepsPartial={false}`). What had
 *     streamed has not been through the variety gate yet, so keeping it would
 *     make Stop a way to publish dialect nobody checked.
 *   - The failure says WHY in the reader's language — not configured, cannot
 *     reach, cannot see pictures, or try again — per turn (`ChatTurnError`),
 *     so two failures in one chat keep their own sentences.
 *   - A move chip ("Shorter", "Word by word") and the word pick send in one
 *     tap, as the model's own suggested replies do: the footer through
 *     `renderFooter`'s `send`, the word pick through the handle.
 */
/**
 * Which switch the reader's message at `index` went with: Heidi's answer to
 * it says (`Answer.sentIn`). Null while unanswered, and on old rows.
 */
function modeAt(messages: readonly { role: string }[], index: number): Intent | null {
  const next = messages[index + 1] as (HeidiMessage & { role: string }) | undefined;
  return next?.role === "assistant" ? (decodeAnswer(next.answer)?.sentIn ?? null) : null;
}

/** Names the model of the last answer in a reopened thread, so the header chip can (`noteServed`). Draws nothing. */
function ReportServed({ model }: { model: string }) {
  useEffect(() => noteServed(model), [model]);
  return null;
}

/** Tells the workspace which language the last answer was explained in, from inside the thread. Draws nothing. */
function ReportLanguage({ code, onChange }: { code: string | null; onChange: (code: string | null) => void }) {
  useEffect(() => onChange(code), [code, onChange]);
  return null;
}

/** The occasion is read from the clock, which never notifies. */
const noSubscribe = () => () => undefined;

export function ChatWorkspace({
  locale,
  dict,
  explanationsIn,
  signedIn,
  signInSlot,
  conversationId: opened = null,
  converse = false,
  initialDraft = "",
  scene = null,
  sharePages = false,
}: {
  /** Share makes a public phrase page after a preview (`HEIDI_SHARE_PAGES=1`, read by the server page). */
  sharePages?: boolean;
  /** «Talk with Heidi» (`/chat?talk=1`): every message asks for a conversation (`useWorkspaceTransport`). */
  converse?: boolean;
  initialDraft?: string;
  /** The situation this conversation plays (`/chat?lesson=<scene>`). */
  scene?: SceneTalk | null;
  locale: Locale;
  dict: ChromeWords;
  /** Each site language's «Explanations in …», from the server (`explanationsInLabels`). */
  explanationsIn: ExplanationsInLabels;
  signedIn: boolean;
  /**
   * The sign-in control, rendered by the server page — a server action, so it
   * works with no client JavaScript. Null when OrangeCat is not configured.
   */
  signInSlot: React.ReactNode;
  /** `/chat/<id>`: the saved conversation the page was opened on. */
  conversationId?: string | null;
}) {
  const display = useDisplay();
  const t = dict.chat;
  const f = t.full;
  const router = useRouter();
  const byok = useByok();
  const speakArrival = useSpeakArrival();
  const modeName = (mode: Intent) => (mode === "translate" ? t.intentTranslate : t.intentTalk);
  useKeyboardViewport({ pin: true });

  const store = useMemo(() => (signedIn ? serverStore() : deviceStore()), [signedIn]);
  const [openId, setOpenId] = useState<string | null>(opened);
  // Bumped when a conversation was added to the store behind ChatApp's back
  // (a thread carried over from the home card), so it lists it and opens it.
  const [generation, setGeneration] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  // The language the last answer was explained in, for the footer line.
  const [explainedIn, setExplainedIn] = useState<string | null>(null);
  // Translate or talk, and the picked model (`chat-prefs.ts`).
  const prefs = useChatPrefs();
  /** The model that wrote the last answer, "" before any. */
  const served = useLastServed();
  const [draft, setDraft] = useState(initialDraft);
  const chatRef = useRef<ChatAppHandle>(null);
  const appRef = useRef<HTMLDivElement>(null);

  /** Signed in, the open conversation is in the address bar, so a reload or a link lands on it. */
  const onConversationChange = useCallback(
    (id: string | null) => {
      setOpenId(id);
      // «Talk with Heidi» stays in the address, so a reload of the conversation is still one.
      const talk = converse ? `?talk=1${scene ? `&lesson=${encodeURIComponent(scene.scene)}` : ""}` : "";
      if (signedIn) window.history.replaceState(null, "", `${id ? `${href(locale, "chat")}/${id}` : href(locale, "chat")}${talk}`);
    },
    [locale, signedIn, converse, scene],
  );

  const openAdopted = useCallback((id: string) => {
    setOpenId(id);
    setGeneration((g) => g + 1);
  }, []);
  const earlier = useDraftHandoff({ enabled: !signedIn, store, onOpen: openAdopted });
  const adoption = useAdoptOffer({ enabled: signedIn, locale });

  /*
    SAID ONCE, NOT TWICE. Somebody who pressed "sign in to keep it" arrives
    with `?keep=1` and has already answered the question the prompt below
    asks — so their browser conversation is kept on arrival. Anybody who
    signed in another way is still asked: they never said yes.
  */
  const [keepOnArrival] = useState(
    () => signedIn && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("keep") === "1",
  );
  const kept = useRef(false);
  useEffect(() => {
    if (!keepOnArrival || kept.current || !adoption.offer) return;
    kept.current = true;
    void adoption.keep().then((id) => {
      if (id) router.replace(`${href(locale, "chat")}/${id}`);
      else window.history.replaceState(null, "", href(locale, "chat"));
    });
  }, [keepOnArrival, adoption, locale, router]);

  const transport = useWorkspaceTransport({ signedIn, locale, byok: byok.config, t, onAnswer: speakArrival, converse });

  /** The word pick asks, in one tap, like a move chip. */
  const ask = useCallback((say: string) => void chatRef.current?.send(say), []);

  // The reader's own clock, after hydration (`occasions.ts`); null on the server.
  const occasion = useSyncExternalStore<Occasion | null>(noSubscribe, occasionToday, () => null);
  const defaultStarters = useMemo(() => {
    const name = occasion ? t.occasion.names[occasion] : "";
    const offer = occasion ? { title: t.occasion.title.replace("{name}", name), prompt: t.occasion.prompt.replace("{name}", name) } : undefined;
    return chatStarters(t.examples, display.showcase?.line, display.tag, offer);
  }, [t.examples, t.occasion, display, occasion]);
  // «Talk with Heidi»: openers for a conversation, in the reader's language; Heidi answers in Züridütsch.
  const starters = useMemo(
    () => (scene ? [] : converse ? [...t.talk.starters] : defaultStarters),
    [scene, converse, t.talk.starters, defaultStarters],
  );

  const labels = useMemo(() => chatAppLabels(t), [t]);

  // «Talk with Heidi» and a situation's role play are spoken in the language being learned,
  // so their microphone listens in it; a question in the ordinary chat is heard in the reader's own.
  const practiceIn = practiceTag(converse, display.practice.find((v) => v.id === "target"), display.bridgeTag) ?? undefined;

  // The word pick reads selections in the answers only — not in the list of
  // conversations or the box.
  const threadRef = useMemo(
    () => ({
      get current() {
        return appRef.current?.querySelector<HTMLElement>(".ck-thread") ?? null;
      },
    }),
    [],
  );

  return (
    // `data-chrome="chat"` is the hook globals.css keys on to drop the footer
    // and stop the page itself scrolling; ChatApp fills what is left.
    <div data-chrome="chat" data-mic-lang={practiceIn ?? LOCALE_TAGS[locale]} ref={appRef} className="flex min-h-0 w-full flex-1 flex-col">
      {adoption.offer && !keepOnArrival && (
        <AdoptPrompt
          t={f}
          wrote={adoption.offer.wrote}
          when={adoption.offer.when}
          locale={locale}
          onKeep={async () => {
            const id = await adoption.keep();
            if (id) router.push(`${href(locale, "chat")}/${id}`);
          }}
          onDiscard={adoption.discard}
        />
      )}

      {scene && <SceneTalkBar talk={scene} locale={locale} />}

      <ChatApp
        ref={chatRef}
        key={generation}
        className="min-h-0 flex-1"
        fill="parent"
        name="Heidi"
        store={store}
        transport={transport}
        conversationId={openId}
        onConversationChange={onConversationChange}
        // A situation opens on its own start, not on the chat left open last.
        rememberKey={scene ? null : OPEN_CHAT_KEY}
        locale={LOCALE_TAGS[locale]}
        placeholder={t.composer}
        labels={labels}
        starters={starters}
        startersTitle={scene ? <SceneTalkStart talk={scene} onBegin={() => void chatRef.current?.send(scene.opening, undefined, { newChat: true })} /> : (
          <div className="flex flex-col gap-3 text-left">
            <h1 className="font-heading text-2xl font-semibold tracking-display text-fg-primary">{converse ? t.talk.title : t.emptyTitle}</h1>
            {/* What to do here, in one sentence: the examples below are lines a
                newcomer may never have seen, and nothing said what they were for. */}
            <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary" data-talk-lead={converse ? "" : undefined} data-empty-lead={converse ? undefined : ""}>
              {converse ? t.talk.lead : t.emptyLead}
            </p>
            {earlier && (
              <EarlierRow t={t.earlier} locale={locale} line={earlier.line} when={earlier.when} onResume={earlier.resume} />
            )}
          </div>
        )}
        // Signed out, the chat list says where these chats live and how to keep them.
        historySlot={
          signedIn ? null : (
            <div className="flex flex-wrap items-center gap-x-2 text-sm text-fg-secondary">
              <span>{f.onThisDevice}</span>
              {signInSlot}
            </div>
          )
        }
        stopKeepsPartial={false}
        composer={{
          ...composerOptions({ t, modelT: dict.model, locale, images: true, intent: prefs.intent, practiceIn }),
          value: draft,
          onValueChange: setDraft,
          // The commonest first move there is: paste the line you were sent.
          above: <PathOffer text={draft} t={dict.learningPath.made} locale={locale} />,
          tools: <PasteButton label={t.paste} value={draft} onPaste={setDraft} />,
        }}
        thread={{
          // Where the reader switched between Translate and Talk (the dock
          // and the home card draw the same in `Transcript`).
          renderBefore: (m, { index, messages }) => {
            const now = m.role === "user" ? modeAt(messages, index) : null;
            let before = index - 1;
            while (before >= 0 && messages[before]?.role !== "user") before--;
            const then = before >= 0 ? modeAt(messages, before) : null;
            return now && then && now !== then ? <ThreadDivider label={t.modeFrom.replace("{mode}", modeName(now))} /> : null;
          },
          // Flipped since the last message: said at once, before anything is sent.
          after: (messages) => {
            let last = messages.length - 1;
            while (last >= 0 && messages[last]?.role !== "user") last--;
            const was = last >= 0 ? modeAt(messages, last) : null;
            let lastAnswer = messages.length - 1;
            while (lastAnswer >= 0 && messages[lastAnswer]?.role !== "assistant") lastAnswer--;
            const decoded = lastAnswer >= 0 ? decodeAnswer((messages[lastAnswer] as HeidiMessage).answer) : null;
            const language = decoded?.explainedIn ?? null;
            return (
              <>
                <ReportLanguage code={language} onChange={setExplainedIn} />
                {/* Sent already: the offer stands under the answer instead of above the box. */}
                {!draft.trim() && last >= 0 && <PathOffer text={messages[last]?.content ?? ""} t={dict.learningPath.made} locale={locale} />}
                <ReportServed model={decoded?.model ?? ""} />
                {was && was !== prefs.intent ? <ThreadDivider label={t.modeFrom.replace("{mode}", modeName(prefs.intent))} /> : null}
              </>
            );
          },
          // No Share in the row under every answer: it shared ANY answer, a
          // received letter's explanation included. Share sits on the dialect
          // line, and only where the answer is a phrase (`SharePhrase`).
          share: false,
          renderFooter: (message, { send }) => {
            // ChatApp keeps what the transport and the store put on a message
            // (`HeidiMessage`); decoded, because a stored shape can be old.
            const m = message as HeidiMessage & { failed?: boolean; failure?: { kind?: string; message?: string; action?: unknown } };
            // A turn the free allowance refused is a normal state, not an
            // error: a calm card with the one way on (`chat-cap.tsx`). chatkit's
            // red failure line and its actions are hidden beside it (globals.css).
            const cap = m.failed ? capOf(m.failure?.kind) : null;
            if (cap) return <ChatCap kind={cap} t={t} locale={locale} scene={scene?.scene} said={m.failure?.message} />;
            // Any other failure: chatkit's line says what happened and offers Retry;
            // this is the other way on in an AI tool — a different model.
            if (m.failed) {
              return (
                <button
                  type="button"
                  data-chat-try-model
                  onClick={() => setSheetOpen(true)}
                  className="mt-1 inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
                >
                  {dict.model.tryAnother}
                </button>
              );
            }
            const answer = m.role === "assistant" ? decodeAnswer(m.answer) : null;
            if (!answer) return null;
            return (
              <>
                <AnswerFooter
                  answer={answer}
                  asked={typeof m.asked === "string" ? m.asked : undefined}
                  t={t}
                  voiceT={dict.voice}
                  navT={dict.nav}
                  scenesT={dict.situations.scenes}
                  onMove={(say) => send(say)}
                  locale={locale}
                  sharePages={sharePages}
                />
                {/* A visitor's last answer without an account: one card, one button (`chat/guest.ts`). */}
                {m.guestDone && !signedIn && <GuestPrompt t={t.guest} locale={locale} />}
              </>
            );
          },
          // A thumb goes to the conversation it was given in — or to `draft`
          // while it lives only in this browser or is temporary.
          onFeedback: ({ conversationId, ...feedback }) => postFeedback(signedIn ? conversationId : null, feedback),
          labels: threadLabels(t, dict.voice),
        }}
        headerEnd={
          // For everybody, not only once a key is connected: with no key this
          // was nowhere in the chat, and the only way to the sheet was
          // through Settings. It names the model that answers (`ModelChip`).
          //
          // Not for a visitor without an account who has chosen nothing: a
          // chip reading «AUTOMATIC», then a model's code name, was the first
          // word in their header and meant nothing to them (chat audit,
          // 2026-12-16). Their model is the free one either way; the sheet is
          // still in Settings, and the chip comes back with a key or a pick.
          // The same for a signed-in newcomer who never chose a model: the
          // chip read a model's product code on their first screen (content audit,
          // 2026-12-17).
          //
          // But once Heidi HAS answered, the chip names the model that did, and
          // that means something: George, 2026-12-31 — "it's an AI tool; why
          // don't I see what model is used, or get to change it?". Hidden only
          // on the empty first screen, where it named nothing.
          byok.ready && (byok.config || prefs.model || served) ? (
            <ModelChip t={dict.model} byok={byok.config} onOpen={() => setSheetOpen(true)} className="ck-glass" />
          ) : null
        }
        footnote={explainedInLabel(explainedIn, t.explanationsIn, explanationsIn, { code: display.tag.split("-")[0]!, label: t.explanationsInVariety })}
      />

      {/* Select a word Heidi did not gloss and ask about it. Outside the
          thread because it is positioned in viewport coordinates. */}
      <WordPick containerRef={threadRef} t={t} onAsk={ask} />

      {sheetOpen && (
        <ModelSheet
          t={dict.model}
          modelsHref={href(locale, "models")}
          passHref={href(locale, "plans")}
          current={byok.config}
          onSave={byok.save}
          onClear={byok.clear}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </div>
  );
}
