"use server";

import { revalidatePath } from "next/cache";
import type { TypeState } from "../states";

/**
 * Customer types in the back office (`crm_segments`). `typeAction`:
 * `do=draft` asks a free model for a new type's words from a name and two
 * sentences (`writer.ts`, `draftProfile`: no figures, no claims) and saves
 * nothing; `do=save` stores what the owner checked. `saveTypeAction`
 * changes an existing type's words. Admins only.
 */

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(/\n+/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

async function admin() {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  return who && who.role === "admin" ? who : null;
}

function wordsFrom(form: FormData) {
  const text = (n: string) => String(form.get(n) ?? "").trim();
  return { audience: text("audience"), roles: lines(form.get("roles")), pain: text("pain"), promise: text("promise"), offer: text("offer"), avoid: lines(form.get("avoid")), proof: text("proof") };
}

export async function typeAction(_prev: TypeState, form: FormData): Promise<TypeState> {
  if (!(await admin())) return { status: "error", why: "denied" };
  const name = String(form.get("name") ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const about = String(form.get("about") ?? "").trim().slice(0, 800);
  if (!name) return { status: "error", why: "name", name, about };
  try {
    const { run } = await import("@/lib/db/run");
    const { heidiProfiles } = await import("@/lib/domain/operator/sales");
    const { segmentId } = await import("@/lib/kits/crm/segments");
    const id = segmentId(name);
    if (!id || (await heidiProfiles(run, "de")).some((p) => p.id === id || p.name.toLowerCase() === name.toLowerCase())) return { status: "error", why: "exists", name, about };
    if (form.get("do") === "save") {
      const { saveProfile } = await import("@/lib/domain/growth/segments");
      const saved = await saveProfile(run, { id, name, ...wordsFrom(form) });
      if (!saved) return { status: "error", why: "failed", name, about };
      revalidatePath(`/${String(form.get("locale") ?? "de").slice(0, 5)}/manage/growth/market`);
      return { status: "saved", id: saved, name };
    }
    const { draftProfile } = await import("@/lib/domain/growth/writer");
    const { freeAsk } = await import("@/lib/domain/growth/ai");
    const { PRODUCT_LINE } = await import("@/lib/config/segments");
    const { VOICE_DE } = await import("@/lib/config/sales-voice");
    const draft = await draftProfile(name, about, PRODUCT_LINE, VOICE_DE, freeAsk("growth-new-type", 900));
    if (!draft.ok) return { status: "error", why: "failed", name, about };
    const d = draft.value;
    return { status: "draft", name, about, audience: d.audience, roles: d.roles.join("\n"), pain: d.pain, promise: d.promise, offer: d.offer, avoid: d.avoid.join("\n") };
  } catch {
    return { status: "error", why: "failed", name, about };
  }
}

export async function saveTypeAction(form: FormData): Promise<void> {
  if (!(await admin())) return;
  const { run } = await import("@/lib/db/run");
  const { heidiProfiles } = await import("@/lib/domain/operator/sales");
  const { saveProfile } = await import("@/lib/domain/growth/segments");
  const id = String(form.get("id") ?? "");
  const current = (await heidiProfiles(run, "de")).find((p) => p.id === id);
  if (!current) return;
  await saveProfile(run, { id, name: current.name, ...wordsFrom(form) });
  revalidatePath(`/${String(form.get("locale") ?? "de").slice(0, 5)}/manage/growth/market`);
}
