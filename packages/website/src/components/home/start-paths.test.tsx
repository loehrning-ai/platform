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

import { StartPaths } from "./start-paths";
import { SPINE_COURSES, demoCount } from "@/lib/home/home-facts";

describe("StartPaths (Wo fängst du an?)", () => {
  it("offers three starting points resolved by slug", () => {
    render(<StartPaths />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Wo fängst du an?" }),
    ).toBeInTheDocument();
    const list = screen.getByTestId("home-start-paths");
    expect(list.querySelectorAll("li")).toHaveLength(3);

    const zero = screen.getByText("Ich fange bei null an.").closest("a");
    expect(zero).toHaveAttribute("href", "/ki-fuehrerschein");
    expect(zero).toHaveTextContent("Kurs 01");

    const law = screen.getByText("Ich muss den EU AI Act kennen.").closest("a");
    const lawIndex = SPINE_COURSES.findIndex(
      (course) => course.slug === "eu-ai-act-kurs",
    );
    expect(law).toHaveAttribute("href", SPINE_COURSES[lawIndex]?.href);
    expect(law).toHaveTextContent(`Kurs 0${lawIndex + 1}`);

    const apply = screen.getByText("Ich will sofort anwenden.").closest("a");
    expect(apply).toHaveAttribute("href", "/demos");
    expect(apply).toHaveTextContent(`${demoCount("de")} Demos`);
  });

  it("never prefetches and shows real art in every tile", () => {
    const { container } = render(<StartPaths />);
    for (const link of Array.from(container.querySelectorAll("a"))) {
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
    const slots = container.querySelectorAll("[data-tile-art]");
    expect(slots).toHaveLength(3);
    for (const slot of Array.from(slots)) {
      expect(slot.querySelector("svg, img")).not.toBeNull();
    }
  });

  it("renders English copy with locale links", () => {
    render(<StartPaths locale="en" />);
    expect(
      screen.getByRole("heading", { name: "Where do you start?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("I am starting from zero.").closest("a"),
    ).toHaveAttribute("href", "/en/ki-fuehrerschein");
  });
});
