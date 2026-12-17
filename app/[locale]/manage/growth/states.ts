import type { FieldId } from "@/lib/kits/crm/columns";
import type { QuickFact } from "@/lib/domain/growth/quick-add";
import type { ReplyMark, ReplyOutcome } from "@/lib/domain/growth/replies";

/**
 * What the growth screens' forms hold between a server action and the next
 * render, with each form's first state. Here and not in the action files:
 * a "use server" file may export only its actions.
 */

export type ImportState = {
  error: string | null;
  file: string;
  header: string[];
  columns: (FieldId | null)[];
  /** The rows under the header, sent back on import so the file is not uploaded twice. */
  rows: string[][];
  sample: string[][];
  plan: { added: number; changed: number; same: number; skipped: number } | null;
  segment: string;
  kind: string;
  source: string;
  url: string;
  imported: { added: number; changed: number } | null;
};

export const EMPTY: ImportState = { error: null, file: "", header: [], columns: [], rows: [], sample: [], plan: null, segment: "", kind: "", source: "", url: "", imported: null };

export type QuickState =
  | { status: "idle" }
  | { status: "added"; name: string; existed: boolean; facts: QuickFact[]; href: string }
  | { status: "rows"; rows: string[][]; added: number; changed: number }
  | { status: "imported"; added: number }
  | { status: "error"; why: "empty" | "no-name" | "page" | "rows-no-name" | "failed" | "denied" };

export const IDLE: QuickState = { status: "idle" };

export type ReplyState =
  | { status: "idle" }
  | {
      status: "read";
      /** Who it may be from, the likeliest first. */
      candidates: { id: string; organisation: string }[];
      /** Whether the text named exactly one of them. */
      sure: boolean;
      outcome: ReplyOutcome | null;
      quote?: string;
      mark: ReplyMark;
      until?: string;
      person?: string;
      to?: string;
      subject: string;
      draft: string | null;
    }
  | { status: "saved"; organisation: string; mark: ReplyMark }
  | { status: "error"; why: "empty" | "nobody" | "failed" | "denied" };

export const REPLY_IDLE: ReplyState = { status: "idle" };

// ---------------------------------------------------------------- the organisation workbench (`org/[key]`)

export type WebsiteState =
  | { status: "idle" }
  | { status: "found"; website: string; page: string; quote: string }
  | { status: "error"; why: "no-search" | "not-found" | "busy" | "failed" | "denied" };

export type FoundPersonView = { name: string; role: string; email?: string; phone?: string; quote: string; page: string };

export type PeopleState =
  | { status: "idle" }
  | { status: "found"; people: FoundPersonView[]; emails: string[] }
  | { status: "error"; why: "no-website" | "unreachable" | "busy" | "failed" | "denied" };

export type ScriptView = { opening: string; askFor: string; questions: string[]; objections: { they: string; you: string }[]; close: string; voicemail: string };

export type ScriptState = { status: "idle" } | { status: "done"; script: ScriptView; plain: boolean } | { status: "error"; why: "failed" | "denied" };

export type MailState =
  | { status: "idle" }
  | { status: "draft"; to: string; subject: string; body: string; template: boolean; failed?: boolean }
  | { status: "sent"; to: string }
  | { status: "error"; why: "failed" | "denied" };

export type CallState = { status: "idle" } | { status: "logged"; at: string } | { status: "error"; why: "outcome" | "failed" | "denied" };

export type TypeState =
  | { status: "idle" }
  | { status: "draft"; name: string; about: string; audience: string; roles: string; pain: string; promise: string; offer: string; avoid: string }
  | { status: "saved"; id: string; name: string }
  | { status: "error"; why: "name" | "failed" | "denied" | "exists"; name?: string; about?: string };

export const ORG_IDLE = { status: "idle" } as const;
