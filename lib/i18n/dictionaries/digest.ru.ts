import { ASSISTANT_NAME as A } from "../../config/site.ts";
import type { DigestWords } from "./digest.ts";
import { plural } from "../plural-ru.ts";

/** The weekly mail to admins in Russian. */
export const ru: DigestWords = {
  subject: `${A} на этой неделе`,
  heading: `${A} на этой неделе`,
  preheader: (n: number) => (n === 0 ? "Сейчас тебя ничего не ждёт. Здесь цифры за последние семь дней." : `Для тебя ${plural(n, "подготовлено", "подготовлены", "подготовлено")} ${n} ${plural(n, "дело", "дела", "дел")}.`),
  more: (n: number) => `и ещё ${n}`,
  button: `Управление ${A}`,
  reason: `Ты получаешь это письмо раз в неделю, в понедельник утром, потому что у тебя есть доступ к управлению ${A}.`,
  unsubscribe: "Больше не присылать это письмо",
  page: {
    title: "Не присылать письмо раз в неделю",
    body: "Одно нажатие, и еженедельное письмо больше не приходит. В твоём доступе ничего не меняется.",
    button: "Больше не присылать",
    doneTitle: "Готово",
    doneBody: "Еженедельное письмо больше не придёт.",
  },
};
