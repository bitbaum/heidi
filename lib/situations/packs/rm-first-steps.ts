import type { SituationPack } from "../pack.ts";

/**
 * Romansh (Rumantsch Grischun) — «Bainvegni», the first steps: greeting
 * somebody, the shop, asking the way and the bus, the doctor's desk, and
 * registering at the municipal office. A SCAFFOLD for the `rm` course
 * (`lib/variety/packs/rm.ts`), status `building`.
 *
 * HOW A LINE GOT IN. Only if every word and every verb form in it was opened
 * in a source on 2026-12-16, and the source is named on the line
 * (`citations`): the Pledari Grond entry for each word or set phrase (many
 * lines ARE a Pledari Grond phrase entry, «quant custa quai?», «jau hai mal
 * il chau»), the dictionary's printed paradigm for each verb form («vus
 * essas», «jau vuless», imperative «prendai!»), and for the pattern that
 * joins them a paragraph of the Fribourg grammar (`caduff-2006`): the
 * polite «Vus» (§166), negation «na … betg» (§284), «a las» (§154). One line
 * is the grammar's own example sentence (§280). A script checked every word
 * of every line against the dictionary's entries before this file was
 * written; lines that needed a word or a construction nobody could open
 * were left out: the platform a train leaves from, paying by card (no
 * entry for it), a ticket «to» a place (the preposition was not found),
 * «here is my passport», and «anything else?» as the bare «anc insatge?»
 * (the full question with «Vulais Vus» is built from attested parts).
 *
 * WHAT THE CITATIONS DO NOT COVER: that a speaker would say it this way in
 * this moment. The words are sourced; the arrangement is ours and a
 * Romansh speaker has to read it (`nativeReviewed: false`, every line
 * `reviewed: false`).
 *
 * The apostrophe is written ' as the Pledari Grond writes it, also in the
 * grammar's sentence (printed there with ’).
 */
export const RM_FIRST_STEPS: SituationPack = {
  id: "first-steps",
  variety: "rm",
  provenance: { nativeReviewed: false },
  situations: [
    {
      id: "rm-greetings",
      reasons: ["everyday", "moving", "family"],
      phrases: [
        { target: "Allegra!", bridge: "Hello!", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Grüezi!» → «Allegra!», entry 52f6154be4b0972e80921644" }], reviewed: false },
        { target: "Bun di!", bridge: "Good morning!", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Guten Tag!» → «Bun di!», entry 52f6153de4b0972e8090e6de; «Guten Morgen!», entry 52f6153ee4b0972e809118e2" }], reviewed: false },
        { target: "Co vai?", bridge: "How are you?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Wie geht es?» → «Co vai?», entry 52f6155ae4b0972e80933170" }], reviewed: false },
        { target: "I va bain, grazia.", bridge: "I'm fine, thank you.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«es geht gut» → «i va bain», entry 52f61542e4b0972e8091606a; «Danke!» → «Grazia!», entry 5c3b2d2fe4b009c3eb665906" }], reviewed: false },
        { target: "Co avais Vus num?", bridge: "What is your name?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«wie heissen Sie?» → «co avais Vus num?», entry 52f61545e4b0972e80919f21" }], reviewed: false },
        { target: "Jau hai num Sara.", bridge: "My name is Sara.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«heissen» → «avair num», entry 52f61564e4b0972e8093df9e; avair, present «jau hai», entry 52f6155ae4b0972e809323ec" }, { source: "wikipedia-rumantsch-grischun", locator: "word list: «Jau hai num …» = «Ich heisse …»" }], reviewed: false },
        { target: "Danunder essas Vus?", bridge: "Where are you from?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«woher» → «danunder», entry 52f61545e4b0972e8091b40c; «kommen aus» → «esser da», entry 52f6153ee4b0972e8091079c; esser, present «vus essas», entry 52f6155ce4b0972e80934ef2" }, { source: "caduff-2006", locator: "§166 polite Vus (2nd person plural, capitalised); §40 «Danunder vegn ella?»" }], reviewed: false },
        { target: "Jau sun da Berna.", bridge: "I'm from Bern.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«kommen aus» → «esser da», entry 52f6153ee4b0972e8091079c; «Bern» → «Berna», entry 52f61554e4b0972e8092bfb7; esser, present «jau sun», entry 52f6155ce4b0972e80934ef2" }], reviewed: false },
        { target: "Discurris Vus rumantsch?", bridge: "Do you speak Romansh?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Romanisch sprechen» → «discurrer rumantsch», entry 52f6153ee4b0972e80911c3f; discurrer, present «vus discurris», entry 52f61558e4b0972e809305fe" }, { source: "caduff-2006", locator: "§166 polite Vus; §12 questions with the verb first" }], reviewed: false },
        { target: "Jau discur in pau rumantsch.", bridge: "I speak a little Romansh.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Romanisch sprechen» → «discurrer rumantsch», entry 52f6153ee4b0972e80911c3f; discurrer, present «jau discur», entry 52f61558e4b0972e809305fe; «ein bisschen» → «in pau», entry 52f61552e4b0972e80929f83" }], reviewed: false },
        { target: "Bainvegni a Cuira!", bridge: "Welcome to Chur!", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«willkommen in Chur!» → «bainvegni a Cuira!», entry 52f6155ae4b0972e80933144" }], reviewed: false },
        { target: "A revair!", bridge: "Goodbye!", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Auf Wiedersehen!» → «A revair!», entry 577dfb90e4b064969b216065" }], reviewed: false },
      ],
    },
    {
      id: "rm-shop",
      reasons: ["everyday", "moving"],
      phrases: [
        { target: "Bun di!", bridge: "Good morning!", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Guten Tag!» → «Bun di!», entry 52f6153de4b0972e8090e6de" }], reviewed: false },
        { target: "Jau vuless in paun, per plaschair.", bridge: "I'd like a loaf of bread, please.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "vulair, conditional «jau vuless», entry 52f61545e4b0972e8091abd3; «Brot» → «paun» (m.), entry 52f61556e4b0972e8092e710; «bitte!» → «per plaschair», entry 52f61556e4b0972e8092eee1" }, { source: "caduff-2006", locator: "§153 indefinite article «in» before a masculine noun" }], reviewed: false },
        { target: "Vulais Vus anc insatge?", bridge: "Would you like anything else?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "vulair, present «vus vulais», entry 52f61545e4b0972e8091abd3; «noch» → «anc», entry 52f61545e4b0972e80919a4f; «etwas» → «insatge», entry 52f61554e4b0972e8092b753" }, { source: "caduff-2006", locator: "§166 polite Vus; §12 questions with the verb first" }], reviewed: false },
        { target: "Gea, trais mails ed in chaschiel.", bridge: "Yes, three apples and a cheese.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«ja» → «gea», entry 52f6153de4b0972e8090dcbf; «drei» → «trais», entry 52f6154be4b0972e8092152f; «Apfel» → «mail», plural «mails», entry 52f6155ee4b0972e80938f3d; «und» → «ed» (before a vowel), entry 52f61550e4b0972e80925ec7; «Käse» → «chaschiel» (m.), entry 52f61560e4b0972e8093a636" }, { source: "caduff-2006", locator: "§153 plural without article; «in» before a masculine noun" }], reviewed: false },
        { target: "Quant custa quai?", bridge: "How much is that?", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«wie viel kostet das?» → «quant custa quai?», entry 52f61560e4b0972e80939533" }], reviewed: false },
        { target: "Quai custa ventg francs.", bridge: "That's twenty francs.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Das Buch kostet 22 Franken …» → «Il cudesch custa 22 francs …», entry 5f81bb4261a91400f08e2723; «dies» → «quai», entry 52f6154ee4b0972e80923369; «zwanzig» → «ventg», entry 52f61554e4b0972e8092c0ac" }], reviewed: false },
        { target: "Jau vuless pajar en contant.", bridge: "I'd like to pay cash.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«in bar bezahlen» → «pajar en contant», entry 52f6153de4b0972e8090e333; vulair, conditional «jau vuless», entry 52f61545e4b0972e8091abd3" }], reviewed: false },
        { target: "Grazia fitg!", bridge: "Thank you very much!", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«danke sehr!» → «grazia fitg!», entry 52f61549e4b0972e8091fc73" }], reviewed: false },
        { target: "A revair!", bridge: "Goodbye!", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Auf Wiedersehen!» → «A revair!», entry 577dfb90e4b064969b216065" }], reviewed: false },
      ],
    },
    {
      id: "rm-way",
      reasons: ["everyday", "moving"],
      phrases: [
        { target: "Perstgisai, nua è la staziun?", bridge: "Excuse me, where is the station?", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«entschuldigen Sie!» → «perstgisai!», entry 52f61554e4b0972e8092bec0; esser, present «el/ella è», entry 52f6155ce4b0972e80934ef2; «Bahnhof» → «staziun» (f.), entry 52f61564e4b0972e8093df5b" }, { source: "caduff-2006", locator: "§40 «Nua abitescha Annina?» (nua, where, opening a question)" }], reviewed: false },
        { target: "Vus prendais l'emprima strada a sanestra e lura la segunda a dretga.", bridge: "Take the first street on the left and then the second on the right.", direction: "hear", source: "caduff-2006", citations: [{ source: "caduff-2006", locator: "§280, p. 112: the sentence as printed (apostrophe written ' here)" }], reviewed: false },
        { target: "Pudais Vus discurrer plaun, per plaschair?", bridge: "Could you speak slowly, please?", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "pudair, present «vus pudais», entry 52f6154ee4b0972e80924381; «sprechen» → «discurrer», entry 52f61558e4b0972e809305fe; «langsam» → «plaun» (adj./adv.), entry 52f61545e4b0972e8091acdc; «bitte!» → «per plaschair», entry 52f61556e4b0972e8092eee1" }, { source: "caduff-2006", locator: "§166 polite Vus; §12 questions with the verb first" }], reviewed: false },
        { target: "La staziun è a dretga.", bridge: "The station is on the right.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Bahnhof» → «staziun», entry 52f61564e4b0972e8093df5b; esser «el/ella è», entry 52f6155ce4b0972e80934ef2; «rechts» → «a dretga», entry 52f6155ae4b0972e80933ac2" }], reviewed: false },
        { target: "Grazia fitg!", bridge: "Thank you very much!", direction: "say", acceptedAnswers: ["Jau engraziel fitg!"], source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«danke sehr!» → «grazia fitg!», entry 52f61549e4b0972e8091fc73" }], reviewed: false },
        { target: "Cura parta il proxim bus?", bridge: "When does the next bus leave?", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«wann fährt der Zug?» → «cura parta il tren?», entry 52f6155ae4b0972e809336be; «in nächster Zeit» → «il proxim temp», entry 52f61542e4b0972e80915381; «Bus» → «bus» (m.), entry 52f61545e4b0972e8091b608" }], reviewed: false },
        { target: "Il bus parta a las otg.", bridge: "The bus leaves at eight.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "partir, present «el/ella parta», entry 52f6154ee4b0972e80923e92; «acht» → «otg», entry 52f6155ee4b0972e80936923" }, { source: "caduff-2006", locator: "§154 «a las sis» (a + las, written apart)" }], reviewed: false },
        { target: "Jau vuless in bigliet, per plaschair.", bridge: "I'd like a ticket, please.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "vulair, conditional «jau vuless», entry 52f61545e4b0972e8091abd3; «Billett» → «bigliet» (m.), entry 52f61558e4b0972e8093098c; «bitte!» → «per plaschair», entry 52f61556e4b0972e8092eee1" }], reviewed: false },
        { target: "Quai custa diesch francs.", bridge: "That's ten francs.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Il cudesch custa 22 francs …», entry 5f81bb4261a91400f08e2723; «zehn» → «diesch», entry 52f6155ce4b0972e80935452" }], reviewed: false },
      ],
    },
    {
      id: "rm-doctor",
      reasons: ["everyday", "moving", "family"],
      phrases: [
        { target: "Bun di, jau hai in termin.", bridge: "Good morning, I have an appointment.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Guten Tag!» → «Bun di!», entry 52f6153de4b0972e8090e6de; avair «jau hai», entry 52f6155ae4b0972e809323ec; «Termin» → «termin» (m.), entry 52f6154be4b0972e80921868" }], reviewed: false },
        { target: "Co avais Vus num?", bridge: "What is your name?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«wie heissen Sie?» → «co avais Vus num?», entry 52f61545e4b0972e80919f21" }], reviewed: false },
        { target: "Jau hai num Sara.", bridge: "My name is Sara.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«heissen» → «avair num», entry 52f61564e4b0972e8093df9e; avair «jau hai», entry 52f6155ae4b0972e809323ec" }], reviewed: false },
        { target: "Prendai plaz, per plaschair.", bridge: "Please take a seat.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Platz nehmen» → «prender plaz», entry 52f61552e4b0972e80929a2d; prender, imperative plural «prendai!», entry 52f6153ee4b0972e80910225; «bitte!» → «per plaschair», entry 52f61556e4b0972e8092eee1" }, { source: "caduff-2006", locator: "§166: the polite imperative is the 2nd person plural imperative" }], reviewed: false },
        { target: "Tge avais?", bridge: "What's the matter?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«was fehlt Ihnen?» → «tge avais?», entry 52f61542e4b0972e80915483" }], reviewed: false },
        { target: "Jau hai mal il chau.", bridge: "I have a headache.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«der Kopf tut mir weh» → «jau hai mal il chau», entry 52f6154ee4b0972e809234a0" }], reviewed: false },
        { target: "Jau hai fevra.", bridge: "I have a fever.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«fiebrig sein» → «avair fevra», entry 52f61543e4b0972e80917347; avair «jau hai», entry 52f6155ae4b0972e809323ec" }], reviewed: false },
        { target: "Il medi vegn dalunga.", bridge: "The doctor is coming right away.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Arzt» → «medi» (m.), entry 52f61556e4b0972e8092f23b; vegnir, present «el/ella vegn», entry 52f61545e4b0972e8091b82e; «sofort» → «dalunga», entry 52f61540e4b0972e80913077" }], reviewed: false },
        { target: "Jau na chapesch betg.", bridge: "I don't understand.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "chapir, present «jau chapesch», entry 52f6156ce4b0972e80940d15" }, { source: "caduff-2006", locator: "§285 negation with «na … betg»" }], reviewed: false },
        { target: "Pudais Vus repeter quai, per plaschair?", bridge: "Could you repeat that, please?", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "pudair «vus pudais», entry 52f6154ee4b0972e80924381; «wiederholen» → «repeter», entry 52f6155ce4b0972e809344e8; «dies» → «quai», entry 52f6154ee4b0972e80923369; «bitte!» → «per plaschair», entry 52f61556e4b0972e8092eee1" }, { source: "caduff-2006", locator: "§166 polite Vus" }], reviewed: false },
      ],
    },
    {
      id: "rm-commune",
      reasons: ["moving", "everyday"],
      phrases: [
        { target: "Bun di, jau vuless m'annunziar.", bridge: "Good morning, I'd like to register.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "vulair «jau vuless», entry 52f61545e4b0972e8091abd3; «anmelden» → «annunziar», entry 52f61554e4b0972e8092b165; «unangemeldet» → «senza s'annunziar», entry 52f61554e4b0972e8092cba4 (the verb used reflexively)" }, { source: "caduff-2006", locator: "unstressed reflexive pronoun «ma (m')», placed before the infinitive (§§ on reflexive verbs)" }], reviewed: false },
        { target: "Bainvegni!", bridge: "Welcome!", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«willkommen!» → «bainvegni!», entry 52f6153ee4b0972e8090fe85" }], reviewed: false },
        { target: "Avais Vus in document d'identitad?", bridge: "Do you have an identity document?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "avair «vus avais», entry 52f6155ae4b0972e809323ec; «Ausweis» → «document d'identitad» (m.), entry 5912fb34e4b079eee276620d" }, { source: "wikipedia-rumantsch-grischun", locator: "word list: «Avais Vus anc ina chombra dubla?»" }], reviewed: false },
        { target: "Gea, jau hai in pass.", bridge: "Yes, I have a passport.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«ja» → «gea», entry 52f6153de4b0972e8090dcbf; avair «jau hai», entry 52f6155ae4b0972e809323ec; «Pass» → «pass» (m.), entry 52f61564e4b0972e8093fd1f" }], reviewed: false },
        { target: "Nua stais Vus?", bridge: "Where do you live?", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«wohnen» → «star», entry 52f61560e4b0972e8093aab1; star, present «vus stais», entry 5dc26f0261a91400f08e14a0" }, { source: "caduff-2006", locator: "§40 «Nua abitescha Annina?»; §166 polite Vus" }], reviewed: false },
        { target: "Jau stun a Cuira.", bridge: "I live in Chur.", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«nach Chur ziehen» → «ir a star a Cuira», entry 55e5b8afe4b02b33f3bd0f21; star, present «jau stun», entry 5dc26f0261a91400f08e14a0" }], reviewed: false },
        { target: "Vossa data da naschientscha, per plaschair.", bridge: "Your date of birth, please.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«Geburtsdatum» → «data da naschientscha» (f.), entry 52f6153de4b0972e8090f643; «bitte!» → «per plaschair», entry 52f61556e4b0972e8092eee1" }, { source: "caduff-2006", locator: "§166 and the possessive table: polite «Voss», feminine «Vossa»" }], reviewed: false },
        { target: "Empleni quest formular, per plaschair.", bridge: "Please fill in this form.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "emplenir, imperative plural «empleni!», entry 591eb625e4b079eee2766264; «dies» → «quest», entry 52f6154ee4b0972e80923368; «Formular» → «formular» (m.), entry 52f61545e4b0972e8091a644" }, { source: "caduff-2006", locator: "§166: the polite imperative is the 2nd person plural imperative" }], reviewed: false },
        { target: "Suttascrivai qua, per plaschair.", bridge: "Please sign here.", direction: "hear", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "suttascriver, imperative plural «suttascrivai!», entry 52f6154be4b0972e80920def; «hier» → «qua», entry 52f61564e4b0972e8093e797" }], reviewed: false },
        { target: "Grazia fitg, a revair!", bridge: "Thank you very much, goodbye!", direction: "say", source: "pledari-grond", citations: [{ source: "pledari-grond", locator: "«danke sehr!» → «grazia fitg!», entry 52f61549e4b0972e8091fc73; «Auf Wiedersehen!» → «A revair!», entry 577dfb90e4b064969b216065" }], reviewed: false },
      ],
    },
  ],
};

/** The Romansh situation packs. */
export const RM_SITUATIONS: readonly SituationPack[] = [RM_FIRST_STEPS];
