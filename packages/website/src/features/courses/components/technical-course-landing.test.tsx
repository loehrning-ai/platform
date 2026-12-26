import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/courses/progress/lib", () => ({
  subscribe: () => () => undefined,
  getEvidenceBackedCompletedLessonIds: () => new Set<string>(),
  getCompletedLessonsCount: () => 0,
  getOverallProgress: () => 0,
}));

import {
  TechnicalCourseChapters,
  TechnicalCourseFigure,
  TechnicalCourseFrame,
  TechnicalCourseHead,
  TechnicalCourseLanding,
  TechnicalCourseSectionHeading,
  TechnicalCourseSource,
} from "./technical-course-landing";

const ROW = {
  id: "fund",
  title: "Fundamentals",
  text: "Draw samples.",
  minutes: 7,
  href: "/en/course/fund",
  unitIds: ["fund"],
};

describe("TechnicalCourseLanding", () => {
  it("opens with one title, one action and no progress for a new visitor", () => {
    const { container } = render(
      <TechnicalCourseLanding courseSlug="data-science" locale="en">
        <TechnicalCourseHead
          courseSlug="data-science"
          locale="en"
          band="sky"
          title="Turn data into decisions"
          lead="Twelve chapters."
          facts="The course takes two hours."
          startHref="/en/course/fund"
          units={[{ id: "fund", title: "Fundamentals", href: "/en/course/fund" }]}
          finish={{ href: "/en/course/certificate", label: "Certificate" }}
          progressLabel="Chapter progress"
          unitLabel="chapters"
        />
      </TechnicalCourseLanding>,
    );

    const frame = container.querySelector('[data-technical-course="data-science"]');
    expect(frame).toHaveAttribute("lang", "en");
    const header = frame?.querySelector("header") as HTMLElement;
    expect(header).toHaveAttribute("data-band", "sky");
    expect(
      within(header).getByRole("heading", { level: 1 }),
    ).toHaveTextContent("Turn data into decisions");
    // The browser tests find the start as the head's only link.
    const links = within(header).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent("Start the course");
    expect(links[0]).toHaveAttribute("href", "/en/course/fund");
    expect(links[0]).toHaveClass("min-h-12");
    expect(within(header).queryByRole("progressbar")).toBeNull();
    expect(header).toHaveTextContent("The course takes two hours.");
  });

  it("shows a chapter's drawing with a link to its chapter", () => {
    const { container } = render(
      <TechnicalCourseFigure
        title="What breaks?"
        text="Pick a layer."
        source={{ href: "/en/course/fund", label: "From chapter 1" }}
      >
        <button type="button">Trace a query</button>
      </TechnicalCourseFigure>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "What breaks?" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "From chapter 1" })).toHaveAttribute(
      "href",
      "/en/course/fund",
    );
    // `technical-course-landing.css` styles the drawing by this attribute.
    expect(container.querySelector("[data-course-figure]")).toContainElement(
      screen.getByRole("button", { name: "Trace a query" }),
    );
  });

  it("lists chapters as links with what the reader does and the minutes", () => {
    const { container } = render(
      <TechnicalCourseChapters
        courseSlug="data-science"
        locale="de"
        id="chapters"
        title="Die zwölf Kapitel"
        intro="Alle Kapitel sind offen."
        rows={[ROW]}
      />,
    );

    expect(container.querySelector("#chapters")).not.toBeNull();
    const row = within(screen.getByRole("list")).getByRole("link");
    expect(row).toHaveAttribute("href", "/en/course/fund");
    expect(row).toHaveTextContent("Draw samples.");
    expect(row).toHaveTextContent("7 Min.");
    expect(
      within(row).getByRole("heading", { level: 3, name: "Fundamentals" }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent(
      "Dein Lernstand bleibt in diesem Browser gespeichert.",
    );
  });

  it("puts the rows one heading level below the parts of a course", () => {
    render(
      <TechnicalCourseChapters
        courseSlug="data-infrastructure"
        locale="en"
        id="tracks"
        title="The twelve lessons"
        intro="Every lesson is open."
        groups={[{ id: "a", title: "Storage", text: "Layouts.", rows: [ROW] }]}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Storage" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 4, name: "Fundamentals" }),
    ).toBeInTheDocument();
  });

  it("names the repository, the version and the licence", () => {
    render(<TechnicalCourseSource courseSlug="data-science" locale="de" />);

    const href = (name: string) =>
      screen.getByRole("link", { name }).getAttribute("href");
    expect(href("Quelltext auf GitHub")).toMatch(/^https:\/\/github\.com\//);
    expect(href("Stand 0e5dfd3")).toContain(
      "0e5dfd327ce44663696b52eb6643bab147947101",
    );
    expect(href("MIT-Lizenz")).toMatch(/LICENSE\.txt$/);
    expect(href("Alle Kurse")).toBe("/kurse");
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveClass("min-h-11");
    }
  });
});

describe("the glossary's layout", () => {
  it("names its page and drops legal-document section marks from labels", () => {
    const { container } = render(
      <TechnicalCourseFrame courseId="ai-native-glossary" lang="de">
        <TechnicalCourseSectionHeading eyebrow="§ 01" title="Claude." />
      </TechnicalCourseFrame>,
    );

    expect(
      container.querySelector('[data-technical-course="ai-native-glossary"]'),
    ).toHaveAttribute("lang", "de");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Claude.",
    );
    expect(screen.getByText("01")).toBeInTheDocument();
  });
});
