/**
 * W09 on the v4 shell: the beats, the intro, the copy (same shape in both languages, no dashes, every app named), the
 * Claude scene while no take exists, and the formatter.
 */
import { describe, expect, it, vi } from "vitest";
import { validateBeatsV4 } from "@/lib/demo-beats";
import { validateIntro } from "@/lib/demo-intro";
import { formatter } from "@/components/demos/betrieb-kosten-stilllegung/fmt";
import { getDemoBySlug } from "@/lib/demos";
import { BEATS, SCENE_MINUTES } from "./beats";
import { SCENE } from "./claude-runs";
import { INTRO, SHELL, TAKEHOME_IN_STAGE } from "./intro";
import { modelFor } from "./kit";

vi.mock("server-only", () => ({}));

const shapeOf = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(shapeOf) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, shapeOf(entry)])) : typeof value;

describe("beats and intro", () => {
  it("pass the v4 contract", () => {
    expect(validateBeatsV4(BEATS)).toEqual([]);
    expect(validateIntro(INTRO)).toEqual([]);
    expect(SHELL).toBe("v4");
    expect(TAKEHOME_IN_STAGE).toBe(false);
  });

  it("run the seven scenes of the case and add up to the minutes of the registry", () => {
    expect(BEATS.map((beat) => beat.id)).toEqual(["kosten", "rechnung", "pause", "ringe", "reihenfolge", "eigene-apps", "mitnehmen"]);
    expect(BEATS.map((beat) => beat.id)).toEqual(Object.keys(SCENE_MINUTES));
    expect(Object.values(SCENE_MINUTES).reduce((sum, minutes) => sum + minutes, 0)).toBe(getDemoBySlug("betrieb-kosten-stilllegung")?.minutes);
    expect(BEATS.filter((beat) => beat.kind === "apply").map((beat) => beat.id)).toEqual(["pause", "ringe", "reihenfolge"]);
    expect(BEATS.filter((beat) => beat.kind === "own")).toHaveLength(1);
    for (const beat of BEATS) expect(beat).not.toHaveProperty("kitFile");
  });

  it("has no Claude scene until a take is accepted", () => {
    expect(SCENE).toBeNull();
  });
});

describe("the copy", () => {
  it("has the same shape in German and English and no dash, no arrow and no symbol", async () => {
    const { COPY } = await import("./copy");
    expect(shapeOf(COPY.de)).toEqual(shapeOf(COPY.en));
    const walk = (value: unknown, trail: string): void => {
      if (typeof value === "string") {
        expect(value, trail).not.toMatch(/[–—→÷×Σ§]/);
        expect(value, trail).not.toMatch(/\s-\s/);
      } else if (Array.isArray(value)) value.forEach((entry, index) => walk(entry, `${trail}[${index}]`));
      else if (value && typeof value === "object") for (const [key, entry] of Object.entries(value)) walk(entry, `${trail}.${key}`);
    };
    walk(COPY.de, "de");
    walk(COPY.en, "en");
  });

  it("describes every app, names every bill item and gives every action a reason and every marked step a way back", async () => {
    const { COPY } = await import("./copy");
    for (const locale of ["de", "en"] as const) {
      const model = modelFor(locale);
      for (const row of model.costs) expect(COPY[locale].apps[row.app]?.note, `${locale} ${row.app}`).toBeTruthy();
      for (const line of model.costs.flatMap((row) => row.lines)) expect(COPY[locale].items[line.item], `${locale} ${line.item}`).toBeTruthy();
      for (const action of model.actions) expect(COPY[locale].ringe.reasons[action.key], `${locale} ${action.key}`).toBeTruthy();
      for (const step of model.steps.filter((entry) => entry.marked)) expect(COPY[locale].reihenfolge.backs[step.key], `${locale} ${step.key}`).toBeTruthy();
    }
  });
});

describe("the formatter", () => {
  it("fills slots, writes money from cents and dates without a clock", async () => {
    const { COPY } = await import("./copy");
    const de = formatter(COPY.de);
    const en = formatter(COPY.en);
    expect(de.t("{a} und {b}", { a: 1 })).toBe("1 und {b}");
    expect(de.eur(2439)).toBe("24,39");
    expect(en.eur(1220)).toBe("12.20");
    expect(de.eur(6)).toBe("0,06");
    expect(de.int(4230)).toBe("4.230");
    expect(en.int(4230)).toBe("4,230");
    expect(de.date("2026-09-22")).toBe("22.9.2026");
    expect(en.date("2026-09-22")).toBe("22 September 2026");
    expect(de.month("2026-11")).toBe("November");
  });
});
