import { timingSafeEqual } from "node:crypto";

/**
 * Whether an Authorization header carries `Bearer <secret>`, compared in
 * constant time. An unset or blank secret matches nothing, so a route guarded
 * by a variable nobody set is closed, never open.
 */
export function bearerMatches(header: string | null | undefined, secret: string | undefined): boolean {
  const expected = (secret ?? "").trim();
  if (!expected) return false;
  const given = Buffer.from(header ?? "");
  const wanted = Buffer.from(`Bearer ${expected}`);
  // timingSafeEqual needs equal lengths; comparing against itself keeps the
  // time the same whether or not the length was right.
  if (given.length !== wanted.length) {
    timingSafeEqual(wanted, wanted);
    return false;
  }
  return timingSafeEqual(given, wanted);
}
