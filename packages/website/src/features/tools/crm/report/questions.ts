/**
 * The questions the ask page can answer, and how a typed question finds the
 * nearest one: by its words, and only if most of its words are known. Nothing
 * is guessed; without a match the page says so.
 */
import type { Locale } from "@/lib/i18n/locale";
import type { QueryId } from "../queries";

export const QUESTION_IDS = [
  "top-customers",
  "top-share",
  "months",
  "quiet",
  "slower",
  "groups",
  "tyres",
  "open-offers",
  "offer-days",
  "ads",
] as const;
export type QuestionId = (typeof QUESTION_IDS)[number];

export const QUESTION_QUERY: Readonly<Record<QuestionId, QueryId>> = {
  "top-customers": "ask-top-customers",
  "top-share": "ask-top-share",
  months: "ask-months",
  quiet: "ask-quiet",
  slower: "ask-slower",
  groups: "ask-groups",
  tyres: "ask-tyres",
  "open-offers": "ask-open-offers",
  "offer-days": "ask-offer-days",
  ads: "ads",
};

export const QUESTION_TEXT: Readonly<Record<QuestionId, Readonly<Record<Locale, string>>>> = {
  "top-customers": {
    de: "Welche zehn Kunden bringen den meisten Umsatz?",
    en: "Which ten customers bring the most revenue?",
  },
  "top-share": {
    de: "Wie viel Umsatz hängt an unseren drei größten Kunden?",
    en: "How much revenue depends on our three largest customers?",
  },
  months: {
    de: "Wie viel Umsatz machen wir im Monat?",
    en: "How much revenue do we make per month?",
  },
  quiet: {
    de: "Wer hat länger nicht bestellt als sonst?",
    en: "Who has not ordered for longer than usual?",
  },
  slower: {
    de: "Wer hat früher viel bestellt und bestellt jetzt weniger?",
    en: "Who used to order a lot and now orders less?",
  },
  groups: {
    de: "Welche Warengruppe wächst?",
    en: "Which product group is growing?",
  },
  tyres: {
    de: "In welchem Monat brauchen wir die meisten Reifen?",
    en: "In which month do we need the most tyres?",
  },
  "open-offers": {
    de: "Wie viel Geld steckt in offenen Angeboten?",
    en: "How much money is in open offers?",
  },
  "offer-days": {
    de: "Wie lange dauert es, bis aus einem Angebot ein Auftrag wird?",
    en: "How long does it take for an offer to become an order?",
  },
  ads: { de: "Was bringt unsere Werbung?", en: "What do our ads bring in?" },
};

/** Beginnings of words, without umlauts, with their weight. 3 nearly settles it alone. */
const WORDS: Readonly<Record<QuestionId, Readonly<Record<string, number>>>> = {
  "top-customers": {
    kund: 1,
    umsatz: 1,
    meist: 1,
    zehn: 2,
    "10": 2,
    groess: 2,
    beste: 2,
    wichtig: 2,
    top: 2,
    customer: 1,
    revenue: 1,
    most: 1,
    ten: 2,
    larg: 2,
    big: 2,
    best: 2,
    important: 2,
    client: 1,
    sales: 1,
  },
  "top-share": {
    kund: 1,
    umsatz: 1,
    groess: 1,
    drei: 2,
    "3": 2,
    anteil: 3,
    haeng: 3,
    abhaeng: 3,
    verlier: 2,
    wegfall: 2,
    customer: 1,
    revenue: 1,
    larg: 1,
    big: 1,
    three: 2,
    share: 3,
    depend: 3,
    lose: 2,
    sales: 1,
  },
  months: {
    umsatz: 2,
    monat: 1,
    jahr: 1,
    verlauf: 2,
    entwick: 2,
    januar: 2,
    februar: 2,
    maerz: 2,
    april: 2,
    mai: 2,
    juni: 2,
    juli: 2,
    august: 2,
    september: 2,
    oktober: 2,
    november: 2,
    dezember: 2,
    verkauf: 1,
    revenue: 2,
    month: 1,
    year: 1,
    turnover: 2,
    sales: 2,
    january: 2,
    february: 2,
    march: 2,
    may: 2,
    june: 2,
    july: 2,
    october: 2,
    december: 2,
  },
  quiet: {
    kund: 1,
    still: 3,
    laenger: 2,
    lange: 2,
    bestell: 1,
    melde: 2,
    gemeldet: 2,
    ueblich: 2,
    anruf: 2,
    abgesprung: 3,
    verloren: 1,
    ruhig: 2,
    customer: 1,
    quiet: 3,
    longer: 2,
    long: 1,
    order: 1,
    usual: 2,
    silent: 3,
    call: 2,
    stopped: 2,
    heard: 2,
    gone: 1,
  },
  slower: {
    kund: 1,
    weniger: 3,
    frueher: 3,
    bestell: 1,
    rueckgang: 3,
    zurueck: 2,
    gesunken: 3,
    sink: 3,
    nachlass: 3,
    schwaech: 2,
    customer: 1,
    less: 3,
    fewer: 3,
    used: 2,
    lot: 1,
    order: 1,
    declin: 3,
    drop: 2,
    shrink: 3,
    fall: 2,
  },
  groups: {
    warengrupp: 3,
    warengruppe: 1,
    gruppe: 2,
    wachs: 2,
    waechs: 2,
    produkt: 2,
    artikel: 2,
    sortiment: 3,
    ware: 1,
    ketten: 2,
    bremsen: 2,
    licht: 2,
    saettel: 2,
    werkzeug: 2,
    verkauf: 1,
    product: 2,
    group: 2,
    grow: 2,
    item: 2,
    range: 1,
    chains: 2,
    brakes: 2,
    lights: 2,
    saddles: 2,
    tools: 2,
    sell: 1,
  },
  tyres: {
    reifen: 3,
    monat: 1,
    saison: 1,
    brauch: 1,
    bestellen: 1,
    meist: 1,
    tyre: 3,
    tire: 3,
    month: 1,
    season: 1,
    need: 1,
    most: 1,
    stock: 1,
  },
  "open-offers": {
    angebot: 2,
    offen: 2,
    geld: 1,
    steck: 1,
    summe: 1,
    wert: 1,
    laufend: 2,
    offer: 2,
    quote: 2,
    open: 2,
    money: 1,
    worth: 1,
    value: 1,
    pending: 2,
    pipeline: 3,
  },
  "offer-days": {
    angebot: 2,
    dauer: 3,
    lange: 1,
    auftrag: 2,
    tage: 1,
    gewonnen: 2,
    gewinn: 1,
    abschluss: 2,
    zusage: 2,
    offer: 2,
    quote: 2,
    long: 1,
    take: 2,
    become: 1,
    days: 1,
    won: 2,
    win: 2,
    order: 1,
  },
  ads: {
    werbung: 3,
    werbe: 1,
    anzeig: 3,
    google: 3,
    meta: 3,
    facebook: 3,
    instagram: 3,
    kampagn: 3,
    bring: 1,
    lohn: 2,
    kost: 1,
    klick: 2,
    ads: 3,
    ad: 3,
    advert: 3,
    campaign: 3,
    cost: 1,
    worth: 1,
    click: 2,
    marketing: 2,
  },
};

/** Words that say nothing about the subject. */
const EMPTY = new Set(
  (
    "aber als am an auf aus bei beim bis bitte da das dem den denn der des die diese diesem dieser dieses doch du durch ein eine einem einen einer eines eigentlich er es fuer gab gerade gerne " +
    "gibt haben habe hat hatte hier ich ihr im in ist ja jetzt kann kannst koennen macht machen mal man mehr mein mich mir mit muss nach nicht noch nur ob oder pro schon sehr seit sie sind so sonst " +
    "ueber uebrigens viel viele vielen hatten waren um und uns unser unsere unserem unseren unserer unseres vom von vor war was welche welchem welchen welcher welches wann warum wem wen wenn wer werden wie wieder will wir wird wirklich wo wuerde zeig zu zum zur zurzeit aktuell heute " +
    "a about all am an and any are as at be been but by can currently did do does for from get give had has have he how i if in is it its let me much many my need not now of on or our out per please really she should show so tell that the their them then there these they this to up us was we were what when where which who why will with would you your"
  ).split(" "),
);

export function wordsOf(text: string): readonly string[] {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((word) => word !== "");
}

/** German puts words together: "Reifenumsatz" is about tyres. */
function fits(word: string, key: string): boolean {
  return word.startsWith(key) || (key.length >= 5 && word.includes(key));
}

export type Match = { readonly kind: "same" | "near"; readonly id: QuestionId } | { readonly kind: "none" };

export function findQuestion(typed: string): Match {
  const words = wordsOf(typed);
  const plain = words.join(" ");
  if (plain === "") return { kind: "none" };
  for (const id of QUESTION_IDS) {
    if (Object.values(QUESTION_TEXT[id]).some((text) => wordsOf(text).join(" ") === plain)) return { kind: "same", id };
  }
  const asked = [...new Set(words)].filter((word) => !EMPTY.has(word));
  let best: { readonly id: QuestionId; readonly score: number } | null = null;
  for (const id of QUESTION_IDS) {
    const keys = Object.entries(WORDS[id]);
    const weights = asked.map((word) => Math.max(0, ...keys.map(([key, weight]) => (fits(word, key) ? weight : 0))));
    const known = weights.filter((weight) => weight > 0).length;
    // Half of the words about something else: then it is another question.
    if (known * 2 <= asked.length) continue;
    const score = weights.reduce((sum, weight) => sum + weight, 0);
    if (score >= 2 && (!best || score > best.score)) best = { id, score };
  }
  return best ? { kind: "near", id: best.id } : { kind: "none" };
}
