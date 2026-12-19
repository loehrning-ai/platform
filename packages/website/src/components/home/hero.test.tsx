import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { HeroSection } from "./hero";
import { homeFacts } from "@/lib/home/home-facts";

describe("HeroSection learning-platform positioning", () => {
  it("renders the headline parts as separate nodes without employer proof", () => {
    const { container } = render(<HeroSection />);
    expect(screen.getByText("KI")).toBeInTheDocument();
    expect(screen.getByText("verstehen.")).toBeInTheDocument();
    expect(screen.getByText("Sicher")).toBeInTheDocument();
    expect(screen.getByText("anwenden.")).toBeInTheDocument();
    const h1 = container.querySelector("h1");
    expect(h1?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "KI verstehen. Sicher anwenden.",
    );
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "KI verstehen. Sicher anwenden.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Offene Lerninstrumente"),
    ).not.toBeInTheDocument();
    ["Amazon", "Apple", "Red Bull", "Meta"].forEach((name) => {
      expect(screen.queryByText(name)).not.toBeInTheDocument();
    });
  });

  it("renders English positioning and locale-preserving actions", () => {
    const { container } = render(<HeroSection locale="en" />);

    expect(
      screen.getByRole("heading", { name: "Understand AI. Apply it safely." }),
    ).toBeInTheDocument();
    expect(
      container.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim(),
    ).toBe("Understand AI. Apply it safely.");
    expect(
      screen.getByRole("link", { name: /Choose a learning route/i }),
    ).toHaveAttribute("href", "/en/kurse");
    expect(screen.getByRole("link", { name: "Just browse" })).toHaveAttribute(
      "href",
      "#alles",
    );
    expect(container.textContent).not.toMatch(
      /\b(?:verstehen|Sicher anwenden|Kostenfreie|Kurse|Bücher|Deutsch|Quellenstand|Öffnen)\b/,
    );
  });

  it("renders one in-flow primary CTA linking to the course atlas", () => {
    render(<HeroSection />);
    const cta = screen.getByRole("link", { name: /Lernroute wählen/i });
    expect(cta).toHaveAttribute("href", "/kurse");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(
      screen.queryByRole("link", { name: /Open Source/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Lieber stöbern" }),
    ).toHaveAttribute("href", "#alles");
  });

  it("has no pause control, globe, pillars or lead card", () => {
    const { container } = render(<HeroSection />);
    expect(container.querySelector("button")).toBeNull();
    expect(container.querySelector("[data-hero-lead]")).toBeNull();
    expect(container.querySelector("svg:not([aria-hidden='true'])")).toBeNull();
    expect(container.innerHTML).not.toMatch(/globe|network|pillar/i);
  });

  it.each(["de", "en"] as const)(
    "states kicker, lead and facts in %s from the registries",
    (locale) => {
      const { container } = render(<HeroSection locale={locale} />);
      const facts = homeFacts(locale);
      expect(container.textContent).not.toMatch(
        /Freie Kurse|Ohne Paywall|Quelloffen|Free courses|No paywall|Open source/,
      );
      expect(container.textContent).toContain(
        locale === "de" ? "Kostenlos · ohne Konto" : "Free · no account",
      );
      expect(container.textContent).toContain(String(facts.lessons));
      expect(container.textContent).toContain(String(facts.demos));
      const lead = container.querySelector(".home-lead")?.textContent ?? "";
      expect(lead.split(/\s+/).length).toBeLessThanOrEqual(14);
    },
  );

  it("marks only the last word of the second line with the accent and the first line with a block", () => {
    const { container } = render(<HeroSection />);
    expect(container.querySelectorAll(".home-mark")).toHaveLength(1);
    expect(container.querySelectorAll(".text-brand-orange")).toHaveLength(1);
    expect(screen.getByText("anwenden.")).toHaveClass("text-brand-orange");
  });

  it("uses no retired accent colours", () => {
    const { container } = render(<HeroSection />);
    expect(container.innerHTML).not.toMatch(
      /brand-(?:acid|sky|pink|peach|cobalt|teal)/,
    );
  });
});
