import type { Cadence, Round, RoundFormat } from "./types.ts";

/**
 * A round as one viewer sees it, and a round as its host types it in.
 *
 * Both were conditions and object literals inside the list component. As
 * functions they can be tested, and the rule that took a bug to learn (the
 * host does not "leave", an attendee does not "cancel") is stated once.
 */

export type RoundViewer = { signedIn: boolean; actorId: string | null };

/**
 * What this viewer can do with this round.
 *
 *   join    signed in, not attending, and there is a seat
 *   full    signed in, not attending, and there is none: said, not offered
 *   leave   attending, and not the host
 *   cancel  the host. The host does not "leave" their own round: they call it
 *           off, a different act with a different consequence for everybody
 *           holding it in a calendar.
 *
 * `round.mine` is about ATTENDING and is a different question from hosting:
 * the host is an attendee too (the round is opened with them in it), and
 * conflating the two would offer "call it off" to everybody who said they
 * were coming.
 */
export function roundChoices(round: Pick<Round, "mine" | "attending" | "capacity" | "hostId">, viewer: RoundViewer) {
  if (!viewer.signedIn) return { join: false, full: false, leave: false, cancel: false };
  const host = round.hostId === viewer.actorId;
  const seats = round.attending < round.capacity;
  return { join: !round.mine && seats, full: !round.mine && !seats, leave: round.mine && !host, cancel: host };
}

export type RoundForm = {
  title: string;
  topicId: string;
  format: RoundFormat;
  cadence: Cadence;
  durationMinutes: number;
  /** A `datetime-local` value: a wall clock with no zone. */
  when: string;
  meetingUrl: string;
};

/** Whether the form can be sent at all: a title and a time that is one. */
export function roundFormReady(form: Pick<RoundForm, "title" | "when">): boolean {
  return form.title.trim().length > 0 && form.when !== "" && !Number.isNaN(new Date(form.when).getTime());
}

/**
 * The body `/api/speaking/rounds` takes.
 *
 * `when` has no zone. It is read as the HOST's local time, which is what they
 * meant by typing it, and converted to an instant here; `timeZone` is the
 * zone it was typed in, so the round can be shown in its own zone to
 * everybody else. A topic is sent only when one was chosen.
 */
export function newRoundBody(form: RoundForm, timeZone: string) {
  return {
    title: form.title,
    format: form.format,
    cadence: form.cadence,
    durationMinutes: form.durationMinutes,
    startsAt: new Date(form.when).toISOString(),
    timeZone,
    meetingUrl: form.meetingUrl,
    ...(form.topicId ? { topicId: form.topicId } : {}),
  };
}
