"use client";

import { useRef } from "react";
import { DictationField, type DictationFieldProps } from "@bitbaum/chatkit/react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { micLabels, micVoice } from "../chat/composer";

/**
 * Every field outside a conversation where a person writes their own words —
 * a group's name, a topic, a round's title. `@bitbaum/chatkit`'s
 * DictationField with Heidi's transcription route and Heidi's words on the
 * microphone; the field, its keys and its 16px text belong to the package.
 *
 * In a native `<form>`, Enter submits through the package's own rule (never
 * mid-take, never without the dictated words), which then asks the form to
 * submit as a button press would.
 */
export function TextField({
  micT,
  locale,
  onSubmit,
  className,
  ...props
}: Omit<DictationFieldProps, "voice" | "labels"> & {
  micT: Dictionary["chat"];
  locale: Locale;
}) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className={`min-w-0 ${className ?? ""}`}>
      <DictationField
        {...props}
        voice={micVoice(locale)}
        labels={micLabels(micT)}
        onSubmit={onSubmit ?? (() => box.current?.closest("form")?.requestSubmit())}
      />
    </div>
  );
}
