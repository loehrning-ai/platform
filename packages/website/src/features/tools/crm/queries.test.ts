import { createRequire } from "node:module";
import type { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/locale";
import { SPEICHENHOF } from "./data/speichenhof";
import { QUERIES, isQuiet, lastMonths, mondayOf, type Query } from "./queries";

// The bundler of the test runner does not know this young built-in module.
const sqlite = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");

const data = SPEICHENHOF;

function load(locale: Locale): DatabaseSync {
  const db = new sqlite.DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE customers (id TEXT PRIMARY KEY, name TEXT, city TEXT, kind TEXT, contact TEXT, email TEXT, since TEXT, owner TEXT);
    CREATE TABLE orders (id TEXT PRIMARY KEY, customer_id TEXT, date TEXT, net INTEGER, product_group TEXT, channel TEXT, campaign_id TEXT);
    CREATE TABLE offers (id TEXT PRIMARY KEY, customer_id TEXT, title TEXT, net INTEGER, stage TEXT, created TEXT, touched TEXT);
    CREATE TABLE campaigns (id TEXT PRIMARY KEY, platform TEXT, name TEXT);
    CREATE TABLE ad_months (campaign_id TEXT, month TEXT, cost INTEGER, claimed_orders INTEGER, claimed_net INTEGER);
  `);
  const insert = (table: string, rows: readonly (readonly (string | number | null)[])[]) => {
    const statement = db.prepare(`INSERT INTO ${table} VALUES (${(rows[0] ?? []).map(() => "?").join(", ")})`);
    for (const row of rows) statement.run(...row);
  };
  insert("customers", data.customers.map((c) => [c.id, c.name, c.city, c.kind, c.contact, c.email, c.since, c.owner]));
  insert("orders", data.orders.map((o) => [o.id, o.customerId, o.date, o.net, o.group, o.channel, o.campaignId]));
  insert("offers", data.offers.map((f) => [f.id, f.customerId, f.title[locale], f.net, f.stage, f.created, f.touched]));
  insert("campaigns", data.campaigns.map((k) => [k.id, k.platform, k.name[locale]]));
  insert("ad_months", data.adMonths.map((m) => [m.campaignId, m.month, m.cost, m.claimedOrders, m.claimedNet]));
  return db;
}

const databases = { de: load("de"), en: load("en") };

describe("every query", () => {
  // The other two days check the ends of a week and of a month.
  const cases = ["2027-06-07", "2027-05-31", "2027-04-18"].flatMap((today) =>
    (Object.values(QUERIES) as readonly Query<object>[]).map((query) => [query.id, today, query] as const),
  );

  it.each(cases)("%s returns the same rows in SQL and in TypeScript on %s", (_id, today, query) => {
    for (const locale of ["de", "en"] as const) {
      const statement = databases[locale].prepare(query.sql);
      const rows = (query.sql.includes(":today") ? statement.all({ today }) : statement.all()).map((row) => ({ ...row }));
      expect(query.run(data, { today, locale })).toEqual(rows);
      if (today === "2027-06-07") expect(rows.length).toBeGreaterThan(0);
    }
  });

  it("has its own id as its key", () => {
    for (const [key, query] of Object.entries(QUERIES)) expect(query.id).toBe(key);
  });
});

describe("the rules", () => {
  it("finds the four quiet customers with their own rhythm", () => {
    const quiet = QUERIES.customers.run(data).filter(isQuiet);
    expect(quiet.map((row) => [row.name, row.days_since, Math.round(row.usual_gap ?? 0)])).toEqual([
      ["Radsport Eberswinkel", 34, 15],
      ["Zahnkranz Dortenau", 52, 16],
      ["Zweirad Aumann", 59, 23],
      ["Zweirad Quandel", 41, 11],
    ]);
    expect(QUERIES.calls.run(data).filter((row) => row.reason === "quiet")).toHaveLength(4);
  });

  it("compares the claims with the books", () => {
    const rows = QUERIES.ads.run(data);
    expect(rows.reduce((total, row) => total + row.claimed_orders, 0)).toBe(55);
    expect(rows.reduce((total, row) => total + row.booked_orders, 0)).toBe(25);
    expect(rows.find((row) => row.campaign_id === "m-season")).toMatchObject({ claimed_orders: 12, booked_orders: 2 });
  });

  it("counts weeks from Monday to Sunday", () => {
    expect(mondayOf("2027-06-06")).toBe("2027-05-31");
    expect(mondayOf("2027-06-07")).toBe("2027-06-07");
    expect(QUERIES.week.run(data)).toHaveLength(13);
    expect(QUERIES.week.run(data).at(-1)?.monday).toBe("2027-05-31");
  });

  it("names twelve months", () => {
    expect(lastMonths(12)).toHaveLength(12);
    expect(lastMonths(12)[0]).toBe("2026-07");
    expect(lastMonths(12).at(-1)).toBe("2027-06");
  });
});
