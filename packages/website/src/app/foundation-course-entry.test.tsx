import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const localeState = vi.hoisted(() => ({ value: "en" as "de" | "en" }));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: vi.fn(() => Promise.resolve(localeState.value)),
}));

vi.mock("next/link", () => ({
  default: ({
    prefetch,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    readonly prefetch?: boolean;
    readonly children?: ReactNode;
  }) => (
    <a {...props} data-prefetch={String(prefetch)}>
      {children}
    </a>
  ),
}));

import AiNativePage from "./ai-native/page";
import EuAiActPage from "./eu-ai-act-kurs/page";
import KiFuehrerscheinPage from "./ki-fuehrerschein/page";
import KiUndGesellschaftPage from "./ki-und-gesellschaft/page";
import {
  getAllLessons as getAiNativeLessons,
  getModules,
} from "@/features/courses/ai-native/lib/data";
import { getAllLessons, getBlocks } from "@/features/courses/core/data";
import type { CourseSlug } from "@/features/courses/core/types";
import type { BucketSortProps } from "@/features/courses/widgets/components/lab/bucket-sort";
import type { ClaimCheckerProps } from "@/features/courses/widgets/components/lab/claim-checker";
import type { PiiRedactorProps } from "@/features/courses/widgets/components/lab/pii-redactor";
import type { TimelineCheckProps } from "@/features/courses/widgets/components/lab/timeline-check";
import { __resetCacheForTests } from "@/features/courses/progress/lib";

beforeEach(() => {
  localeState.value = "en";
  window.localStorage.clear();
  __resetCacheForTests();
});

afterEach(() => cleanup());

const ROUTES = [
  {
    id: "ai-native",
    renderPage: AiNativePage,
    action: "Start with lesson 1",
    href: "/en/ai-native/kurs/modul_1/messen-1-1",
    // As the page states them: lessons in words, minutes rounded.
    facts: /The nine lessons take about 70 minutes/,
    lessons: 9,
    minutes: [65, 75],
  },
  {
    id: "eu-ai-act-kurs",
    renderPage: EuAiActPage,
    action: "Start with a learning account",
    href: "/en/eu-ai-act-kurs/kurs",
    facts: /The ten lessons take about an hour/,
    lessons: 10,
    minutes: [55, 65],
  },
  {
    id: "ki-fuehrerschein",
    renderPage: KiFuehrerscheinPage,
    action: "Start with a learning account",
    href: "/en/ki-fuehrerschein/kurs",
    facts: /The eight lessons take about 45 minutes/,
    lessons: 8,
    minutes: [43, 47],
  },
  {
    id: "ki-und-gesellschaft",
    renderPage: KiUndGesellschaftPage,
    action: "Start with a learning account",
    href: "/en/ki-und-gesellschaft/kurs",
    facts: /The eight lessons take about 40 minutes/,
    lessons: 8,
    minutes: [38, 42],
  },
] as const;

interface PlannedLesson {
  readonly title: string;
  readonly durationMinutes: number;
  readonly href: string;
}

/** The lessons as the course data orders them, with the address each one has. */
async function plannedLessons(
  id: (typeof ROUTES)[number]["id"],
): Promise<readonly PlannedLesson[]> {
  if (id === "ai-native") {
    return (await getAiNativeLessons("en")).map((lesson) => ({
      title: lesson.title,
      durationMinutes: lesson.durationMinutes,
      href: `/en/ai-native/kurs/${lesson.moduleId}/${lesson.id}`,
    }));
  }
  const slug: CourseSlug = id;
  return getAllLessons(slug, "en").map((lesson) => ({
    title: lesson.title,
    durationMinutes: lesson.durationMinutes,
    href: `/en/${slug}/kurs/${lesson.blockId}#lesson=${lesson.id}`,
  }));
}

describe("foundation course entry contract", () => {
  it.each(ROUTES)(
    "$id exposes one first-view primary action, progress, and open notes",
    async ({ id, renderPage, action, href }) => {
      const { container } = render(await renderPage());
      const frame = container.querySelector(`[data-course-landing="${id}"]`);
      expect(frame).not.toBeNull();
      expect(frame?.querySelectorAll("h1")).toHaveLength(1);

      const primary = screen.getByRole("link", { name: action });
      expect(primary).toHaveAttribute("href", href);
      expect(primary).toHaveAttribute("data-prefetch", "false");
      expect(frame?.querySelector("header")?.contains(primary)).toBe(true);

      // Only the main action carries the filled button.
      const filledLinks = Array.from(
        frame?.querySelectorAll("a") ?? [],
      ).filter((link) => link.className.includes("bg-[var(--day-button,"));
      expect(filledLinks).toEqual([primary]);

      // The head reserves a progress slot, but a first-time visitor sees no
      // empty bar; it appears once a lesson is recorded
      // (covered in technical-course-progress.test.tsx).
      const progressSlot = frame?.querySelector("[data-course-progress-card]");
      expect(progressSlot).not.toBeNull();
      expect(progressSlot?.className).toContain("empty:hidden");
      expect(frame?.querySelector('[role="progressbar"]')).toBeNull();

      // Legal basis and the scope of the record are readable without a click.
      const notes = frame?.querySelector("[data-course-notes]");
      expect(notes).not.toBeNull();
      expect(notes?.closest("details")).toBeNull();
      expect(notes?.querySelector("details")).toBeNull();

      // The course picture is decorative: empty alt, nothing to read out.
      const images = frame?.querySelectorAll("img") ?? [];
      expect(images).toHaveLength(1);
      for (const image of images) {
        expect(image).toHaveAttribute("alt", "");
      }

      for (const link of frame?.querySelectorAll("a") ?? []) {
        expect(link.getAttribute("href")).toMatch(/^\/en\//);
      }
    },
  );

  it.each(ROUTES)(
    "$id lists every lesson of the course data and states its real length",
    async ({ id, renderPage, facts, lessons, minutes }) => {
      const { container } = render(await renderPage());
      const planned = await plannedLessons(id);
      const links = Array.from(
        container.querySelectorAll<HTMLAnchorElement>("[data-course-plan] a"),
      );

      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        planned.map((lesson) => lesson.href),
      );
      links.forEach((link, index) => {
        // Behind the account: a prefetch would answer with the login redirect.
        expect(link).toHaveAttribute("data-prefetch", "false");
        expect(link).toHaveTextContent(planned[index]!.title);
        expect(link).toHaveTextContent(`${planned[index]!.durationMinutes} min`);
      });

      expect(screen.getByText(facts)).toBeInTheDocument();
      expect(planned).toHaveLength(lessons);
      const total = planned.reduce(
        (sum, lesson) => sum + lesson.durationMinutes,
        0,
      );
      expect(total).toBeGreaterThanOrEqual(minutes[0]);
      expect(total).toBeLessThanOrEqual(minutes[1]);
    },
  );

  it("keeps every audited module and block visible in the course plan", async () => {
    render(await AiNativePage());
    for (const module of getModules("en")) {
      expect(screen.getByRole("heading", { name: module.title })).toBeVisible();
    }
    cleanup();

    for (const [courseSlug, renderPage] of [
      ["eu-ai-act-kurs", EuAiActPage],
      ["ki-fuehrerschein", KiFuehrerscheinPage],
      ["ki-und-gesellschaft", KiUndGesellschaftPage],
    ] as const) {
      render(await renderPage());
      for (const block of getBlocks(courseSlug, "en")) {
        expect(
          screen.getByRole("heading", { name: block.title }),
        ).toBeVisible();
      }
      cleanup();
    }
  });
});

/** The exercise a landing page quotes, read from the lesson itself. */
function exerciseProps<Props>(slug: CourseSlug, lessonId: string): Props {
  const exercise = getAllLessons(slug, "en").find(
    (lesson) => lesson.id === lessonId,
  )?.exercise;
  expect(exercise).toBeDefined();
  return exercise!.props as unknown as Props;
}

describe("foundation course excerpts", () => {
  it("shows the whole letter of the KI-Führerschein exercise, and what to cut", async () => {
    const { container } = render(await KiFuehrerscheinPage());
    const { segments } = exerciseProps<PiiRedactorProps>(
      "ki-fuehrerschein",
      "daten-1-2",
    );

    expect(container.querySelector("blockquote")?.textContent).toBe(
      segments.map((segment) => segment.text).join(""),
    );
    // The solution stays closed until the reader asks for it.
    const solution = container.querySelector("details");
    expect(solution?.open).toBe(false);
    expect(solution?.querySelectorAll("dt")).toHaveLength(
      segments.filter((segment) => segment.pii).length,
    );
  });

  it("shows the post, the checks and all five verdicts of the fakes exercise", async () => {
    const { container } = render(await KiUndGesellschaftPage());
    const { sources, claims } = exerciseProps<ClaimCheckerProps>(
      "ki-und-gesellschaft",
      "fakes-2-1",
    );

    expect(claims).toHaveLength(5);
    for (const source of sources) {
      expect(screen.getByText(source.label)).toBeVisible();
    }
    const solution = container.querySelector("details");
    expect(solution?.open).toBe(false);
    for (const claim of claims) {
      expect(solution).toHaveTextContent(claim.why);
    }
  });

  it("shows every date and one case for each risk class of the EU AI Act exercises", async () => {
    const { container } = render(await EuAiActPage());
    const { milestones } = exerciseProps<TimelineCheckProps>(
      "eu-ai-act-kurs",
      "zeitplan-1-2",
    );
    expect(
      Array.from(container.querySelectorAll("time"), (time) =>
        time.getAttribute("datetime"),
      ),
    ).toEqual(milestones.map((milestone) => milestone.date));

    const { buckets, items } = exerciseProps<BucketSortProps>(
      "eu-ai-act-kurs",
      "risiko-2-2",
    );
    expect(items).toHaveLength(10);
    for (const bucket of buckets) {
      const group = screen.getByRole("heading", { name: bucket.label })
        .parentElement?.parentElement;
      // One example under its own class; the reader sorts the rest in the
      // lesson, so the page does not give their answers away.
      const shown = items.filter((item) =>
        group?.textContent?.includes(item.text),
      );
      expect(shown).toHaveLength(1);
      expect(shown[0]?.bucket).toBe(bucket.id);
    }
  });

  it("works out the net time of the first Working with AI lesson", async () => {
    render(await AiNativePage());
    // 20 minutes without AI; 3 to draft, 8 to check, 15 × 30% to rework.
    for (const minutes of ["20 min", "3 min", "15.5 min"]) {
      expect(screen.getByText(minutes)).toBeInTheDocument();
    }
    expect(screen.getByText(/4\.5 minutes/)).toBeInTheDocument();
  });
});

const PAGE_FILES = [
  "ai-native/page.tsx",
  "eu-ai-act-kurs/page.tsx",
  "ki-fuehrerschein/page.tsx",
  "ki-und-gesellschaft/page.tsx",
] as const;

describe("foundation course source contract", () => {
  it.each(PAGE_FILES)("keeps %s dense, flat, and legible", (file) => {
    const source = readFileSync(join(__dirname, file), "utf8");

    expect(source).not.toMatch(
      /\btext-\[(?:[0-9](?:\.\d+)?|1[01](?:\.\d+)?)px\]|\btext-\[0\.(?:5|6\d*|7(?:[0-4]\d*)?)rem\]/,
    );
    expect(source).not.toMatch(/shadow-\[/);
    expect(source).not.toMatch(/hover:-translate/);
    expect(source).not.toMatch(/\btransition-all\b/);
    // Only 400 and 700 are drawn for the body face.
    expect(source).not.toMatch(/\bfont-(?:medium|semibold)\b/);
  });
});
