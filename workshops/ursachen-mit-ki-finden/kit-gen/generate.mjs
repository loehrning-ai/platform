#!/usr/bin/env node
/**
 * Seeded generator of the twelve data files of Workshop 07 (the invented company Sivec Outdoor).
 * Writes workshops/ursachen-mit-ki-finden/kit-src/kit/data/*.csv and kit-de/data/*.csv; the bytes are identical in both
 * editions. mulberry32 gives the same sequence on every machine.
 *
 *   node workshops/ursachen-mit-ki-finden/kit-gen/generate.mjs            writes the files
 *   node workshops/ursachen-mit-ki-finden/kit-gen/generate.mjs --check    writes nothing, exits 1 when a file on disk differs
 *
 * Model (per country, day, device, source): sessions, carts (9 %), carts that reach the shipping step
 * (72 %), carts that pass it (80 %; heavy carts 38 % from the courier valid_from of their country), then
 * payment (hour model with one outage afternoon). Every count is a normal approximation with sd 0.3 times
 * the square root of its mean, rounded stochastically. Orders are cut from the counts; their lines are
 * drawn so that the weight band matches sum(qty x weight_g).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatCsv } from "./csv.mjs";
import * as plan from "./plan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const KIT_DIR = path.resolve(HERE, "../kit-src/kit");
export const KIT_DIR_DE = path.resolve(HERE, "../kit-src/kit-de");

/** The twelve data files, in the order the kit lists them. */
export const DATA_FILES = [
  "products.csv",
  "orders.csv",
  "order_lines.csv",
  "web_funnel_daily.csv",
  "meta_ads_daily.csv",
  "google_ads_daily.csv",
  "payments_hourly.csv",
  "stock_daily.csv",
  "courier_services.csv",
  "shipments.csv",
  "tickets.csv",
  "change_log.csv",
];

/** mulberry32: small seeded generator, the same sequence on every machine. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY_MS = 86_400_000;
const dayNumber = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY_MS);
const isoOf = (n) => new Date(n * DAY_MS).toISOString().slice(0, 10);
/** Monday is 0. */
const weekdayOf = (n) => (new Date(n * DAY_MS).getUTCDay() + 6) % 7;
const pad = (n) => String(n).padStart(2, "0");

export function simulate(seed = plan.SEED) {
  const rand = mulberry32(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const stoch = (x) => {
    const base = Math.floor(x);
    return base + (rand() < x - base ? 1 : 0);
  };
  /** A count with mean m: normal approximation, sd NOISE_SD times sqrt(m), stochastic rounding. */
  const cnt = (mean) => (mean <= 0 ? 0 : stoch(Math.max(0, mean + plan.NOISE_SD * Math.sqrt(mean) * normal())));
  const sum = (list) => list.reduce((s, v) => s + v, 0);
  const weightedIndex = (weights) => {
    let t = rand() * sum(weights);
    for (let i = 0; i < weights.length; i += 1) {
      t -= weights[i];
      if (t <= 0) return i;
    }
    return weights.length - 1;
  };
  const pickWeighted = (items, weights) => {
    const total = weights.reduce((sum, w) => sum + w, 0);
    let t = rand() * total;
    for (let i = 0; i < items.length; i += 1) {
      t -= weights[i];
      if (t <= 0) return items[i];
    }
    return items[items.length - 1];
  };

  const first = dayNumber(plan.FIRST_DAY);
  const last = dayNumber(plan.LAST_DAY);
  const days = [];
  for (let n = first; n <= last; n += 1) days.push(n);

  const productById = new Map(plan.PRODUCTS.map((p) => [p[0], { id: p[0], name: p[1], group: p[2], weight: p[3], price: p[4] }]));
  const idsOf = (group) => plan.PRODUCTS.filter((p) => p[2] === group).map((p) => p[0]);
  const GROUP_IDS = Object.fromEntries(plan.GROUPS.map((g) => [g, idsOf(g)]));
  const priceOn = (id, n) => {
    const p = productById.get(id);
    const price = p.group === plan.PRICE_CHANGE.group && n >= dayNumber(plan.PRICE_CHANGE.from) ? p.price * plan.PRICE_CHANGE.factor : p.price;
    return Math.round(price * 100) / 100;
  };

  const courierFrom = { DE: dayNumber(plan.EVENTS.courier_de), AT: dayNumber(plan.EVENTS.courier_at), NL: Infinity };
  const outageDay = dayNumber(plan.EVENTS.payment);
  const failShare = (n, hour) => (n === outageDay && hour >= plan.EVENTS.payment_from_hour && hour <= plan.EVENTS.payment_to_hour ? plan.PAYMENT_FAIL_OUTAGE : plan.PAYMENT_FAIL);
  const hourWeight = plan.HOUR_WEIGHT;
  const hourTotal = hourWeight.reduce((s, w) => s + w, 0);
  /** Chance that a cart at the payment step becomes an order on a given day. */
  const purchaseRate = (n) => {
    let q = 0;
    for (let h = 0; h < 24; h += 1) {
      const f = failShare(n, h);
      q += (hourWeight[h] / hourTotal) * plan.PAYMENT_COMPLETE * (1 - f + f * plan.PAYMENT_RETRY);
    }
    return q;
  };
  const orderHourWeights = (n) => hourWeight.map((w, h) => w * (1 - failShare(n, h) * (1 - plan.PAYMENT_RETRY)));

  const metaFrom = dayNumber(plan.META_CUT.from);
  const googleAtFrom = dayNumber(plan.GOOGLE_AT_BRAND.from);
  const stockoutFrom = dayNumber(plan.STOCKOUT.from);
  const stockoutTo = dayNumber(plan.STOCKOUT.to);
  const HOURS = [...Array(24).keys()];

  /* ── Order lines ─────────────────────────────────────────────────────────────────────────────── */
  const pick = (ids, weights, n) => {
    const out = ids.filter((id) => !(id === plan.STOCKOUT.product && n >= stockoutFrom && n <= stockoutTo));
    const w = out.map((id) => weights?.[ids.indexOf(id)] ?? 1);
    return pickWeighted(out, w);
  };
  const add = (lines, id, qty = 1) => {
    const hit = lines.find((line) => line[0] === id);
    if (hit) hit[1] += qty;
    else lines.push([id, qty]);
  };
  const weightOf = (lines) => lines.reduce((sum, [id, qty]) => sum + productById.get(id).weight * qty, 0);
  const oneOrTwo = (p) => (rand() < p ? 2 : 1);

  function lightLines(n) {
    const lines = [];
    const t = rand();
    if (t < 0.22) add(lines, pick(GROUP_IDS.packs.slice(0, 2), [0.55, 0.45], n));
    else if (t < 0.52) {
      add(lines, pick(GROUP_IDS.jackets, [0.28, 0.14, 0.22, 0.2, 0.16], n), oneOrTwo(0.12));
      if (rand() < 0.18) add(lines, pick(GROUP_IDS.socks, null, n), oneOrTwo(0.3));
    } else if (t < 0.68) {
      add(lines, pick(GROUP_IDS.poles, [0.35, 0.3, 0.1, 0.25], n), oneOrTwo(0.2));
      if (rand() < 0.15) add(lines, pick(GROUP_IDS.socks, null, n));
    } else if (t < 0.9) {
      add(lines, pick(GROUP_IDS.socks, [0.2, 0.3, 0.15, 0.1, 0.25], n), 1 + Math.floor(rand() * 4));
      if (rand() < 0.25) add(lines, pick(GROUP_IDS.socks, null, n));
    } else if (rand() < 0.5) {
      add(lines, pick(GROUP_IDS.jackets, null, n));
      add(lines, pick(GROUP_IDS.poles, null, n));
    } else {
      add(lines, pick(GROUP_IDS.packs.slice(0, 2), null, n));
      add(lines, pick(GROUP_IDS.socks, null, n));
    }
    return lines;
  }

  function heavyLines(n) {
    const lines = [];
    const tentWeight = n >= dayNumber(plan.PRICE_CHANGE.from) ? 0.24 * 0.985 : 0.24;
    const t = pickWeighted(["boots", "tent", "trek", "multi"], [0.32, tentWeight, 0.31, 0.07]);
    if (t === "boots") {
      add(lines, pick(GROUP_IDS.boots, [0.4, 0.35, 0.25], n), oneOrTwo(0.1));
      if (rand() < 0.15) add(lines, pick(GROUP_IDS.socks, null, n));
    } else if (t === "tent") {
      add(lines, pick(GROUP_IDS.tents, [0.4, 0.4, 0.2], n));
      if (rand() < 0.12) add(lines, pick(GROUP_IDS.poles, null, n));
    } else if (t === "trek") {
      add(lines, pick(GROUP_IDS.packs.slice(2), [0.55, 0.45], n));
      if (rand() < 0.05) add(lines, pick(GROUP_IDS.socks, null, n));
    } else {
      // A team order: three to five jackets.
      while (weightOf(lines) <= plan.RULES.weight_split_g) add(lines, pick(GROUP_IDS.jackets, null, n), 1 + Math.floor(rand() * 2));
    }
    return lines;
  }

  function composeLines(band, n) {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const lines = band === "over_2kg" ? heavyLines(n) : lightLines(n);
      const heavy = weightOf(lines) > plan.RULES.weight_split_g;
      if (heavy === (band === "over_2kg")) return lines;
    }
    throw new Error(`no ${band} basket after 50 attempts`);
  }

  /* ── Day loop ────────────────────────────────────────────────────────────────────────────────── */
  const funnel = [];
  const orderDrafts = [];
  const paymentRows = [];
  const dayCountry = new Map();
  const metaSessions = new Map();
  const googleSessions = new Map();

  for (const n of days) {
    const wd = plan.WEEKDAY_FACTOR[weekdayOf(n)];
    const trend = 1 + plan.TREND_PER_DAY * (n - first - 41);
    const date = isoOf(n);
    const q = purchaseRate(n);
    for (const country of plan.COUNTRIES) {
      const noise = 1 + plan.SESSION_DAY_NOISE * normal();
      const cells = [];
      for (const device of plan.DEVICES) {
        for (const source of plan.SOURCES) {
          let effect = 1;
          if (country === plan.META_CUT.country && source === "meta" && n >= metaFrom) effect = plan.META_CUT.factor;
          if (country === "AT" && source === "google" && n >= googleAtFrom) effect = plan.GOOGLE_AT_BRAND.factor;
          const mean = plan.BASE_SESSIONS[country] * wd * trend * noise * plan.DEVICE_SHARE[device] * plan.SOURCE_SHARE[country][source] * effect;
          const sessions = cnt(mean);
          const carts = sessions * plan.CART_RATE;
          const heavyShare = plan.HEAVY_CART_SHARE[country];
          const passHeavy = n >= courierFrom[country] ? plan.SHIPPING_PASS_HEAVY_AFTER : plan.SHIPPING_PASS;
          const shipH = carts * heavyShare * plan.SHIPPING_REACH;
          const shipL = carts * (1 - heavyShare) * plan.SHIPPING_REACH;
          const shipHi = stoch(shipH);
          const shipLi = stoch(shipL);
          cells.push({
            device, source, sessions, carts, shipHi, shipLi,
            payHf: shipH * passHeavy, payLf: shipL * plan.SHIPPING_PASS,
            payHi: Math.min(shipHi, stoch(shipH * passHeavy)), payLi: Math.min(shipLi, stoch(shipL * plan.SHIPPING_PASS)),
            ordH: 0, ordL: 0,
          });
        }
      }
      // Orders: one count per country, day and band (from the float means), then spread over the cells
      // in proportion to the room left at their payment step.
      for (const [key, capKey, orderKey] of [["payHf", "payHi", "ordH"], ["payLf", "payLi", "ordL"]]) {
        const total = cnt(sum(cells.map((cell) => cell[key])) * q);
        for (let i = 0; i < total; i += 1) {
          const room = cells.map((cell) => Math.max(0, cell[capKey] - cell[orderKey]));
          if (sum(room) > 0) cells[weightedIndex(room)][orderKey] += 1;
          else {
            const cell = cells[weightedIndex(cells.map((c) => c[key]))];
            cell[capKey] += 1;
            cell[orderKey] += 1;
          }
        }
      }
      let payTotal = 0;
      let metaTotal = 0;
      let googleTotal = 0;
      let ordersTotal = 0;
      for (const cell of cells) {
        const orders = cell.ordH + cell.ordL;
        let tracked = 0;
        for (let i = 0; i < orders; i += 1) if (rand() < plan.TRACKED_SHARE) tracked += 1;
        const pay = cell.payHi + cell.payLi;
        const ship = Math.max(cell.shipHi + cell.shipLi, pay);
        const carts = Math.max(stoch(cell.carts), ship);
        funnel.push([date, country, cell.device, cell.source, cell.sessions, carts, ship, pay, tracked]);
        payTotal += pay;
        ordersTotal += orders;
        if (cell.source === "meta") metaTotal += cell.sessions;
        if (cell.source === "google") googleTotal += cell.sessions;
        if (cell.ordH > 0) orderDrafts.push({ n, country, device: cell.device, source: cell.source, band: "over_2kg", count: cell.ordH });
        if (cell.ordL > 0) orderDrafts.push({ n, country, device: cell.device, source: cell.source, band: "up_to_2kg", count: cell.ordL });
      }
      dayCountry.set(`${date}|${country}`, ordersTotal);
      metaSessions.set(`${date}|${country}`, metaTotal);
      googleSessions.set(`${date}|${country}`, googleTotal);
      for (let h = 0; h < 24; h += 1) {
        const attempts = cnt((payTotal * plan.PAYMENT_ATTEMPTS_PER_CART * hourWeight[h]) / hourTotal);
        const failed = Math.min(attempts, cnt(attempts * failShare(n, h)));
        paymentRows.push([date, h, country, attempts, failed]);
      }
    }
  }

  /* ── Orders ──────────────────────────────────────────────────────────────────────────────────── */
  const orders = [];
  for (const draft of orderDrafts) {
    const hours = orderHourWeights(draft.n);
    for (let i = 0; i < draft.count; i += 1) {
      const hour = pickWeighted(HOURS, hours);
      const minute = Math.floor(rand() * 60);
      const second = Math.floor(rand() * 60);
      orders.push({
        n: draft.n,
        country: draft.country,
        device: draft.device,
        source: draft.source,
        band: draft.band,
        stamp: `${isoOf(draft.n)} ${pad(hour)}:${pad(minute)}:${pad(second)}`,
        lines: composeLines(draft.band, draft.n),
      });
    }
  }
  orders.sort((a, b) => (a.stamp < b.stamp ? -1 : a.stamp > b.stamp ? 1 : 0));
  const customersByCountry = { DE: [], AT: [], NL: [] };
  let customerCount = 0;
  const orderRows = [];
  const lineRows = [];
  orders.forEach((order, index) => {
    const id = `O-${String(100001 + index)}`;
    order.id = id;
    let customer;
    const pool = customersByCountry[order.country];
    if (pool.length > 0 && rand() < 0.25) customer = pool[Math.floor(rand() * pool.length)];
    else {
      customerCount += 1;
      customer = `C-${String(customerCount).padStart(5, "0")}`;
      pool.push(customer);
    }
    let total = 0;
    for (const [pid, qty] of order.lines) {
      const unit = priceOn(pid, order.n);
      total += unit * qty;
      lineRows.push([id, pid, qty, unit.toFixed(2)]);
    }
    orderRows.push([id, order.stamp, order.country, order.device, order.source, (Math.round(total * 100) / 100).toFixed(2), customer]);
  });

  /* ── Shipments ───────────────────────────────────────────────────────────────────────────────── */
  const courierRows = plan.COURIER.map((row) => ({
    id: row[0], country: row[1], band: row[2], daysMin: row[4], daysMax: row[5], from: dayNumber(row[7]), to: row[8] === "" ? Infinity : dayNumber(row[8]),
  }));
  const shipmentRows = [];
  for (const order of orders) {
    const service = courierRows.find((row) => row.country === order.country && row.band === order.band && order.n >= row.from && order.n <= row.to);
    if (!service) throw new Error(`no courier service for ${order.id}`);
    const dow = weekdayOf(order.n);
    const shipped = order.n + (dow === 4 ? 3 : dow === 5 ? 2 : 1);
    const delivered = shipped + service.daysMin + Math.floor(rand() * (service.daysMax - service.daysMin + 1));
    shipmentRows.push([order.id, service.id, isoOf(shipped), delivered > last ? "" : isoOf(delivered)]);
  }

  /* ── Ads ─────────────────────────────────────────────────────────────────────────────────────── */
  const metaRows = [];
  const googleRows = [];
  const CPC = { DE: 0.42, AT: 0.4, NL: 0.38 };
  for (const n of days) {
    const date = isoOf(n);
    for (const country of plan.COUNTRIES) {
      const orderCount = dayCountry.get(`${date}|${country}`);
      for (const [campaign, share] of [["meta_prospecting", 0.7], ["meta_retargeting", 0.3]]) {
        const clicks = cnt((metaSessions.get(`${date}|${country}`) * share) / 0.93);
        const impressions = cnt(clicks / 0.014);
        const spend = Math.round(clicks * CPC[country] * (1 + 0.03 * normal()) * 100) / 100;
        metaRows.push([date, campaign, country, spend.toFixed(2), impressions, clicks, cnt(orderCount * plan.CLAIM_META * share)]);
      }
      for (const [campaign, share] of [["google_brand", 0.3], ["google_shopping", 0.45], ["google_generic", 0.25]]) {
        const lift = country === "AT" && campaign === "google_brand" && n >= googleAtFrom ? 1.1 : 1;
        const clicks = cnt((googleSessions.get(`${date}|${country}`) * share * lift) / 0.95);
        const impressions = cnt(clicks / 0.03);
        const cpc = campaign === "google_brand" ? 0.25 : campaign === "google_shopping" ? 0.35 : 0.55;
        const spend = Math.round(clicks * cpc * (1 + 0.03 * normal()) * 100) / 100;
        googleRows.push([date, campaign, country, spend.toFixed(2), impressions, clicks, cnt(orderCount * plan.CLAIM_GOOGLE * share)]);
      }
    }
  }

  /* ── Stock ───────────────────────────────────────────────────────────────────────────────────── */
  const sold = new Map();
  for (const order of orders) for (const [pid, qty] of order.lines) sold.set(`${order.n}|${pid}`, (sold.get(`${order.n}|${pid}`) ?? 0) + qty);
  const stockRows = [];
  const onHand = new Map(plan.PRODUCTS.map((p) => [p[0], p[3] > 2000 ? 150 : 420]));
  for (const n of days) {
    for (const [pid, , , weight] of plan.PRODUCTS) {
      let value = onHand.get(pid) - (sold.get(`${n}|${pid}`) ?? 0);
      if (value < (weight > 2000 ? 40 : 120)) value += weight > 2000 ? 120 : 400;
      onHand.set(pid, value);
      const out = pid === plan.STOCKOUT.product && n >= stockoutFrom && n <= stockoutTo;
      stockRows.push([isoOf(n), pid, out ? 0 : value]);
    }
  }

  /* ── Tickets ─────────────────────────────────────────────────────────────────────────────────── */
  const plantedDay = dayNumber(plan.PLANTED.count_through) + 1;
  const afterTwo = dayNumber(plan.EVENTS.courier_de);
  const atTicketFrom = dayNumber(plan.EVENTS.courier_at) + 2;
  const ticketCountry = () => pickWeighted(plan.COUNTRIES, [0.56, 0.24, 0.2]);
  const categories = Object.keys(plan.TICKET_CATEGORY_WEIGHT);
  const planted = { hour: 7 + Math.floor(rand() * 3), minute: Math.floor(rand() * 60), second: Math.floor(rand() * 60) };
  const ticketTime = (n) => {
    const hour = pickWeighted(HOURS, [0, 0, 0, 0, 0, 0, 0, 1, 3, 5, 6, 6, 5, 5, 5, 5, 5, 5, 5, 5, 4, 3, 1, 0]);
    const hh = n === plantedDay ? Math.max(hour, planted.hour + 1) : hour;
    return `${isoOf(n)} ${pad(hh)}:${pad(Math.floor(rand() * 60))}:${pad(Math.floor(rand() * 60))}`;
  };
  const makeTicket = (n, country, category) => {
    const options = plan.TICKET_TEMPLATES[category];
    const [subject, body, bodyEn] = options[Math.floor(rand() * options.length)];
    const german = country !== "NL";
    return {
      n, country, category,
      stamp: ticketTime(n),
      subject: german ? subject : SUBJECT_EN[category],
      body: german ? body : bodyEn,
      body_en: bodyEn,
    };
  };
  const SUBJECT_EN = { order_status: "Order status", returns: "Return", sizing: "Size question", product_question: "Product question", damaged: "Damaged item", payment_issue: "Payment", delivery_time_question: "Delivery time" };
  const noDeliveryNow = (country, n) => country === "DE" && n >= afterTwo;
  const tickets = [];
  const wdMean = plan.WEEKDAY_FACTOR.reduce((s, v) => s + v, 0) / 7;
  for (const n of days) {
    const rate = (5.8 * plan.WEEKDAY_FACTOR[weekdayOf(n)]) / wdMean;
    const count = cnt(rate);
    for (let i = 0; i < count; i += 1) {
      const country = ticketCountry();
      const weights = categories.map((c) => (c === "delivery_time_question" && noDeliveryNow(country, n) ? 0 : plan.TICKET_CATEGORY_WEIGHT[c]));
      tickets.push(makeTicket(n, country, pickWeighted(categories, weights)));
    }
    if (n >= plantedDay) {
      const extraDe = cnt(n === plantedDay ? 1.0 : 1.8);
      for (let i = 0; i < extraDe; i += 1) tickets.push(makeTicket(n, "DE", "delivery_time_question"));
    }
    if (n >= atTicketFrom) for (let i = cnt(0.6); i > 0; i -= 1) tickets.push(makeTicket(n, "AT", "delivery_time_question"));
  }
  // Pin the count through 3.11. to 371 so that the next ticket is T-0372.
  const through = dayNumber(plan.PLANTED.count_through);
  const earlyCount = () => tickets.filter((t) => t.n <= through).length;
  while (earlyCount() > plan.PLANTED.count) {
    const early = tickets.filter((t) => t.n <= through);
    tickets.splice(tickets.indexOf(early[Math.floor(rand() * early.length)]), 1);
  }
  while (earlyCount() < plan.PLANTED.count) {
    const n = first + Math.floor(rand() * (through - first + 1));
    const country = ticketCountry();
    const allowed = categories.filter((c) => !(c === "delivery_time_question" && noDeliveryNow(country, n)));
    tickets.push(makeTicket(n, country, pickWeighted(allowed, allowed.map((c) => plan.TICKET_CATEGORY_WEIGHT[c]))));
  }
  tickets.push({
    n: plantedDay, country: plan.PLANTED.country, category: plan.PLANTED.category,
    stamp: `${isoOf(plantedDay)} ${pad(planted.hour)}:${pad(planted.minute)}:${pad(planted.second)}`,
    subject: plan.PLANTED.subject, body: plan.PLANTED.body, body_en: plan.PLANTED.body_en,
  });
  tickets.sort((a, b) => (a.stamp < b.stamp ? -1 : a.stamp > b.stamp ? 1 : 0));
  const ticketRows = tickets.map((t, index) => {
    const num = String(index + 1).padStart(4, "0");
    return [`T-${num}`, t.stamp, t.country, t.category, t.subject, t.body, t.body_en, `kunde-${num}@mail.example`];
  });

  return {
    products: plan.PRODUCTS.map((p) => [p[0], p[1], p[2], p[3], p[4].toFixed(2)]),
    orders: orderRows,
    order_lines: lineRows,
    web_funnel_daily: funnel,
    meta_ads_daily: metaRows,
    google_ads_daily: googleRows,
    payments_hourly: paymentRows,
    stock_daily: stockRows,
    courier_services: plan.COURIER.map((c) => [...c]),
    shipments: shipmentRows,
    tickets: ticketRows,
    change_log: plan.CHANGE_LOG.map((c) => [...c]),
  };
}

export const HEADERS = {
  products: ["product_id", "name", "group", "weight_g", "price_eur"],
  orders: ["order_id", "created_at", "country", "device", "source", "total_eur", "customer_ref"],
  order_lines: ["order_id", "product_id", "qty", "unit_price_eur"],
  web_funnel_daily: ["date", "country", "device", "source", "sessions", "carts", "shipping_step", "payment_step", "purchases_tracked"],
  meta_ads_daily: ["date", "campaign", "country", "spend_eur", "impressions", "clicks", "purchases_reported"],
  google_ads_daily: ["date", "campaign", "country", "spend_eur", "impressions", "clicks", "conversions_reported"],
  payments_hourly: ["date", "hour", "country", "attempts", "failed"],
  stock_daily: ["date", "product_id", "on_hand"],
  courier_services: ["service_id", "country", "weight_band", "service_name", "days_min", "days_max", "cost_eur", "valid_from", "valid_to"],
  shipments: ["order_id", "service_id", "shipped_on", "delivered_on"],
  tickets: ["ticket_id", "created_at", "country", "category", "subject", "body", "body_en", "customer_email"],
  change_log: ["change_id", "changed_at", "source", "scope", "text"],
};

/** The twelve files as {file name: text} for a seed. */
export function renderAll(seed = plan.SEED) {
  const tables = simulate(seed);
  return Object.fromEntries(
    DATA_FILES.map((file) => {
      const name = file.replace(/\.csv$/, "");
      return [file, formatCsv(HEADERS[name], tables[name])];
    }),
  );
}

export function checkAll(seed = plan.SEED) {
  const files = renderAll(seed);
  const differing = [];
  let count = 0;
  for (const dir of [KIT_DIR, KIT_DIR_DE]) {
    for (const [file, text] of Object.entries(files)) {
      count += 1;
      const target = path.join(dir, "data", file);
      if (!existsSync(target) || readFileSync(target, "utf8") !== text) differing.push(path.relative(path.resolve(HERE, "../../.."), target));
    }
  }
  return { count, differing };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const { count, differing } = checkAll();
    console.log(`${count - differing.length} of ${count} data files equal the generator output (seed ${plan.SEED}).`);
    for (const file of differing) console.log(`differs: ${file}`);
    process.exit(differing.length === 0 ? 0 : 1);
  }
  const files = renderAll();
  for (const dir of [KIT_DIR, KIT_DIR_DE]) {
    mkdirSync(path.join(dir, "data"), { recursive: true });
    for (const [file, text] of Object.entries(files)) writeFileSync(path.join(dir, "data", file), text);
  }
  console.log(`wrote ${DATA_FILES.length} files into both kits (seed ${plan.SEED}).`);
}
