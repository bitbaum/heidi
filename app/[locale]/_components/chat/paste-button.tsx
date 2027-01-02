"use client";

import { useSyncExternalStore } from "react";
import type { AttachExtra } from "@bitbaum/chatkit/react";
import { PasteIcon } from "./icons";

const noop = () => () => {};

/** False on the server and during hydration, so markup matches; true after, where the clipboard can be read at all. */
function useCanPaste(): boolean {
  return useSyncExternalStore(
    noop,
    () => typeof navigator !== "undefined" && typeof navigator.clipboard?.readText === "function",
    () => false,
  );
}

/** What was just copied, or "": refused or empty leaves the box as it is, and the ordinary long-press still works. */
async function readClipboard(): Promise<string> {
  try {
    return (await navigator.clipboard.readText()).trim();
  } catch {
    return "";
  }
}

/**
 * Paste, as a row in the sheet the plus opens: nothing in the box is a control
 * the person did not ask for (the owner, 2027-01-02: the box took half the
 * screen). What is already written stays; the pasted line goes under it.
 */
export function usePasteRow(label: string, value: string, onPaste: (text: string) => void): readonly AttachExtra[] {
  if (!useCanPaste()) return [];
  return [
    {
      id: "paste",
      label,
      icon: <PasteIcon />,
      onPick: () =>
        void readClipboard().then((text) => {
          if (text) onPaste(value.trim() ? `${value.trimEnd()}\n${text}` : text);
        }),
    },
  ];
}

/**
 * Paste what was just copied — one tap, in the box. Only in a box that has no
 * plus (a group, a table): everywhere else it is a row there (`usePasteRow`).
 *
 * Nearly every first message in Heidi is a line somebody else wrote: a
 * WhatsApp from the neighbour, a sentence off a poster. The person has just
 * copied it in another app and came here to ask what it means. Long-pressing
 * into a textarea and finding the little "Paste" bubble is three steps on a
 * phone; this is one, and it sits among the composer's other tools.
 *
 * It only reads the clipboard because a person pressed it (the browser asks
 * for permission on that gesture, and says no on its own where it does not
 * allow reading) and it only fills an EMPTY box, so it can never overwrite
 * something being written. It does not send — the learner reads the line
 * first. Where the clipboard cannot be read at all the button is not drawn,
 * rather than shown and dead.
 */
export function PasteButton({
  label,
  value,
  onPaste,
}: {
  label: string;
  /** The box's text; the button is only offered while it is empty. */
  value: string;
  onPaste: (text: string) => void;
}) {
  const canPaste = useCanPaste();
  if (!canPaste || value.trim()) return null;

  return (
    <button
      type="button"
      className="ck-icon-btn"
      aria-label={label}
      title={label}
      onClick={async () => {
        const text = await readClipboard();
        if (text) onPaste(text);
      }}
    >
      <PasteIcon />
    </button>
  );
}
