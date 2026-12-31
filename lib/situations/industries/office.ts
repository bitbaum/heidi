import type { Industry } from "./industry.ts";

export const OFFICE: Industry = {
  id: "office",
  lead: {
    de: "Das Bewerbungsgespräch, ein Zwischenstand, deine Zahlen, ein Widerspruch in der Sitzung und eine Verhandlung.",
    gsw: "S Bewärbigsgspröch, en Zwüschestand, dini Zahle, en Widerspruch i de Sitzig und e Verhandlig.",
    en: "The job interview, an update, your figures, disagreeing in a meeting and a negotiation.",
    fr: "L’entretien d’embauche, un point de situation, tes chiffres, un désaccord en séance et une négociation.",
    it: "Il colloquio di lavoro, un aggiornamento, le tue cifre, un disaccordo in riunione e una trattativa.",
    rm: "Il discurs da preschentaziun, in rapport intermediar, tias cifras, in auter parairi en la sesida ed ina tractativa.",
    ru: "Собеседование, отчёт о ходе дел, твои цифры, возражение на совещании и переговоры.",
  },
  moments: [],
  lessons: ["interview-phone", "interview-office", "salary-offer", "status-update", "present-results", "disagree-meeting", "negotiation"],
  checkpoint: {
    de: "Du bist seit drei Monaten im Büro. Dein Projekt ist eine Woche im Rückstand, und ein Kollege will in der Sitzung deshalb das Budget kürzen. Zeig, wo du stehst, widersprich mit einem Grund und handelt aus, was bleibt.",
    en: "You have been at the office for three months. Your project is a week behind, and in the meeting a colleague wants to cut its budget because of that. Show where things stand, disagree with a reason and negotiate what stays.",
    fr: "Tu travailles au bureau depuis trois mois. Ton projet a une semaine de retard, et en séance un collègue veut donc réduire son budget. Montre où tu en es, explique pourquoi tu vois les choses autrement et négociez ce qui reste.",
    it: "Lavori in ufficio da tre mesi. Il tuo progetto ha una settimana di ritardo, e in riunione un collega vuole per questo tagliare il budget. Mostra a che punto sei, di’ perché la vedi diversamente e trattate su che cosa resta.",
    rm: "Ti lavuras dapi trais mais en il biro. Tes project è in’emna en retard, ed en la sesida vul in collega perquai reducir il budget. Mussa quant lunsch che ti es, cuntradi cun in motiv e tractai tge che resta.",
    ru: "Ты работаешь в офисе уже три месяца. Твой проект отстаёт на неделю, и на совещании коллега хочет из-за этого урезать бюджет. Покажи, что уже сделано, возрази с обоснованием и договоритесь, что останется.",
  },
};
