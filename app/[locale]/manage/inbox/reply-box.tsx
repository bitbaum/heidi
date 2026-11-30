"use client";

import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { TextField } from "../../_components/shared/text-field";

/** The reply, prepared and editable, with the microphone every text field has. Posted as `body` by the form around it. */
export function ReplyBox({ draft, label, micT, locale }: { draft: string; label: string; micT: Dictionary["chat"]; locale: Locale }) {
  return <TextField name="body" defaultValue={draft} multiline rows={10} aria-label={label} micT={micT} locale={locale} />;
}
