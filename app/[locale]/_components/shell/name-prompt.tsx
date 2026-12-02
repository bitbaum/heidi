"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

/**
 * «What should Heidi call you?» — one optional field, in the account menu of
 * somebody whose account has no name.
 *
 * Email sign-up asks for no name (accountkit's `SignUpForm` sends an empty
 * one), so the avatar showed the first letters of the ADDRESS and nothing in
 * the product said a name could be set. The field is here, where the avatar
 * is, until it is filled; skipping it costs nothing — close the menu. Saving
 * is `updateUser`, the same call the account page makes, then a refresh so the
 * avatar and the greeting redraw with the name.
 */
export function NamePrompt({ t }: { t: { ask: string; save: string } }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const chosen = name.trim();
    if (!chosen) return;
    setBusy(true);
    const { error } = await authClient.updateUser({ name: chosen });
    setBusy(false);
    if (!error) router.refresh();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-2 border-b border-border-subtle px-4 py-3" data-name-prompt>
      <label htmlFor="menu-name" className="text-xs text-fg-muted">
        {t.ask}
      </label>
      <div className="flex gap-2">
        <input
          id="menu-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="given-name"
          maxLength={60}
          className="min-h-11 min-w-0 flex-1 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary"
        />
        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-action px-4 text-sm font-semibold text-on-action disabled:opacity-50"
        >
          {t.save}
        </button>
      </div>
    </form>
  );
}
