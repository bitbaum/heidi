import { SITE_URL } from "@/lib/config/site";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { run } from "@/lib/db/run";
import { allReviews, MIN_READERS, type Standing } from "@/lib/domain/review/lines";
import { DOMAINS, SCENES } from "@/lib/situations/display";
import { DISPLAY } from "@/lib/variety/display";
import { fill } from "@/lib/i18n/fill";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { CopyText } from "./copy-text";
import { InviteBuilder, type InviteLanguage } from "./invite-builder";
import { getDictionary } from "@/lib/i18n";
import { LOCALES, LOCALE_NAMES } from "@/lib/i18n/locales";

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
  const words = operatorWords(locale);
  const w = words.quality.readers;
  const total = SCENES.reduce((sum, scene) => sum + scene.phrases.length, 0);
  const read = await allReviews(run, ACTIVE_COURSE.id).catch(() => null);
  const by = (standing: Standing) => read?.lines.filter((line) => line.standing === standing).length ?? 0;
  const standings: [Standing, string][] = [
    ["confirmed", w.standing.confirmed(MIN_READERS)],
    ["disputed", w.standing.disputed],
    ["rejected", w.standing.rejected],
    ["thin", w.standing.thin(MIN_READERS)],
  ];
  // A link's code is shown as the message it belongs to; a reader who came without one is said so.
  const source = (via: string) => DISPLAY.reviewInvitations.find((channel) => channel.via === via)?.title ?? (via === "(direct)" ? w.direct : via);
  const link = (via: string) => `${SITE_URL}/${locale === "en" ? "de" : locale}/situations/review?via=${via}`;

  return (
    <div className="mb-8 max-w-measure" data-owner-reviewers>
      <h2 className="kicker">{w.title}</h2>
      {read ? (
        <>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-primary">{w.progress(read.readers, read.lines.length, total)}</p>
          {read.lines.length > 0 && (
            <table className="mt-2 w-full text-sm" data-owner-standing>
              <tbody>
                {standings.map(([standing, label]) => (
                  <tr key={standing} className="border-b border-border-subtle">
                    <th scope="row" className="py-2 pr-4 text-left font-normal text-fg-secondary">{label}</th>
                    <td className="py-2 text-right align-top font-mono text-fg-primary">{by(standing)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : (
        <p className="mb-0 mt-2 text-sm text-fg-muted">{w.failed}</p>
      )}
      {read && Object.keys(read.invitations).length > 0 && (
        <>
          <h3 className="mb-0 mt-5 text-sm font-medium text-fg-primary">{w.sources}</h3>
          <table className="mt-1 w-full text-sm" data-owner-sources>
            <tbody>
              {Object.entries(read.invitations).map(([via, readers]) => (
                <tr key={via} className="border-b border-border-subtle">
                  <th scope="row" className="wrap-anywhere py-2 pr-4 text-left font-normal text-fg-secondary">{source(via)}</th>
                  <td className="py-2 text-right align-top font-mono text-fg-primary">{readers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <InviteBuilder
        site={SITE_URL}
        languages={inviteLanguages()}
        topics={DOMAINS.map((domain) => domain.id)}
        defaultLocale={locale === "en" ? "de" : locale}
        words={w.invite}
        copyWords={words.copy}
      />
      <h3 className="mb-0 mt-6 text-sm font-medium text-fg-primary">{w.send}</h3>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.sendNote}</p>
      {DISPLAY.reviewInvitations.map((channel) => (
        <div key={channel.via} className="mt-4">
          {/* The pack's own title, in the language the pack wrote it in. */}
          <p className="mb-0 text-sm font-medium text-fg-primary" lang="en">{channel.title}</p>
          <CopyText text={fill(channel.text, { url: link(channel.via), min: String(MIN_READERS) })} words={words.copy} />
        </div>
      ))}
    </div>
  );
}

/** Every interface language, with its own invitation and its own names for the topics. */
function inviteLanguages(): InviteLanguage[] {
  return LOCALES.map((locale) => {
    const dict = getDictionary(locale);
    const names = dict.situations.domains as Readonly<Record<string, { title: string } | undefined>>;
    return {
      locale,
      name: LOCALE_NAMES[locale],
      template: dict.nativeReview.invitation,
      interfaceTemplate: dict.interfaceReview.invitation,
      topicLine: dict.nativeReview.topicLine,
      topicNames: Object.fromEntries(DOMAINS.map((domain) => [domain.id, names[domain.id]?.title ?? domain.id])),
    };
  });
}
