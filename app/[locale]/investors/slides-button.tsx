"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const NEXT = ["ArrowRight", "ArrowDown", "PageDown", " "];
const BACK = ["ArrowLeft", "ArrowUp", "PageUp"];
const never = () => () => {};

/**
 * «Show as slides»: the same page, full screen, one part at a time, moved with
 * the arrow keys and left with Escape. The look is `[data-deck]:fullscreen` in
 * globals.css. Not drawn where a browser cannot do it (a phone).
 */
export function SlidesButton() {
  const button = useRef<HTMLButtonElement>(null);
  // Not on the server, and it never changes afterwards.
  const can = useSyncExternalStore(never, () => document.fullscreenEnabled === true, () => false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const deck = document.fullscreenElement;
      const step = NEXT.includes(event.key) ? 1 : BACK.includes(event.key) ? -1 : 0;
      if (!deck?.matches("[data-deck]") || !step) return;
      event.preventDefault();
      const slides = [...deck.querySelectorAll("[data-slide]")];
      const tops = slides.map((slide) => Math.abs(slide.getBoundingClientRect().top));
      const at = tops.indexOf(Math.min(...tops));
      slides[Math.min(Math.max(at + step, 0), slides.length - 1)]?.scrollIntoView();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  if (!can) return null;
  return (
    <button
      ref={button}
      type="button"
      onClick={() => void button.current?.closest("[data-deck]")?.requestFullscreen()}
      className="inline-flex min-h-12 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
    >
      Show as slides
    </button>
  );
}
