import type { Situation } from "../pack.ts";
import { WIKT, at } from "./fr-ch-lines.ts";

const A1 = at("A1");
const A2 = at("A2");
const B1 = at("B1");

/**
 * The first weeks in Romandie: registering at the commune, the apartment
 * viewing, the health insurer on the phone, a repair, a family doctor. All but
 * the commune and the viewing run line by line with the High German course
 * (`de-ch-relocation.ts`).
 *
 * WHAT THE LINES MAY SAY ABOUT INSTITUTIONS. Only what a source opened on
 * 2026-12-16 shows to exist, and no number: «s'annoncer» at the «contrôle
 * des habitants» with a «pièce d'identité» and the «bail à loyer», and an
 * arrival fee, are on the City of Lausanne's own pages (lausanne.ch,
 * prestations du contrôle des habitants); the extract from the debt
 * collection register in a rental application, the deductible and the
 * premium are what the Zurich course's same scenes say. No deadline, fee or
 * coverage rule is stated as a fact; the counter clerk, the agent and the
 * insurer are nobody in particular, and their office in another commune may
 * ask for other papers.
 */
export const FR_CH_RELOCATION_SCENES: readonly Situation[] = [
  {
    id: "municipality",
    words: {
      en: { title: "At the commune", scene: "Everybody who moves to Romandie registers at the commune in the first weeks: an appointment, passport, lease, address, a form and a signature." },
      de: { title: "Auf der Gemeinde (commune)", scene: "Wer in die Romandie zieht, meldet sich in den ersten Wochen bei der commune an: Termin, Pass, Mietvertrag, Adresse, ein Formular und eine Unterschrift." },
      gsw: { title: "Uf de Gmeind (commune)", scene: "Wer i d Romandie zieht, meldet sich i de erschte Wuche bi de commune aa: Termin, Pass, Mietvertrag, Adrässe, es Formular und e Unterschrift." },
      fr: { title: "À la commune", scene: "Quand tu t’installes en Suisse romande, tu t’annonces à la commune dans les premières semaines : rendez-vous, passeport, bail, adresse, un formulaire et une signature." },
      it: { title: "Al comune (commune)", scene: "Chi si trasferisce in Romandia si annuncia al comune nelle prime settimane: appuntamento, passaporto, contratto d’affitto, indirizzo, un modulo e una firma." },
      rm: { title: "Tar la vischnanca (commune)", scene: "Tgi che sa transferescha en la Romandia s’annunzia en las emprimas emnas tar la vischnanca: termin, pass, contract da locaziun, adressa, in formular ed ina suttascripziun." },
      ru: { title: "В коммуне (commune)", scene: "Кто переезжает в Романдию, в первые недели регистрируется в коммуне: запись, паспорт, договор аренды, адрес, анкета и подпись." },
    },
    reasons: ["moving"],
    phrases: [
      A1.hear("Bonjour, vous avez rendez-vous ?", "Hello, do you have an appointment?"),
      A2.say("Oui, à dix heures. Je viens m'annoncer, je suis arrivée le mois passé.", "Yes, at ten. I've come to register; I arrived last month.", { source: WIKT }),
      A1.hear("Très bien. Vous avez votre passeport ou une pièce d'identité ?", "Very good. Do you have your passport or an identity document?"),
      A1.say("Voici mon passeport.", "Here's my passport."),
      A2.hear("Et votre bail à loyer, s'il vous plaît.", "And your tenancy agreement, please."),
      A2.say("Je n'ai qu'une copie. Ça suffit ?", "I only have a copy. Is that enough?"),
      A1.hear("Oui, une copie suffit.", "Yes, a copy is enough."),
      A2.hear("Vous travaillez ? Vous avez votre contrat de travail ?", "Are you working? Do you have your employment contract?"),
      A2.say("Oui, j'ai commencé le premier novembre. Voici le contrat.", "Yes, I started on the first of November. Here's the contract."),
      A2.hear("Merci. Remplissez ce formulaire et signez en bas, ici.", "Thank you. Fill in this form and sign at the bottom, here."),
      A2.say("Pardon, qu'est-ce que je mets ici, sous « état civil » ?", "Sorry, what do I put here, under «marital status»?"),
      A2.hear("Célibataire, marié, divorcé… Vous êtes mariée ?", "Single, married, divorced… Are you married?"),
      A1.say("Non, célibataire.", "No, single."),
      A2.hear("Pour la suite, on vous écrira à votre nouvelle adresse.", "For the next steps, we'll write to you at your new address."),
      A2.hear("Il y a une taxe d'arrivée. Vous payez par carte ou en espèces ?", "There's an arrival fee. Are you paying by card or in cash?"),
      A1.say("Par carte, s'il vous plaît.", "By card, please."),
      A1.hear("Voilà votre attestation. Bienvenue dans la commune !", "Here's your certificate. Welcome to the municipality!"),
    ],
  },
  {
    id: "apartment-viewing",
    reasons: ["moving"],
    phrases: [
      A1.hear("Bonjour, vous venez pour le trois pièces ?", "Hello, have you come for the three-room flat?"),
      A1.say("Oui, bonjour. J'ai vu l'annonce sur internet.", "Yes, hello. I saw the advert online."),
      A2.hear("Entrez. Alors ici, le salon, et la cuisine a un lave-vaisselle.", "Come in. So here's the living room, and the kitchen has a dishwasher."),
      A1.say("C'est lumineux ! Il y a un balcon ?", "It's bright! Is there a balcony?"),
      A1.hear("Oui, côté sud. Et ici, la chambre et la salle de bains.", "Yes, facing south. And here are the bedroom and the bathroom."),
      A2.say("Le loyer, c'est combien, charges comprises ?", "How much is the rent, including service charges?"),
      A2.hear("Mille six cent nonante francs, plus cent septante francs de charges.", "One thousand six hundred and ninety francs, plus one hundred and seventy francs in charges."),
      A2.say("Et l'appartement est libre à partir de quand ?", "And from when is the flat available?"),
      A1.hear("Dès le premier février.", "From the first of February."),
      A2.hear("Il y a aussi une cave, et la chambre à lessive est au sous-sol.", "There's also a cellar, and the laundry room is in the basement.", { source: WIKT }),
      A2.hear("Si l'appartement vous intéresse, remplissez le formulaire d'inscription.", "If you're interested in the flat, fill in the application form."),
      A2.hear("Il faut joindre un extrait du registre des poursuites et une copie de votre permis.", "You need to attach an extract from the debt collection register and a copy of your permit."),
      A2.say("Je peux vous envoyer tout ça par e-mail ?", "Can I send you all that by email?"),
      A2.hear("Oui, envoyez le dossier complet à la gérance.", "Yes, send the complete file to the property management."),
      A1.say("Merci. Je vous envoie le dossier ce soir.", "Thank you. I'll send you the file this evening."),
      A2.hear("Parfait. Il y a beaucoup de candidats, alors ne tardez pas.", "Perfect. There are a lot of applicants, so don't wait too long."),
    ],
  },
  {
    id: "health-insurance",
    reasons: ["moving"],
    phrases: [
      A2.hear("Bonjour, service clientèle, que puis-je faire pour vous ?", "Hello, customer service, what can I do for you?"),
      A2.say("Bonjour, je viens d'arriver en Suisse et je cherche une assurance maladie.", "Hello, I've just arrived in Switzerland and I'm looking for health insurance."),
      A2.hear("Très bien. Depuis quand habitez-vous en Suisse ?", "Very good. Since when have you lived in Switzerland?"),
      A1.say("Depuis le premier novembre.", "Since the first of November."),
      A2.hear("Quelle franchise voulez-vous ?", "Which deductible would you like?"),
      A2.say("Je ne sais pas. Quelle est la différence ?", "I don't know. What's the difference?"),
      A2.hear("Avec une franchise plus haute, la prime est moins chère, mais vous payez plus de frais vous-même.", "With a higher deductible the premium is cheaper, but you pay more of the costs yourself."),
      A2.say("Pardon, vous pouvez répéter ? Je n'ai pas compris le mot « prime ».", "Sorry, could you say that again? I didn't understand the word «prime».", { skill: "clarify" }),
      A2.hear("La prime, c'est le montant que vous payez chaque mois pour l'assurance.", "The premium is the amount you pay every month for the insurance."),
      A2.say("Et le dentiste, c'est compris ?", "And the dentist, is that included?"),
      A2.hear("En général, pour le dentiste, il faut une assurance complémentaire.", "Usually, for the dentist you need a supplementary insurance."),
      A2.say("Vous pouvez m'envoyer une offre par e-mail ?", "Can you send me a quote by email?"),
      A1.hear("Bien sûr. Quelle est votre adresse e-mail ?", "Of course. What's your email address?"),
      A2.say("C'est ana point silva, arobase, exemple point ch.", "It's ana dot silva, at, exemple dot ch."),
      A2.hear("Je répète : ana point silva, arobase, exemple point ch. C'est juste ?", "Let me repeat: ana dot silva, at, exemple dot ch. Is that right?"),
      A1.say("Oui, c'est juste.", "Yes, that's right."),
      A2.hear("Vous recevrez l'offre aujourd'hui encore.", "You'll receive the quote later today."),
      A1.say("Merci beaucoup, bonne journée.", "Thank you very much, have a nice day."),
    ],
  },
  {
    id: "apartment-handover",
    reasons: ["moving"],
    phrases: [
      A2.hear("Bonjour ! On commence l'état des lieux par la cuisine ?", "Hello! Shall we start the inspection report with the kitchen?"),
      A1.say("Oui, d'accord.", "Yes, all right."),
      A2.hear("Le four et le frigo fonctionnent. Vous voyez des dégâts ?", "The oven and the fridge work. Can you see any damage?"),
      A2.say("Oui, il y a une tache sur le plan de travail, ici.", "Yes, there's a stain on the worktop, here."),
      A2.hear("Je la note dans le procès-verbal.", "I'll note it in the report."),
      A2.hear("Dans la salle de bains, il y a une petite fissure au lavabo.", "In the bathroom there's a small crack in the washbasin."),
      A2.say("Elle est déjà là ? Vous pouvez la noter aussi, s'il vous plaît ?", "Is it already there? Could you note it too, please?"),
      A2.hear("Bien sûr. Comme ça, c'est clair pour plus tard.", "Of course. That way it's clear for later."),
      A2.hear("Voici les clés : deux pour l'appartement, une pour la boîte aux lettres et une pour la cave.", "Here are the keys: two for the flat, one for the letterbox and one for the cellar."),
      A2.say("Et la clé de la chambre à lessive ?", "And the key to the laundry room?", { source: WIKT }),
      A1.hear("C'est la même que pour la cave.", "It's the same as for the cellar."),
      A2.hear("Vous pouvez relire le procès-verbal et signer ici.", "You can read the report through and sign here."),
      A2.say("Je peux prendre une photo du procès-verbal ?", "Can I take a photo of the report?"),
      A2.hear("Bien sûr, et je vous envoie une copie par e-mail.", "Of course, and I'll send you a copy by email."),
      A2.hear("N'oubliez pas de vous annoncer à la commune.", "Don't forget to register at the commune.", { source: WIKT }),
      A1.say("Merci, j'ai déjà pris rendez-vous.", "Thanks, I've already made an appointment."),
    ],
  },
  {
    id: "repair",
    reasons: ["moving"],
    beats: [11],
    phrases: [
      A1.hear("Conciergerie, bonjour.", "Caretaker's office, hello."),
      A2.say("Bonjour, c'est Silva, au troisième étage. Chez nous, le robinet goutte.", "Hello, this is Silva from the third floor. Our tap is dripping."),
      A1.hear("À la cuisine ou à la salle de bains ?", "In the kitchen or in the bathroom?"),
      A2.say("À la cuisine. Et dans la chambre, le radiateur est froid.", "In the kitchen. And in the bedroom the radiator is cold."),
      A1.hear("Depuis quand ?", "Since when?"),
      A1.say("Depuis hier soir.", "Since yesterday evening."),
      A2.hear("Mettez un seau sous le robinet, s'il vous plaît.", "Please put a bucket under the tap."),
      A2.hear("Je passe demain entre huit et dix heures.", "I'll come by tomorrow between eight and ten."),
      A2.say("Je travaille à cette heure-là. C'est possible l'après-midi ?", "I'm working then. Would the afternoon be possible too?"),
      A2.hear("Malheureusement non. Il y a quelqu'un d'autre à la maison ?", "I'm afraid not. Is anybody else at home?"),
      B1.say("Non, mais je peux laisser la clé chez la voisine.", "No, but I can leave the key with the neighbour."),
      A2.hear("Le robinet ne goutte plus.", "The tap isn't dripping any more."),
      B1.hear("Mais pour le radiateur, il me manque encore une pièce.", "But I'm still missing a part for the radiator."),
      A2.say("Ça prend combien de temps ?", "How long will that take?"),
      B1.hear("Environ une semaine. En attendant, je vous prête un petit chauffage.", "About a week. I'll lend you a small heater in the meantime."),
      A2.say("Est-ce que je dois payer quelque chose ?", "Do I have to pay anything?"),
      B1.hear("Non, c'est la gérance qui s'en occupe.", "No, the property management takes care of that."),
      A1.say("Merci beaucoup pour votre aide.", "Thank you very much for your help."),
    ],
  },
  {
    id: "new-doctor",
    reasons: ["moving"],
    beats: [8],
    phrases: [
      A1.hear("Cabinet du Lac, bonjour.", "Lakeside practice, hello."),
      A2.say("Bonjour, je viens d'arriver et je cherche un médecin de famille.", "Hello, I'm new here and I'm looking for a family doctor."),
      B1.hear("En ce moment, nous ne prenons malheureusement plus personne.", "I'm afraid we aren't taking anybody new at the moment."),
      A2.say("Vous connaissez un autre cabinet ?", "Do you know another practice?"),
      B1.hear("Essayez à la rue de la Gare. Une médecin vient d'y commencer.", "Try on Station Street. A doctor has just started there."),
      A2.say("Vous pouvez me donner le numéro ?", "Could you give me the number?"),
      A2.hear("Vous le trouverez sur notre site.", "You'll find it on our website."),
      A1.say("Merci beaucoup. Au revoir.", "Thank you very much. Goodbye."),
      A1.hear("Cabinet de la rue de la Gare, bonjour.", "Station Street practice, hello."),
      B1.say("Bonjour. Vous prenez encore de nouveaux patients ?", "Hello. Are you still taking new patients?"),
      A2.hear("Oui. Vous avez besoin d'un rendez-vous rapidement ?", "Yes. Do you need an appointment soon?"),
      A2.say("Non, ce n'est pas pressé. Je voudrais juste m'inscrire.", "No, there's no hurry. I'd just like to register."),
      A2.hear("Alors je vous envoie d'abord un questionnaire.", "Then I'll send you a questionnaire first."),
      B1.hear("Apportez une liste de vos médicaments, s'il vous plaît.", "Please bring a list of your medicines."),
      B1.hear("Le premier entretien dure un peu plus longtemps que d'habitude.", "The first talk takes a little longer than usual."),
      A2.say("D'accord. Vous avez de la place quand ?", "All right. When do you have time?"),
      B1.hear("Seulement dans trois semaines. Appelez si vous ne vous sentez pas bien avant.", "Not for three weeks. Call if you feel unwell before then."),
      A1.say("Ça me va. Merci beaucoup.", "That suits me. Thank you very much."),
    ],
  },
];
