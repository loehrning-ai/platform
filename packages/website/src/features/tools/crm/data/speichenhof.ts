import type {
  AdMonth,
  Campaign,
  CrmData,
  Customer,
  CustomerKind,
  Offer,
  OfferStage,
  Order,
  OrderChannel,
  ProductGroup,
} from "./types";
import { TODAY } from "./types";

/**
 * How a customer buys: every `every` days on average, `net` euros on average.
 * `stopped` is the number of days since the last order when the customer went
 * quiet, `growth` the change of the order value over the year.
 */
interface Habit {
  readonly every: number;
  readonly net: number;
  readonly group: ProductGroup;
  readonly channel: OrderChannel;
  readonly stopped?: number;
  readonly growth?: number;
}

type Row = readonly [
  name: string,
  city: string,
  kind: CustomerKind,
  contact: string,
  since: string,
  owner: "Mehmet" | "Jana",
  habit: Habit,
];

const ROWS: readonly Row[] = [
  ["Pedalwerk Mühlbach", "Mühlbach", "shop", "Renate Ohlsen", "2016-03-14", "Mehmet", { every: 12, net: 780, group: "brakes", channel: "mail" }],
  ["Kettenwerk Hollerbach", "Hollerbach", "shop", "Judith Amsinck", "2018-05-02", "Mehmet", { every: 15, net: 640, group: "chains", channel: "mail", growth: 0.3 }],
  ["Radscheune Aue", "Aue", "shop", "Ulla Terbrüggen", "2014-09-22", "Mehmet", { every: 18, net: 520, group: "lights", channel: "phone" }],
  ["Zweirad Quandel", "Lindental", "shop", "Heiner Quandel", "2012-02-06", "Jana", { every: 10, net: 1350, group: "chains", channel: "mail", stopped: 41 }],
  ["Speiche und Nabe", "Oberfeld", "workshop", "Lale Demirci", "2021-04-19", "Mehmet", { every: 21, net: 310, group: "tools", channel: "shop" }],
  ["Bergrad Tannau", "Tannau", "shop", "Korbinian Raithel", "2019-06-11", "Mehmet", { every: 14, net: 890, group: "tyres", channel: "mail", growth: -0.35 }],
  ["Lastenrad Kollektiv Nord", "Westerhude", "workshop", "Imke Folkerts", "2022-08-30", "Mehmet", { every: 24, net: 720, group: "brakes", channel: "shop", growth: 0.4 }],
  ["Fahrradladen Pfefferkorn", "Salzbrück", "shop", "Anselm Pfefferkorn", "2015-11-03", "Mehmet", { every: 17, net: 460, group: "saddles", channel: "phone" }],
  ["Radkontor Elbwiesen", "Elbwiesen", "shop", "Svea Harmening", "2017-07-25", "Jana", { every: 11, net: 1120, group: "tyres", channel: "mail" }],
  ["Schaltwerk Ruppin", "Ruppin", "workshop", "Detlef Wuttke", "2020-03-09", "Mehmet", { every: 20, net: 380, group: "chains", channel: "shop" }],
  ["Velo Birkenau", "Birkenau", "online", "Carla Santoro", "2023-01-16", "Mehmet", { every: 8, net: 940, group: "lights", channel: "shop", growth: 0.5 }],
  ["Werkstatt am Deich", "Friedrichskoog-Süd", "workshop", "Onno Janssen", "2019-10-07", "Mehmet", { every: 26, net: 290, group: "tyres", channel: "phone" }],
  ["Zahnkranz Dortenau", "Dortenau", "shop", "Mirjam Eulenberg", "2018-04-23", "Mehmet", { every: 16, net: 610, group: "chains", channel: "mail", stopped: 52 }],
  ["Radhaus Finkenschlag", "Finkenschlag", "shop", "Gunnar Lüth", "2016-08-15", "Mehmet", { every: 19, net: 480, group: "brakes", channel: "mail" }],
  ["Drahtesel Kooperative", "Lindental", "club", "Paulina Wrobel", "2021-09-13", "Mehmet", { every: 33, net: 260, group: "tools", channel: "shop" }],
  ["Rückenwind Rabenstein", "Rabenstein", "shop", "Yannick Oberländer", "2020-05-18", "Mehmet", { every: 22, net: 550, group: "tyres", channel: "mail" }],
  ["Mobilwerkstatt Kranich", "Seeburg", "workshop", "Hatice Yıldız", "2022-03-28", "Mehmet", { every: 13, net: 340, group: "brakes", channel: "shop", growth: 0.2 }],
  ["Fahrrad Thalheimer", "Thalheim", "shop", "Winfried Thalheimer", "2013-06-17", "Jana", { every: 12, net: 1010, group: "saddles", channel: "phone", growth: -0.2 }],
  ["Radgut Sonnenbühl", "Sonnenbühl", "shop", "Vroni Haslach", "2019-02-25", "Mehmet", { every: 25, net: 430, group: "lights", channel: "mail" }],
  ["E-Rad Zentrum Marlen", "Marlen", "shop", "Jesper Toft", "2021-07-05", "Jana", { every: 9, net: 1480, group: "brakes", channel: "mail", growth: 0.25 }],
  ["Hinterhof Räder", "Oberfeld", "workshop", "Zofia Malek", "2023-05-22", "Mehmet", { every: 28, net: 210, group: "tools", channel: "shop" }],
  ["Radsport Eberswinkel", "Eberswinkel", "shop", "Tilman Krug", "2017-01-30", "Mehmet", { every: 15, net: 830, group: "chains", channel: "mail", stopped: 34 }],
  ["Klappradhandel Sieben", "Siebenlinden", "online", "Fee Rosendahl", "2024-02-12", "Mehmet", { every: 18, net: 570, group: "saddles", channel: "shop" }],
  ["Bike Depot Wiesenau", "Wiesenau", "shop", "Ralph Steinkamp", "2018-10-29", "Mehmet", { every: 14, net: 690, group: "tyres", channel: "mail" }],
  ["Radstall Hohenlinde", "Hohenlinde", "shop", "Cordula Behn", "2020-11-16", "Mehmet", { every: 23, net: 400, group: "lights", channel: "phone" }],
  ["Schraubenzieherei", "Seeburg", "workshop", "Emeka Obi", "2024-06-03", "Mehmet", { every: 17, net: 280, group: "tools", channel: "shop", growth: 0.3 }],
  ["Uferrad Verleih", "Seeburg", "club", "Nele Brinkama", "2022-04-04", "Mehmet", { every: 30, net: 980, group: "tyres", channel: "mail" }],
  ["Zweirad Aumann", "Mühlbach", "shop", "Sigrid Aumann", "2015-03-09", "Mehmet", { every: 20, net: 510, group: "brakes", channel: "phone", stopped: 58 }],
  ["Radwerk Ostrach", "Ostrach", "shop", "Benedikt Uhl", "2019-08-12", "Mehmet", { every: 16, net: 590, group: "chains", channel: "mail" }],
  ["Pannendienst Ferdinand", "Lindental", "workshop", "Ferdinand Zoch", "2025-01-20", "Mehmet", { every: 11, net: 190, group: "tyres", channel: "shop" }],
  ["Tandemhaus Grünhain", "Grünhain", "shop", "Ortrun Selle", "2017-05-08", "Mehmet", { every: 27, net: 740, group: "chains", channel: "mail" }],
  ["Radküche Altmarkt", "Salzbrück", "club", "Levin Dohr", "2023-09-25", "Mehmet", { every: 35, net: 180, group: "tools", channel: "shop" }],
  ["Gravelwerk Hochrhön", "Hochrhön", "online", "Anouk Mercier", "2024-10-14", "Mehmet", { every: 13, net: 860, group: "tyres", channel: "shop", growth: 0.45 }],
  ["Fahrradhof Lindental", "Lindental", "shop", "Burkhard Seitz", "2011-04-11", "Jana", { every: 9, net: 1220, group: "saddles", channel: "phone" }],
];

const CITY_MAIL = /[^a-z0-9]+/g;

function mailName(value: string): string {
  return value
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/ı/g, "i")
    .replace(CITY_MAIL, "-")
    .replace(/^-|-$/g, "");
}

export const CUSTOMERS: readonly Customer[] = ROWS.map(([name, city, kind, contact, since, owner], i) => ({
  id: `K-${1001 + i}`,
  name,
  city,
  kind,
  contact,
  email: `${mailName(contact.split(" ").at(-1) ?? contact)}@${mailName(name)}.example`,
  since,
  owner,
}));

export const CAMPAIGNS: readonly Campaign[] = [
  { id: "g-parts", platform: "google", name: { de: "Ersatzteile für Werkstätten", en: "Spare parts for workshops" } },
  { id: "g-brand", platform: "google", name: { de: "Suche nach „Speichenhof“", en: "Searches for “Speichenhof”" } },
  { id: "g-ebike", platform: "google", name: { de: "E-Bike-Ketten", en: "E-bike chains" } },
  { id: "m-season", platform: "meta", name: { de: "Saisonstart im März", en: "Season start in March" } },
  { id: "m-new", platform: "meta", name: { de: "Neue Händler gesucht", en: "Looking for new dealers" } },
];

export const DAY = 86_400_000;

export function dayNumber(iso: string): number {
  return Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
}

export function isoDay(day: number): string {
  return new Date(day * DAY).toISOString().slice(0, 10);
}

/** Small seeded generator: the same orders in every browser and in the starter app. */
function generator(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HISTORY_DAYS = 365;

/** Bike parts sell in spring: 0.75 in December, 1.3 in April. */
function season(iso: string): number {
  const month = Number(iso.slice(5, 7));
  return [0.8, 0.9, 1.2, 1.3, 1.2, 1.1, 1.05, 1, 0.95, 0.9, 0.8, 0.75][month - 1] ?? 1;
}

/** The customers who clicked an ad now and then, with the campaign and how often. */
const AD_HABIT: Readonly<Record<string, readonly (readonly [campaign: string, share: number])[]>> = {
  "K-1005": [["g-parts", 0.5]],
  "K-1007": [["g-parts", 0.3], ["m-new", 0.15]],
  "K-1010": [["g-parts", 0.35], ["g-brand", 0.25]],
  "K-1011": [["g-brand", 0.35], ["g-ebike", 0.12]],
  "K-1017": [["g-parts", 0.3]],
  "K-1021": [["g-brand", 0.3]],
  "K-1023": [["m-new", 0.2], ["g-brand", 0.3]],
  "K-1026": [["g-parts", 0.35], ["g-brand", 0.15]],
  "K-1030": [["g-parts", 0.25], ["g-brand", 0.2]],
  "K-1033": [["g-ebike", 0.1], ["m-season", 0.12], ["g-brand", 0.25]],
};

function makeOrders(): readonly Order[] {
  const today = dayNumber(TODAY);
  const random = generator(20270607);
  const orders: Omit<Order, "id">[] = [];
  ROWS.forEach(([, , , , since, , habit], i) => {
    const customerId = CUSTOMERS[i]?.id ?? "";
    // Working backwards from the last order keeps "stopped" exact.
    let day = today - (habit.stopped ?? 1 + Math.floor(random() * habit.every * 0.9));
    while (day > today - HISTORY_DAYS && day >= dayNumber(since)) {
      const weekday = new Date(day * DAY).getUTCDay();
      if (weekday === 0) day -= 2;
      else if (weekday === 6) day -= 1;
      const date = isoDay(day);
      const age = (today - day) / HISTORY_DAYS;
      const trend = 1 + (habit.growth ?? 0) * (0.5 - age);
      const net = Math.round((habit.net * trend * season(date) * (0.65 + random() * 0.7)) / 5) * 5;
      const pick = random();
      const groups: readonly ProductGroup[] = ["chains", "brakes", "tyres", "lights", "saddles", "tools"];
      const group = pick < 0.6 ? habit.group : (groups[Math.floor(random() * groups.length)] as ProductGroup);
      let campaignId: string | null = null;
      if (habit.channel === "shop") {
        let roll = random();
        for (const [campaign, share] of AD_HABIT[customerId] ?? []) {
          if (roll < share) {
            const march = date.slice(5, 7) === "03" || date.slice(5, 7) === "04";
            campaignId = campaign === "m-season" && !march ? null : campaign;
            break;
          }
          roll -= share;
        }
      }
      orders.push({ customerId, date, net, group, channel: habit.channel, campaignId });
      day -= Math.max(2, Math.round(habit.every * (0.7 + random() * 0.6)));
    }
  });
  return orders
    .sort((a, b) => (a.date === b.date ? a.customerId.localeCompare(b.customerId) : a.date.localeCompare(b.date)))
    .map((order, i) => ({ id: `A-${20301 + i}`, ...order }));
}

export const ORDERS: readonly Order[] = makeOrders();

type OfferRow = readonly [customer: string, de: string, en: string, net: number, stage: OfferStage, created: number, touched: number];

/** `created` and `touched` are days before today. */
const OFFER_ROWS: readonly OfferRow[] = [
  ["K-1004", "120 Ketten 11-fach, Rahmenvertrag", "120 chains, 11 speed, annual contract", 2760, "sent", 19, 19],
  ["K-1020", "Bremsbeläge für 60 E-Bikes", "Brake pads for 60 e-bikes", 1890, "sent", 12, 12],
  ["K-1011", "Lichtsets für den Herbst, 200 Stück", "Light sets for autumn, 200 pieces", 4300, "followed", 23, 6],
  ["K-1009", "Reifen 28 Zoll, 150 Stück", "28 inch tyres, 150 pieces", 3480, "sent", 4, 4],
  ["K-1027", "Verleihflotte: Reifen und Schläuche", "Rental fleet: tyres and tubes", 2150, "followed", 31, 13],
  ["K-1034", "Sättel für Leihräder, 40 Stück", "Saddles for hire bikes, 40 pieces", 1240, "sent", 15, 15],
  ["K-1007", "Bremsscheiben für Lastenräder", "Brake discs for cargo bikes", 1680, "draft", 1, 1],
  ["K-1033", "Tubeless-Reifen, 80 Stück", "Tubeless tyres, 80 pieces", 3120, "draft", 0, 0],
  ["K-1002", "Ketten und Kassetten, Halbjahr", "Chains and cassettes, half a year", 2380, "sent", 2, 2],
  ["K-1031", "Ketten für Tandems, 30 Stück", "Tandem chains, 30 pieces", 870, "followed", 26, 9],
  ["K-1018", "Griffe und Sättel, neue Farben", "Grips and saddles, new colours", 1150, "sent", 21, 21],
  ["K-1015", "Werkzeugwand für die Kooperative", "Tool wall for the cooperative", 640, "draft", 3, 3],
  ["K-1001", "Hydraulikbremsen, 25 Paar", "Hydraulic brakes, 25 pairs", 2450, "won", 28, 5],
  ["K-1006", "Winterreifen, Vorbestellung", "Winter tyres, pre-order", 1980, "lost", 40, 8],
  ["K-1017", "Bremsbeläge, Monatspaket", "Brake pads, monthly pack", 560, "won", 17, 3],
  ["K-1024", "Reifen 26 Zoll, Restposten", "26 inch tyres, remaining stock", 930, "won", 22, 10],
];

export const OFFERS: readonly Offer[] = OFFER_ROWS.map(([customerId, de, en, net, stage, created, touched], i) => ({
  id: `27-0${431 - i}`,
  customerId,
  title: { de, en },
  net,
  stage,
  created: isoDay(dayNumber(TODAY) - created),
  touched: isoDay(dayNumber(TODAY) - touched),
}));

/**
 * Each platform counts an order when it showed its own ad to the buyer, so
 * both may claim the same one, and Meta also counts people who only saw the
 * ad. The claims are therefore higher than the books. `extra` is the factor.
 */
const AD_PLAN: readonly (readonly [campaign: string, months: readonly string[], cost: number, extra: number])[] = [
  ["g-parts", ["2027-03", "2027-04", "2027-05"], 310, 1.3],
  ["g-brand", ["2027-03", "2027-04", "2027-05"], 140, 1.5],
  ["g-ebike", ["2027-03", "2027-04", "2027-05"], 260, 2],
  ["m-season", ["2027-03", "2027-04"], 480, 5],
  ["m-new", ["2027-03", "2027-04", "2027-05"], 290, 3.2],
];

export const AD_MONTHS: readonly AdMonth[] = AD_PLAN.flatMap(([campaignId, months, cost, extra], c) =>
  months.map((month, m) => {
    const booked = ORDERS.filter((order) => order.campaignId === campaignId && order.date.startsWith(month));
    const claimedOrders = Math.max(2, Math.round(booked.length * extra));
    const average = booked.length ? booked.reduce((sum, order) => sum + order.net, 0) / booked.length : 420;
    return {
      campaignId,
      month,
      cost: cost + ((c * 17 + m * 23) % 40),
      claimedOrders,
      claimedNet: Math.round((claimedOrders * average) / 5) * 5,
    };
  }),
);

export const SPEICHENHOF: CrmData = {
  customers: CUSTOMERS,
  orders: ORDERS,
  offers: OFFERS,
  campaigns: CAMPAIGNS,
  adMonths: AD_MONTHS,
};
