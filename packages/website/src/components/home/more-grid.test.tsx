import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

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

import { MoreGrid } from "./more-grid";
import { homeAreaCount, homeTiles } from "./home-tiles";
import { books } from "@/lib/books";
import { COURSE_CATALOG } from "@/lib/courses/catalog";
import { courseGroupFor } from "@/lib/courses/tracks";
import { getDemosForLocale } from "@/lib/demos";
import { getWorkshops } from "@/lib/workshops";

const DEEPER = COURSE_CATALOG.filter(
  (course) => courseGroupFor(course.slug) === "deeper",
);

describe("MoreGrid (Weiter gehen)", () => {
  it("exposes the #alles anchor, the heading and the areas chip", () => {
    const { container } = render(<MoreGrid />);
    expect(container.querySelector("section#alles")).not.toBeNull();
    expect(
      screen.getByRole("heading", { level: 2, name: "Weiter gehen" }),
    ).toBeInTheDocument();
    expect(screen.getByText("5 Bereiche · ohne Konto")).toBeInTheDocument();
    expect(homeAreaCount("de")).toBe(5);
  });

  it("derives one tile per registry entry, never a hand-typed count", () => {
    const tiles = homeTiles("de");
    const deeper = tiles.filter((tile) => tile.group === "deeper");
    const workshops = tiles.filter((tile) => tile.group === "workshops");
    expect(deeper).toHaveLength(DEEPER.length);
    // Three workshop tiles and the closing "all workshops" tile.
    expect(workshops).toHaveLength(4);
    expect(tiles.filter((tile) => tile.group === "books")).toHaveLength(
      books.length,
    );
    const demosTile = tiles.find((tile) => tile.group === "demos");
    expect(demosTile?.title).toBe(`${getDemosForLocale("de").length} Demos`);
    const all = tiles.find((tile) => tile.key === "workshops-all");
    expect(all?.meta).toBe(`${getWorkshops("de").length} Workshops`);
  });

  it("renders every tile as one equal-height link that is never prefetched", () => {
    const { container } = render(<MoreGrid />);
    const grid = screen.getByTestId("home-more-grid");
    expect(grid.className).toContain("auto-rows-fr");
    const items = grid.querySelectorAll("li");
    expect(items).toHaveLength(homeTiles("de").length);
    for (const item of Array.from(items)) {
      const links = item.querySelectorAll("a");
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveAttribute("data-prefetch", "false");
      expect(links[0]?.className).toContain("h-full");
    }
    // Real art in every tile: no empty slot.
    const slots = container.querySelectorAll("[data-tile-art]");
    expect(slots).toHaveLength(items.length);
    for (const slot of Array.from(slots)) {
      expect(slot.querySelector("svg, img")).not.toBeNull();
    }
  });

  it("carries the frozen resource labels", () => {
    render(<MoreGrid />);
    const grid = screen.getByTestId("home-more-grid");
    for (const label of [
      "Lernbücher",
      "Praxisbeispiele",
      "Workshops",
      "Open Source",
      "Blog",
    ]) {
      expect(within(grid).getAllByText(label).length).toBeGreaterThan(0);
    }
  });

  it("links the deeper courses and the resource areas under the locale", () => {
    render(<MoreGrid locale="en" />);
    const grid = screen.getByTestId("home-more-grid");
    const hrefs = within(grid)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("/en/demos");
    expect(hrefs).toContain("/en/workshops");
    expect(hrefs).toContain("/en/open-source");
    expect(screen.getByRole("heading", { name: "Go further" })).toBeInTheDocument();
    expect(screen.getByText("5 areas · no account needed")).toBeInTheDocument();
  });

  it("uses no retired accent, no collapsible UI and no side bars", () => {
    const { container } = render(<MoreGrid />);
    const html = container.innerHTML;
    expect(html).not.toMatch(/brand-(acid|sky|pink|peach|cobalt|teal)/);
    expect(html).not.toMatch(/<details|<summary|border-l-|border-s-/);
  });

  it("has no em or en dash in the copy", () => {
    const { container } = render(<MoreGrid />);
    expect(container.textContent).not.toMatch(/[\u2013\u2014]/);
  });
});
