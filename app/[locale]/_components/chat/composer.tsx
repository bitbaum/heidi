"use client";

import type { RefObject } from "react";
import {
  Composer as ChatkitComposer,
  type ComposerLabelOverrides,
  type ComposerProps,
} from "@bitbaum/chatkit/react";
import { fill } from "@/lib/i18n/fill";
import { fromWire } from "./chat-app";
import type { Locale } from "@/lib/i18n/locales";
import { LOCALE_TAGS } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n";
import { MAX_BYTES, MAX_EDGE, MAX_IMAGES } from "@/lib/domain/chat/image";
import { PasteButton } from "./paste-button";
import { setChatPrefs, useChatPrefs } from "./chat-prefs";
import { readIntent, type Intent } from "@/lib/domain/chat/intent";

/** Heidi's server leg for the microphone: one model, behind the dictation limit. */
const TRANSCRIBE_URL = "/api/transcribe";

/** Where chatkit remembers a dead speech recogniser — listed in `lib/config/privacy.ts`. */
const DICTATION_VERDICT_KEY = "heidi.dictation.recogniser-dead.v1";

/**
 * THE composer — now the fleet's: `@bitbaum/chatkit`'s Composer, with Heidi's
 * words in its labels and Heidi's transcription route as the microphone's
 * server leg. Every surface (the page, the dock, the full-screen chat, a
 * group) keeps this one API.
 *
 * Until 2026-10-01 this file WAS a composer — its own textarea, its own
 * dictation hook, its own screenshot handling — and the microphone was the
 * part that kept failing: browser recogniser first, so on a browser whose
 * recogniser accepts `start()` and then says nothing, a press did nothing for
 * seconds before falling back. A fix to composing belongs in bitbaum/chatkit,
 * where every product gets it, never here. Only Heidi's wiring lives here.
 *
 * Voice PREFERS THE SERVER, like Loki: one transcription model everywhere, no
 * dead seconds on a silent recogniser. chatkit still falls back to the
 * browser's recogniser, and says why in words when neither can work.
 *
 * Pictures are shrunk to MAX_EDGE in the browser by chatkit (its
 * `maxImageEdge`, which came from Heidi's own downscale) and reach the caller
 * as data URLs, the shape `/api/chat` validates. A dropped text file is not
 * lost: its words are added to the message.
 */
export function Composer({
  value,
  onChange,
  onSend,
  busy,
  disabled = false,
  onStop,
  t,
  modelT,
  placeholder,
  locale,
  images = false,
  dictation = true,
  footer,
  className,
  sticky,
  inputRef,
  autoFocus,
  intents = false,
}: {
  value: string;
  onChange: (next: string) => void;
  /** What was written, and the pictures with it as data URLs. */
  onSend: (text: string, images: string[]) => void;
  busy: boolean;
  /** Nothing can be typed or sent for this moment: a line is being read before it goes (`exchange/tone.ts`). */
  disabled?: boolean;
  /** Given, the send slot becomes Stop while `busy`. */
  onStop?: () => void;
  t: Dictionary["chat"];
  modelT: Dictionary["model"];
  placeholder: string;
  locale: Locale;
  /** This surface takes screenshots. */
  images?: boolean;
  dictation?: boolean;
  /** A line under the box: the group's "write Heidi's name" hint lives here. */
  footer?: React.ReactNode;
  className?: string;
  sticky?: boolean;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  autoFocus?: boolean;
  /**
   * Show the Translate / Talk pills (`intentModes`). Only where the message
   * goes to Heidi alone: in a group the switch would mean nothing.
   */
  intents?: boolean;
}) {
  const prefs = useChatPrefs();
  return (
    <div
      // Sticky only where there IS something to scroll past. In an empty
      // thread it pinned the composer over the panel above and clipped it.
      className={`z-10 bg-surface-page pb-1 pt-1 ${sticky ? "sticky bottom-0" : ""} ${className ?? ""}`}
    >
      <ChatkitComposer
        value={value}
        onValueChange={onChange}
        onSend={(text, attachments) => onSend(...fromWire(text, attachments))}
        placeholder={placeholder}
        sending={busy}
        disabled={disabled}
        onStop={onStop}
        {...composerOptions({ t, modelT, locale, images, dictation, intent: intents ? prefs.intent : undefined })}
        // The commonest first move there is: paste the line you were sent.
        tools={<PasteButton label={t.paste} value={value} onPaste={onChange} />}
        footer={footer}
        inputRef={inputRef}
        autoFocus={autoFocus}
      />
    </div>
  );
}

/**
 * Heidi's composer settings: her words in every label, her picture limits and
 * her transcription route as the microphone's server leg. One function, so the
 * wrapper above (home, dock, groups) and the full chat (`ChatApp`'s
 * `composer`) cannot drift apart.
 */
export function composerOptions({
  t,
  modelT,
  locale,
  images,
  dictation = true,
  intent,
}: {
  t: Dictionary["chat"];
  modelT: Dictionary["model"];
  locale: Locale;
  images: boolean;
  dictation?: boolean;
  /** The current Translate / Talk choice; given, the pills are shown. */
  intent?: Intent;
}): Pick<ComposerProps, "ariaLabel" | "attach" | "attachmentOnlyText" | "voice" | "labels" | "modes" | "mode" | "onModeChange"> {
  const labels: ComposerLabelOverrides = {
    send: t.send,
    stop: t.stop,
    ...micLabels(t),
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

  return {
    ariaLabel: t.placeholder,
    attach: images ? { maxFiles: MAX_IMAGES, maxImageEdge: MAX_EDGE, maxImageBytes: MAX_BYTES } : false,
    // A screenshot alone is the commonest question there is.
    attachmentOnlyText: images ? t.exampleUnderstand : undefined,
    voice: dictation ? micVoice(locale) : false,
    labels,
    ...(intent ? intentModes(t, intent) : {}),
  };
}

/**
 * Translate or talk: two pills in the box, one tap apart (chatkit's
 * `modes`). The reason it exists is in `lib/domain/chat/intent.ts`. The
 * choice is remembered (`chat-prefs.ts`) and rides with every message.
 */
export function intentModes(t: Dictionary["chat"], intent: Intent) {
  return {
    modes: [
      { id: "translate", label: t.intentTranslate, hint: t.intentTranslateHint },
      { id: "talk", label: t.intentTalk, hint: t.intentTalkHint },
    ],
    mode: intent,
    onModeChange: (id: string) => setChatPrefs({ intent: readIntent(id) }),
  };
}

/**
 * The microphone's server leg and memory, shared by the composer and every
 * other field a person writes in (`TextField`): one route, one language tag,
 * one remembered verdict.
 */
export function micVoice(locale: Locale) {
  return {
    transcribeUrl: TRANSCRIBE_URL,
    prefer: "server" as const,
    lang: LOCALE_TAGS[locale],
    // The key the privacy page names and "delete everything" clears.
    rememberKey: DICTATION_VERDICT_KEY,
  };
}

/** The microphone's words, in Heidi's dictionary — the same in every field. */
export function micLabels(t: Dictionary["chat"]) {
  return {
    voice: t.mic,
    voiceStop: t.micStop,
    cancelRecording: t.micCancel,
    confirmRecording: t.micDone,
    listening: t.micListening,
    transcribing: t.micTranscribing,
    dismiss: t.dismiss,
    dictation: t.micProblem,
  };
}
