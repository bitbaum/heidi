"use client";

import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { NICKNAME_MAX } from "@/lib/domain/play/nickname";
import { TextField } from "../shared/text-field";

/**
 * The name a player is seen by. Signed in, it is their own public name and
 * nothing is asked; signed out, a field (with the microphone every field has,
 * `TextField`), capped at `NICKNAME_MAX` and cleaned again on the server.
 */
export function NicknameField({
  t,
  micT,
  locale,
  value,
  onChange,
  signedInAs,
}: {
  t: Dictionary["play"];
  micT: Dictionary["chat"];
  locale: Locale;
  value: string;
  onChange: (next: string) => void;
  signedInAs?: string | null;
}) {
  if (signedInAs) {
    return <p className="mb-0 text-base text-fg-secondary">{fill(t.signedInAs, { name: signedInAs })}</p>;
  }
  return (
    <div className="flex min-w-0 max-w-md flex-col gap-1.5">
      <label htmlFor="play-nickname" className="text-sm font-medium text-fg-secondary">
        {t.nickname}
      </label>
      <TextField
        id="play-nickname"
        multiline={false}
        ariaLabel={t.nickname}
        value={value}
        onValueChange={onChange}
        maxLength={NICKNAME_MAX}
        micT={micT}
        locale={locale}
      />
      <p className="mb-0 text-caption text-fg-muted">{t.nicknameHint}</p>
    </div>
  );
}
