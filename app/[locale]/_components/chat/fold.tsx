import { FoldMark } from "../shared/fold-mark";

/**
 * A part of an answer that is there to learn from: its name and how many,
 * one line, one tap to open.
 *
 * Under every translated line stood its words, other ways to say it and five
 * buttons, a screen and a half on a phone, and the line itself was scrolled
 * away (the owner, 2027-01-02: «there is very little that is seen»). Under a
 * text somebody RECEIVED the words are the answer, so there it starts open.
 */
export function Fold({ title, count, open, children }: { title: string; count: number; open: boolean; children: React.ReactNode }) {
  return (
    <details className="group mt-2" open={open} data-fc-avoid>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm text-fg-secondary hover:text-fg-primary [&::-webkit-details-marker]:hidden">
        <FoldMark />
        <span>{title}</span>
        <span className="text-fg-muted">{count}</span>
      </summary>
      {children}
    </details>
  );
}
