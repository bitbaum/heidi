import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { shareCard } from "./share-card";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Links shared before each language had its own picture still ask for this address. */
export default function OpengraphImage() {
  return shareCard(DEFAULT_LOCALE);
}
