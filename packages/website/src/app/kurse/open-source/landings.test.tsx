import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const localeState = vi.hoisted(() => ({ value: "de" as "de" | "en" }));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: vi.fn(() => Promise.resolve(localeState.value)),
}));

import AiNativeOperatorPage from "./ai-native-operator/page";
import DataEngineeringFundamentalsPage from "./data-engineering-fundamentals/page";
import DataInfrastructurePage from "./data-infrastructure/page";
import DataSciencePage from "./data-science/page";
import { MODULE_IDS } from "@/features/courses/ai-native-operator/lib/types";
import { CANONICAL_LESSON_IDS } from "@/features/courses/catalog/completion";
import { __resetCacheForTests } from "@/features/courses/progress/lib";
import { DATA_INFRA_LESSON_IDS } from "@/features/courses/data-infrastructure/lib/types";
import { DEF_CHAPTERS } from "@/features/courses/data-engineering-fundamentals/lib/types";
import { DS_NUMBERED_CHAPTER_IDS } from "@/features/courses/data-science/lib/types";

const COURSES = [
  {
    slug: "ai-native-operator",
    renderPage: AiNativeOperatorPage,
    start: "/mindset/1",
    list: "syllabus",
    rows: MODULE_IDS.map((id) => `/${id}`),
    /** A control of the drawing the page shows. */
    control: ["radio", /Interner E-Mail-Entwurf, Überfliegen/, /Internal email draft, Skim/],
  },
  {
    slug: "data-infrastructure",
    renderPage: DataInfrastructurePage,
    start: "/kurs/mental-model",
    list: "tracks",
    rows: DATA_INFRA_LESSON_IDS.map((id) => `/kurs/${id}`),
    control: ["button", /40 senden/, /storm/],
  },
  {
    slug: "data-engineering-fundamentals",
    renderPage: DataEngineeringFundamentalsPage,
    start: "/home",
    list: "chapters",
    rows: DEF_CHAPTERS.map(({ id }) => `/${id}`),
    control: ["button", /Abfrage verfolgen/, /Trace a query/],
  },
  {
    slug: "data-science",
    renderPage: DataSciencePage,
    start: "/fund",
    list: "chapters",
    rows: DS_NUMBERED_CHAPTER_IDS.map((id) => `/${id}`),
    control: ["button", /Confounder anzeigen/, /Reveal confounder/],
  },
] as const;

beforeEach(() => {
  window.localStorage.clear();
  __resetCacheForTests();
});

afterEach(() => cleanup());

describe("technical course landing pages", () => {
  for (const course of COURSES) {
    describe.each(["de", "en"] as const)(`${course.slug} in %s`, (locale) => {
      const base = `${locale === "en" ? "/en" : ""}/kurse/open-source/${course.slug}`;

      async function renderLanding(): Promise<HTMLElement> {
        localeState.value = locale;
        const { container } = render(await course.renderPage());
        const page = container.querySelector<HTMLElement>(
          `[data-technical-course="${course.slug}"]`,
        );
        if (!page) throw new Error("The landing did not render.");
        expect(page).toHaveAttribute("lang", locale);
        return page;
      }

      it("starts the first unit from the head", async () => {
        const page = await renderLanding();
        expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
        const head = page.querySelector("header") as HTMLElement;
        expect(
          within(head).getByRole("link", {
            name: locale === "de" ? "Kurs starten" : "Start the course",
          }),
        ).toHaveAttribute("href", `${base}${course.start}`);
        // Length, price and account in plain words.
        expect(head).toHaveTextContent(
          locale === "de"
            ? /Der Kurs dauert .*kostet nichts, und du brauchst kein Konto/
            : /The course takes .*costs nothing, and you need no account/,
        );
      });

      it("shows one of the course's own drawings, ready to use", async () => {
        const page = await renderLanding();
        const figure = page.querySelector("[data-course-figure]");
        const [role, de, en] = course.control;
        expect(
          within(figure as HTMLElement).getByRole(role, {
            name: locale === "de" ? de : en,
          }),
        ).toBeInTheDocument();
      });

      it("links every unit in order, each with its minutes", async () => {
        const page = await renderLanding();
        const list = page.querySelector(`#${course.list}`) as HTMLElement;
        const links = within(list).getAllByRole("link");
        expect(links.map((link) => link.getAttribute("href"))).toEqual(
          course.rows.map((path) => `${base}${path}`),
        );
        for (const link of links) {
          expect(link).toHaveTextContent(
            locale === "de" ? /[1-9]\d* Min\./ : /[1-9]\d* min/,
          );
        }
      });

      it("keeps headings in order and the structured data", async () => {
        const page = await renderLanding();
        const levels = [...page.querySelectorAll("h1, h2, h3, h4")].map(
          ({ tagName }) => Number(tagName[1]),
        );
        expect(levels[0]).toBe(1);
        levels.slice(1).forEach((level, index) => {
          expect(level - (levels[index] as number)).toBeLessThanOrEqual(1);
        });
        expect(
          page.ownerDocument.querySelector(`#${course.slug}-course-jsonld`),
        ).not.toBeNull();
      });

      it("offers the way back in once a unit is finished", async () => {
        const [first] = CANONICAL_LESSON_IDS[course.slug];
        const now = "2026-12-01T00:00:00.000Z";
        window.localStorage.setItem(
          "loehrning-progress-v2",
          JSON.stringify({
            schemaVersion: 3,
            courses: {
              [course.slug]: {
                lessons: {
                  [first as string]: {
                    sectionsRead: [],
                    quizScore: null,
                    quizTotal: null,
                    completed: true,
                    exercisesCompleted: {},
                  },
                },
                workshopQuiz: { passed: false, score: 0, completedAt: null },
                capstoneSubmitted: false,
                startedAt: now,
                lastActivity: now,
              },
            },
            xp: 0,
            checkpoints: { [`${first}::lesson-proof-v1:${course.slug}`]: true },
            badges: {},
            streak: { days: 1, last: "2026-12-01" },
            lastActivity: now,
          }),
        );
        __resetCacheForTests();

        const page = await renderLanding();
        const head = page.querySelector("header") as HTMLElement;
        const total = CANONICAL_LESSON_IDS[course.slug].length;
        expect(within(head).getByRole("progressbar")).toHaveAttribute(
          "aria-label",
        );
        expect(head).toHaveTextContent(`1 / ${total} `);
        const resume = within(head).getByRole("link", {
          name: locale === "de" ? /^Weiterlesen: / : /^Continue reading: /,
        });
        expect(resume.getAttribute("href")).toMatch(new RegExp(`^${base}/`));
        expect(resume).not.toHaveAttribute("href", `${base}${course.start}`);
      });
    });
  }
});
