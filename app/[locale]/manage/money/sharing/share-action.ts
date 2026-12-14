"use server";

export type ShareState = { key: string | null; error: boolean };

/** Makes a read-only key (`domain/owner/shares.ts`). Admins only. The key is returned once, never stored. */
export async function shareAction(_previous: ShareState, form: FormData): Promise<ShareState> {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (!who || who.role !== "admin") return { key: null, error: true };
  try {
    const { run } = await import("@/lib/db/run");
    const { makeShare } = await import("@/lib/domain/owner/shares");
    const { revalidatePath } = await import("next/cache");
    const days = String(form.get("days") ?? "");
    const made = await makeShare(run, { label: String(form.get("label") ?? ""), lens: String(form.get("lens") ?? ""), days: days === "never" ? null : Number(days) }, who.actorId);
    if (!made) return { key: null, error: true };
    revalidatePath(`/${String(form.get("locale") ?? "")}/manage/money/sharing`);
    return { key: made.key, error: false };
  } catch {
    return { key: null, error: true };
  }
}
