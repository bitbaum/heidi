"use client";

import { useEffect } from "react";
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
  useEffect(() => {
    const opener = document.activeElement;
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  return (
    <Sheet open onClose={onClose} title={title} closeLabel={closeLabel}>
      {children}
    </Sheet>
  );
}
