"use client";

import { useEffect, useState } from "react";
import { Sheet } from "@bitbaum/chatkit/react";

/**
 * A sheet that takes over the page until it is closed: the sitting's choices,
 * the model connection.
 *
 * Both used to be a plain `<div>` with the dialog role and the modal attribute. That attribute
 * tells a screen reader the rest of the page is out of reach, and nothing
 * made that true: Tab walked out of the sheet into the page behind it, where
 * a sighted keyboard user could not see where they were.
 *
 * This is chatkit's `Sheet`, a native `<dialog>` opened with `showModal()`.
 * The browser keeps focus inside it, makes the page behind inert, and closes
 * it on Escape; the package draws the head, the title and the close button
 * (44px, labelled). Nothing here re-implements any of that.
 *
 * WHAT THIS ADDS is one thing the browser only does when a dialog is closed,
 * not when it is unmounted: giving focus back. Both callers mount the sheet
 * while it is open and unmount it to close, so whatever had focus when it
 * opened (the button that opened it) gets focus again when it goes.
 */
export function ModalSheet({
  title,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  /** The close button's accessible name, in the reader's language. */
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  // Read while rendering, not in an effect: the sheet's own effect (which
  // opens the dialog and moves focus into it) runs before this component's,
  // so by then the opener is no longer the active element. A sheet is mounted
  // by a press, so this never runs on the server.
  const [opener] = useState<Element | null>(() => (typeof document === "undefined" ? null : document.activeElement));
  useEffect(
    () => () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    },
    [opener],
  );

  // A sheet nobody pressed for (the course question) opens with focus on its
  // close button, and the browser draws the keyboard ring there: on a phone a
  // heavy white square. Without an opener the ring waits for a key.
  const uninvited = opener === null || opener === document.body;
  useEffect(() => {
    if (!uninvited) return;
    const close = document.activeElement;
    if (!(close instanceof HTMLElement) || !close.closest("dialog")) return;
    close.setAttribute("data-quiet-focus", "");
    const wake = () => close.removeAttribute("data-quiet-focus");
    window.addEventListener("keydown", wake, { once: true });
    return () => window.removeEventListener("keydown", wake);
  }, [uninvited]);

  return (
    <Sheet open onClose={onClose} title={title} closeLabel={closeLabel}>
      {children}
    </Sheet>
  );
}
