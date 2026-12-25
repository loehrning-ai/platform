import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CareerTimeline } from "./career-timeline";

const COMPANIES = ["loehrning.ai", "Meta", "Red Bull", "Apple", "Amazon"];

describe("<CareerTimeline>", () => {
  it("lists the German jobs once each, newest first", () => {
    render(<CareerTimeline locale="de" />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Berufliche Stationen" }),
    ).toBeVisible();
    const timeline = screen.getByRole("list", {
      name: "Berufliche Stationen, die neueste zuerst",
    });
    expect(within(timeline).getAllByRole("listitem")).toHaveLength(5);
    expect(
      within(timeline)
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(COMPANIES);
    for (const period of [
      "Seit 2026",
      "2025 bis 2026",
      "2024 bis 2025",
      "2022 bis 2024",
      "2021",
    ]) {
      expect(within(timeline).getByText(period)).toBeVisible();
    }
    expect(timeline.closest("section")).toHaveAttribute("id", "laufbahn");
  });

  it("renders complete English copy while preserving employers and chronology", () => {
    render(<CareerTimeline locale="en" />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Professional timeline" }),
    ).toBeVisible();
    const timeline = screen.getByRole("list", {
      name: "Professional roles, newest first",
    });
    expect(within(timeline).getByText("Working student")).toBeVisible();
    expect(
      within(timeline).getByText(
        "Data quality, pipelines and analytics systems.",
      ),
    ).toBeVisible();
    expect(within(timeline).queryByText("Werkstudent")).not.toBeInTheDocument();
  });

  it.each([
    ["de", /nur als berufliche Stationen.*unterstützen oder empfehlen loehrning\.ai nicht/],
    ["en", /only as past roles.*do not endorse or support/],
  ] as const)(
    "says once in %s that former employers do not back the site",
    (locale, notice) => {
      render(<CareerTimeline locale={locale} />);

      const section = screen.getByRole("region");
      expect(within(section).getAllByText(notice)).toHaveLength(1);
    },
  );

  it("marks employer names as non-translatable and keeps all content static", () => {
    const { container } = render(<CareerTimeline locale="en" />);

    for (const company of COMPANIES) {
      expect(screen.getByText(company)).toHaveAttribute("translate", "no");
    }
    expect(container.querySelector(".js-reveal")).toBeNull();
    expect(container.querySelector('[style*="opacity: 0"]')).toBeNull();
  });
});
