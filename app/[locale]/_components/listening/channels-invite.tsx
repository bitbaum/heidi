import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

import { RowLink, RowList } from "../shared/rows";

/** The door from the register to your own channels: one row that opens, like every other. */
export function ChannelsInvite({ t, locale }: { t: Dictionary["channels"]["invite"]; locale: Locale }) {
  return (
    <RowList className="mt-10 max-w-measure">
      <RowLink href={href(locale, "channels")} title={t.title} body={t.body} meta={t.cta} />
    </RowList>
  );
}
