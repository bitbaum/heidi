import { plural as choose } from "./plural.ts";

/**
 * The right Russian word after a number: 1 письмо, 2 письма, 5 писем (and
 * 21 письмо, 11 писем, 2,5 письма). Only the word: the sentence writes the
 * number itself. The rule is `plural.ts`.
 */
export const plural = (n: number, one: string, few: string, many: string): string => choose({ one, few, many, other: few }, n, "ru");
