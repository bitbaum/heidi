/** Licence identifiers, SPDX where there is one, with the page each one is. */
export const LICENCES = {
  "CC-BY-SA-4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC-BY-2.5": "https://creativecommons.org/licenses/by/2.5/",
  "CC-BY-4.0": "https://creativecommons.org/licenses/by/4.0/",
} as const;
export type Licence = keyof typeof LICENCES;

/** How a licence is named in an attribution line. */
export const LICENCE_NAMES: Readonly<Record<Licence, string>> = { "CC-BY-SA-4.0": "CC BY-SA 4.0", "CC-BY-2.5": "CC BY 2.5", "CC-BY-4.0": "CC BY 4.0" };

export function isLicence(value: unknown): value is Licence {
  return typeof value === "string" && Object.hasOwn(LICENCES, value);
}
