import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LAB_TASKS, labTaskHref } from "@/features/lab/lib/tasks";
import { QUESTIONS } from "./questions";
import { computeResult } from "./scoring";
import { FOUNDATION_THRESHOLD, practiceSteps, recommend } from "./recommend";
import type { Answer, DimensionId } from "./types";

function makeAnswers(
  perDim: Partial<Record<DimensionId, number>> = {},
  fallback = 1,
): Answer[] {
  return QUESTIONS.map((q) => ({
    questionId: q.id,
    dimensionId: q.dimensionId,
    score: perDim[q.dimensionId] ?? fallback,
  }));
}

function recommendFor(
  perDim: Partial<Record<DimensionId, number>>,
  fallback = 1,
) {
  return recommend(computeResult(makeAnswers(perDim, fallback)));
}

/** A task of the test lab, or a route folder of its own. */
function pageExists(href: string): boolean {
  return (
    LAB_TASKS.some(({ slug }) => labTaskHref(slug) === href) ||
    existsSync(path.join(process.cwd(), "src/app", href, "page.tsx"))
  );
}

describe("recommend", () => {
  it("routes a complete beginner to the KI-Führerschein (foundation)", () => {
    const rec = recommendFor({}, 1);
    expect(rec.kind).toBe("foundation");
    expect(rec.slug).toBe("ki-fuehrerschein");
    expect(rec.courseHref).toBe("/ki-fuehrerschein");
    expect(rec.focusDimensionId).toBe("grundlagen");
    expect(rec.reasoning.length).toBeGreaterThan(0);
    expect(rec.reasoning).toContain("KI-Führerschein");
  });

  it("forces the foundation course while grundlagen is below the threshold", () => {
    // grundlagen at score 2 (~33) is below FOUNDATION_THRESHOLD even though
    // everything else is worse.
    const rec = recommendFor({ grundlagen: 2 }, 1);
    expect(rec.kind).toBe("foundation");
    expect(rec.slug).toBe("ki-fuehrerschein");
  });

  it("routes a solid grundlagen with a recht gap to the EU AI Act course", () => {
    const rec = recommendFor({ recht: 1 }, 4);
    expect(rec.kind).toBe("gap");
    expect(rec.slug).toBe("eu-ai-act-kurs");
    expect(rec.focusDimensionId).toBe("recht");
  });

  it("routes a praxis gap to the AI-Native course", () => {
    const rec = recommendFor({ praxis: 1 }, 4);
    expect(rec.slug).toBe("ai-native");
    expect(rec.focusDimensionId).toBe("praxis");
  });

  it("routes an urteil gap to KI und Gesellschaft", () => {
    const rec = recommendFor({ urteil: 1 }, 4);
    expect(rec.slug).toBe("ki-und-gesellschaft");
    expect(rec.focusDimensionId).toBe("urteil");
  });

  it("routes a verantwortung gap to the EU AI Act course", () => {
    const rec = recommendFor({ verantwortung: 1 }, 4);
    expect(rec.slug).toBe("eu-ai-act-kurs");
    expect(rec.focusDimensionId).toBe("verantwortung");
  });

  it("never returns grundlagen as a gap focus when the basics are solid", () => {
    // grundlagen is the single weakest but still above the threshold.
    const rec = recommendFor({ grundlagen: 3 }, 4);
    expect(rec.kind).toBe("gap");
    expect(rec.focusDimensionId).not.toBe("grundlagen");
  });

  it("carries the course's own cover picture and its description", () => {
    const rec = recommendFor({}, 1);
    expect(rec.coverImage).toMatch(/^\//);
    expect(rec.coverImageAlt.length).toBeGreaterThan(0);
    expect(rec.startHref.length).toBeGreaterThan(0);
  });

  it("calls a topic the weakest only when points are missing there", () => {
    expect(recommendFor({ recht: 1 }, 4).reasoning).toContain(
      "schwächstes Thema",
    );
    expect(recommendFor({}, 4).reasoning).not.toMatch(/schwächste/);
  });

  it("does not call one of several equally weak topics the weakest", () => {
    for (const rec of [
      recommendFor({ recht: 2, praxis: 2 }, 4),
      // The basics are weaker still, but good enough for the next course.
      recommend(
        computeResult(
          makeAnswers({ grundlagen: 3 }, 4).map((answer) =>
            answer.questionId === "g1" ? { ...answer, score: 2 } : answer,
          ),
        ),
      ),
    ]) {
      expect(rec.kind).toBe("gap");
      expect(rec.reasoning).not.toContain("ist dein schwächstes Thema");
    }
    expect(recommendFor({ recht: 2, praxis: 2 }, 4).reasoning).toContain(
      "„Regeln kennen“ gehört zu deinen schwächsten Themen.",
    );
  });

  it("keeps FOUNDATION_THRESHOLD at the solid boundary", () => {
    expect(FOUNDATION_THRESHOLD).toBe(50);
  });

  it("localizes the English recommendation title, paths, and reasoning", () => {
    const result = computeResult(makeAnswers({}, 1));
    const rec = recommend(result, "en");

    expect(rec.courseTitle).toBe("Everyday AI Literacy");
    expect(rec.courseHref).toBe("/en/ki-fuehrerschein");
    expect(rec.startHref).toBe("/en/ki-fuehrerschein/kurs");
    expect(rec.reasoning).toContain("Everyday AI Literacy");
    expect(rec.reasoning).not.toMatch(/\b(?:Du|dein|Kurs)\b/);
  });
});

describe("practiceSteps", () => {
  it("starts with the recommended topic and adds the next weakest one", () => {
    const result = computeResult(makeAnswers({ praxis: 1, urteil: 2 }, 4));
    const steps = practiceSteps(result, recommend(result));

    expect(steps.map(({ dimensionId }) => dimensionId)).toEqual([
      "praxis",
      "urteil",
    ]);
    expect(steps.map(({ href }) => href)).toEqual([
      "/tests/mail",
      "/tests/nachrichten",
    ]);
  });

  it("points to a page that exists for every topic", () => {
    const dimensions = [...new Set(QUESTIONS.map((q) => q.dimensionId))];
    for (const dimensionId of dimensions) {
      const result = computeResult(makeAnswers({ [dimensionId]: 1 }, 4));
      for (const { href } of practiceSteps(result, recommend(result))) {
        expect(
          pageExists(href),
          `${dimensionId} links to ${href}`,
        ).toBe(true);
      }
    }
  });

  it("keeps English visitors on English routes and names German-only pages", () => {
    const result = computeResult(makeAnswers({}, 1));
    const steps = practiceSteps(result, recommend(result, "en"), "en");

    expect(steps).toHaveLength(2);
    for (const step of steps) {
      expect(step.href).toMatch(/^\/en\//);
      if (step.href.startsWith("/en/tests/")) {
        expect(step.body).toContain("The page is in German.");
      }
    }
  });
});
