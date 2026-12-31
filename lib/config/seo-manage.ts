import type { Metadata } from "next";
import { operatorWords } from "../i18n/dictionaries/operator.ts";
import { pageMetadata } from "./seo.ts";

/** The browser tab of every screen of the back office, in the reader's language and never in a search engine. */
export const manageMetadata = (locale: string): Metadata => pageMetadata(locale, null, { title: operatorWords(locale).eyebrow, noindex: true });
