import { describe, expect, it } from "vitest";
import {
  ACCOUNT_ROUTES,
  LAB_ROUTES,
  LEARNING_ROUTES,
  OPEN_SOURCE_ROUTES,
  WORKSHOP_ROUTES,
  matchesSection,
} from "./site-sections";

describe("site sections", () => {
  it("matches a section path, the pages below it, and its English mirror", () => {
    expect(matchesSection(LEARNING_ROUTES, "/ki-fuehrerschein")).toBe(true);
    expect(matchesSection(LEARNING_ROUTES, "/ki-fuehrerschein/kurs/1")).toBe(
      true,
    );
    expect(matchesSection(LEARNING_ROUTES, "/en/buecher/ki-landschaft")).toBe(
      true,
    );
    expect(matchesSection(LAB_ROUTES, "/tests/fahrplan")).toBe(true);
    expect(matchesSection(LAB_ROUTES, "/en/so-teste-ich")).toBe(true);
    expect(
      matchesSection(WORKSHOP_ROUTES, "/workshops/esg-berichte-mit-ki"),
    ).toBe(true);
    expect(matchesSection(LEARNING_ROUTES, "/en/demos/esg-berichte-mit-ki")).toBe(
      true,
    );
    expect(
      matchesSection(OPEN_SOURCE_ROUTES, "/open-source/lizenzrichtlinie"),
    ).toBe(true);
  });

  it("never matches on a shared string prefix alone", () => {
    expect(matchesSection(LEARNING_ROUTES, "/demosammlung")).toBe(false);
    expect(matchesSection(LEARNING_ROUTES, "/kursebesteller")).toBe(false);
    expect(matchesSection(ACCOUNT_ROUTES, "/login-hilfe")).toBe(false);
  });

  it("matches the root only exactly", () => {
    expect(matchesSection(["/"], "/")).toBe(true);
    expect(matchesSection(["/"], "/en")).toBe(true);
    expect(matchesSection(["/"], "/kurse")).toBe(false);
  });

  it("matches nothing without a valid pathname", () => {
    expect(matchesSection(LEARNING_ROUTES, null)).toBe(false);
    expect(matchesSection(LEARNING_ROUTES, undefined)).toBe(false);
  });

  it("keeps the sections disjoint, so one page never belongs to two", () => {
    const sections = [
      LAB_ROUTES,
      LEARNING_ROUTES,
      WORKSHOP_ROUTES,
      OPEN_SOURCE_ROUTES,
      ACCOUNT_ROUTES,
    ];
    const all = sections.flat();
    expect(new Set(all).size).toBe(all.length);
    for (const route of all) {
      const owners = sections.filter((section) =>
        matchesSection(section, route),
      );
      expect(owners, route).toHaveLength(1);
    }
  });
});
