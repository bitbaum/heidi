/**
 * WHO MAY CALL EACH API ROUTE: one line per every `route.ts` under `app/api/`, decided by
 * a person and checked against the code by `route-access.test.ts`.
 *
 * Why it exists: every route checked its caller (audit of 2026-12-16), but
 * each through its own helper (`requireActor`, `caller()`, `auth()`,
 * `ready()`, `who()`, a room secret, a bearer), so nothing would notice the
 * day one did not. Now a new route fails the suite until it is listed here,
 * and the listing has to be true:
 *
 *   owner         404 for anybody but the owner (`callerIsOwner`/`ownerActor`)
 *   secret        a machine caller with a bearer (cron, metrics, review export)
 *   signature     a payment provider's signed webhook
 *   auth-handler  better-auth's own handler (accountkit)
 *   session       reads who is signed in and scopes to them; may also serve
 *                 strangers (the chat's coach does)
 *   open          anybody, no account: if it writes or spends, it is
 *                 rate-limited, or `OPEN_UNLIMITED` says why not
 */
export type Access = "owner" | "secret" | "signature" | "auth-handler" | "session" | "open";

export const ROUTE_ACCESS: Record<string, Access> = {
  "account/language": "session",
  "admin/metrics": "secret",
  "auth/[...all]": "auth-handler",
  "certificates": "session",
  "channels/[id]": "session",
  "channels": "session",
  "channels/seen": "session",
  "chat/feedback": "session",
  "chat/review-export": "secret",
  "chat": "open",
  "check/[domain]/listening": "session",
  "check/[domain]": "session",
  "check": "open",
  "coach": "session",
  "made/run": "open",
  "made/scene": "session",
  "paths/draft": "session",
  "conversations/[id]/messages": "session",
  "conversations/[id]": "session",
  "conversations/import": "session",
  "conversations": "session",
  // An admin's preview pass (`lib/course/preview-pass.ts`): POST checks the role from the session; DELETE only clears the cookie.
  "course/preview": "session",
  "cron/channels": "secret",
  "cron/reading": "secret",
  "cron/reminders": "secret",
  "csp-report": "open",
  "example": "open",
  // A funnel step: a count with no identity, any visitor, rate-limited per address (`limits.funnel`).
  "funnel": "open",
  "groups/[id]/invite": "session",
  "groups/[id]/leave": "session",
  "groups/[id]/messages": "session",
  "groups/[id]/report": "session",
  "groups/[id]/share": "session",
  "groups/[id]/team": "session",
  "groups/join": "session",
  "groups": "session",
  "health": "open",
  "invite": "session",
  "languages/confirm": "open",
  "languages/interest": "open",
  "mail/preferences": "session",
  "mail/unsubscribe": "open",
  "mastery/[key]": "open",
  // Signed-in daily study-surface ping (`activity_days`): guests ignored (204), rate-limited (`limits.funnel`).
  "metrics/activity": "open",
  // Browser crash reports (`error_events`, PII-scrubbed): always 204, rate-limited (`limits.cspReport`).
  "metrics/client-error": "open",
  "metrics/v1": "secret",
  "model/check": "open",
  "model/free": "open",
  "model/own-spend": "open",
  "model/served-by": "open",
  "organisations/request": "open",
  "owner/bench": "owner",
  "owner/check": "session",
  "owner/numbers": "owner",
  "owner/pass-codes": "owner",
  "owner/pay-settings": "owner",
  "owner/recordings": "owner",
  "owner/requests": "owner",
  "owner/reviews": "owner",
  "owner/stammtisch/reports": "owner",
  "owner/stammtisch/rules": "owner",
  "owner/stammtisch/try": "owner",
  "owner/stripe-setup": "owner",
  "pay/checkout/[id]": "session",
  "pay/checkout": "session",
  "pay/gift": "session",
  "pay/orangecat": "session",
  // Prices already on /plans, read by OrangeCat.
  "pay/orangecat/plans": "open",
  "pay/orangecat/receipt": "signature",
  "pay/portal": "session",
  "pay/redeem": "session",
  "pay/state": "open",
  "pay/subscribe": "session",
  "pay/webhook": "signature",
  "pay/webhook/stripe": "signature",
  "plans/notify": "open",
  "play/challenges/[id]": "open",
  "play/challenges": "open",
  "play/report": "session",
  "play/rooms/[code]/answer": "open",
  "play/rooms/[code]/host": "open",
  "play/rooms/[code]/join": "open",
  "play/rooms/[code]": "open",
  "play/rooms": "open",
  "progress": "session",
  "push/public-key": "session",
  "push/subscribe": "session",
  "reading/articles": "open",
  "reading/write": "open",
  "review/content": "open",
  "review/interface": "open",
  "review/recording/[id]": "open",
  "review/recording": "open",
  "review": "open",
  "review/voices": "open",
  // A public phrase page from a chat answer: anybody, rate-limited per address (`sharePublish`), behind HEIDI_SHARE_PAGES.
  "share": "open",
  "speak": "open",
  "speaking/rounds/[id]": "session",
  "speaking/rounds": "session",
  "speaking/take": "open",
  "speaking/topics/[id]/interest": "session",
  "speaking/topics": "session",
  "speaking/transcribe": "open",
  "stammtisch/adult": "session",
  "stammtisch/assist": "session",
  "stammtisch/exchange/calls/[id]": "session",
  "stammtisch/exchange/calls": "session",
  "stammtisch/exchange/conversations/[id]": "session",
  "stammtisch/exchange/conversations/[id]/voice/[seq]": "session",
  "stammtisch/exchange/conversations/[id]/voice": "session",
  "stammtisch/exchange/conversations": "session",
  "stammtisch/exchange/profile": "session",
  "stammtisch/exchange/report": "session",
  "stammtisch/exchange": "session",
  "stammtisch/exchange/tutors/review": "session",
  "stammtisch/exchange/tutors": "session",
  "stammtisch/exchange/tutors/tables/[id]": "session",
  "stammtisch/exchange/tutors/tables": "session",
  "stammtisch/me": "session",
  "stammtisch": "session",
  "stammtisch/suggest": "session",
  "stammtisch/tables/[id]/filters": "session",
  "stammtisch/tables/[id]/report": "session",
  "stammtisch/tables/[id]": "session",
  "stammtisch/tables/[id]/say": "session",
  "stammtisch/tables": "session",
  "transcribe": "open",
  "usage": "open",
  "videos/[id]/questions": "session",
  "videos/[id]/transcript": "session",
};

/**
 * Open routes that write and are NOT rate-limited, each with the reason that
 * makes a flood harmless. Anything else open that writes must call `allow()`.
 */
export const OPEN_UNLIMITED: Record<string, string> = {
  "mail/unsubscribe": "acts only with the signed token from the mail's own link, and only turns mail off",
  "play/rooms/[code]/answer": "needs the player's secret; one answer per player per question is the primary key, and a class shares one address",
  "play/rooms/[code]/host": "needs the host's secret for that room; it moves the room's own questions on and nothing else",
};
