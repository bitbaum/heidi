import { SITE_URL } from "@/lib/config/site";
import { run } from "@/lib/db/run";
import { allReviews, MIN_READERS } from "@/lib/domain/review/lines";
import { SCENES } from "@/lib/situations/display";
import { DISPLAY } from "@/lib/variety/display";
import { fill } from "@/lib/i18n/fill";
import { CopyText } from "./copy-text";

/**
 * Native speakers: where the reading stands, which link brought whom, and a
 * message ready to send for each place readers come from.
 *
 * WHY HERE. Every line of the course waits for people who grew up with the
 * dialect, and the tool for them works (`/situations/review`). What it needs
 * is to be sent, and sending is the owner's: a message that has to be written
 * first is a message that is sent next week. Each one carries its own
 * `?via=` code, so the table above it says which kind of message worked.
 *
 * The messages are the pack's (`VarietyPack.reviewInvitations`): they name
 * the variety and where its speakers are. Every claim in them is one the
 * product keeps: no account to read
 * (a reader is a browser), one tap per line, and a line counts as confirmed
 * only when `MIN_READERS` people accept it (`standingOf`).
 */

export async function Reviewers({ locale }: { locale: string }) {
  const total = SCENES.reduce((sum, scene) => sum + scene.phrases.length, 0);
  const read = await allReviews(run).catch(() => null);
  const by = (standing: string) => read?.lines.filter((line) => line.standing === standing).length ?? 0;
  const link = (via: string) => `${SITE_URL}/${locale === "en" ? "de" : locale}/situations/review?via=${via}`;

  return (
    <div className="mb-8 max-w-measure" data-owner-reviewers>
      <h2 className="kicker">Native speakers</h2>
      {read ? (
        <p className="mt-2 text-sm text-fg-primary">
          {read.readers} readers · {read.lines.length} of {total} lines read at least once · {by("confirmed")} confirmed, {by("rejected")} rejected, {by("disputed")} disputed, {by("thin")} with fewer than {MIN_READERS} readers
        </p>
      ) : (
        <p className="mt-2 text-sm text-fg-muted">The reviews could not be read.</p>
      )}
      {read && Object.keys(read.invitations).length > 0 && (
        <table className="mt-2 w-full text-sm">
          <tbody>
            {Object.entries(read.invitations).map(([via, readers]) => (
              <tr key={via} className="border-b border-border-subtle">
                <td className="py-1.5 pr-4 text-fg-secondary">via {via}</td>
                <td className="py-1.5 text-right font-mono text-fg-primary">{readers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mt-4 text-sm text-fg-secondary">Ready to send. Each link counts its readers under its own name in the table above.</p>
      {DISPLAY.reviewInvitations.map((channel) => (
        <div key={channel.via} className="mt-4">
          <p className="mb-0 text-sm font-medium text-fg-primary">{channel.title}</p>
          <CopyText text={fill(channel.text, { url: link(channel.via), min: String(MIN_READERS) })} />
        </div>
      ))}
    </div>
  );
}
