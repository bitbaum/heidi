import type { Situation } from "../pack.ts";
import { WIKT, at } from "./fr-ch-lines.ts";

const A1 = at("A1");
const A2 = at("A2");

/**
 * The first weeks in Romandie: registering at the commune, the apartment
 * viewing, the health insurer on the phone.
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
];
