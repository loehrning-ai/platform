import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import week from "./data/week.json";
import { getLesson } from "./lessons";
import { COURSE, DECK, LESSONS, STEPS } from "./program";
import { SCENES } from "./stage/scenes";

/** Every bilingual text below a value, with its place for the error message. */
function texts(value: unknown, path = ""): [string, Record<string, unknown>][] {
  if (typeof value !== "object" || value === null) return [];
  if ("de" in value || "en" in value) return [[path, value as Record<string, unknown>]];
  return Object.entries(value).flatMap(([key, child]) => texts(child, `${path}/${key}`));
}

const count = (grades: string, grade: string) => grades.split(grade).length - 1;

describe("course: a company becomes AI native", () => {
  it("has one lesson file for every entry of the program, in the same order", () => {
    const files = readdirSync(join(__dirname, "lessons"))
      .filter((file) => /^\d\d-/.test(file))
      .sort();

    expect(files).toEqual(LESSONS.map(({ slug }, index) => `0${index + 1}-${slug}.ts`));
    for (const { slug } of LESSONS) expect(getLesson(slug)?.slug, slug).toBe(slug);
  });

  it("uses only pictures that exist in the scene of the lesson", () => {
    for (const { slug } of LESSONS) {
      const { scene, steps } = getLesson(slug)!.story;
      expect(steps.length, slug).toBeGreaterThan(0);
      for (const { frame } of steps) expect(SCENES[scene].frames[frame], `${slug}: ${scene} ${frame}`).toBeDefined();
    }
  });

  it("has every text in both languages and without a dash", () => {
    const all = texts({ STEPS, LESSONS, COURSE, DECK, lessons: LESSONS.map(({ slug }) => getLesson(slug)) });

    expect(all.length).toBeGreaterThan(100);
    for (const [path, text] of all) {
      for (const locale of ["de", "en"]) {
        expect(text[locale], `${path} ${locale}`).toEqual(expect.stringMatching(/\S/));
        expect(text[locale], `${path} ${locale}`).not.toMatch(/[\u2013\u2014]/);
      }
    }
  });

  it("counts 230, 230, 289 and 310 of 312 orders as right", () => {
    expect(week.ids).toHaveLength(312);
    for (const [setup, right] of [
      ["haiku-liste", 230],
      ["opus-liste", 230],
      ["haiku-wissen", 289],
      ["haiku-regeln", 310],
    ] as const) {
      expect(week.grades[setup], setup).toHaveLength(312);
      expect(count(week.grades[setup], "r"), setup).toBe(right);
    }
  });
});
