import type { ComposerLabelOverrides } from "@bitbaum/chatkit/react";
import { fill } from "../../../../lib/i18n/fill.ts";
import type { Dictionary } from "../../../../lib/i18n/index.ts";

/**
 * The microphone's words, in the dictionary: the same in every field. While it
 * listens it names the language it listens for: the reader's own, or the one
 * being learned where a conversation is practised in it (`chatMicTag`).
 */
export function micLabels(t: Dictionary["chat"], practising = false) {
  return {
    voice: t.mic,
    voiceStop: t.micStop,
    cancelRecording: t.micCancel,
    confirmRecording: t.micDone,
    listening: practising ? t.micListeningCourse : t.micListening,
    transcribing: t.micTranscribing,
    dismiss: t.dismiss,
    retryTake: t.retry,
    dictation: t.micProblem,
  };
}

/**
 * Every word the chat package's box can show, from Heidi's dictionary. A
 * label left out is drawn in the package's English: «Queue a message…» stood
 * in the German chat while an answer ran (seen live 2026-12-26). The test
 * beside this file fails when the package gains a label this does not give.
 */
export function composerLabels(t: Dictionary["chat"], modelT: Dictionary["model"], practising = false): ComposerLabelOverrides {
  return {
    send: t.send,
    stop: t.stop,
    ...micLabels(t, practising),
    queue: t.full.queue,
    attach: modelT.attach,
    attachMenu: t.attachMenu,
    remove: (name) => fill(t.removeNamed, { name }),
    attachNotes: {
      wrongType: (name) => fill(t.attachNotes.wrongType, { name }),
      imageTooLarge: (name, mb) => fill(t.attachNotes.imageTooLarge, { name, mb: String(mb) }),
      textTooLarge: (name) => fill(t.attachNotes.textTooLarge, { name }),
      unreadable: (name) => fill(t.attachNotes.unreadable, { name }),
      tooMany: (max) => fill(t.attachNotes.tooMany, { max: String(max) }),
    },
  };
}
