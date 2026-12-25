import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getLabTask, labTaskHref } from "@/features/lab/lib/tasks";
import { workshopPlakat } from "@/lib/plakat/palettes";
import { getWorkshopBySlug } from "@/features/workshops/catalog/workshops";
import { Offers } from "./offers";

const WORKSHOP = "datenbereitschaft-fuer-ki";

describe("<Offers>", () => {
  it("names three reasons to write and links each to something on this site", () => {
    render(<Offers locale="de" />);

    const section = screen.getByRole("region", {
      name: "Was ich für dich tun kann",
    });
    const offers = within(section).getAllByRole("listitem");
    expect(offers).toHaveLength(3);
    for (const offer of offers) {
      expect(within(offer).getByRole("heading", { level: 3 })).toBeVisible();
    }
    // One invitation for all three.
    expect(within(section).getByText(/Schreib mir, wenn /)).toBeVisible();
    expect(
      within(section)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      labTaskHref("fahrplan"),
      "/so-teste-ich",
      `/workshops/${WORKSHOP}`,
      "/workshops",
      "/open-source/tools/cv-engine/live",
      "/open-source",
    ]);
  });

  it("keeps English links on the English pages", () => {
    render(<Offers locale="en" />);

    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("href")).toMatch(/^\/en\//);
    }
    expect(screen.queryByText(/Schreib mir/)).not.toBeInTheDocument();
  });

  it("states only what the task and the workshop record", () => {
    expect(getLabTask("fahrplan")).toBeDefined();
    for (const [locale, date] of [
      ["de", /25\.\sSeptember 2026 live gehalten/],
      ["en", /live on 25\sSeptember 2026/],
    ] as const) {
      const workshop = getWorkshopBySlug(WORKSHOP, locale);
      expect(workshop?.provenance.liveRunAt).toBe("2026-09-25");
      const { unmount } = render(<Offers locale={locale} />);
      const text = screen.getByText(date);
      expect(text).toHaveTextContent(workshop?.title ?? "missing");
      unmount();
    }
    // The poster beside it is the workshop's own.
    expect(workshopPlakat(WORKSHOP)).toMatchObject({
      plakat: "bloom",
      motif: "dome",
    });
    expect(getWorkshopBySlug(WORKSHOP, "de")?.number).toBe("03");
  });

  it("promises no price, no date and no customers", () => {
    for (const locale of ["de", "en"] as const) {
      const { container, unmount } = render(<Offers locale={locale} />);
      expect(container.textContent).not.toMatch(
        /€|Euro\b|Preis|price|Kunden|customers|jederzeit|sofort|any time/i,
      );
      unmount();
    }
  });
});
