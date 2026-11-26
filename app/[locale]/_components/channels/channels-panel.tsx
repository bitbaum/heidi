import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { intlDate } from "@/lib/i18n/dates";
import type { Video } from "@/lib/channels/store";

type Row = Video & { isNew: boolean };

/**
 * What is new on the channels a learner follows — grouped by channel.
 *
 * It was four rows, each with a 112px picture. A podcast has ONE picture, so
 * four episodes of it stacked four identical squares; and the line under each
 * title was mono capitals in an order nobody writes («NEU INPUT · 2026 NOV 18
 * · 32:33»). Now the channel is named once, with its picture small beside the
 * name, and each episode is a line of text: the title, then the date and the
 * length as people write them in this language («18. Nov. · 32 Min.»). «Neu»
 * is a quiet word in front, not a red label.
 *
 * Renders nothing until they follow a channel that has published.
 */
export function ChannelsPanel({ t, s, locale, videos }: { t: Dictionary["channels"]; s: Dictionary["shell"]; locale: Locale; videos: Row[] }) {
  if (videos.length === 0) return null;
  // Day and month, no year: these are the newest episodes, and with a year
  // the Swiss German locale falls back to «2026 Nov 18».
  const day = intlDate(locale, { day: "numeric", month: "short" });
  // Newest first, as they arrive; a channel sits where its newest episode is.
  const groups = new Map<string, Row[]>();
  for (const video of videos.slice(0, 8)) groups.set(video.channelId, [...(groups.get(video.channelId) ?? []), video]);

  return (
    <section aria-labelledby="channels-heading" id="channels" className="scroll-mt-anchor">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="channels-heading" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
          {t.dashboard.title}
        </h2>
        <Link href={href(locale, "channels")} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          {t.dashboard.all} →
        </Link>
      </div>
      <div className="mt-2 flex flex-col gap-5">
        {[...groups.values()].map((rows) => (
          <div key={rows[0].channelId} className="min-w-0">
            <h3 className="flex items-center gap-2.5 text-sm font-medium text-fg-secondary">
              {/* The platform's own picture, once per channel. A plain <img>:
                  a remote host Next's loader is not configured for. */}
              {rows[0].channelImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={rows[0].channelImageUrl} alt="" width={28} height={28} loading="lazy" className="h-7 w-7 shrink-0 rounded-control bg-surface-sunk object-cover" />
              ) : (
                <span aria-hidden="true" className="h-7 w-7 shrink-0 rounded-control bg-surface-sunk" />
              )}
              <span className="min-w-0 wrap-anywhere">{rows[0].channelName}</span>
            </h3>
            <ul className="mt-1 divide-y divide-border-subtle border-y border-border-subtle">
              {rows.slice(0, 3).map((video) => (
                <li key={video.id}>
                  <Link href={href(locale, `channels/${video.id}`)} className="group flex min-h-14 items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block wrap-anywhere text-base font-medium leading-snug text-fg-primary group-hover:underline">{video.title}</span>
                      <span className="block text-sm text-fg-muted">
                        {video.isNew && <span className="font-medium text-fg-secondary">{t.newBadge} · </span>}
                        {day.format(new Date(video.publishedAt))}
                        {video.durationSeconds ? <> · {fill(s.minutes, { n: String(Math.max(1, Math.round(video.durationSeconds / 60))) })}</> : null}
                      </span>
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-fg-muted">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
