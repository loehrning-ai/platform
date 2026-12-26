import { describe, expect, it } from "vitest";
import { COURSE_CATALOG } from "./catalog";
import { localizeCatalog } from "./catalog-copy";
import { LESSONS } from "../ai-native-firma/program";
import { COURSE_HUB_COPY, COURSE_PROMISES, numberWord } from "./course-hub-copy";
import { courseBadges, courseGroupFor } from "./tracks";

describe("course catalogue locale copy", () => {
  it("keeps factual German copy for all four bilingual visual-learning courses", () => {
    const german = localizeCatalog(COURSE_CATALOG, "de");
    const technical = german.slice(4);

    expect(technical).toHaveLength(4);
    expect(technical.map((course) => course.slug)).toEqual([
      "data-infrastructure",
      "data-engineering-fundamentals",
      "data-science",
      "ai-native-operator",
    ]);
    expect(technical[0]?.description).toContain("Zwölf Lektionen");
    expect(technical[1]?.description).toContain("Zwölf Kapitel");
    expect(technical[3]?.description).toContain("Neun Module");
    expect(technical.map((course) => course.language)).toEqual(
      Array(4).fill("Deutsch + Englisch"),
    );
    expect(
      technical.flatMap((course) => course.sourceFacts ?? []),
    ).not.toContain("Jetzt nativ");
    expect(
      technical.flatMap((course) => course.sourceFacts ?? []).join(" "),
    ).not.toMatch(/Hands-on Widgets|Live-Simulationen/);
    expect(
      technical.flatMap((course) => course.sourceFacts ?? []).join(" "),
    ).not.toMatch(/Auf loehrning\.ai gehostet/);
    expect(
      technical.every((course) =>
        course.integrationNote?.includes("getrennte Live-Prüfung"),
      ),
    ).toBe(true);
  });

  it("translates all four foundation cards and all four visual-learning summaries", () => {
    const english = localizeCatalog(COURSE_CATALOG, "en");

    expect(english.slice(0, 4).map((course) => course.title)).toEqual([
      "Everyday AI Literacy",
      "AI and Society",
      "EU AI Act Course",
      "Working with AI",
    ]);
    expect(english).toHaveLength(8);
    expect(english.find(({ slug }) => slug === "data-infrastructure")).toMatchObject({
      title: "Data Infrastructure",
      eyebrow: "Visual learning · System design",
      language: "English + German",
    });
    expect(english.map(({ slug }) => slug)).not.toContain("claude");
    expect(english.map(({ slug }) => slug)).not.toContain("codex");
    expect(english.find(({ slug }) => slug === "data-science")?.description).toContain(
      "Thirty-seven simulations",
    );
    const technical = english.slice(4);
    expect(
      technical.flatMap((course) => course.sourceFacts ?? []).join(" "),
    ).not.toMatch(/Hosted on loehrning\.ai/);
    expect(
      technical.every((course) =>
        course.integrationNote?.includes("separate live verification"),
      ),
    ).toBe(true);
    for (const course of english) {
      expect(course.description).not.toMatch(
        /\b(Der|Die|Das|Zwölf|Neun|Vier|Kurs|Lektionen behandeln)\b/,
      );
    }
  });

  it("provides localized badge copy", () => {
    expect(
      courseBadges("ki-fuehrerschein", "en").map(({ label }) => label),
    ).toEqual(["DE + EN", "participation record"]);
  });

  it("gives every course one promise in both locales, opening with the action", () => {
    for (const course of COURSE_CATALOG) {
      expect(COURSE_PROMISES.de[course.slug], course.slug).toMatch(/\.$/);
      expect(COURSE_PROMISES.en[course.slug], course.slug).toMatch(/\.$/);
      expect(COURSE_PROMISES.de[course.slug], course.slug).not.toMatch(/^Nach dem Kurs/);
      expect(COURSE_PROMISES.en[course.slug], course.slug).not.toMatch(/^After this/);
    }
  });

  it("counts the lessons and courses on /kurse as the registries do", () => {
    const spine = COURSE_CATALOG.filter((course) => courseGroupFor(course.slug) === "spine").length;
    const deeper = COURSE_CATALOG.filter((course) => courseGroupFor(course.slug) === "deeper").length;
    for (const locale of ["de", "en"] as const) {
      const copy = COURSE_HUB_COPY[locale];
      const word = (count: number) => new RegExp(`\\b${numberWord(locale, count)}\\b`, "i");
      expect(copy.intro).toMatch(word(LESSONS.length));
      expect(copy.metadataDescription).toMatch(word(COURSE_CATALOG.length));
      expect(copy.aloneIntro).toMatch(word(spine));
      expect(copy.technicalHeading).toMatch(word(deeper));
    }
  });

  it("gives the reason for the account in the same sentence", () => {
    expect(COURSE_HUB_COPY.de.aloneIntro).toContain("mit Konto, damit dein Fortschritt");
    expect(COURSE_HUB_COPY.en.aloneIntro).toContain("with an account, so your progress");
  });

  it("keeps typographic dashes out of the page copy and the promises", () => {
    for (const locale of ["de", "en"] as const) {
      const copy = COURSE_HUB_COPY[locale];
      for (const text of [
        ...Object.values(COURSE_PROMISES[locale]),
        ...Object.values(copy).map((value) => (typeof value === "function" ? value(8) : value)),
      ]) {
        expect(text).not.toMatch(/[\u2013\u2014]/);
      }
    }
  });
});
