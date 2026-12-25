/**
 * data.test.ts (regression coverage)
 *
 * Exercises the DERIVATION logic that builds `LEARNING_NODES` / `LEARNING_EDGES`
 * from the real `COURSE_CATALOG`, `IMPORTED_COURSE_CATALOG`, `books` and `demos`
 * sources. `graph.test.ts` already covers lab language/access, persona coverage
 * and the pathway-display labels, so this file targets the mappings it does not:
 *   - the demo `title` trailing-period strip + route/level/stage/audience/evidence
 *     ternaries;
 *   - the per-course and per-book field mappings (level, stage, audience,
 *     evidenceMode, courseSlug);
 *   - the derived `practice_for` (demo -> workshop, demo -> course) and lab
 *     `supports` edges.
 *
 * Concrete expected literals (e.g. "Mach die Zahl richtig") verify the transform is
 * real rather than a re-implementation of the source module.
 */

import { describe, expect, it } from "vitest";
import {
  LEARNING_EDGES,
  LEARNING_NODES,
  PATHWAY_STAGE_DISPLAY,
  PATHWAY_STAGES,
} from "./data";
import { COURSE_CATALOG, IMPORTED_COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { books } from "@/features/books/lib/books";
import { demos } from "@/features/workshops/catalog/demos";
import { WORKSHOPS, workshopFileMaterials } from "@/features/workshops/catalog/workshops";

function nodeById(id: string) {
  return LEARNING_NODES.find((n) => n.id === id);
}

describe("demo node derivation", () => {
  it("takes the demo title from the registry, without a trailing period", () => {
    const demo = demos.find((d) => d.slug === "datenbereitschaft-fuer-ki");
    expect(demo?.title).toBe("Die Fragekarte");

    const node = nodeById("demo:datenbereitschaft-fuer-ki");
    expect(node?.title).toBe(demo?.title.replace(/\.$/, ""));
  });

  it("leaves no demo node title ending in a period", () => {
    for (const demo of demos) {
      const node = nodeById(`demo:${demo.slug}`);
      expect(node, `missing node for demo ${demo.slug}`).toBeDefined();
      expect(node?.title.endsWith(".")).toBe(false);
    }
  });

  it("routes each demo node to /demos/<slug>", () => {
    for (const demo of demos) {
      expect(nodeById(`demo:${demo.slug}`)?.route).toBe(`/demos/${demo.slug}`);
    }
  });

  it("gives each demo its workshop's level, its stage and the demo evidence mode", () => {
    for (const demo of demos) {
      const node = nodeById(`demo:${demo.slug}`);
      const workshop = nodeById(`workshop:${demo.workshopSlug}`);
      expect(node?.level, demo.slug).toBe(workshop?.level);
      // The ESG demo checks answers against evidence; the others apply a workflow.
      expect(node?.stage, demo.slug).toBe(
        demo.slug === "esg-berichte-mit-ki" ? "dokumentieren" : "anwenden",
      );
      expect(node?.evidenceMode, demo.slug).toBe(demo.evidenceMode);
      expect(node?.audience, demo.slug).toEqual(["praktiker", "verantwortliche"]);
    }
  });
});

describe("course node derivation", () => {
  it("assigns the KI-Fuehrerschein bundle its expected classification", () => {
    const node = nodeById("course:ki-fuehrerschein");
    expect(node?.level).toBe("entry");
    expect(node?.stage).toBe("grundlagen");
    expect(node?.evidenceMode).toBe("source_backed");
    expect(node?.audience).toEqual(["mitarbeitende", "verantwortliche"]);
  });

  it("assigns the EU-AI-Act course its expected classification", () => {
    const node = nodeById("course:eu-ai-act-kurs");
    expect(node?.level).toBe("intermediate");
    expect(node?.stage).toBe("regeln");
    expect(node?.evidenceMode).toBe("source_backed");
    expect(node?.audience).toEqual(["verantwortliche"]);
  });

  it("classifies KI und Gesellschaft as an entry-level societal course", () => {
    const node = nodeById("course:ki-und-gesellschaft");
    expect(node?.level).toBe("entry");
    expect(node?.stage).toBe("grundlagen");
    expect(node?.evidenceMode).toBe("source_backed");
    expect(node?.audience).toEqual(["mitarbeitende"]);
  });

  it("marks the AI-Native course intermediate and source-backed", () => {
    const node = nodeById("course:ai-native");
    expect(node?.level).toBe("intermediate");
    expect(node?.stage).toBe("anwenden");
    expect(node?.evidenceMode).toBe("source_backed");
    expect(node?.audience).toEqual(["praktiker"]);
  });

  it("mirrors route, summary and slug from each catalog course", () => {
    for (const course of COURSE_CATALOG) {
      const node = nodeById(`course:${course.slug}`);
      expect(node?.route).toBe(course.href);
      expect(node?.summary).toBe(course.description);
      expect(node?.courseSlug).toBe(course.slug);
      expect(node?.access).toBe("public-preview");
    }
  });
});

describe("book node derivation", () => {
  // "ki-arbeitsalltag" and "ki-tools-selbststaendige" are pending re-review
  // and excluded from the public `books` catalog (see features/books/lib/books.ts), so they
  // produce no graph node right now — only "ki-landschaft" is published.
  it("produces no node for books pending re-review", () => {
    expect(nodeById("book:ki-arbeitsalltag")).toBeUndefined();
    expect(nodeById("book:ki-tools-selbststaendige")).toBeUndefined();
  });

  it("routes book courseSlug to the matching companion course", () => {
    expect(nodeById("book:ki-landschaft")?.courseSlug).toBe("eu-ai-act-kurs");
  });

  it("levels the published book entry", () => {
    expect(nodeById("book:ki-landschaft")?.level).toBe("entry");
  });

  it("assigns the published book a persona-specific audience", () => {
    expect(nodeById("book:ki-landschaft")?.audience).toEqual([
      "verantwortliche",
    ]);
  });

  it("places every book in the vertiefen stage with source_backed evidence", () => {
    for (const book of books) {
      const node = nodeById(`book:${book.id}`);
      expect(node?.stage).toBe("vertiefen");
      expect(node?.evidenceMode).toBe("source_backed");
      expect(node?.route).toBe(book.readerHref);
    }
  });
});

describe("open-source lab node derivation", () => {
  it("maps the Englisch language flag to 'en' and keeps labs technical", () => {
    for (const course of IMPORTED_COURSE_CATALOG) {
      const node = nodeById(`open-source-lab:${course.slug}`);
      expect(node, `missing lab node for ${course.slug}`).toBeDefined();
      expect(node?.language).toBe(course.language === "Englisch" ? "en" : "de");
      expect(node?.level).toBe("technical");
      expect(node?.audience).toEqual(["technische-vertiefung"]);
      expect(node?.route).toBe(course.href);
      expect(node?.evidenceMode).toBe("external");
    }
  });
});

describe("workshop node derivation", () => {
  it("derives one public applied node from every workshop", () => {
    for (const workshop of WORKSHOPS) {
      const node = nodeById(`workshop:${workshop.slug}`);
      expect(node?.route).toBe(`/workshops/${workshop.slug}`);
      expect(node?.summary).toBe(workshop.summary);
      expect(node?.access).toBe("public");
      expect(node?.stage).toBe("anwenden");
      expect(node?.sourceMaterialLanguages).toEqual([
        ...new Set(workshopFileMaterials(workshop).map((material) => material.language)),
      ]);
    }
  });
});

describe("derived edges", () => {
  it("creates a practice_for edge from every demo to its workshop", () => {
    for (const demo of demos) {
      const edge = LEARNING_EDGES.find(
        (e) =>
          e.from === `demo:${demo.slug}` &&
          e.to === `workshop:${demo.workshopSlug}` &&
          e.type === "practice_for",
      );
      expect(edge, `missing workshop edge for demo ${demo.slug}`).toBeDefined();
    }
  });

  it("creates a practice_for edge from every demo to its course", () => {
    for (const demo of demos) {
      const edge = LEARNING_EDGES.find(
        (e) =>
          e.from === `demo:${demo.slug}` &&
          e.to === `course:${demo.courseSlug}` &&
          e.type === "practice_for",
      );
      expect(
        edge,
        `missing practice_for edge for demo ${demo.slug}`,
      ).toBeDefined();
    }
  });

  it("connects every imported lab to the ai-native course with a supports edge", () => {
    for (const course of IMPORTED_COURSE_CATALOG) {
      const edge = LEARNING_EDGES.find(
        (e) =>
          e.from === `open-source-lab:${course.slug}` &&
          e.to === "course:ai-native" &&
          e.type === "supports",
      );
      expect(
        edge,
        `missing supports edge for lab ${course.slug}`,
      ).toBeDefined();
    }
  });
});

describe("pathway stage tables", () => {
  it("exposes the six ordered pathway stages with unique ids", () => {
    const ids = PATHWAY_STAGES.map((s) => s.id);
    expect(ids).toEqual([
      "pruefen",
      "grundlagen",
      "regeln",
      "anwenden",
      "dokumentieren",
      "vertiefen",
    ]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("provides a non-empty subtitle and icon for every stage display entry", () => {
    for (const stage of PATHWAY_STAGES) {
      const display = PATHWAY_STAGE_DISPLAY[stage.id];
      expect(display).toBeDefined();
      expect(display.subtitle.length).toBeGreaterThan(0);
      expect(display.icon.length).toBeGreaterThan(0);
    }
  });
});
