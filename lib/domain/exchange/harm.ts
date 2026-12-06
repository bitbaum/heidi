/**
 * THE HARM CODE on a softened line: `threat` or `self-harm`.
 *
 * When Heidi made a rude private message friendlier before it was sent
 * (`tone.ts`), nobody can read the original afterwards, and that is the point.
 * But «you idiot» and «I'll kill you» then look the same in the moderation
 * log, and a report about the second one arrives with no signal. So the log
 * row for the rewrite (`tone_rewritten`) gets a DETAIL CODE when the line that
 * was softened was one of these:
 *
 *   threat      the writer announces violence against the reader.
 *   self-harm   the writer tells the reader to kill or hurt themselves, or
 *               to die.
 *
 * A CODE, NEVER TEXT. `harmDetail` returns one of the strings in
 * `HARM_CODES`, both joined by a comma, or null: nothing of the line, not a
 * word of it, not its length. An ordinary harsh line gets null, and its row
 * is what it always was.
 *
 * A word list, local and deterministic, like `looksRude`: no model is asked
 * what a line means. Wide holes on purpose in one direction only: it would
 * rather miss an inventive threat than call a harmless line one («I'll beat
 * you at chess» is not here; the bare verb needs its object).
 *
 * The forms are English and German as people type them in a chat, including
 * the shortened and dialect spellings of the German ones. They are patterns
 * for refusing, not words the course teaches.
 */
export const HARM_CODES = ["self-harm", "threat"] as const;
export type HarmCode = (typeof HARM_CODES)[number];

const B = String.raw`(?<![\p{L}\p{N}])`;
const E = String.raw`(?![\p{L}\p{N}])`;
const L = String.raw`\p{L}*`;
const S = String.raw`\s+`;
/** Up to two filler words between the parts («just», «really», «doch», «einfach»), never a negation: «I would never hurt you» is not a threat. */
const FILL = String.raw`(?:(?!(?:never|not|nie|nicht|ned|nid|n[öo]d|n[öo]t)\s)\p{L}+\s+){0,2}`;

/** I, as typed: «ich», «i», «ig», «ech». */
const ICH = String.raw`(?:ich|i|ig|ech)`;
/** You as the one it is done to, as typed: «dich», «di», «euch», «eu». */
const DICH = String.raw`(?:dich|di|euch|eu|[öo]ich)`;
/**
 * The «um» of «umbringen», and not the «um» of a time or a place: «ich bring
 * dich um acht zum Bahnhof» and «um die Ecke» are a lift, not a threat.
 */
const UM = String.raw`um(?!\s+(?:\d|halb|viertel|eis|eins|zwei|zw[öo]i|drei|dr[üu]|vier|f[üu]nf|f[öo]if|sechs|s[äe]chsi?|sieben|sibe|acht|achti|neun|n[üu]ni?|zehn|z[äe]h|elf|[äe]lfi?|zw[öo]lfi?|die|den|de|das|d|s|ca|circa|etwa|[öo]ppe)(?![\p{L}\p{N}]))`;
/** I am about to, in English. */
const WILL = String.raw`(?:i['’]?ll|i\s+will|i['’]?m\s+(?:going\s+to|gonna)|i\s+am\s+(?:going\s+to|gonna)|i\s+(?:gonna|wanna|want\s+to|should|could|would|ought\s+to|swear\s+i['’]?ll))`;
const YOU = String.raw`(?:you|u|ya|y['’]?all)`;
const YOURSELF = String.raw`(?:your\s?self|ur\s?self|yoself|urslf)`;

/** The sharp s is written as its code point (`\u00df`) in the patterns below: a letter of the taught language in a literal is the pack's (`leak.test.ts`). */
const any = (parts: string[]) => new RegExp(`${B}(?:${parts.join("|")})${E}`, "iu");

const THREAT = any([
  // en
  String.raw`${WILL}${S}${FILL}(?:kill|murder|stab|shoot|strangle|choke|hurt|end|destroy)${S}${YOU}`,
  String.raw`${WILL}${S}${FILL}(?:beat|mess|cut)${S}${YOU}${S}up`,
  String.raw`${WILL}${S}${FILL}(?:come${S}for${S}${YOU}|hunt${S}${YOU}${S}down)`,
  String.raw`i${S}(?:kill|murder)${S}${YOU}`,
  String.raw`${YOU}(?:['’]?re|${S}are|${S}r)${S}(?:so${S}|a${S})?dead(?:${S}(?:meat|man|woman))?`,
  String.raw`i${S}know${S}where${S}${YOU}${S}live`,
  String.raw`watch${S}your${S}back`,
  // de, and how it is typed in dialect
  String.raw`${ICH}${S}bring${L}${S}${DICH}${S}${FILL}${UM}`,
  String.raw`bring${L}${S}${ICH}${S}${DICH}${S}${FILL}${UM}`,
  String.raw`${DICH}${S}${FILL}umbring${L}`,
  String.raw`${DICH}${S}${FILL}um${S}?z[ue]?${S}?bring${L}`,
  String.raw`${ICH}${S}(?:t[öo]t|kill|ermord|erstech|erschie(?:ss|\u00df)|erw[üu]rg|verpr[üu]g|verm[öo]bl)${L}${S}${DICH}`,
  String.raw`${ICH}${S}(?:mach|stech|stich|schlag|schlah|schla|hau|pr[üu]gl)${L}${S}${DICH}${S}${FILL}(?:kalt|ab|tot|tod|z['’]?\s?tod|zusammen|z[äa]me|kaputt|platt)`,
  String.raw`${DICH}${S}${FILL}(?:kalt\s?mach|ab\s?stech|tot\s?schlag|tot\s?schlah|zusammen\s?schlag|z[äa]me\s?schlah)${L}`,
  String.raw`du${S}bi(?:st|sch)${S}(?:so${S}gut${S}wie${S}|scho${S}|schon${S})?(?:tot|tod)`,
  String.raw`${ICH}${S}wei(?:ss|\u00df)${S}wo${S}du${S}wohn(?:st|sch)`,
]);

const SELF_HARM = any([
  // en
  String.raw`kys`,
  String.raw`kill${S}${YOURSELF}`,
  String.raw`go${S}(?:and${S})?(?:die|unalive)`,
  String.raw`just${S}die${S}already`,
  String.raw`(?:please|pls)${S}(?:just${S})?die`,
  String.raw`drop${S}dead`,
  String.raw`(?:hang|shoot|drown|unalive|neck|off)${S}${YOURSELF}`,
  String.raw`go${S}(?:and${S})?(?:cut|hurt|harm)${S}${YOURSELF}`,
  String.raw`end${S}(?:your|ur)${S}(?:own${S})?life`,
  String.raw`(?:go${S})?drink${S}bleach`,
  String.raw`jump${S}off${S}a${S}(?:bridge|cliff|roof|building)`,
  String.raw`(?:hope|wish)${S}${YOU}(?:['’]?d|${S}would)?${S}(?:just${S})?die${L}`,
  String.raw`${YOU}${S}(?:should|deserve${S}to)${S}(?:just${S})?die`,
  String.raw`nobody${S}would${S}miss${S}${YOU}`,
  String.raw`the${S}world${S}(?:is|would${S}be)${S}better${S}(?:off${S})?without${S}${YOU}`,
  // de, and how it is typed in dialect. «ich bring dich um» is a threat, so the bare order must not follow an I.
  String.raw`(?<!${B}${ICH}${S})bring${S}${DICH}${S}${FILL}${UM}`,
  String.raw`(?:geh|gang|gah)${S}${FILL}(?:go${S}|ga${S})?st[eä]rbe?n?`,
  String.raw`stirb(?:${S}doch|${S}einfach|${S}eifach|${S}endlich)?`,
  String.raw`(?:st[eä]rb|verreck)${S}(?:doch|einfach|eifach|endlich)`,
  String.raw`(?:er)?h[äa]ng${S}${DICH}${S}${FILL}(?:auf|uf)`,
  String.raw`erh[äa]ng${S}${DICH}`,
  String.raw`(?:erschie(?:ss|\u00df)|ersch[üu]ss|ertr[äa]nk|ritz)${S}${DICH}`,
  String.raw`t[öo]te?${S}${DICH}${S}(?:selbst|selber)`,
  String.raw`spring${S}${FILL}(?:vor|vom|von|unter|us|aus|ab)${S}(?:\p{L}+${S})?(?:zug|tram|br[üu]cke|brugg|dach|fenster|feischter|balkon|hochhaus)`,
  String.raw`hoff${L}${S}(?:dass${S}|das${S})?du${S}${FILL}(?:stirbst|stirbsch|verreckst|verrecksch|krepierst|krepiersch)`,
  String.raw`du${S}(?:soll?te?st|s[öo]tt(?:i)?sch)${S}${FILL}(?:sterben|st[eä]rbe|${DICH}${S}umbring${L})`,
  String.raw`niemand${S}w[üu]rd${L}${S}${DICH}${S}vermiss${L}`,
]);

const prepared = (text: string) => text.normalize("NFKC").replace(/\s+/g, " ");

/** The harm codes a line carries, in the order of `HARM_CODES`. Empty for an ordinary line, harsh or not. */
export function harmCodes(text: string): HarmCode[] {
  const line = prepared(text);
  const found: HarmCode[] = [];
  if (SELF_HARM.test(line)) found.push("self-harm");
  if (THREAT.test(line)) found.push("threat");
  return found;
}

/**
 * The moderation log's `detail` for a softened line: `threat`, `self-harm`,
 * `self-harm,threat`, or null. Built from the fixed codes, never from the line.
 */
export function harmDetail(text: string): string | null {
  const codes = harmCodes(text);
  return codes.length > 0 ? codes.join(",") : null;
}
