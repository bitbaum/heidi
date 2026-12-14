"use client";

/** One recording, one tap. The file is a fixed path in the build; nothing is fetched until the tap. */
export function PlayAudio({ src, label }: { src: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => void new Audio(src).play().catch(() => undefined)}
      aria-label={label}
      title={label}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-strong text-fg-primary hover:bg-surface-raised"
      data-play-audio
    >
      <span aria-hidden="true">▶</span>
    </button>
  );
}
