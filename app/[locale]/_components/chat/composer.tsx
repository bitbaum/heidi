"use client";

import type { RefObject } from "react";
import {
  Composer as ChatkitComposer,
  type ComposerProps,
} from "@bitbaum/chatkit/react";
import { composerLabels } from "./composer-labels";
import { fromWire } from "./chat-app";
import type { Locale } from "@/lib/i18n/locales";
import { LOCALE_TAGS } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n";
import { MAX_BYTES, MAX_EDGE, MAX_IMAGES } from "@/lib/domain/chat/image";
import { PasteButton, usePasteRow } from "./paste-button";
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
  above,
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
   * Offer Translate beside the ordinary Auto (`intentModes`). Only where the message
   * goes to Heidi alone: in a group the switch would mean nothing.
   */
  intents?: boolean;
  /** A line above the box: what can be made of the words in it (`made/path-offer.tsx`). */
  above?: React.ReactNode;
}) {
  const prefs = useChatPrefs();
  const pasteRow = usePasteRow(t.paste, value, onChange);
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
        {...(intents ? { attachExtras: pasteRow } : { tools: <PasteButton label={t.paste} value={value} onPaste={onChange} /> })}
        above={above}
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
  practiceIn,
}: {
  t: Dictionary["chat"];
  modelT: Dictionary["model"];
  locale: Locale;
  images: boolean;
  dictation?: boolean;
  /** The current Translate / Talk choice; given, both are rows under the plus. */
  intent?: Intent;
  /** A conversation in the language being learned: the tag its microphone listens in (`chatMicTag`). Absent, the reader's own. */
  practiceIn?: string;
}): Pick<ComposerProps, "ariaLabel" | "attach" | "attachmentOnlyText" | "voice" | "labels" | "layout" | "modes" | "mode" | "onModeChange" | "restingMode"> {
  const labels = composerLabels(t, modelT, Boolean(practiceIn));

  return {
    // One row: plus, words, microphone, send. It grows with what is written.
    layout: "inline",
    ariaLabel: t.placeholder,
    attach: images ? { maxFiles: MAX_IMAGES, maxImageEdge: MAX_EDGE, maxImageBytes: MAX_BYTES } : false,
    // A screenshot alone is the commonest question there is.
    attachmentOnlyText: images ? t.exampleUnderstand : undefined,
    voice: dictation ? micVoice(locale, practiceIn) : false,
    labels,
    ...(intent ? intentModes(t, intent) : {}),
  };
}

/**
 * Translate or talk (chatkit's `modes`). The reason it exists is in
 * `lib/domain/chat/intent.ts`. The choice is remembered (`chat-prefs.ts`) and
 * rides with every message.
 *
 * Auto is where a person rests: it works out what a message wants, so it needs
 * no button. Translate is a row under the plus, and while it is on the box
 * says so with a chip that one tap puts away. As two pills they stood in the
 * box all day and cost it a row.
 */
export function intentModes(t: Dictionary["chat"], intent: Intent) {
  return {
    modes: [
      { id: "translate", label: t.intentTranslate, hint: t.intentTranslateHint },
      { id: "talk", label: t.intentTalk, hint: t.intentTalkHint },
    ],
    mode: intent,
    restingMode: "talk",
    onModeChange: (id: string) => setChatPrefs({ intent: readIntent(id) }),
  };
}

/**
 * The microphone's server leg and memory, shared by the composer and every
 * other field a person writes in (`TextField`): one route, one remembered
 * verdict, and one language tag, the reader's own unless the field is a
 * conversation in the language being learned (`heardIn`, from `chatMicTag`).
 */
export function micVoice(locale: Locale, heardIn?: string) {
  return {
    transcribeUrl: TRANSCRIBE_URL,
    prefer: "server" as const,
    lang: heardIn ?? LOCALE_TAGS[locale],
    // The key the privacy page names and "delete everything" clears.
    rememberKey: DICTATION_VERDICT_KEY,
  };
}

export { micLabels } from "./composer-labels";
