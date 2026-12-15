/**
 * THE ONE SHARING RULE (PRD T03), written once so that every social surface
 * says the same thing and a test can hold the code to it:
 *
 *   A LINK SHARES THE ACTIVITY, NEVER THE LEARNER. A lesson, a situation, a
 *   challenge or a pair activity is shared by an address that names only what
 *   to do (`shareLink`): no answers, no score, no draft, no progress, nobody's
 *   name. Whoever opens it starts from the beginning.
 *
 *   EVERYTHING A LEARNER MADE STAYS PRIVATE until they choose, separately and
 *   each time, to show it to somebody named:
 *
 *   invitation   seen by whoever holds the link the sender passed on (a group
 *                link, a challenge link). Holding it is the permission; the
 *                organiser can make a new one, which ends the old one.
 *   draft        the text in a box, a pair activity's invitation before it is
 *                sent: on this device only, until the learner presses send.
 *   progress     on this device, and with an account on our server for that
 *                account only. A team's organiser sees a member's standings
 *                only after that member switched «show» on (`teams`), and the
 *                switch takes it back.
 *   recording    a speaking take stays on the device. A voice note is sent to
 *                the one partner of that conversation and nobody else, kept
 *                `VOICE_NOTE_RETENTION_DAYS` (`lib/domain/exchange/voice-note.ts`),
 *                deleted with the conversation, the exchange profile and the
 *                account. A call is never recorded.
 *   transcript   made only when the listener taps for it, shown only to them,
 *                labelled as a machine's interpretation, and never stored.
 *
 * The privacy page says what is stored where (`privacy.ts`); this file says
 * who it is SHOWN to, which is the question a learner actually asks.
 */
export const SHARED_THINGS = ["invitation", "draft", "progress", "recording", "transcript"] as const;
export type SharedThing = (typeof SHARED_THINGS)[number];

export type Audience =
  /** Whoever holds the link. */
  | "link-holders"
  /** This device only. */
  | "device"
  /** The learner's own account, on our server. */
  | "account"
  /** The one other person of a private conversation. */
  | "partner"
  /** Nobody but the learner who asked for it. */
  | "self";

export type SharingRule = {
  /** Who sees it without the learner doing anything more. */
  byDefault: readonly Audience[];
  /** What the learner can choose, each time, to widen it to; empty when nothing. */
  canChoose: readonly Audience[];
  /** How a choice is taken back. */
  undo: string;
};

export const SHARING: Readonly<Record<SharedThing, SharingRule>> = {
  invitation: { byDefault: ["link-holders"], canChoose: [], undo: "a new link ends the old one (groups: rotateInvite)" },
  draft: { byDefault: ["device"], canChoose: ["partner"], undo: "nothing is sent until send" },
  progress: { byDefault: ["device", "account"], canChoose: ["link-holders"], undo: "the team's «show» switch (teams/store.setSharing)" },
  recording: { byDefault: ["device"], canChoose: ["partner"], undo: "nothing is sent until send; a voice note goes after its days, with the conversation, the profile and the account" },
  transcript: { byDefault: ["self"], canChoose: [], undo: "never stored" },
};

/** What can be shared by a link: the activity, by its id, and nothing else. */
export type ShareTarget = { kind: "lesson"; id: string } | { kind: "situation"; id: string } | { kind: "challenge"; id: string } | { kind: "activity"; id: string };

const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * The address of a shared activity, under the locale's root: `situations/<id>`
 * for a lesson or a situation, `play/c/<id>` for a challenge,
 * `stammtisch/exchange?activity=<id>` for a pair activity. Only the id; an id
 * that is not a plain id is refused, so nothing else can ride along.
 */
export function shareLink(locale: string, target: ShareTarget): string | null {
  if (!SAFE_ID.test(target.id)) return null;
  switch (target.kind) {
    case "lesson":
    case "situation":
      return `/${locale}/situations/${target.id}`;
    case "challenge":
      return `/${locale}/play/c/${target.id}`;
    case "activity":
      return `/${locale}/stammtisch/exchange?activity=${target.id}`;
  }
}
