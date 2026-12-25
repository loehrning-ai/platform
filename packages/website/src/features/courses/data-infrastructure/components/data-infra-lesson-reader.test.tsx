import { describe, it, expect, beforeAll, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { DataInfraLessonReader } from "./data-infra-lesson-reader";
import { isLessonCompleted, __resetCacheForTests } from "@/features/courses/progress/lib";
import type { DataInfraLesson } from "@/features/courses/data-infrastructure/lib/types";

function installLocalStoragePolyfill(): void {
  const store = new Map<string, string>();
  const polyfill: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: polyfill,
    writable: true,
    configurable: true,
  });
}

// "mental-model" is a real DataInfraLessonId (required so the bespoke-widget
// slot renders a real registered component — see bespoke-registry.tsx)
// with overridden title/section content for this test.
const LESSON: DataInfraLesson = {
  id: "mental-model",
  number: 1,
  title: "Test Lesson Title",
  subtitle: "Test lesson subtitle.",
  durationMinutes: 5,
  trackId: "foundations",
  hook: "Test hook.",
  keyConcepts: ["Concept A", "Concept B"],
  quiz: [],
  sections: [
    {
      id: "s1",
      title: "Section One",
      readTimeMinutes: 1,
      content: "Section one content.",
    },
    {
      id: "s2",
      title: "Section Two",
      readTimeMinutes: 2,
      content: "Section two content.",
      keyTakeaway: "The key takeaway.",
    },
    {
      id: "s3",
      title: "Section Three",
      readTimeMinutes: 1,
      content: "Section three content.",
    },
    {
      id: "s4",
      title: "Section Four",
      readTimeMinutes: 1,
      content: "Section four content.",
    },
    {
      id: "s5",
      title: "Section Five",
      readTimeMinutes: 1,
      content: "Section five content.",
    },
    {
      id: "s6",
      title: "Section Six",
      readTimeMinutes: 1,
      content: "Section six content.",
    },
  ],
  widgets: [
    {
      kind: "quiz",
      placement: "end",
      props: {
        lessonId: "di-mental-model",
        cpId: "q1",
        question: "A test question?",
        options: ["A", "B"],
        correct: 0,
        explanation: "Because A.",
      },
    },
  ],
};

beforeAll(() => {
  if (
    typeof window.localStorage === "undefined" ||
    typeof window.localStorage.setItem !== "function"
  ) {
    installLocalStoragePolyfill();
  }
});

beforeEach(() => {
  window.localStorage.clear();
  __resetCacheForTests();
});

afterEach(() => cleanup());

describe("DataInfraLessonReader ", () => {
  it("keeps server-rendered progress controls disabled until progress is ready", () => {
    const markup = renderToStaticMarkup(
      <DataInfraLessonReader
        lesson={{ ...LESSON, widgets: [] }}
        totalLessons={12}
        prevHref={null}
        nextHref={null}
      />,
    );
    const host = document.createElement("div");
    host.innerHTML = markup;
    const buttons = Array.from(host.querySelectorAll("button"));
    const sectionChecks = buttons.filter((button) =>
      button.textContent?.includes("Confirm section reviewed"),
    );
    const completionCheckpoint = buttons.find((button) =>
      button.textContent?.includes("Loading progress"),
    );

    expect(sectionChecks).toHaveLength(LESSON.sections.length);
    expect(sectionChecks.every((button) => button.disabled)).toBe(true);
    expect(completionCheckpoint).toBeDefined();
    expect(completionCheckpoint?.disabled).toBe(true);
  });

  it("renders the lesson header, sections, and key takeaway", () => {
    render(
      <DataInfraLessonReader
        lesson={LESSON}
        totalLessons={12}
        prevHref={null}
        nextHref={null}
      />,
    );
    expect(screen.getByText("Test Lesson Title")).toBeInTheDocument();
    expect(screen.getByText("Section one content.")).toBeInTheDocument();
    expect(screen.getByText("The key takeaway.")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Section One" }).parentElement,
    ).toHaveClass("flex-col", "sm:flex-row");
  });

  it("renders the embedded widget through the shared registry", async () => {
    render(
      <DataInfraLessonReader
        lesson={LESSON}
        totalLessons={12}
        prevHref={null}
        nextHref={null}
      />,
    );
    expect(
      await screen.findByText("A test question?", {}, { timeout: 5_000 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Quick check")).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "Answer options" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Kurze Prüfung")).not.toBeInTheDocument();
  });

  it("renders this lesson's bespoke simulator (StackFlow for mental-model)", () => {
    render(
      <DataInfraLessonReader
        lesson={LESSON}
        totalLessons={12}
        prevHref={null}
        nextHref={null}
      />,
    );
    expect(screen.getByText(/Interactive model/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /trace 1 event/ }),
    ).toBeInTheDocument();
  });

  it("requires every section checkpoint and a transfer decision", () => {
    render(
      <DataInfraLessonReader
        lesson={LESSON}
        totalLessons={12}
        prevHref={null}
        nextHref={null}
      />,
    );
    const saveCheckpoint = screen.getByRole("button", {
      name: /Save checkpoint/i,
    });
    const decision = screen.getByLabelText("Decision or revision");
    expect(decision).toBeDisabled();
    expect(saveCheckpoint).toBeDisabled();

    while (
      screen.getAllByRole("button", { name: /Confirm section reviewed/i })
        .length > 1
    ) {
      fireEvent.click(
        screen.getAllByRole("button", {
          name: /Confirm section reviewed/i,
        })[0],
      );
    }
    expect(decision).toBeDisabled();
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm section reviewed/i }),
    );
    expect(decision).not.toBeDisabled();
    expect(saveCheckpoint).toBeDisabled();
    fireEvent.change(decision, {
      target: { value: "I will test the stricter recovery rule" },
    });
    expect(saveCheckpoint).not.toBeDisabled();
  });

  it("marks the lesson complete in the unified store", () => {
    render(
      <DataInfraLessonReader
        lesson={LESSON}
        totalLessons={12}
        prevHref={null}
        nextHref={null}
      />,
    );
    for (const button of screen.getAllByRole("button", {
      name: /Confirm section reviewed/i,
    })) {
      fireEvent.click(button);
    }
    fireEvent.change(screen.getByLabelText("Decision or revision"), {
      target: { value: "I will test the stricter recovery rule" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save checkpoint/i }));
    expect(isLessonCompleted("data-infrastructure", "mental-model")).toBe(true);
    expect(screen.getByText("Navigation checkpoint saved")).toBeInTheDocument();
  });

  it("renders prev/next links when provided", () => {
    render(
      <DataInfraLessonReader
        lesson={LESSON}
        totalLessons={12}
        prevHref="/kurse/open-source/data-infrastructure/kurs/prev"
        nextHref="/kurse/open-source/data-infrastructure/kurs/next"
      />,
    );
    expect(screen.getByRole("link", { name: /Next lesson/i })).toHaveAttribute(
      "href",
      "/kurse/open-source/data-infrastructure/kurs/next",
    );
    expect(
      screen.getByRole("link", { name: /Previous lesson/i }),
    ).toHaveAttribute(
      "href",
      "/kurse/open-source/data-infrastructure/kurs/prev",
    );
    const routeLinks = Array.from(
      screen
        .getByRole("navigation", { name: "Lesson route" })
        .querySelectorAll("a"),
    );
    expect(routeLinks[0]).toHaveTextContent(/Previous lesson/i);
    expect(routeLinks[1]).toHaveTextContent(/Next lesson/i);
    expect(routeLinks[1]).toHaveClass("ml-auto");
  });
});
