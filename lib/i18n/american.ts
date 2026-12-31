/**
 * THE SITE'S ENGLISH IS AMERICAN, like its English course (decided
 * 2026-12-31): one English, no setting for it. The words where the two
 * spellings differ and that this site uses; `american.test.ts` reads every
 * English text against them.
 */
const PAIRS: readonly (readonly [string, string])[] = [
  ["practise", "practice"], ["practises", "practices"], ["practised", "practiced"], ["practising", "practicing"],
  ["organisation", "organization"], ["organisations", "organizations"], ["organisational", "organizational"], ["organise", "organize"], ["organises", "organizes"], ["organised", "organized"], ["organising", "organizing"], ["organiser", "organizer"],
  ["recognise", "recognize"], ["recognises", "recognizes"], ["recognised", "recognized"], ["recognising", "recognizing"], ["recogniser", "recognizer"], ["recognisable", "recognizable"], ["unrecognised", "unrecognized"],
  ["realise", "realize"], ["realised", "realized"], ["realises", "realizes"], ["apologise", "apologize"], ["apologises", "apologizes"], ["memorise", "memorize"], ["memorised", "memorized"], ["memorising", "memorizing"],
  ["summarise", "summarize"], ["summarises", "summarizes"], ["summarised", "summarized"], ["emphasise", "emphasize"], ["prioritise", "prioritize"], ["personalise", "personalize"], ["personalised", "personalized"], ["standardised", "standardized"], ["standardise", "standardize"], ["specialised", "specialized"], ["synthesised", "synthesized"], ["generalise", "generalize"], ["generalises", "generalizes"], ["capitalised", "capitalized"], ["localised", "localized"], ["authorised", "authorized"], ["authorise", "authorize"], ["finalise", "finalize"], ["optimise", "optimize"], ["optimised", "optimized"], ["customise", "customize"], ["minimise", "minimize"], ["characterised", "characterized"], ["categorised", "categorized"], ["familiarise", "familiarize"], ["analyse", "analyze"], ["analysed", "analyzed"], ["analysing", "analyzing"],
  ["neighbour", "neighbor"], ["neighbours", "neighbors"], ["neighbouring", "neighboring"], ["neighbourhood", "neighborhood"], ["neighbourhoods", "neighborhoods"],
  ["colour", "color"], ["colours", "colors"], ["coloured", "colored"], ["favour", "favor"], ["favourite", "favorite"], ["favourites", "favorites"], ["behaviour", "behavior"], ["honour", "honor"], ["labour", "labor"], ["humour", "humor"], ["rumour", "rumor"], ["flavour", "flavor"],
  ["centre", "center"], ["centres", "centers"], ["theatre", "theater"], ["metre", "meter"], ["metres", "meters"], ["litre", "liter"], ["litres", "liters"], ["kilometres", "kilometers"],
  ["programme", "program"], ["programmes", "programs"], ["cheque", "check"], ["catalogue", "catalog"], ["licence", "license"], ["licences", "licenses"], ["defence", "defense"],
  ["cancelled", "canceled"], ["cancelling", "canceling"], ["travelled", "traveled"], ["travelling", "traveling"], ["traveller", "traveler"], ["travellers", "travelers"], ["labelled", "labeled"], ["labelling", "labeling"], ["modelled", "modeled"], ["modelling", "modeling"], ["fulfil", "fulfill"], ["enrol", "enroll"], ["skilful", "skillful"], ["learnt", "learned"], ["spelt", "spelled"], ["towards", "toward"], ["whilst", "while"], ["grey", "gray"], ["sceptical", "skeptical"], ["ageing", "aging"], ["storey", "story"], ["enquiry", "inquiry"], ["enquiries", "inquiries"], ["judgement", "judgment"], ["aeroplane", "airplane"], ["pyjamas", "pajamas"], ["tyre", "tire"], ["kerb", "curb"],
];

export const BRITISH: ReadonlyMap<string, string> = new Map(PAIRS);
const WORD = /[A-Za-z]+/g;

/** The words of a text that are spelled the British way. */
export function britishIn(text: string): string[] {
  // An address or a file name is not prose.
  const prose = text.replace(/https?:\/\/\S+|\/[\w/[\]-]+|\{\w+\}|\S+@\S+/g, " ");
  return [...prose.matchAll(WORD)].map((m) => m[0]).filter((word) => BRITISH.has(word.toLowerCase()));
}

export function american(text: string): string {
  return text.replace(/https?:\/\/\S+|\/[\w/[\]-]+|\{\w+\}|\S+@\S+|[A-Za-z]+/g, (word) => {
    const right = BRITISH.get(word.toLowerCase());
    if (!right) return word;
    return word === word.toUpperCase() ? right.toUpperCase() : word[0] === word[0]!.toUpperCase() ? right[0]!.toUpperCase() + right.slice(1) : right;
  });
}
