/**
 * British spellings, turned into the course's American ones, so a typed
 * British answer counts as right (`Orthography.otherStandard`).
 *
 * Each pair is a pattern for ONE lower-case word and what it becomes. Stems
 * are listed, never a bare ending: «-ise» alone would pass «exercize», and
 * «-our» would turn «hour» into «hor». A verb missing here is one word more
 * in its list. «Mr» for «Mr.» needs no entry: punctuation is never compared.
 */
const IZE =
  "apolog|author|capital|categor|central|character|civil|critic|custom|digital|econom|emphas|familiar|final|general|global|hospital|initial|legal|local|maxim|memor|minim|mobil|modern|national|neutral|normal|optim|organ|personal|priorit|privat|public|real|recogn|social|special|stabil|standard|subsid|summar|symbol|sympath|synchron|util|visual";
const OUR = "behavi|col|endeav|fav|flav|harb|hon|hum|lab|neighb|od|rum|sav";
const DOUBLE_L = "cancel|channel|counsel|dial|equal|fuel|jewel|label|level|marvel|model|quarrel|signal|total|travel";

export const BRITISH_SPELLINGS: readonly (readonly [pattern: string, ours: string])[] = [
  [`^((?:re|dis)?(?:${IZE}))is(?=[eia])`, "$1iz"],
  ["^(anal|catal|paral)ys(?=e|ing)", "$1yz"],
  [`^((?:dis)?(?:${OUR}))our`, "$1or"],
  ["^(cent|(?:centi|kilo|milli)?met|fib|lit|theat)re(s?)$", "$1er$2"],
  ["^centr(ed|ing)$", "center$1"],
  [`^(${DOUBLE_L})l(?=ed|er|ing)`, "$1"],
  ["^(enrol|fulfil)(s|ment|ments)?$", "$1l$2"],
  ["^skilful", "skillful"],
  ["^practis(?=e|ing)", "practic"],
  ["^(defen|licen|offen)ce(s?)$", "$1se$2"],
  ["^programme(s?)$", "program$1"],
  ["^catalogue(s?)$", "catalog$1"],
  ["^cheque(s?)$", "check$1"],
  ["^grey", "gray"],
  ["^tyre(s?)$", "tire$1"],
  ["^judgement(s?)$", "judgment$1"],
  ["^jewellery$", "jewelry"],
  ["^pyjamas$", "pajamas"],
  ["^sceptic", "skeptic"],
  ["^cosy$", "cozy"],
  ["^maths$", "math"],
  ["^mum(s?)$", "mom$1"],
  ["^learnt$", "learned"],
  ["^spelt$", "spelled"],
  ["^burnt$", "burned"],
  ["^towards$", "toward"],
];
