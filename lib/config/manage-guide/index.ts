import type { Guide } from "@bitbaum/sitekit/guide";
import type { AdminLang } from "../../i18n/admin-lang.ts";
import { GUIDES as DE } from "./de.ts";
import { GUIDES as EN } from "./en.ts";
import { GUIDES as RU } from "./ru.ts";
import { GUIDE_ID } from "./id.ts";

/**
 * THE WALKTHROUGH OF THE BACK OFFICE, for somebody who has never run anything:
 * a film over the real screens (`@bitbaum/sitekit/guide`, the package every
 * product's walkthrough comes from; never write one here). Ours are only the
 * words, one file per language, and the names on the screens (`data-guide`).
 *
 * One file per language, each exporting `GUIDES`, because the recording tool
 * reads such a file with plain Node. Changed a sentence? The recordings in
 * `public/guide/<lang>` say the old one until the «Audio» workflow has run on
 * the branch; `guide.test.ts` fails until then.
 */
export const MANAGE_GUIDES: Readonly<Record<AdminLang, Guide>> = { de: DE[GUIDE_ID]!, en: EN[GUIDE_ID]!, ru: RU[GUIDE_ID]! };

/** Where the recordings of a language are served from. */
export const guideVoice = (lang: AdminLang): string => `/guide/${lang}`;
