import type { Metadata } from "next";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { pageMetadata } from "@/lib/config/seo";
import { SITE_URL } from "@/lib/config/site";
import { PageNotFound } from "./_components/shell/page-not-found";

/**
 * A 404 has no address worth sharing and must not be indexed, but it is still
 * pasted into chats, so it carries the share image, absolutely: without a
 * `metadataBase` of its own the image was emitted against localhost.
 *
 * The title is «404», which reads the same in every language: this file is
 * handed no params, and a fixed title here would be German on `/en/typo`.
 */
export const metadata: Metadata = {
  ...pageMetadata(DEFAULT_LOCALE, null, { title: "404" }),
  metadataBase: new URL(SITE_URL),
};

/**
 * A not-found inside the locale segment. It cannot read the locale param, so
 * the words come from the layout, which can (`PageNotFound`). It used to call
 * the default dictionary here, and `/en/typo` answered in German.
 */
export default function NotFound() {
  return <PageNotFound />;
}
