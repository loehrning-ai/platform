/**
 * What sort of work a step is, guessed from its name. The approval rules, the
 * skill and the example rows use it to say something useful about "Artikel
 * suchen" that would be wrong for "Angebot schreiben". An unknown name is
 * "other" and gets the general wording.
 */
export type StepKind = "read" | "search" | "compare" | "sort" | "calculate" | "book" | "write" | "other";

/** In this order: the first match wins, and the more specific verbs come first. */
const PATTERNS: readonly (readonly [StepKind, RegExp])[] = [
  ["compare", /abgleich|vergleich|gegenüberstell|\bcompar|\bmatch|reconcil|cross-?check/],
  ["search", /(?:^|\s|her|raus|auf|nach)such|(?:^|\s)finden|nachschlag|nachseh|recherch|ermittel|\bfind\b|\bsearch|\blook(?:ing)? up|\bresearch/],
  ["sort", /zuordn|einordn|zuweis|sortier|markier|kategori|klassifi|priorisier|weiterleit|einteil|\bsort|\bassign|\bmark\b|\bmarking|classif|categori|prioriti|\btriage|\broute\b|\brouting|\blabel|\bforward/],
  ["calculate", /berechn|ausrechn|errechn|kalkul|(?:^|\s)rechnen|\bcalculat|\bwork(?:ing)? out|\bestimat/],
  ["book", /(?:^|\s)(?:ver|ein)?buch(?:en|ung)|überweis|anlegen|eintragen|einpflegen|\bposting|\bpost\b|\bbook(?:ing)?\b|\bset(?:ting)? up|\benter(?:ing)?\b|\bpay\b/],
  ["read", /(?:^|\s|aus|ab|durch|ein)lesen|abtipp|eintipp|erfass|übertrag|übernehm|abschreib|\bread|\btyp(?:e|ing)\b|\bextract|\bcaptur|\bcopy|\btranscri/],
  ["write", /schreib|formulier|antwort|entwurf|entwerf|verfass|zusammenfass|übersetz|erstell|\bwrit|\bdraft|\breply|\banswer|\brespond|\bsummar|\btranslat|\bcompos|\bcreat/],
];

export function stepKind(name: string): StepKind {
  const text = name.toLowerCase();
  return PATTERNS.find(([, pattern]) => pattern.test(text))?.[0] ?? "other";
}

/** Words that point to an area the AI Act counts as high-risk: applications, staff, credit of people. */
const HIGH_RISK =
  /bewerb|recruit|personal(?:auswahl|akte|abteilung|gespräch|entscheid|planung)|kandidat|beurteil|lebenslauf|kündig|bonität|kreditwürd|kreditantr|kreditprüf|applicant|job application|hiring|candidate|credit (?:check|score|rating|worth)|creditworth|loan|\bcvs?\b/;

export function maybeHighRisk(texts: readonly string[]): boolean {
  return texts.some((text) => HIGH_RISK.test(text.toLowerCase()));
}
