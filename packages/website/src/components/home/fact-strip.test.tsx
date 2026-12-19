import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FactStrip } from "./fact-strip";
import { homeFacts } from "@/lib/home/home-facts";

describe("FactStrip", () => {
  it.each(["de", "en"] as const)(
    "prints the registry numbers in %s",
    (locale) => {
      const { container } = render(<FactStrip locale={locale} />);
      const facts = homeFacts(locale);
      const cells = Array.from(container.querySelectorAll("[data-fact]"));
      expect(cells.map((cell) => cell.getAttribute("data-fact"))).toEqual([
        "courses",
        "lessons",
        "demos",
        "price",
      ]);
      const values = cells.map((cell) => cell.firstElementChild?.textContent);
      expect(values.slice(0, 3)).toEqual([
        String(facts.courses),
        String(facts.lessons),
        String(facts.demos),
      ]);
      expect(values[3]).toBe(locale === "de" ? "0 €" : "€0");
    },
  );

  it("uses reviewed labels", () => {
    render(<FactStrip />);
    for (const label of [
      "Kurse",
      "Lektionen",
      "Praxisbeispiele",
      "Preis, ohne Konto",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it("has four equal cells and is static", () => {
    const { container } = render(<FactStrip />);
    expect(container.querySelectorAll("li")).toHaveLength(4);
    expect(container.innerHTML).not.toMatch(/data-count-up|opacity:0/);
  });
});
