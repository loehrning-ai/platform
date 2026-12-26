import { describe, expect, it } from "vitest";
import { CRM_COPY } from "./crm-copy";
import { WISH_IDS } from "./model";
import { QUERIES } from "./queries";
import { SYSTEM_IDS, SYSTEMS, WISHES, type WishText } from "./wishes";

const LOCALES = ["de", "en"] as const;

describe("the eight wishes", () => {
  it("are complete in both languages", () => {
    expect(WISHES.map(({ id }) => id)).toEqual(WISH_IDS);
    for (const { id, text, speaker } of WISHES) {
      for (const locale of LOCALES) {
        for (const [key, value] of Object.entries(text[locale] satisfies WishText)) {
          expect(value.trim().length, `${id} ${locale} ${key}`).toBeGreaterThan(3);
        }
        expect(CRM_COPY[locale].bench.said[speaker]).toBeTruthy();
      }
    }
  });

  it("each have a query that exists", () => {
    for (const { id, query } of WISHES) {
      expect(QUERIES[query]?.sql, id).toMatch(/select/i);
    }
  });

  it("connect BigQuery whenever they need more than the customer list", () => {
    for (const { id, query, systems } of WISHES) {
      expect(systems.includes("bigquery"), id).toBe(query !== "customers");
    }
  });

  it("connect every system once all are fulfilled", () => {
    expect(SYSTEMS.map(({ id }) => id)).toEqual(SYSTEM_IDS);
    expect(new Set(WISHES.flatMap(({ systems }) => systems))).toEqual(new Set(SYSTEM_IDS));
  });
});
