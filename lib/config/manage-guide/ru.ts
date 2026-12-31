import type { GuideSet } from "@bitbaum/sitekit/guide";

/** The walkthrough of the back office in Russian. What it is and how it is kept: `index.ts`. */
export const GUIDES: GuideSet = {
  helper: {
    problem: "С чего начать, если раньше ничем таким не приходилось заниматься?",
    steps: [
      {
        path: "/manage",
        spot: "next",
        shots: ["next", "next", "next-open"],
        task: "Увидеть, что делать дальше",
        text: "Здесь стоит твой следующий шаг, всегда только один. Сначала ты выбираешь место, а потом шаги приходят сами. Эта кнопка открывает всё, что нужно.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "step",
        shots: ["step-what", "step-how", "step-how"],
        task: "Сделать один шаг",
        text: "Вот пример шага: что сделать, зачем и сколько минут это займёт. Дальше всё по порядку, простыми словами. Делай его, когда тебе удобно.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "words",
        shots: ["words", "words-means", "words-send"],
        task: "Отправить готовые слова",
        text: "Придумывать ничего не нужно, сообщение уже написано. Если оно на другом языке, можно посмотреть, что в нём сказано. Отправляешь ты, со своего телефона.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "after",
        shots: ["after-note", "after-note", "after-done"],
        task: "Рассказать, как всё прошло",
        text: "Нажми на микрофон и просто скажи, что ответили люди. От этого зависит, что мы сделаем дальше. Потом нажми «Готово», и появится следующий шаг.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "answers",
        shots: ["answers", "answers", "stuck"],
        task: "Знать, что ответить",
        text: "Люди спросят, сколько это стоит и надо ли что-то скачивать. Нажми на вопрос, и увидишь честный ответ. А если что-то непонятно, просто напиши нам.",
      },
    ],
  },
};
