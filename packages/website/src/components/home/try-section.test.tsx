import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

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

import { TrySection } from "./try-section";
import {
  HOME_TRY_QUESTION_ID,
  homeTryQuestion,
} from "@/lib/home/home-try-question";

describe("homeTryQuestion", () => {
  it.each(["de", "en"] as const)(
    "reads a real single-choice item with exactly one correct option (%s)",
    (locale) => {
      const item = homeTryQuestion(locale);
      expect(item.id).toBe(HOME_TRY_QUESTION_ID);
      expect(item.question.length).toBeGreaterThan(10);
      expect(item.options.length).toBeGreaterThanOrEqual(2);
      expect(item.options.filter((option) => option.correct)).toHaveLength(1);
      expect(item.explanation.length).toBeGreaterThan(10);
    },
  );

  it("keeps the same option ids and order in both languages", () => {
    expect(homeTryQuestion("de").options.map((o) => [o.id, o.correct])).toEqual(
      homeTryQuestion("en").options.map((o) => [o.id, o.correct]),
    );
  });
});

describe("TrySection (Probier es)", () => {
  it("renders the question as a fieldset of native radios with a legend", () => {
    const { container } = render(<TrySection />);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Erst antworten, dann die Lösung",
      }),
    ).toBeInTheDocument();
    const item = homeTryQuestion("de");
    expect(screen.getByRole("group", { name: item.question })).toBeInTheDocument();
    const radios = container.querySelectorAll('input[type="radio"]');
    expect(radios).toHaveLength(item.options.length);
    const names = new Set(Array.from(radios).map((r) => r.getAttribute("name")));
    expect(names.size).toBe(1);
  });

  it("marks exactly one option correct and renders every state's text up front", () => {
    const { container } = render(<TrySection />);
    expect(container.querySelectorAll('label[data-correct="true"]')).toHaveLength(1);
    const item = homeTryQuestion("de");
    // The explanation is in the markup (revealed by CSS), so it never depends on JavaScript.
    expect(screen.getAllByText(item.explanation).length).toBeGreaterThan(0);
    expect(screen.getByTestId("home-try-answer")).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  it("uses no collapsible element and no client component", () => {
    const { container } = render(<TrySection />);
    expect(container.querySelector("details, summary")).toBeNull();
    expect(container.innerHTML).not.toMatch(/border-l-|border-s-/);
  });

  it("links on to lesson 1 and speaks English under /en", () => {
    render(<TrySection locale="en" />);
    expect(
      screen.getByRole("heading", { name: "Answer first, then the solution" }),
    ).toBeInTheDocument();
    const next = screen.getByRole("link", { name: /Continue with lesson 1/ });
    expect(next).toHaveAttribute("href", "/en/ki-fuehrerschein/kurs");
    expect(next).toHaveAttribute("data-prefetch", "false");
  });
});
