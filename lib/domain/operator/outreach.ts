import type { Run } from "../../db/run.ts";
import { problemsOf } from "@bitbaum/adminkit/growth";
import { record } from "../growth/store.ts";
import { heidiProspects } from "./growth.ts";

/**
 * Sending one outreach mail from the back office, wherever the button is
 * (`/manage/growth`, an organisation's page). One person, one message: the
 * prospect must be one Heidi works on, the draft must pass the same checks
 * as every template, the outreach limit must allow it, and the mail is plain
 * text with no image or pixel. Only then are the address and the touch
 * written to the log.
 */

const EMAIL = /^[^\s@<>]{1,64}@[^\s@<>]{1,190}\.[a-z]{2,24}$/i;

export async function isProspect(run: Run, id: string): Promise<boolean> {
  return (await heidiProspects(run)).some((p) => p.id === id);
}

/**
 * The HTML part: the same words, and the link shown as the page it opens. The
 * whole address with its campaign took three lines of a short mail.
 */
export function mailHtml(body: string): string {
  const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const inner = body
    .split(/(https?:\/\/\S+)/)
    .map((part) => {
      if (!/^https?:\/\//.test(part)) return escape(part);
      const url = part.replace(/[.,;:!?)]+$/, "");
      return `<a href="${escape(url)}">${escape(url.replace(/^https?:\/\//, "").replace(/\?.*$/, ""))}</a>${escape(part.slice(url.length))}`;
    })
    .join("");
  return `<div style="white-space:pre-wrap;font:16px/1.5 system-ui,sans-serif">${inner}</div>`;
}

export type SendInput = { id: string; step: number; to: string; subject: string; body: string };

export async function sendOutreach(run: Run, input: SendInput, actorId: string): Promise<boolean> {
  const to = input.to.trim();
  const subject = input.subject.trim().slice(0, 200);
  const body = input.body.trim().slice(0, 6000);
  if (!EMAIL.test(to) || !Number.isInteger(input.step) || !(await isProspect(run, input.id))) return false;
  if (problemsOf({ subject, body }).length > 0) return false;
  const { allow, outreach } = await import("../limits.ts");
  const { isMailConfigured, sendMail } = await import("@bitbaum/mail-kit");
  if (!isMailConfigured() || !(await allow(outreach, null, "growth-send", actorId)).allowed) return false;
  const { CONTACT_EMAIL } = await import("../../config/site.ts");
  const { mailEnv } = await import("../../auth/mail.ts");
  const { sender } = await import("../../auth/sender.ts");
  await sender.resolve();
  // Plain text, and the HTML part is the same text: no image, no pixel.
  const result = await sendMail(
    { to, subject, text: body, html: mailHtml(body), replyTo: CONTACT_EMAIL },
    { env: mailEnv(process.env), idempotencyKey: `growth:${input.id}:${input.step}` },
  );
  if (!result.sent) return false;
  const at = new Date().toISOString();
  await record(run, { subject: `prospect:${input.id}`, kind: "address", at, data: { email: to } }, actorId);
  await record(run, { subject: `prospect:${input.id}`, kind: "sent", at, data: { step: input.step, via: "here", subject, body } }, actorId);
  return true;
}
