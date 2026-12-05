/**
 * A small table of CHECKED civic facts for the chat prompt (`domain/chat/civic.ts`).
 *
 * WHY. A learner asked, in English, how the Ständemehr works and whether
 * Appenzell could become independent (2026-12-05). The answer invented a
 * cantonal-consensus veto on secession that does not exist. A model is not a
 * source for institutions; when the message names one, the prompt gets the
 * checked fact instead. English, for the model: it is never shown to the learner.
 *
 * Source, read 2026-12-05: the Federal Constitution (SR 101, English text,
 * fedlex.admin.ch), Arts. 53 and 139–142. Lines without an article number
 * (Appenzell 1597, Jura 1979) are the product owner's brief and are worded
 * loosely. Eight entries on purpose: this is a guard rail, not an encyclopedia.
 * A fact that cannot be sourced does not go in.
 */
export type CivicFact = {
  id: string;
  /** Words that bring the entry in, in the languages learners write in. Matched against the latest message. */
  cues: RegExp;
  /** One to three lines. */
  lines: readonly string[];
};

export const CIVIC_FACTS: readonly CivicFact[] = [
  {
    id: "staendemehr",
    cues: /st[äa]e?ndemehr|doppelmehr|volksmehr|majority of (the )?cantons|cantonal majority|double majority|majorit[ée] des cantons|double majorit[ée]|большинств\w* кантонов|двойн\w* большинств/i,
    lines: [
      "The Ständemehr (majority of the cantons) is required IN ADDITION to the majority of voters (Volksmehr; together the double majority) for: every amendment of the Federal Constitution, joining organisations of collective security or supranational communities, and urgent federal acts without a constitutional basis that last longer than a year (Art. 140, 142 BV). A popular initiative for a partial revision that is a specific draft also needs both majorities (Art. 139 para. 5); one in the form of a general proposal that the Federal Assembly rejects goes to voters only (Art. 140 para. 2).",
      "An ordinary optional referendum on a federal law needs only the majority of voters (Art. 141, 142 BV).",
      "There are 26 cantons and 23 cantonal votes: six half-cantons (Obwalden, Nidwalden, Basel-Stadt, Basel-Landschaft, Appenzell Ausserrhoden, Appenzell Innerrhoden) count half each (Art. 142 BV). 12 cantonal votes are a majority.",
    ],
  },
  {
    id: "direct-democracy",
    cues: /referendum|initiative|initiativ|референдум|инициатив/i,
    lines: [
      "Popular initiative: 100,000 signatures within 18 months can propose a partial revision of the Constitution (Art. 139 BV). Optional referendum: 50,000 signatures (or 8 cantons) within 100 days force a vote on a federal law (Art. 141 BV). A mandatory referendum needs no signatures (Art. 140 BV).",
    ],
  },
  {
    id: "landsgemeinde",
    cues: /landsgemeinde|cantonal assembly|open[- ]air (assembly|vote)|assembl[ée]e (de )?canton|ландсгемайнде|народн\w* собран/i,
    lines: ["A Landsgemeinde is an open-air cantonal assembly where citizens vote by show of hands. Which cantons still hold one: say you are not sure unless you are certain."],
  },
  {
    id: "half-canton",
    cues: /halbkanton|half[- ]cantons?|demi-cantons?|полукантон/i,
    lines: ["The six half-cantons (Obwalden, Nidwalden, Basel-Stadt, Basel-Landschaft, Appenzell Ausserrhoden, Appenzell Innerrhoden) have half a cantonal vote in the Ständemehr (Art. 142 para. 4 BV)."],
  },
  {
    id: "appenzell",
    cues: /appenzell|аппенцел/i,
    lines: ["Appenzell has been two separate half-cantons, Innerrhoden and Ausserrhoden, since 1597 (split during the Reformation)."],
  },
  {
    id: "leaving",
    cues: /sezession|secession|secede|seceding|leave (switzerland|the confederation)|leaving switzerland|independen|unabh[äa]ngig|austritt|austreten|abspalt|kanton\w* verlass|quitter la suisse|ind[ée]pendan|s[ée]cession|faire s[ée]cession|lasciare la svizzera|indipenden|secessione|выйти из швейцарии|выход из|отдел|независим|сецесси|constitutional (change|amendment)|verfassungs(änderung|aenderung|revision)|change the constitution|r[ée]vision de la constitution|modifica (della )?costituzion|изменени\w* конституц|поправк\w* к конституц/i,
    lines: [
      "The Federal Constitution has NO procedure for a canton to secede or leave Switzerland. Leaving would need an amendment of the Federal Constitution, adopted by the popular vote AND the majority of the cantons (Ständemehr) (Art. 140 para. 1, 142 para. 2 BV).",
      "No rule requires the consent or approval of 'affected cantons' for leaving, and no canton has a right to block it: never say so. (Art. 53 BV is about changing the number or territory of cantons inside Switzerland, as for the Jura; it is not a secession procedure.)",
      "In the answer, say plainly that the constitution has no secession procedure, and name BOTH: the popular vote (Volksabstimmig) and the Ständemehr. «Ständemehr» is a fixed term: write it as it is, never paraphrase or translate it (not «Meischter vo de Kantone», not «Mehrheit vo de Kantone»).",
    ],
  },
  {
    id: "jura",
    cues: /\bjura\b|юра\b/i,
    lines: ["The canton of Jura was created by separation from Bern: votes in the region, then a federal vote of the People and the Cantons; it became the 26th canton in 1979."],
  },
  {
    id: "cantons",
    cues: /how many cantons|wie viele kantone|combien de cantons|сколько кантонов|26 cantons|26 kantone/i,
    lines: ["Switzerland has 26 cantons (Art. 1 BV), six of them half-cantons."],
  },
];

/**
 * A reply that claims the cantons (or the affected cantons) must consent to,
 * approve or can veto leaving, in the languages a reply or its explanation is
 * written in. Used only after the `leaving` entry was in the prompt.
 */
export const CANTON_CONSENT = /(zustimm\w*|einverständnis|einwilligung|consent\w*|approv\w*|veto|zuestimm\w*|accord|consentement|approbation|consenso|approvazion\w*|согласи\w*|одобрени\w*|вето)/i;
export const CANTON_WORD = /(kanton|chanton|chantön|canton|cantone|кантон)/i;
/** What a correct answer about leaving names: the amendment, the double majority. */
export const AMENDMENT_WORD = /(verfassig|verfassung|constitution|costituzion|конституц|ständemehr|staendemehr|volksabstimmig|volksabstimmung|double majorit|doppelmehr|stimmvolk)/i;

/** At most this many entries go into one prompt: a note, not a lecture. */
export const MAX_CIVIC_ENTRIES = 3;

/**
 * A fixed civic term the model paraphrased, and the term. Live on 9f8de40
 * (2026-12-05): «… mit Volksabstimmig und de Meischter vo de Kantone», a
 * mistranslation of «Mehr» as «Meister». The paraphrases, with their article
 * when there is one; `civic.ts` puts the term back in the case the sentence needs.
 */
export const FIXED_TERMS: ReadonlyArray<{ term: string; nominative: string; dative: string; paraphrase: RegExp }> = [
  {
    term: "Ständemehr",
    nominative: "s Ständemehr",
    dative: "em Ständemehr",
    paraphrase:
      /(?:\b(?:de|d|di|die|der|den|dem|em|s|das)\s+)?(?:\b(?:Meischter|Meister|Mehrheit|Mehrhäit|Mehr)\s+(?:vo|von|vu)\s+(?:de|den|allne|de meischte)\s+(?:Kantön|Kantone|Kanton)\w*|\bKantons?(?:mehrheit|mehr)\b|\bStände-Mehr\b)/gi,
  },
];
/** Before a fixed term in a clause, these ask for the dative («mit em Ständemehr»). */
export const DATIVE_CUE = /\b(?:mit|vo|von|bi|bei|us|zu|nach|uf|i|ohni)\b/i;
