import { randomUUID } from "node:crypto";
import type { Run } from "../../db/run.ts";

/**
 * THE CONVERSATION OF A PILOT, in one place both sides see. The lead asks or
 * says «we want to go on» on their team's page; the owner answers from the
 * back office, and the answer is a mail and stays on the page. Before, both
 * went by mail to an inbox the back office knew nothing of.
 *
 * The automatic mails are kept here too, by name, so the back office can say
 * what a customer was already told.
 */
export type NoteSide = "lead" | "owner" | "auto";
export type NoteKind = "question" | "go-on" | "reply" | "done" | "mail";
export type Note = { id: string; orgId: string; at: string; side: NoteSide; kind: NoteKind; body: string };

export const MAX_NOTE = 2000;
export const GO_ON_MONTHS = [3, 6, 12] as const;

const noteOf = (r: Record<string, unknown>): Note => ({ id: String(r.id), orgId: String(r.org_id), at: new Date(String(r.at)).toISOString(), side: r.side as NoteSide, kind: r.kind as NoteKind, body: String(r.body) });

export async function addNote(run: Run, note: Omit<Note, "id" | "at"> & { /** The form's own: sent twice, it is one note. */ id?: string }, now = new Date()): Promise<Note> {
  const [row] = await run(`insert into org_messages (id, org_id, at, side, kind, body) values ($1, $2, $3, $4, $5, $6) on conflict (id) do update set id = excluded.id returning *`, [note.id ?? randomUUID(), note.orgId, now.toISOString(), note.side, note.kind, note.body.slice(0, MAX_NOTE)]);
  return noteOf(row!);
}

/** Everything said, oldest first. */
export async function notesOf(run: Run, orgId: string): Promise<Note[]> {
  return (await run(`select * from org_messages where org_id = $1 order by at, id`, [orgId])).map(noteOf);
}

/** What the lead sees as the conversation: what people wrote, not the automatic mails. */
export const spoken = (notes: readonly Note[]): Note[] => notes.filter((n) => n.kind === "question" || n.kind === "go-on" || n.kind === "reply");

/** What the lead wrote that nobody has answered or marked as done. The newest of it, and since when it waits. */
export function waiting(notes: readonly Note[]): { note: Note; since: string } | null {
  let first: Note | null = null;
  let last: Note | null = null;
  for (const n of notes) {
    if (n.side === "owner") first = last = null;
    else if (n.side === "lead") {
      first ??= n;
      last = n;
    }
  }
  return first && last ? { note: last, since: first.at } : null;
}

/** Every pilot's notes at once, for the back office. */
export async function allNotes(run: Run): Promise<Map<string, Note[]>> {
  const out = new Map<string, Note[]>();
  for (const row of await run(`select * from org_messages order by at, id`, [])) {
    const note = noteOf(row);
    out.set(note.orgId, [...(out.get(note.orgId) ?? []), note]);
  }
  return out;
}

export type GoOn = { people: number; months: number; note: string };

/** The «go on» form; null when a number is missing or out of range. */
export function readGoOn(form: { people: unknown; months: unknown; note: unknown }): GoOn | null {
  const [people, months] = [Number(form.people), Number(form.months)];
  if (!Number.isInteger(people) || people < 1 || people > 500) return null;
  if (!(GO_ON_MONTHS as readonly number[]).includes(months)) return null;
  return { people, months, note: typeof form.note === "string" ? form.note.trim().slice(0, 1000) : "" };
}
