/**
 * Every question the CRM asks its data, once as SQL and once in TypeScript.
 * The page runs `run`, the starter app runs `sql` on SQLite; the test proves
 * that both return the same rows. A row has the column names of the SQL.
 *
 * Rules that several queries share:
 * - "12 months" are the 12 months up to and including today.
 * - The usual gap of a customer is the average number of days between two
 *   orders in those 12 months. The time since the last order does not count,
 *   otherwise a customer who stays away would slowly make that look normal.
 * - A customer is quiet when the last order is longer ago than 1.5 times the
 *   usual gap. With fewer than 4 orders there is no usual gap to speak of.
 * - An offer waits when it was sent and nobody wrote or called for 10 days.
 */
import type { Locale } from "@/lib/i18n/locale";
import { isoDay, dayNumber } from "./data/speichenhof";
import { TODAY, type AdPlatform, type CrmData, type CustomerKind, type OfferStage, type Order, type ProductGroup } from "./data/types";

export type TableName = "customers" | "orders" | "offers" | "campaigns" | "ad_months";

export interface QueryOptions {
  /** The parameter `:today`. */
  readonly today?: string;
  /** Language of the offer titles and campaign names; the tables hold one language. */
  readonly locale?: Locale;
}

export interface Query<Row> {
  readonly id: string;
  /** SQLite. `:today` is an ISO date and appears only where it is needed. */
  readonly sql: string;
  readonly tables: readonly TableName[];
  readonly run: (data: CrmData, options?: QueryOptions) => readonly Row[];
}

// Rows -----------------------------------------------------------------------

export interface CustomerRow {
  readonly id: string;
  readonly name: string;
  readonly city: string;
  readonly kind: CustomerKind;
  readonly contact: string;
  readonly email: string;
  readonly since: string;
  readonly owner: string;
  /** Null when there was no order in 12 months. */
  readonly last_order: string | null;
  readonly days_since: number | null;
  readonly orders: number;
  readonly net: number;
  /** Days, not rounded. Null below two orders. */
  readonly usual_gap: number | null;
}

export interface CustomerMonthRow {
  readonly customer_id: string;
  /** "2027-05" */
  readonly month: string;
  readonly orders: number;
  readonly net: number;
}

export interface OfferRow {
  readonly id: string;
  readonly customer_id: string;
  readonly name: string;
  readonly title: string;
  readonly net: number;
  readonly stage: OfferStage;
  readonly created: string;
  readonly touched: string;
  /** Days since the last mail or call. */
  readonly days: number;
}

export interface CallRow {
  readonly reason: "quiet" | "offer";
  readonly customer_id: string;
  readonly name: string;
  readonly contact: string;
  readonly owner: string;
  readonly offer_id: string | null;
  readonly title: string | null;
  /** Days since the last order, or since the last mail or call about the offer. */
  readonly days: number;
  readonly usual_gap: number | null;
  /** Revenue of 12 months, or the amount of the offer. */
  readonly net: number;
  /** Date of the last order, or of the last mail or call. */
  readonly last: string;
}

export interface AdsRow {
  readonly campaign_id: string;
  readonly platform: AdPlatform;
  readonly name: string;
  readonly cost: number;
  readonly claimed_orders: number;
  readonly claimed_net: number;
  readonly booked_orders: number;
  readonly booked_net: number;
  /** Booked orders from customers who had ordered before. */
  readonly known_orders: number;
}

/** An order after a click on an ad. */
export interface AdsOrderRow {
  readonly id: string;
  readonly date: string;
  readonly campaign_id: string;
  readonly customer_id: string;
  readonly name: string;
  readonly net: number;
  /** 1 when the customer had ordered before. */
  readonly is_known: number;
}

export interface WeekRow {
  /** Monday of the week. */
  readonly monday: string;
  readonly orders: number;
  readonly net: number;
}

export interface WeekGroupRow {
  readonly product_group: ProductGroup;
  readonly orders: number;
  readonly net: number;
  /** Average of the eight weeks before. */
  readonly usual_orders: number;
  readonly usual_net: number;
}

export interface WeekOrderRow {
  readonly id: string;
  readonly date: string;
  readonly customer_id: string;
  readonly name: string;
  readonly product_group: ProductGroup;
  readonly net: number;
}

export interface QuietRow {
  readonly customer_id: string;
  readonly name: string;
  readonly last_order: string;
  readonly days: number;
  readonly usual_gap: number;
  readonly net: number;
  /** 1 when the customer was not quiet seven days ago. */
  readonly is_new: number;
}

export interface WeekOfferRow {
  readonly id: string;
  readonly customer_id: string;
  readonly name: string;
  readonly title: string;
  readonly net: number;
  readonly state: "won" | "lost" | "waiting";
  readonly touched: string;
  readonly days: number;
}

export interface WeekAdsRow {
  readonly platform: AdPlatform;
  readonly month: string;
  readonly cost: number;
  readonly claimed_orders: number;
  readonly booked_orders: number;
}

export interface TopCustomerRow {
  readonly customer_id: string;
  readonly name: string;
  readonly orders: number;
  readonly net: number;
  /** Revenue of all customers. */
  readonly total: number;
}

/** One order of a quiet customer; the last three columns repeat per customer. */
export interface QuietOrderRow {
  readonly customer_id: string;
  readonly name: string;
  readonly date: string;
  readonly days: number;
  readonly usual_gap: number;
  readonly net_year: number;
}

export interface TopShareRow {
  readonly customer_id: string;
  readonly name: string;
  readonly net: number;
  readonly total: number;
}

export interface MonthRow {
  readonly month: string;
  readonly orders: number;
  readonly net: number;
}

export interface HalfYearGroupRow {
  readonly product_group: ProductGroup;
  readonly net_before: number;
  readonly net_after: number;
}

export interface HalfYearCustomerRow {
  readonly customer_id: string;
  readonly name: string;
  readonly net_before: number;
  readonly net_after: number;
  /** The same for all customers together. */
  readonly all_before: number;
  readonly all_after: number;
}

export interface OfferDaysRow {
  readonly id: string;
  readonly customer_id: string;
  readonly name: string;
  readonly title: string;
  readonly net: number;
  readonly created: string;
  readonly won: string;
  readonly days: number;
}

export interface OpenOfferRow {
  readonly id: string;
  readonly customer_id: string;
  readonly name: string;
  readonly title: string;
  readonly net: number;
  readonly stage: OfferStage;
  readonly days: number;
}

// Dates and rules ------------------------------------------------------------

export const QUIET_FACTOR = 1.5;
export const QUIET_MIN_ORDERS = 4;
export const OFFER_WAIT_DAYS = 10;

const daysBetween = (from: string, to: string): number => dayNumber(to) - dayNumber(from);
const addDays = (iso: string, days: number): string => isoDay(dayNumber(iso) + days);

/** Like `date(:today, '-6 months')` in SQLite, including its overflow at the end of a month. */
function addMonths(iso: string, months: number): string {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + months, day)).toISOString().slice(0, 10);
}

const monthStart = (iso: string): string => `${iso.slice(0, 7)}-01`;

/** Monday of the week the day belongs to. */
export function mondayOf(iso: string): string {
  const day = dayNumber(iso);
  return isoDay(day - ((new Date(day * 86_400_000).getUTCDay() + 6) % 7));
}

/** The last `count` calendar months including the one of `today`, oldest first: "2026-07" to "2027-06". */
export function lastMonths(count: number, today: string = TODAY): readonly string[] {
  return Array.from({ length: count }, (_, i) => addMonths(monthStart(today), i + 1 - count).slice(0, 7));
}

/** The rule for a quiet customer, for rows of the query `customers`. */
export function isQuiet(row: Pick<CustomerRow, "orders" | "days_since" | "usual_gap">): boolean {
  return (
    row.orders >= QUIET_MIN_ORDERS &&
    row.days_since !== null &&
    row.usual_gap !== null &&
    row.days_since > QUIET_FACTOR * row.usual_gap
  );
}

const sum = <T,>(rows: readonly T[], value: (row: T) => number): number =>
  rows.reduce((total, row) => total + value(row), 0);

/** Plain byte order, the same as SQLite's. `localeCompare` would sort differently. */
const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function groupBy<T, K>(rows: readonly T[], key: (row: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const row of rows) {
    const list = groups.get(key(row));
    if (list) list.push(row);
    else groups.set(key(row), [row]);
  }
  return groups;
}

const yearOrders = (data: CrmData, today: string): readonly Order[] =>
  data.orders.filter((order) => order.date > addMonths(today, -12) && order.date <= today);

interface Rhythm {
  readonly last: string;
  readonly days: number;
  readonly orders: number;
  readonly net: number;
  readonly gap: number | null;
}

function rhythms(data: CrmData, today: string): Map<string, Rhythm> {
  const result = new Map<string, Rhythm>();
  for (const [customerId, orders] of groupBy(yearOrders(data, today), (order) => order.customerId)) {
    const dates = orders.map((order) => order.date).sort(byText);
    const first = dates[0] ?? today;
    const last = dates.at(-1) ?? today;
    result.set(customerId, {
      last,
      days: daysBetween(last, today),
      orders: orders.length,
      net: sum(orders, (order) => order.net),
      gap: orders.length > 1 ? daysBetween(first, last) / (orders.length - 1) : null,
    });
  }
  return result;
}

function names(data: CrmData): (customerId: string) => string {
  const byId = new Map(data.customers.map((customer) => [customer.id, customer.name]));
  return (customerId) => byId.get(customerId) ?? "";
}

/** The part every query about rhythm starts with. */
const RHYTHM_SQL = `WITH rhythm AS (
  SELECT
    customer_id,
    MAX(date) AS last_order,
    COUNT(*) AS orders,
    SUM(net) AS net,
    julianday(:today) - julianday(MAX(date)) AS days,
    -- From the first to the last order, divided by the gaps in between.
    (julianday(MAX(date)) - julianday(MIN(date))) / NULLIF(COUNT(*) - 1, 0) AS usual_gap
  FROM orders
  WHERE date > date(:today, '-12 months') AND date <= :today
  GROUP BY customer_id
)`;

function query<Row>(
  id: string,
  tables: readonly TableName[],
  sql: string,
  run: (data: CrmData, today: string, locale: Locale) => readonly Row[],
): Query<Row> {
  return { id, tables, sql: sql.trim(), run: (data, { today = TODAY, locale = "de" } = {}) => run(data, today, locale) };
}

// The app --------------------------------------------------------------------

const customers = query<CustomerRow>(
  "customers",
  ["customers", "orders"],
  `
SELECT
  c.id, c.name, c.city, c.kind, c.contact, c.email, c.since, c.owner,
  MAX(o.date) AS last_order,
  julianday(:today) - julianday(MAX(o.date)) AS days_since,
  COUNT(o.id) AS orders,
  COALESCE(SUM(o.net), 0) AS net,
  -- From the first to the last order, divided by the gaps in between.
  (julianday(MAX(o.date)) - julianday(MIN(o.date))) / NULLIF(COUNT(o.id) - 1, 0) AS usual_gap
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
  AND o.date > date(:today, '-12 months') AND o.date <= :today
GROUP BY c.id
ORDER BY c.name;
`,
  (data, today) => {
    const byCustomer = rhythms(data, today);
    return data.customers
      .map((customer) => {
        const rhythm = byCustomer.get(customer.id);
        return {
          ...customer,
          last_order: rhythm?.last ?? null,
          days_since: rhythm?.days ?? null,
          orders: rhythm?.orders ?? 0,
          net: rhythm?.net ?? 0,
          usual_gap: rhythm?.gap ?? null,
        };
      })
      .sort((a, b) => byText(a.name, b.name));
  },
);

const customerMonths = query<CustomerMonthRow>(
  "customer-months",
  ["orders"],
  `
-- Twelve calendar months, the current one included. A month without an order has no row.
SELECT
  customer_id,
  strftime('%Y-%m', date) AS month,
  COUNT(*) AS orders,
  SUM(net) AS net
FROM orders
WHERE date >= date(:today, 'start of month', '-11 months') AND date <= :today
GROUP BY customer_id, month
ORDER BY customer_id, month;
`,
  (data, today) => {
    const from = addMonths(monthStart(today), -11);
    const rows = data.orders.filter((order) => order.date >= from && order.date <= today);
    return [...groupBy(rows, (order) => `${order.customerId} ${order.date.slice(0, 7)}`)]
      .map(([key, orders]) => ({
        customer_id: key.split(" ")[0] ?? "",
        month: key.split(" ")[1] ?? "",
        orders: orders.length,
        net: sum(orders, (order) => order.net),
      }))
      .sort((a, b) => byText(a.customer_id, b.customer_id) || byText(a.month, b.month));
  },
);

const offers = query<OfferRow>(
  "offers",
  ["offers", "customers"],
  `
SELECT
  f.id, f.customer_id, c.name, f.title, f.net, f.stage, f.created, f.touched,
  julianday(:today) - julianday(f.touched) AS days
FROM offers AS f
JOIN customers AS c ON c.id = f.customer_id
ORDER BY f.touched, f.id;
`,
  (data, today, locale) => {
    const name = names(data);
    return data.offers
      .map((offer) => ({
        id: offer.id,
        customer_id: offer.customerId,
        name: name(offer.customerId),
        title: offer.title[locale],
        net: offer.net,
        stage: offer.stage,
        created: offer.created,
        touched: offer.touched,
        days: daysBetween(offer.touched, today),
      }))
      .sort((a, b) => byText(a.touched, b.touched) || byText(a.id, b.id));
  },
);

const calls = query<CallRow>(
  "calls",
  ["customers", "orders", "offers"],
  `
${RHYTHM_SQL}
-- Customers who stay away longer than usual: 1.5 times their own gap, from 4 orders on.
SELECT
  'quiet' AS reason, c.id AS customer_id, c.name, c.contact, c.owner,
  NULL AS offer_id, NULL AS title,
  r.days, r.usual_gap, r.net, r.last_order AS last
FROM rhythm AS r
JOIN customers AS c ON c.id = r.customer_id
WHERE r.orders >= 4 AND r.days > 1.5 * r.usual_gap
UNION ALL
-- Offers that are out and have not been touched for 10 days.
SELECT
  'offer', c.id, c.name, c.contact, c.owner,
  f.id, f.title,
  julianday(:today) - julianday(f.touched), NULL, f.net, f.touched
FROM offers AS f
JOIN customers AS c ON c.id = f.customer_id
WHERE f.stage IN ('sent', 'followed') AND julianday(:today) - julianday(f.touched) >= 10
ORDER BY reason DESC, net DESC, customer_id;
`,
  (data, today, locale) => {
    const byCustomer = rhythms(data, today);
    const byId = new Map(data.customers.map((customer) => [customer.id, customer]));
    const quiet = data.customers.flatMap((customer): CallRow[] => {
      const r = byCustomer.get(customer.id);
      if (!r || !isQuiet({ orders: r.orders, days_since: r.days, usual_gap: r.gap })) return [];
      return [
        {
          reason: "quiet",
          customer_id: customer.id,
          name: customer.name,
          contact: customer.contact,
          owner: customer.owner,
          offer_id: null,
          title: null,
          days: r.days,
          usual_gap: r.gap,
          net: r.net,
          last: r.last,
        },
      ];
    });
    const waiting = data.offers.filter((offer) => isWaiting(offer, today)).map(
      (offer): CallRow => ({
        reason: "offer",
        customer_id: offer.customerId,
        name: byId.get(offer.customerId)?.name ?? "",
        contact: byId.get(offer.customerId)?.contact ?? "",
        owner: byId.get(offer.customerId)?.owner ?? "",
        offer_id: offer.id,
        title: offer.title[locale],
        days: daysBetween(offer.touched, today),
        usual_gap: null,
        net: offer.net,
        last: offer.touched,
      }),
    );
    const order = (a: CallRow, b: CallRow) => b.net - a.net || byText(a.customer_id, b.customer_id);
    return [...quiet.sort(order), ...waiting.sort(order)];
  },
);

function isWaiting(offer: { readonly stage: OfferStage; readonly touched: string }, today: string): boolean {
  return (offer.stage === "sent" || offer.stage === "followed") && daysBetween(offer.touched, today) >= OFFER_WAIT_DAYS;
}

// Ads ------------------------------------------------------------------------

const ads = query<AdsRow>(
  "ads",
  ["campaigns", "ad_months", "orders", "customers"],
  `
-- The last three full months.
WITH claimed AS (
  SELECT campaign_id, SUM(cost) AS cost, SUM(claimed_orders) AS claimed_orders, SUM(claimed_net) AS claimed_net
  FROM ad_months
  WHERE month >= strftime('%Y-%m', :today, 'start of month', '-3 months')
    AND month < strftime('%Y-%m', :today)
  GROUP BY campaign_id
),
-- An order belongs to a campaign when its ad was clicked in the 30 days before.
booked AS (
  SELECT
    o.campaign_id, COUNT(*) AS orders, SUM(o.net) AS net,
    SUM(CASE WHEN c.since < o.date THEN 1 ELSE 0 END) AS known_orders
  FROM orders AS o
  JOIN customers AS c ON c.id = o.customer_id
  WHERE o.date >= date(:today, 'start of month', '-3 months')
    AND o.date < date(:today, 'start of month')
  GROUP BY o.campaign_id
)
SELECT
  k.id AS campaign_id, k.platform, k.name,
  a.cost, a.claimed_orders, a.claimed_net,
  COALESCE(b.orders, 0) AS booked_orders,
  COALESCE(b.net, 0) AS booked_net,
  COALESCE(b.known_orders, 0) AS known_orders
FROM campaigns AS k
JOIN claimed AS a ON a.campaign_id = k.id
LEFT JOIN booked AS b ON b.campaign_id = k.id
ORDER BY k.platform, a.claimed_orders DESC, k.id;
`,
  (data, today, locale) => {
    const from = addMonths(monthStart(today), -3);
    const to = monthStart(today);
    const since = new Map(data.customers.map((customer) => [customer.id, customer.since]));
    return data.campaigns
      .flatMap((campaign): AdsRow[] => {
        const months = data.adMonths.filter(
          (row) => row.campaignId === campaign.id && row.month >= from.slice(0, 7) && row.month < to.slice(0, 7),
        );
        if (months.length === 0) return [];
        const booked = data.orders.filter(
          (order) => order.campaignId === campaign.id && order.date >= from && order.date < to,
        );
        return [
          {
            campaign_id: campaign.id,
            platform: campaign.platform,
            name: campaign.name[locale],
            cost: sum(months, (row) => row.cost),
            claimed_orders: sum(months, (row) => row.claimedOrders),
            claimed_net: sum(months, (row) => row.claimedNet),
            booked_orders: booked.length,
            booked_net: sum(booked, (order) => order.net),
            known_orders: booked.filter((order) => (since.get(order.customerId) ?? order.date) < order.date).length,
          },
        ];
      })
      .sort(
        (a, b) =>
          byText(a.platform, b.platform) || b.claimed_orders - a.claimed_orders || byText(a.campaign_id, b.campaign_id),
      );
  },
);

const adsOrders = query<AdsOrderRow>(
  "ads-orders",
  ["orders", "customers"],
  `
SELECT
  o.id, o.date, o.campaign_id, o.customer_id, c.name, o.net,
  CASE WHEN c.since < o.date THEN 1 ELSE 0 END AS is_known
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
WHERE o.campaign_id IS NOT NULL
  AND o.date >= date(:today, 'start of month', '-3 months')
  AND o.date < date(:today, 'start of month')
ORDER BY o.date, o.id;
`,
  (data, today) => {
    const from = addMonths(monthStart(today), -3);
    const to = monthStart(today);
    const byId = new Map(data.customers.map((customer) => [customer.id, customer]));
    return data.orders
      .flatMap((order): AdsOrderRow[] => {
        const customer = byId.get(order.customerId);
        if (order.campaignId === null || order.date < from || order.date >= to || !customer) return [];
        return [
          {
            id: order.id,
            date: order.date,
            campaign_id: order.campaignId,
            customer_id: customer.id,
            name: customer.name,
            net: order.net,
            is_known: customer.since < order.date ? 1 : 0,
          },
        ];
      })
      .sort((a, b) => byText(a.date, b.date) || byText(a.id, b.id));
  },
);

// The Monday page ------------------------------------------------------------

const week = query<WeekRow>(
  "week",
  ["orders"],
  `
-- Six days back and forward to the next Monday is the Monday of the same week.
SELECT
  date(date, '-6 days', 'weekday 1') AS monday,
  COUNT(*) AS orders,
  SUM(net) AS net
FROM orders
-- The 13 full weeks before this one.
WHERE date >= date(:today, '-6 days', 'weekday 1', '-91 days')
  AND date < date(:today, '-6 days', 'weekday 1')
GROUP BY monday
ORDER BY monday;
`,
  (data, today) => {
    const to = mondayOf(today);
    const from = addDays(to, -91);
    const rows = data.orders.filter((order) => order.date >= from && order.date < to);
    return [...groupBy(rows, (order) => mondayOf(order.date))]
      .map(([monday, orders]) => ({ monday, orders: orders.length, net: sum(orders, (order) => order.net) }))
      .sort((a, b) => byText(a.monday, b.monday));
  },
);

const weekGroups = query<WeekGroupRow>(
  "week-groups",
  ["orders"],
  `
WITH recent AS (
  SELECT
    product_group, net AS amount,
    date >= date(:today, '-6 days', 'weekday 1', '-7 days') AS is_last_week
  FROM orders
  WHERE date >= date(:today, '-6 days', 'weekday 1', '-63 days')
    AND date < date(:today, '-6 days', 'weekday 1')
)
SELECT
  product_group,
  SUM(CASE WHEN is_last_week THEN 1 ELSE 0 END) AS orders,
  SUM(CASE WHEN is_last_week THEN amount ELSE 0 END) AS net,
  -- Average of the eight weeks before.
  SUM(CASE WHEN is_last_week THEN 0 ELSE 1 END) / 8.0 AS usual_orders,
  SUM(CASE WHEN is_last_week THEN 0 ELSE amount END) / 8.0 AS usual_net
FROM recent
GROUP BY product_group
-- Biggest rise first, biggest fall last.
ORDER BY net - usual_net DESC, product_group;
`,
  (data, today) => {
    const to = mondayOf(today);
    const last = addDays(to, -7);
    const rows = data.orders.filter((order) => order.date >= addDays(to, -63) && order.date < to);
    return [...groupBy(rows, (order) => order.group)]
      .map(([group, orders]) => {
        const now = orders.filter((order) => order.date >= last);
        const before = orders.filter((order) => order.date < last);
        return {
          product_group: group,
          orders: now.length,
          net: sum(now, (order) => order.net),
          usual_orders: before.length / 8,
          usual_net: sum(before, (order) => order.net) / 8,
        };
      })
      .sort((a, b) => b.net - b.usual_net - (a.net - a.usual_net) || byText(a.product_group, b.product_group));
  },
);

const weekOrders = query<WeekOrderRow>(
  "week-orders",
  ["orders", "customers"],
  `
SELECT o.id, o.date, o.customer_id, c.name, o.product_group, o.net
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
WHERE o.date >= date(:today, '-6 days', 'weekday 1', '-7 days')
  AND o.date < date(:today, '-6 days', 'weekday 1')
ORDER BY o.net DESC, o.id;
`,
  (data, today) => {
    const to = mondayOf(today);
    const name = names(data);
    return data.orders
      .filter((order) => order.date >= addDays(to, -7) && order.date < to)
      .map((order) => ({
        id: order.id,
        date: order.date,
        customer_id: order.customerId,
        name: name(order.customerId),
        product_group: order.group,
        net: order.net,
      }))
      .sort((a, b) => b.net - a.net || byText(a.id, b.id));
  },
);

const weekQuiet = query<QuietRow>(
  "week-quiet",
  ["customers", "orders"],
  `
${RHYTHM_SQL}
SELECT
  r.customer_id, c.name, r.last_order, r.days, r.usual_gap, r.net,
  -- New: seven days ago the customer was still within the usual range.
  CASE WHEN r.days - 7 <= 1.5 * r.usual_gap THEN 1 ELSE 0 END AS is_new
FROM rhythm AS r
JOIN customers AS c ON c.id = r.customer_id
WHERE r.orders >= 4 AND r.days > 1.5 * r.usual_gap
ORDER BY r.net DESC, r.customer_id;
`,
  (data, today) =>
    calls.run(data, { today }).flatMap((row): QuietRow[] =>
      row.reason === "quiet" && row.usual_gap !== null
        ? [
            {
              customer_id: row.customer_id,
              name: row.name,
              last_order: row.last,
              days: row.days,
              usual_gap: row.usual_gap,
              net: row.net,
              is_new: row.days - 7 <= QUIET_FACTOR * row.usual_gap ? 1 : 0,
            },
          ]
        : [],
    ),
);

const weekOffers = query<WeekOfferRow>(
  "week-offers",
  ["offers", "customers"],
  `
SELECT
  f.id, f.customer_id, c.name, f.title, f.net,
  CASE WHEN f.stage IN ('won', 'lost') THEN f.stage ELSE 'waiting' END AS state,
  f.touched,
  julianday(:today) - julianday(f.touched) AS days
FROM offers AS f
JOIN customers AS c ON c.id = f.customer_id
WHERE
  -- Decided last week.
  (f.stage IN ('won', 'lost')
    AND f.touched >= date(:today, '-6 days', 'weekday 1', '-7 days')
    AND f.touched < date(:today, '-6 days', 'weekday 1'))
  -- Or out for 10 days without a mail or a call.
  OR (f.stage IN ('sent', 'followed') AND julianday(:today) - julianday(f.touched) >= 10)
ORDER BY state DESC, f.touched, f.id;
`,
  (data, today, locale) => {
    const to = mondayOf(today);
    return offers
      .run(data, { today, locale })
      .filter((row) =>
        row.stage === "won" || row.stage === "lost"
          ? row.touched >= addDays(to, -7) && row.touched < to
          : isWaiting(row, today),
      )
      .map(({ id, customer_id, name, title, net, stage, touched, days }): WeekOfferRow => ({
        id,
        customer_id,
        name,
        title,
        net,
        state: stage === "won" || stage === "lost" ? stage : "waiting",
        touched,
        days,
      }))
      .sort((a, b) => byText(b.state, a.state) || byText(a.touched, b.touched) || byText(a.id, b.id));
  },
);

const weekAds = query<WeekAdsRow>(
  "week-ads",
  ["campaigns", "ad_months", "orders"],
  `
-- Google Ads and Meta are stored by month, so this is the last full month.
SELECT
  k.platform, m.month,
  SUM(m.cost) AS cost,
  SUM(m.claimed_orders) AS claimed_orders,
  (SELECT COUNT(*)
     FROM orders AS o
     JOIN campaigns AS k2 ON k2.id = o.campaign_id
    WHERE k2.platform = k.platform AND strftime('%Y-%m', o.date) = m.month) AS booked_orders
FROM ad_months AS m
JOIN campaigns AS k ON k.id = m.campaign_id
WHERE m.month = strftime('%Y-%m', :today, 'start of month', '-1 month')
GROUP BY k.platform, m.month
ORDER BY k.platform;
`,
  (data, today) => {
    const month = addMonths(monthStart(today), -1).slice(0, 7);
    const platform = new Map(data.campaigns.map((campaign) => [campaign.id, campaign.platform]));
    return [...groupBy(data.adMonths.filter((row) => row.month === month), (row) => platform.get(row.campaignId))]
      .flatMap(([key, rows]): WeekAdsRow[] =>
        key
          ? [
              {
                platform: key,
                month,
                cost: sum(rows, (row) => row.cost),
                claimed_orders: sum(rows, (row) => row.claimedOrders),
                booked_orders: data.orders.filter(
                  (order) =>
                    order.campaignId !== null &&
                    platform.get(order.campaignId) === key &&
                    order.date.startsWith(month),
                ).length,
              },
            ]
          : [],
      )
      .sort((a, b) => byText(a.platform, b.platform));
  },
);

// Prepared questions ---------------------------------------------------------

const askTopCustomers = query<TopCustomerRow>(
  "ask-top-customers",
  ["customers", "orders"],
  `
WITH year AS (
  SELECT customer_id, net
  FROM orders
  WHERE date > date(:today, '-12 months') AND date <= :today
)
SELECT
  c.id AS customer_id, c.name, COUNT(*) AS orders, SUM(y.net) AS net,
  (SELECT SUM(net) FROM year) AS total
FROM year AS y
JOIN customers AS c ON c.id = y.customer_id
GROUP BY c.id
ORDER BY SUM(y.net) DESC, c.id
LIMIT 10;
`,
  (data, today) => rankedCustomers(data, today).slice(0, 10),
);

function rankedCustomers(data: CrmData, today: string): readonly TopCustomerRow[] {
  const name = names(data);
  const year = yearOrders(data, today);
  const total = sum(year, (order) => order.net);
  return [...groupBy(year, (order) => order.customerId)]
    .map(([customerId, orders]) => ({
      customer_id: customerId,
      name: name(customerId),
      orders: orders.length,
      net: sum(orders, (order) => order.net),
      total,
    }))
    .sort((a, b) => b.net - a.net || byText(a.customer_id, b.customer_id));
}

const askTopShare = query<TopShareRow>(
  "ask-top-share",
  ["customers", "orders"],
  `
WITH year AS (
  SELECT customer_id, net
  FROM orders
  WHERE date > date(:today, '-12 months') AND date <= :today
)
SELECT
  c.id AS customer_id, c.name, SUM(y.net) AS net,
  (SELECT SUM(net) FROM year) AS total
FROM year AS y
JOIN customers AS c ON c.id = y.customer_id
GROUP BY c.id
ORDER BY SUM(y.net) DESC, c.id
LIMIT 3;
`,
  (data, today) =>
    rankedCustomers(data, today)
      .slice(0, 3)
      .map(({ customer_id, name, net, total }) => ({ customer_id, name, net, total })),
);

const askQuiet = query<QuietOrderRow>(
  "ask-quiet",
  ["customers", "orders"],
  `
${RHYTHM_SQL}
-- Every order of the last six months from customers who stay away longer than usual.
SELECT
  r.customer_id, c.name, o.date,
  r.days, r.usual_gap, r.net AS net_year
FROM rhythm AS r
JOIN customers AS c ON c.id = r.customer_id
JOIN orders AS o ON o.customer_id = r.customer_id
WHERE r.orders >= 4 AND r.days > 1.5 * r.usual_gap
  AND o.date > date(:today, '-6 months') AND o.date <= :today
ORDER BY r.net DESC, r.customer_id, o.date;
`,
  (data, today) =>
    weekQuiet.run(data, { today }).flatMap(({ customer_id, name, days, usual_gap, net }) =>
      data.orders
        .filter((order) => order.customerId === customer_id && order.date > addMonths(today, -6) && order.date <= today)
        .map((order) => ({ customer_id, name, date: order.date, days, usual_gap, net_year: net }))
        .sort((a, b) => byText(a.date, b.date)),
    ),
);

const askMonths = query<MonthRow>(
  "ask-months",
  ["orders"],
  `
-- The last twelve full months.
SELECT strftime('%Y-%m', date) AS month, COUNT(*) AS orders, SUM(net) AS net
FROM orders
WHERE date >= date(:today, 'start of month', '-12 months')
  AND date < date(:today, 'start of month')
GROUP BY month
ORDER BY month;
`,
  (data, today) => {
    const rows = data.orders.filter(
      (order) => order.date >= addMonths(monthStart(today), -12) && order.date < monthStart(today),
    );
    return monthRows(rows, (order) => order.date.slice(0, 7));
  },
);

function monthRows(rows: readonly Order[], key: (order: Order) => string): readonly MonthRow[] {
  return [...groupBy(rows, key)]
    .map(([month, orders]) => ({ month, orders: orders.length, net: sum(orders, (order) => order.net) }))
    .sort((a, b) => byText(a.month, b.month));
}

const askTyres = query<MonthRow>(
  "ask-tyres",
  ["orders"],
  `
-- By month of the year. June comes in two parts: the end of it last year, the start this year.
SELECT strftime('%m', date) AS month, COUNT(*) AS orders, SUM(net) AS net
FROM orders
WHERE product_group = 'tyres'
  AND date > date(:today, '-12 months') AND date <= :today
GROUP BY month
ORDER BY month;
`,
  (data, today) =>
    monthRows(
      yearOrders(data, today).filter((order) => order.group === "tyres"),
      (order) => order.date.slice(5, 7),
    ),
);

const askGroups = query<HalfYearGroupRow>(
  "ask-groups",
  ["orders"],
  `
-- The last six months against the six before.
SELECT
  product_group,
  SUM(CASE WHEN date <= date(:today, '-6 months') THEN net ELSE 0 END) AS net_before,
  SUM(CASE WHEN date > date(:today, '-6 months') THEN net ELSE 0 END) AS net_after
FROM orders
WHERE date > date(:today, '-12 months') AND date <= :today
GROUP BY product_group
ORDER BY net_after - net_before DESC, product_group;
`,
  (data, today) =>
    [...groupBy(yearOrders(data, today), (order) => order.group)]
      .map(([group, orders]) => ({ product_group: group, ...halves(orders, today) }))
      .sort(
        (a, b) =>
          b.net_after - b.net_before - (a.net_after - a.net_before) || byText(a.product_group, b.product_group),
      ),
);

function halves(orders: readonly Order[], today: string): { readonly net_before: number; readonly net_after: number } {
  const middle = addMonths(today, -6);
  return {
    net_before: sum(orders, (order) => (order.date <= middle ? order.net : 0)),
    net_after: sum(orders, (order) => (order.date > middle ? order.net : 0)),
  };
}

const askSlower = query<HalfYearCustomerRow>(
  "ask-slower",
  ["customers", "orders"],
  `
WITH halves AS (
  SELECT
    customer_id,
    SUM(CASE WHEN date <= date(:today, '-6 months') THEN net ELSE 0 END) AS net_before,
    SUM(CASE WHEN date > date(:today, '-6 months') THEN net ELSE 0 END) AS net_after
  FROM orders
  WHERE date > date(:today, '-12 months') AND date <= :today
  GROUP BY customer_id
)
SELECT
  h.customer_id, c.name, h.net_before, h.net_after,
  (SELECT SUM(net_before) FROM halves) AS all_before,
  (SELECT SUM(net_after) FROM halves) AS all_after
FROM halves AS h
JOIN customers AS c ON c.id = h.customer_id
WHERE h.net_after < h.net_before
  -- "A lot" means more than the average customer at that time.
  AND h.net_before > (SELECT AVG(net_before) FROM halves)
ORDER BY h.net_before - h.net_after DESC, h.customer_id;
`,
  (data, today) => {
    const name = names(data);
    const rows = [...groupBy(yearOrders(data, today), (order) => order.customerId)].map(([customerId, orders]) => ({
      customer_id: customerId,
      name: name(customerId),
      ...halves(orders, today),
    }));
    const all_before = sum(rows, (row) => row.net_before);
    const all_after = sum(rows, (row) => row.net_after);
    return rows
      .filter((row) => row.net_after < row.net_before && row.net_before > all_before / rows.length)
      .map((row) => ({ ...row, all_before, all_after }))
      .sort(
        (a, b) => b.net_before - b.net_after - (a.net_before - a.net_after) || byText(a.customer_id, b.customer_id),
      );
  },
);

const askOfferDays = query<OfferDaysRow>(
  "ask-offer-days",
  ["offers", "customers"],
  `
-- The last mail or call about a won offer is the order itself.
SELECT
  f.id, f.customer_id, c.name, f.title, f.net, f.created, f.touched AS won,
  julianday(f.touched) - julianday(f.created) AS days
FROM offers AS f
JOIN customers AS c ON c.id = f.customer_id
WHERE f.stage = 'won'
ORDER BY days, f.id;
`,
  (data, today, locale) =>
    offers
      .run(data, { today, locale })
      .filter((row) => row.stage === "won")
      .map(({ id, customer_id, name, title, net, created, touched }) => ({
        id,
        customer_id,
        name,
        title,
        net,
        created,
        won: touched,
        days: daysBetween(created, touched),
      }))
      .sort((a, b) => a.days - b.days || byText(a.id, b.id)),
);

const askOpenOffers = query<OpenOfferRow>(
  "ask-open-offers",
  ["offers", "customers"],
  `
SELECT
  f.id, f.customer_id, c.name, f.title, f.net, f.stage,
  julianday(:today) - julianday(f.touched) AS days
FROM offers AS f
JOIN customers AS c ON c.id = f.customer_id
WHERE f.stage IN ('draft', 'sent', 'followed')
ORDER BY f.net DESC, f.id;
`,
  (data, today, locale) =>
    offers
      .run(data, { today, locale })
      .filter((row) => row.stage !== "won" && row.stage !== "lost")
      .map(({ id, customer_id, name, title, net, stage, days }) => ({ id, customer_id, name, title, net, stage, days }))
      .sort((a, b) => b.net - a.net || byText(a.id, b.id)),
);

export const QUERIES = {
  customers,
  "customer-months": customerMonths,
  offers,
  calls,
  ads,
  "ads-orders": adsOrders,
  week,
  "week-groups": weekGroups,
  "week-orders": weekOrders,
  "week-quiet": weekQuiet,
  "week-offers": weekOffers,
  "week-ads": weekAds,
  "ask-months": askMonths,
  "ask-top-customers": askTopCustomers,
  "ask-top-share": askTopShare,
  "ask-quiet": askQuiet,
  "ask-slower": askSlower,
  "ask-groups": askGroups,
  "ask-tyres": askTyres,
  "ask-open-offers": askOpenOffers,
  "ask-offer-days": askOfferDays,
} as const;

export type QueryId = keyof typeof QUERIES;

/** How many rows a query has to look at: all rows of the tables it names. */
export function rowsRead(tables: readonly TableName[], data: CrmData): Readonly<Partial<Record<TableName, number>>> {
  const size: Readonly<Record<TableName, number>> = {
    customers: data.customers.length,
    orders: data.orders.length,
    offers: data.offers.length,
    campaigns: data.campaigns.length,
    ad_months: data.adMonths.length,
  };
  return Object.fromEntries(tables.map((table) => [table, size[table]]));
}
