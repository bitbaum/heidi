import { useEffect, useState } from "react";

/**
 * Two facts about the dock's launcher that only a browser knows: whether it is
 * lying on a control of the page under it, and how tall it really is.
 */

/** What a finger is aiming at. The launcher must never lie on top of one. */
const CONTROLS = 'a[href], button, input, select, textarea, summary, label, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]';

/**
 * Is the launcher lying on a control the page put there.
 *
 * WHAT WAS REPORTED. The pill floats bottom-right on every page, and whatever
 * the page has at that spot when it comes to rest is underneath it: «Start»
 * on `/practice` at 390px, the password field on the sign-in page, the
 * warm-up's «Try it» on a tablet. Each of those is the one thing the person
 * came to press, and the pill took the tap.
 *
 * Padding the page cannot fix that. Padding only helps at the very end of a
 * page; these controls are mid-page and simply happen to stop there. So the
 * launcher looks at what is under its own resting place and, while that is a
 * control, slides out of the way. It comes back as soon as the control has
 * scrolled past.
 *
 * It measures the RESTING box rather than its own current box, because once
 * it has slid away its current box is below the screen and would always read
 * as clear. `elementsFromPoint` rather than a list of known buttons: this has
 * to hold for pages that do not exist yet.
 */
export function useCoversControl(launcher: React.RefObject<HTMLElement | null>, enabled: boolean): boolean {
  const [covers, setCovers] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = launcher.current;
      if (!el || !el.offsetWidth) return;
      const style = getComputedStyle(el);
      const right = window.innerWidth - (parseFloat(style.right) || 0);
      const bottom = window.innerHeight - (parseFloat(style.bottom) || 0);
      const left = right - el.offsetWidth;
      const top = bottom - el.offsetHeight;
      let hit = false;
      // A 9 × 5 grid that includes the pill's own edges (inset a pixel): a
      // control that only clips a corner or a rim still counts.
      const COLS = 9;
      const ROWS = 5;
      for (let ix = 0; ix < COLS && !hit; ix++) {
        for (let iy = 0; iy < ROWS && !hit; iy++) {
          const x = left + 1 + (ix * (right - left - 2)) / (COLS - 1);
          const y = top + 1 + (iy * (bottom - top - 2)) / (ROWS - 1);
          const under = document.elementsFromPoint(x, y).find((node) => !el.contains(node) && !node.closest("[data-dock]"));
          hit = Boolean(under?.closest(CONTROLS));
        }
      }
      setCovers(hit);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    schedule();
    // Late layout (fonts, images, a list that loads) moves what is underneath.
    const settle = window.setTimeout(schedule, 600);
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.clearTimeout(settle);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [launcher, enabled]);

  return enabled && covers;
}

/**
 * The launcher's real height, published as `--dock-height` on `<html>`.
 *
 * The room every page reserves for it (`--dock-room` in globals.css) was a
 * fixed 3rem. The pill is 3rem only while both labels fit on one line: a
 * longer label, a larger default font or a zoomed phone makes it taller, and
 * a fixed reservation would then be short. Measured, the room is the bar's
 * height whatever its words. (QA, 12 Nov: the bar over /pass at 390px.)
 */
export function usePublishHeight(el: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const root = document.documentElement;
    const publish = () => {
      if (node.offsetHeight) root.style.setProperty("--dock-height", `${node.offsetHeight}px`);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(node);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--dock-height");
    };
  }, [el]);
}
