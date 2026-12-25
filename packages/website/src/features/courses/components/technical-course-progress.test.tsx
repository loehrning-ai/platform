import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const progressState = vi.hoisted(() => ({ completed: [] as string[] }));

vi.mock("@/features/courses/progress/lib", () => ({
  subscribe: (listener: () => void) => {
    listener();
    return () => undefined;
  },
  getEvidenceBackedCompletedLessonIds: () => new Set(progressState.completed),
  getCompletedLessonsCount: () => progressState.completed.length,
  getOverallProgress: () => 50,
}));

import {
  TechnicalCourseProgressBar,
  TechnicalCourseResume,
  TechnicalCourseRowStatus,
} from "./technical-course-progress";

const UNITS = [
  { id: "lesson-1", title: "Boundaries", href: "/course/lesson-1" },
  { id: "lesson-2", title: "Operations", href: "/course/lesson-2" },
];
const FINISH = { href: "/course/certificate", label: "Open the certificate" };

beforeEach(() => {
  progressState.completed = ["lesson-1"];
});

describe("TechnicalCourseProgressBar", () => {
  const bar = (
    <TechnicalCourseProgressBar
      courseSlug="ai-native-operator"
      totalLessons={2}
      label="Lesson progress"
      unitLabel="lessons"
    />
  );

  it("renders hydration-safe course progress with an accessible value", () => {
    render(bar);
    expect(screen.getByText("1 / 2 lessons")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Lesson progress" }),
    ).toHaveAttribute("aria-valuenow", "50");
  });

  it("renders nothing for a visitor without a completed lesson", () => {
    progressState.completed = [];
    const { container } = render(bar);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("TechnicalCourseResume", () => {
  const resume = (locale: "de" | "en") => (
    <TechnicalCourseResume
      courseSlug="data-infrastructure"
      locale={locale}
      units={UNITS}
      finish={FINISH}
    />
  );

  it.each([
    ["de", "Weiterlesen: Operations"],
    ["en", "Continue reading: Operations"],
  ] as const)("links to the first open lesson in %s", (locale, name) => {
    render(resume(locale));
    expect(screen.getByRole("link", { name })).toHaveAttribute(
      "href",
      "/course/lesson-2",
    );
  });

  it("goes back to a gap instead of the lesson after the last finished one", () => {
    progressState.completed = ["lesson-2"];
    render(resume("en"));
    expect(screen.getByRole("link")).toHaveAttribute("href", "/course/lesson-1");
  });

  it("links to the end of the course once every lesson is finished", () => {
    progressState.completed = ["lesson-1", "lesson-2"];
    render(resume("en"));
    expect(screen.getByRole("link", { name: FINISH.label })).toHaveAttribute(
      "href",
      FINISH.href,
    );
  });

  it("renders nothing before the first lesson is finished", () => {
    progressState.completed = [];
    const { container } = render(resume("de"));
    expect(container).toBeEmptyDOMElement();
  });
});

describe("TechnicalCourseRowStatus", () => {
  const status = (unitIds: readonly string[]) => (
    <TechnicalCourseRowStatus
      courseSlug="ai-native-operator"
      locale="de"
      unitIds={unitIds}
    />
  );

  it("says in words what is finished", () => {
    const { rerender } = render(status(["lesson-1"]));
    expect(screen.getByText("Erledigt")).toBeInTheDocument();
    rerender(status(["lesson-1", "lesson-2"]));
    expect(screen.getByText("1 von 2 Lektionen erledigt")).toBeInTheDocument();
  });

  it("leaves an untouched row alone", () => {
    const { container } = render(status(["lesson-2"]));
    expect(container).toBeEmptyDOMElement();
  });
});
