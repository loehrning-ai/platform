/**
 * W07 on the v4 shell: the beats, the intro, the copy (same shape in both languages, no dashes, no open
 * slot), the Claude scene while no take exists, and the words shared with the kit (the suspects, the layers).
 */
import { describe, expect, it, vi } from "vitest";
import { validateBeatsV4 } from "@/features/workshops/demos/lib/demo-beats";
import { validateIntro } from "@/features/workshops/demos/lib/demo-intro";
import { formatter } from "@/features/workshops/ursachen-mit-ki-finden/demo/fmt";
import { getDemoBySlug } from "@/features/workshops/catalog/demos";
import { BEATS, SCENE_MINUTES } from "./beats";
import { SCENE } from "./claude-runs";
import { INTRO, SHELL, TAKEHOME_IN_STAGE } from "./intro";
import { STRATA, SUSPECTS } from "./model";

vi.mock("server-only", () => ({}));

const shapeOf = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(shapeOf) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, shapeOf(entry)])) : typeof value;

describe("beats and intro", () => {
  it("pass the v4 contract", () => {
    expect(validateBeatsV4(BEATS)).toEqual([]);
    expect(validateIntro(INTRO)).toEqual([]);
    expect(SHELL).toBe("v4");
    expect(TAKEHOME_IN_STAGE).toBe(true);
  });

  it("run the eight scenes of the case and add up to the minutes of the registry", () => {
    expect(BEATS.map((beat) => beat.id)).toEqual(["verdacht", "zeitachse", "bohren", "verbinden", "oesterreich", "eigene-quellen", "morgen-check", "digest"]);
    expect(BEATS.map((beat) => beat.id)).toEqual(Object.keys(SCENE_MINUTES));
    expect(Object.values(SCENE_MINUTES).reduce((sum, minutes) => sum + minutes, 0)).toBe(getDemoBySlug("ursachen-mit-ki-finden")?.minutes);
    expect(BEATS.filter((beat) => beat.kind === "apply").map((beat) => beat.id)).toEqual(["verbinden", "oesterreich", "morgen-check"]);
    for (const beat of BEATS) expect(beat).not.toHaveProperty("kitFile");
  });

  it("has no Claude scene until a take is accepted", () => {
    expect(SCENE).toBeNull();
  });
});

describe("the copy", () => {
  it("has the same shape in German and English and no dash, no arrow and no open slot", async () => {
    const { COPY } = await import("./copy");
    expect(shapeOf(COPY.de)).toEqual(shapeOf(COPY.en));
    const walk = (value: unknown, trail: string): void => {
      if (typeof value === "string") {
        expect(value, trail).not.toMatch(/[–—→÷×Σ]/);
        expect(value, trail).not.toMatch(/\s-\s/);
      } else if (Array.isArray(value)) value.forEach((entry, index) => walk(entry, `${trail}[${index}]`));
      else if (value && typeof value === "object") for (const [key, entry] of Object.entries(value)) walk(entry, `${trail}.${key}`);
    };
    walk(COPY.de, "de");
    walk(COPY.en, "en");
  });

  it("names every layer and every suspect of the model, in both languages", async () => {
    const { COPY } = await import("./copy");
    for (const locale of ["de", "en"] as const) {
      for (const { id } of STRATA) expect(COPY[locale].strata[id], `${locale} ${id}`).toBeTruthy();
      for (const { id } of SUSPECTS) expect(COPY[locale].bohren.suspects[id].title, `${locale} ${id}`).toBeTruthy();
    }
  });
});

describe("the formatter", () => {
  it("writes a decimal comma and a real minus in German, a point in English, and no locale lookup", async () => {
    const { COPY } = await import("./copy");
    const de = formatter(COPY.de);
    const en = formatter(COPY.en);
    expect(de.num(-55.4)).toBe("−55,4");
    expect(en.num(1234.5, 1)).toBe("1,234.5");
    expect(de.date("2026-11-02")).toBe("2.11.");
    expect(en.date("2026-11-02")).toBe("2 Nov");
    expect(de.dateLong("2026-11-02")).toBe("2.11.2026");
    expect(de.signed(0.04)).toBe("0,0");
    expect(de.signed(3.4)).toBe("+3,4");
    expect(de.t("{a} und {b}", { a: 1 })).toBe("1 und {b}");
    expect(en.days(2, 3)).toBe("2 to 3");
  });
});
