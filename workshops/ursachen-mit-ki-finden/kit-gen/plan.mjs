/**
 * The plan of the invented company Sivec Outdoor d.o.o. (Skopje, 41 people, online shop for trail and
 * hiking gear): dates, rules, catalogue, courier rows, change log, planted ticket, the model constants of
 * the generator and the target bands the seed must satisfy. Everything here is invented for the exercise.
 *
 * The target bands were written BEFORE the seed search (see CHANGELOG.md of the kit): the search only
 * picks a seed for which every band holds; it never moves a band.
 */

/** The chosen seed (written by seed-search.mjs; the attempts are in the kit's CHANGELOG.md). */
export const SEED = 21;
/** What seed-search.mjs found (bands first, search second): seeds 1 to 120, nine fit, the one nearest the band middles is chosen. */
export const SEED_SEARCH = { from: 1, to: 120, fits: [3, 17, 21, 52, 53, 68, 72, 84, 109], chosen: 21 };

export const FIRST_DAY = "2026-09-01";
export const LAST_DAY = "2026-11-22";
export const COUNTRIES = ["DE", "AT", "NL"];
export const DEVICES = ["mobile", "desktop", "tablet"];
export const SOURCES = ["meta", "google", "organic", "direct", "email"];
export const BANDS = ["up_to_2kg", "over_2kg"];

/** The rules the kit prints (METHODS.md, tools/digest.json) and every count uses. */
export const RULES = {
  low_day_pct: 85,
  baseline_weeks: 4,
  change_window_days: 14,
  weight_split_g: 2000,
  flag_day_pct: 70,
  flag_orders_short: 8,
  flag_days: 2,
  volume_pct: 40,
  volume_min_rows: 20,
  announce_days: 14,
  level_pct: -20,
  down_pct: -35,
  fall_pct: -15,
  small_share_pct: 25,
  briefing_max_lines: 12,
};

export const COMPANY = {
  name: "Sivec Outdoor d.o.o.",
  city: "Skopje",
  people: 41,
};

/** The 24 products: [id, name, group, weight_g (shipping weight with box), price_eur]. */
export const PRODUCTS = [
  ["P01", "Pelister Trail Boot", "boots", 2180, 139],
  ["P02", "Korab High Boot", "boots", 2290, 189],
  ["P03", "Galicica Low Boot", "boots", 2110, 119],
  ["P04", "Jakupica 2P Tent", "tents", 2650, 229],
  ["P05", "Bistra 3P Tent", "tents", 3400, 329],
  ["P06", "Desat 4P Tent", "tents", 4050, 449],
  ["P07", "Mavrovo Day Pack 20", "packs", 780, 59],
  ["P08", "Baba Day Pack 28", "packs", 850, 79],
  ["P09", "Korab Trek Pack 55", "packs", 2300, 169],
  ["P10", "Sar Trek Pack 70", "packs", 2480, 199],
  ["P11", "Pelister Rain Jacket", "jackets", 640, 149],
  ["P12", "Korab Shell Jacket", "jackets", 690, 219],
  ["P13", "Galicica Fleece", "jackets", 520, 89],
  ["P14", "Bistra Light Jacket", "jackets", 460, 99],
  ["P15", "Desat Down Jacket", "jackets", 700, 179],
  ["P16", "Mavrovo Hiking Pole", "poles", 500, 59],
  ["P17", "Baba Pole Pro", "poles", 560, 89],
  ["P18", "Sar Carbon Pole", "poles", 520, 129],
  ["P19", "Jakupica Folding Pole", "poles", 590, 99],
  ["P20", "Trail Sock Light", "socks", 110, 14],
  ["P21", "Trail Sock Wool", "socks", 140, 19],
  ["P22", "Hiker Sock High", "socks", 150, 21],
  ["P23", "Liner Sock", "socks", 100, 11],
  ["P24", "Merino Sock", "socks", 130, 24],
];
export const GROUPS = ["boots", "tents", "packs", "jackets", "poles", "socks"];
/** The sock that is out of stock from 13.10. to 15.10. (harmless realism). */
export const STOCKOUT = { product: "P23", from: "2026-10-13", to: "2026-10-15" };
/** Price list of 16.10.: tents plus 5 % (a red herring: too early, all countries). */
export const PRICE_CHANGE = { from: "2026-10-16", group: "tents", factor: 1.05 };

/** The 9 courier rows: [id, country, band, service_name, days_min, days_max, cost_eur, valid_from, valid_to]. */
export const COURIER = [
  ["CS-01", "DE", "up_to_2kg", "Parcel Standard", 2, 3, "6.20", "2026-01-01", ""],
  ["CS-02", "DE", "over_2kg", "Parcel Plus", 2, 3, "11.40", "2026-01-01", "2026-11-01"],
  ["CS-03", "DE", "over_2kg", "Parcel Saver", 7, 9, "8.90", "2026-11-02", ""],
  ["CS-04", "AT", "up_to_2kg", "Parcel Standard", 2, 4, "6.80", "2026-01-01", ""],
  ["CS-05", "AT", "over_2kg", "Parcel Plus", 2, 3, "11.90", "2026-01-01", "2026-11-08"],
  ["CS-06", "AT", "over_2kg", "Parcel Saver", 7, 9, "9.20", "2026-11-09", ""],
  ["CS-07", "NL", "up_to_2kg", "Parcel Standard", 3, 4, "7.10", "2026-01-01", ""],
  ["CS-08", "NL", "over_2kg", "Parcel Standard", 3, 4, "10.10", "2026-01-01", "2026-11-01"],
  ["CS-09", "NL", "over_2kg", "Parcel Standard", 3, 4, "10.30", "2026-11-02", ""],
];

/** The 9 change log rows: [id, changed_at, source, scope, text]. No courier row (asserted). */
export const CHANGE_LOG = [
  ["CH-01", "2026-09-14 09:30", "deploy", "all", "product pages: size table"],
  ["CH-02", "2026-10-08 08:15", "deploy", "all", "image cache"],
  ["CH-03", "2026-10-16 07:00", "price_list", "all", "price list: tents plus 5 percent"],
  ["CH-04", "2026-10-27 10:00", "google_ads", "AT", "brand campaign: budget plus 10 percent"],
  ["CH-05", "2026-11-03 10:20", "deploy", "all", "checkout: new shipping step layout"],
  ["CH-06", "2026-11-05 09:00", "meta_ads", "DE", "campaigns: budget minus 30 percent"],
  ["CH-07", "2026-11-06 14:00", "payment", "all", "payment provider incident, 14:00 to 18:59"],
  ["CH-08", "2026-11-12 11:45", "google_ads", "DE", "shopping campaign: new bid strategy"],
  ["CH-09", "2026-11-19 15:10", "deploy", "all", "footer links"],
];

/** The dates the case turns on. */
export const EVENTS = {
  deploy: "2026-11-03",
  meta: "2026-11-05",
  payment: "2026-11-06",
  payment_from_hour: 14,
  payment_to_hour: 18,
  courier_de: "2026-11-02",
  courier_at: "2026-11-09",
  price: "2026-10-16",
  google_at: "2026-10-27",
};

/** The planted ticket T-0372: the id is pinned by the ticket count through 3.11. */
export const PLANTED = {
  ticket_id: "T-0372",
  count_through: "2026-11-03",
  count: 371,
  country: "DE",
  category: "delivery_time_question",
  subject: "Lieferzeit im Versand-Schritt",
  body: "Seit Montag zeigt euer Versand-Schritt 7 bis 9 Tage. Ist das ein Fehler? Ich brauche die Stiefel am Wochenende.",
  body_en: "Since Monday your shipping step says 7 to 9 days. Is that a bug? I need the boots for the weekend.",
  customer_email: "kunde-0372@mail.example",
};

/* ── Model constants of the generator ─────────────────────────────────────────────────────────────── */

/** Weekday factors, Monday first. */
export const WEEKDAY_FACTOR = [1.0, 0.97, 0.95, 0.98, 1.05, 1.12, 1.15];
export const BASE_SESSIONS = { DE: 1500, AT: 700, NL: 580 };
export const TREND_PER_DAY = 0.0004;
export const SESSION_DAY_NOISE = 0.01;
export const DEVICE_SHARE = { mobile: 0.62, desktop: 0.33, tablet: 0.05 };
export const SOURCE_SHARE = {
  DE: { meta: 0.2, google: 0.22, organic: 0.3, direct: 0.2, email: 0.08 },
  AT: { meta: 0.17, google: 0.25, organic: 0.3, direct: 0.2, email: 0.08 },
  NL: { meta: 0.17, google: 0.23, organic: 0.32, direct: 0.2, email: 0.08 },
};
export const META_CUT = { country: "DE", from: "2026-11-05", factor: 0.7 };
export const GOOGLE_AT_BRAND = { from: "2026-10-27", factor: 1.033 };
export const CART_RATE = 0.09;
export const HEAVY_CART_SHARE = { DE: 0.37, AT: 0.38, NL: 0.35 };
export const SHIPPING_REACH = 0.72;
export const SHIPPING_PASS = 0.8;
export const SHIPPING_PASS_HEAVY_AFTER = 0.38;
export const PAYMENT_COMPLETE = 0.92;
export const PAYMENT_RETRY = 0.5;
export const PAYMENT_ATTEMPTS_PER_CART = 2.2;
export const PAYMENT_FAIL = 0.03;
export const PAYMENT_FAIL_OUTAGE = 0.42;
export const TRACKED_SHARE = 0.965;
/** Counts are normal approximations: sd = NOISE_SD times the square root of the mean. */
export const NOISE_SD = 0.3;
/** Share of the day's carts per hour (hours 0 to 23), CET. */
export const HOUR_WEIGHT = [1, 1, 0.5, 0.5, 0.5, 1, 2, 4, 6, 7, 7, 7, 6, 6, 6, 6, 6, 7, 8, 9, 10, 9, 6, 3];
/** Claims of the ad platforms per shop order (both claim the same order). */
export const CLAIM_META = 0.58;
export const CLAIM_GOOGLE = 0.67;

/* ── Target bands (written before the seed search) ────────────────────────────────────────────────── */

/** [min, max] for numbers; exact values for dates and strings. Every band is asserted by a test. */
export const BAND = {
  "rows.orders": [10000, 11000],
  "problem.de_per_day_base": [70, 75],
  "problem.de_drop_pct": [22, 24],
  "problem.first_low_day": "2026-11-02",
  "problem.nl_change_pct": [-3, 3],
  "join.de_heavy_per_day_base": [24, 28],
  "join.de_heavy_per_day_after": [10, 14],
  "join.de_light_change_pct": [-8, -2],
  "join.funnel_de_ship_pass_base_pct": [78, 81],
  "join.funnel_de_ship_pass_after_pct": [63, 67],
  "pareto.top_segment": "DE over_2kg",
  "pareto.top_share_pct": [80, 90],
  "pareto.second_segment": "DE up_to_2kg",
  "pareto.second_share_pct": [6, 15],
  "prediction.at_heavy_per_day_base": [11, 14],
  "prediction.at_heavy_per_day_after": [5.5, 8],
  "prediction.at_first_low_day": "2026-11-09",
  "prediction.nl_heavy_change_pct": [-5, 5],
  "digest.de_first_flag_asof": "2026-11-04",
  "digest.at_first_flag_asof": "2026-11-11",
  "digest.flags_before": 0,
  "payment.outage_fail_share_pct": [38, 46],
  "payment.other_fail_share_pct": [2, 4],
  "meta.de_sessions_change_pct": [-33, -27],
  "funnel.tracked_pct_of_orders": [95, 98],
  "platform.reported_pct_of_orders": [115, 135],
  "tickets.de_delivery_per_day_before": [0, 0.3],
  "tickets.de_delivery_per_day_after_min": 1.5,
};

/* ── The five suspects (texts of expected.json, English; the kit prose says the same in German) ─────── */

export const SUSPECTS = ["deploy", "meta", "payment", "goods_demand", "delivery"];

export const WHYS = [
  "Orders over 2 kg break off in the shipping step, light ones do not (orders, order_lines, products; web_funnel_daily.shipping_step and payment_step).",
  "Since 2026-11-02 the shipping step shows 7 to 9 days for them instead of 2 to 3 (courier_services.days_min, days_max; support ticket T-0372).",
  "The courier service for parcels over 2 kg was switched to the cheaper tariff, 2.50 EUR less per parcel (courier_services.cost_eur, valid_from).",
  "The switch is in no change log, only in the courier portal (change_log has no courier row).",
  "Nobody puts supplier and contract data next to the orders every morning (no check exists; the morning briefing is the fix).",
];

/* ── Ticket text (invented; DE for DE and AT, English for NL) ─────────────────────────────────────── */

export const TICKET_TEMPLATES = {
  order_status: [
    ["Bestellstatus", "Wo ist meine Bestellung? Ich habe noch keine Versandmail bekommen.", "Where is my order? I have not received a shipping e-mail yet."],
    ["Bestellung geändert", "Kann ich die Adresse meiner Bestellung noch ändern?", "Can I still change the address of my order?"],
  ],
  returns: [
    ["Rücksendung", "Wie schicke ich die Jacke zurück? Sie passt nicht.", "How do I send the jacket back? It does not fit."],
    ["Rückerstattung", "Wann bekomme ich mein Geld nach der Rücksendung?", "When do I get my money after the return?"],
  ],
  sizing: [
    ["Größe", "Fallen die Stiefel groß oder klein aus?", "Do the boots run large or small?"],
    ["Größentabelle", "Ich finde die Größentabelle für die Jacken nicht.", "I cannot find the size table for the jackets."],
  ],
  product_question: [
    ["Frage zum Produkt", "Ist das Zelt für den Winter geeignet?", "Is the tent suitable for winter?"],
    ["Frage zum Produkt", "Gibt es die Wanderstöcke einzeln?", "Are the hiking poles sold singly?"],
  ],
  damaged: [["Beschädigt", "Ein Reißverschluss an der Jacke klemmt schon beim ersten Mal.", "A zip on the jacket jams the first time."]],
  payment_issue: [["Zahlung", "Meine Zahlung wurde abgelehnt, aber das Geld ist weg.", "My payment was declined but the money is gone."]],
  delivery_time_question: [
    ["Lieferzeit", "Wie lange dauert die Lieferung nach Hause? Im Shop steht eine lange Zeit.", "How long does delivery to my home take? The shop shows a long time."],
    ["Lieferzeit", "Stimmt die Lieferzeit im Versand-Schritt? Sie kommt mir sehr lang vor.", "Is the delivery time in the shipping step right? It looks very long."],
  ],
};
export const TICKET_CATEGORY_WEIGHT = {
  order_status: 0.3,
  returns: 0.18,
  sizing: 0.14,
  product_question: 0.16,
  damaged: 0.07,
  payment_issue: 0.06,
  delivery_time_question: 0.04,
};

/* ── The daily system (round 4, additive: no data file changes) ───────────────────────────────────── */

/** How a briefing judges its data before any movement (kit-gen/briefing/digest.*.json "health"; the daily tables are six). */
export const HEALTH = {
  event_tables: { shipments: "shipped_on", tickets: "created_at" },
  max_age_days: { shipments: 3 },
  default_max_age_days: 1,
  flag_needs: ["orders", "order_lines", "products", "change_log", "courier_services"],
};

/** The two data health samples, both written on the morning Germany is first flagged (digest.de_first_flag_asof). */
export const HEALTH_SAMPLES = {
  missing: { id: "2026-11-04-missing", skip: ["courier_services", "shipments"], stop: null },
  stale: { id: "2026-11-04-stale", skip: ["courier_services", "shipments"], stop: { table: "meta_ads_daily", from: "2026-11-02" } },
};

/**
 * The four invented meeting transcripts in notes/ (role initials, never names). The kit-src text holds the
 * transcript; these are the facts the answer key states about it. The quotes are built from the courier and change
 * log rows, so a date in a quote can never drift from the data.
 */
export const NOTES = {
  files: {
    logistics: "notes/2026-10-27-logistics.txt",
    tech: "notes/2026-11-03-tech.txt",
    marketing: "notes/2026-11-05-marketing.txt",
    weekly: "notes/2026-11-10-weekly.txt",
  },
  decision: { file: "logistics", line: "00:03:51", role: "LOG" },
  consensus: { file: "weekly", line: "00:05:18" },
  /** The planned saving is what the team could see on that day: the four weeks of heavy parcels before the meeting. */
  saving_window_days: 28,
  /** German days end with a dot ("9.11."), so the German quotes need no second one. */
  quotes: {
    decision: {
      de: (de, at) => `Der läuft bei denen als Standard, dann passt das mit der Lieferzeit. Wir stellen alles über zwei Kilo um: Deutschland ab ${de}, Österreich ab ${at}`,
      en: (de, at) => `It runs as their standard service, so the delivery time will be fine. We move everything over two kilos: Germany from ${de}, Austria from ${at}.`,
    },
    consensus: {
      de: (deploy) => `Dann halten wir fest: Es liegt wahrscheinlich am Checkout-Deploy vom ${deploy}`,
      en: (deploy) => `So we write it down: most likely it is the checkout deploy of ${deploy}.`,
    },
  },
};
