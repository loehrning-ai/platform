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

import { RouteSection } from "./route-section";
import { COURSE_CATALOG } from "@/lib/courses/catalog";
import { courseGroupFor } from "@/lib/courses/tracks";
import { SPINE_LESSON_COUNT } from "@/lib/home/home-facts";

const SPINE = COURSE_CATALOG.filter(
  (course) => courseGroupFor(course.slug) === "spine",
);

describe("RouteSection", () => {
  it("renders the course-led headline, the sub line and a factual chip", () => {
    render(<RouteSection />);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Vier Kurse in fester Reihenfolge",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Jeder Kurs baut auf dem vorherigen auf\. Zusammen ca\. \d+(,5)? Std\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`${SPINE_LESSON_COUNT} Lektionen`),
    ).toBeInTheDocument();
    expect(screen.getByTestId("kurse-section")).toHaveAttribute("id", "kurse");
  });

  it("renders exactly the four spine courses as an ordered route", () => {
    render(<RouteSection />);
    expect(SPINE).toHaveLength(4);
    expect(screen.getByTestId("foundation-route").children).toHaveLength(4);
    for (const course of SPINE) {
      const link = screen.getByText(course.title).closest("a");
      expect(link).toHaveAttribute("href", course.href);
    }
  });

  it("gives every plate a numeral, a start badge on the first only, and no progress state", () => {
    const { container } = render(<RouteSection />);
    const numerals = Array.from(
      container.querySelectorAll(".home-numeral"),
    ).map((node) => node.textContent);
    expect(numerals).toEqual(["01", "02", "03", "04"]);
    for (const numeral of container.querySelectorAll(".home-numeral")) {
      expect(numeral).toHaveAttribute("aria-hidden", "true");
    }
    expect(screen.getAllByText("Hier starten")).toHaveLength(1);
    // Signed-out first paint: no progressbar, no "not started" claim.
    expect(container.querySelector("[role='progressbar']")).toBeNull();
    expect(container.textContent).not.toMatch(/Noch nicht begonnen/);
  });

  it("states each plate's lesson count and duration from the registries", () => {
    const { container } = render(<RouteSection />);
    for (const course of SPINE) {
      expect(container.textContent).toContain(
        `${course.totalLessons} Lektionen`,
      );
    }
    expect(container.textContent).toContain("ca. 70 Min.");
  });

  it("never prefetches its routes from the viewport during the page's load", () => {
    const { container } = render(<RouteSection />);
    const links = Array.from(container.querySelectorAll("a"));
    expect(links.length).toBe(SPINE.length + 1);
    for (const link of links) {
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
  });

  it("shows the four cover-v4 pictures, the first eager and high priority", () => {
    render(<RouteSection />);
    const images = Array.from(document.querySelectorAll("img"));
    expect(images).toHaveLength(4);
    const sources = images.map((image) =>
      decodeURIComponent(image.getAttribute("src") ?? ""),
    );
    for (const source of [
      "/course-covers/ki-fuehrerschein-cover-v4.webp",
      "/course-covers/ki-und-gesellschaft-cover-v4.webp",
      "/course-covers/eu-ai-act-kurs-cover-v4.webp",
      "/course-covers/ai-native-cover-v4.webp",
    ]) {
      expect(sources.some((candidate) => candidate.includes(source))).toBe(
        true,
      );
    }
    images.forEach((image, index) => {
      expect(image).toHaveAttribute("alt", "");
      expect(image).toHaveAttribute("decoding", "async");
      expect(image).toHaveAttribute("width", "1440");
      expect(image).toHaveAttribute("height", "630");
      expect(image).toHaveAttribute("loading", index === 0 ? "eager" : "lazy");
      expect(image).toHaveAttribute(
        "fetchpriority",
        index === 0 ? "high" : "low",
      );
      expect(image.closest("[data-course-artwork]")).not.toBeNull();
    });
    expect(
      screen.getByRole("list", { name: "Empfohlener Grundlagenpfad" }),
    ).toBeInTheDocument();
  });

  it("keeps equal heights per row and never uses side bars or shadows at rest", () => {
    const { container } = render(<RouteSection />);
    expect(screen.getByTestId("foundation-route")).toHaveClass("auto-rows-fr");
    for (const card of container.querySelectorAll("[data-home-course-card]")) {
      expect(card).toHaveClass("h-full", "border", "border-hairline");
      expect(card.className).not.toMatch(
        /\bshadow-|\bborder-l-|\bborder-r-\d|\brounded-/,
      );
    }
  });

  it("flips to the ink ground on hover and focus, never to its own tint", () => {
    const { container } = render(<RouteSection />);
    const html = container.innerHTML;
    expect(html).not.toMatch(/bg-brand-(?:acid|sky|pink|peach|cobalt|teal)/);
    expect(html).not.toMatch(/text-brand-(?:cobalt|teal)|text-kupfer-dark/);
    for (const card of container.querySelectorAll("[data-home-course-card]")) {
      expect(card).toHaveClass("hover:bg-foreground", "hover:text-background");
      expect(card).toHaveClass("focus-visible:bg-foreground");
      // Resting ground is paper; the dark ground only exists as a state.
      expect(card).toHaveClass("bg-paper");
    }
  });

  it("routes to the full atlas through one action", () => {
    render(<RouteSection />);
    const atlasLinks = screen.getAllByRole("link", {
      name: /Alle Kurse ansehen/,
    });
    expect(atlasLinks).toHaveLength(1);
    expect(atlasLinks[0]).toHaveAttribute("href", "/kurse");
  });

  it("renders reviewed English copy and locale-preserving links", () => {
    const { container } = render(<RouteSection locale="en" />);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Four courses in a fixed order",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`${SPINE_LESSON_COUNT} lessons`),
    ).toBeInTheDocument();
    expect(screen.getByText("AI and Society").closest("a")).toHaveAttribute(
      "href",
      "/en/ki-und-gesellschaft",
    );
    expect(
      screen.getByRole("link", { name: /See all courses/ }),
    ).toHaveAttribute("href", "/en/kurse");
    expect(screen.getByText("Start here")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(
      /\b(?:Kurse|Kurs|Bücher|Deutsch|Englisch|Lektionen|Blöcke|Module|Dauer|Grundlagenpfad|Konto|Quellen|ansehen)\b/,
    );
  });
});
