/**
 * Whether a cron call carries the app's own `CRON_SECRET` as a bearer token.
 * Without the secret in the environment every call is refused. One rule for
 * every `/api/cron/*` route.
 */
export function authorised(request: Request, secret: string | undefined = process.env.CRON_SECRET): boolean {
  const expected = (secret ?? "").trim();
  if (!expected) return false;
  const given = request.headers.get("authorization") ?? "";
  return given === `Bearer ${expected}`;
}
