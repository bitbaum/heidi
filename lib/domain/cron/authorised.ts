import { bearerMatches } from "../../http/bearer.ts";

/**
 * Whether a cron call carries the app's own `CRON_SECRET` as a bearer token.
 * Without the secret in the environment every call is refused. One rule for
 * every `/api/cron/*` route. Compared in constant time (`lib/http/bearer.ts`).
 */
export function authorised(request: Request, secret: string | undefined = process.env.CRON_SECRET): boolean {
  return bearerMatches(request.headers.get("authorization"), secret);
}
