"use client";

import { ShareRow } from "@bitbaum/bip-kit/react";
import type { Dictionary } from "@/lib/i18n";

/**
 * A challenge's link, passed on: the phone's own share sheet where there is
 * one (Web Share), «Copy link» everywhere, and the messengers people send a
 * challenge through. The fleet's row (`bip-kit`), not a second copy of it;
 * the networks one posts to in public are left out, a challenge is sent to
 * somebody.
 */
export function ShareLink({ url, title, t }: { url: string; title: string; t: Dictionary["play"] }) {
  return (
    <div className="min-w-0 max-w-md">
      {/* In a field, not a paragraph: a link is one word too long for a phone, and a field scrolls instead of breaking it. */}
      <input
        readOnly
        value={url}
        aria-label={t.linkLabel}
        onFocus={(event) => event.currentTarget.select()}
        className="mb-3 min-h-11 w-full min-w-0 rounded-control border border-border-subtle bg-surface-raised px-3 font-mono text-caption text-fg-secondary"
      />
      <ShareRow
        url={url}
        title={title}
        text={title}
        exclude={["x", "linkedin", "bluesky", "hackernews"]}
        labels={{ landmark: t.shareLandmark, share: t.share, copy: t.copy, copied: t.copied, copyManually: t.copy }}
      />
    </div>
  );
}
