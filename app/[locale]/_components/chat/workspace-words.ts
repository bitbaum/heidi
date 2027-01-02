import type { ChatAppLabels, Starter, ThreadLabels } from "@bitbaum/chatkit/react";
import type { Dictionary } from "../../../../lib/i18n/index.ts";
import { fill } from "../../../../lib/i18n/fill.ts";

/**
 * Heidi's words, in the shape chatkit's `ChatApp` takes them.
 *
 * The package owns the chat's behaviour and layout; the app owns its words.
 * These are the three places the two meet, as plain functions of the
 * dictionary, so a label the package adds is a line here and a test can say
 * that none of them is empty in any language.
 */
type T = Dictionary["chat"];

/** The list of conversations, its menus and its messages. */
export function chatAppLabels(t: T): Partial<ChatAppLabels> {
  const f = t.full;
  return {
    chats: f.yourChats,
    openChats: f.menuOpen,
    closeChats: f.menuClose,
    newChat: t.newChat,
    untitled: f.untitled,
    more: f.more,
    temporary: f.temporary,
    temporaryNote: f.temporaryNote,
    rename: f.rename,
    renameField: f.renameField,
    delete: f.delete,
    deleteAsk: () => f.deleteAsk,
    save: f.save,
    cancel: f.cancel,
    search: f.search,
    today: f.today,
    yesterday: f.yesterday,
    earlier: f.older,
    noChats: f.noChats,
    noMatch: (query) => fill(f.noMatch, { query }),
    loadingChats: f.loading,
    listFailed: f.listFailed,
    tryAgain: f.tryAgain,
    answering: f.answering,
    chatActions: (title) => fill(f.chatActions, { title }),
    queued: f.queued,
    pinned: f.pinned,
    pin: f.pin,
    unpin: f.unpin,
    unqueue: (text) => fill(f.unqueue, { text }),
    dismiss: t.dismiss,
    problems: { load: f.listFailed, save: f.notSaved, open: f.notOpened },
  };
}

/** The row under an answer, the feedback form and the thread's own states. */
export function threadLabels(t: T, voiceT: Dictionary["voice"]): Partial<ThreadLabels> {
  return {
    copy: t.copy,
    copied: t.copied,
    // A model may answer with a fenced block; its header is in Heidi's words too.
    copyCode: t.copy,
    code: t.codeBlock,
    share: t.shareAnswer,
    listen: voiceT.speak,
    stop: voiceT.stop,
    retry: t.retry,
    good: t.feedback.good,
    bad: t.feedback.bad,
    feedbackTitle: t.feedback.title,
    feedbackReasons: t.feedback.reasons,
    feedbackMore: t.feedback.more,
    feedbackSend: t.feedback.send,
    feedbackThanks: t.feedback.thanks,
    feedbackClose: t.attachMenu.close,
    thinking: t.thinking,
    working: t.thinking,
    // After eight quiet seconds (`@bitbaum/chatkit` 0.64, `waitingLabel`).
    stillWorking: t.stillThinking,
    stopped: t.stopped,
    // chatkit's own default is English and blames a closed page; after sign-up
    // keeps a conversation, the question the guest allowance refused sits here.
    unanswered: t.unanswered,
    failed: t.failed,
    loading: t.full.loading,
    jump: t.full.jump,
    replies: t.moves.title,
  };
}

/**
 * What an empty chat offers to start with: the pack's own showcase line
 * first, when it has one, then the dictionary's examples, with the ones that
 * ask Heidi to WRITE something last.
 *
 * A dialect line carries its language (`tag`), so a screen reader and the
 * font read it as the taught variety, not as the page's language.
 */
export function chatStarters(
  examples: T["examples"],
  showcase: string | undefined,
  tag: string,
  /** Near a holiday, writing to someone is offered first (`domain/chat/occasions.ts`): shown as the title, sent as the prompt. */
  occasion?: { title: string; prompt: string },
): Starter[] {
  const first: Starter[] = occasion ? [{ label: occasion.title, text: occasion.prompt }] : [];
  return [...first, ...chatExamples(examples, showcase, tag)];
}

function chatExamples(examples: T["examples"], showcase: string | undefined, tag: string): Starter[] {
  return [...(showcase ? [{ kind: "dialect" as const, text: showcase }] : []), ...examples]
    .sort((a, b) => Number(a.kind === "compose") - Number(b.kind === "compose"))
    .map((ex) => (ex.kind === "dialect" ? { text: ex.text, label: `«${ex.text}»`, lang: tag } : ex.text));
}
