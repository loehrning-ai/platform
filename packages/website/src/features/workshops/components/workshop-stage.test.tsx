import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WORKSHOP_PAGE_COPY } from "@/features/workshops/components/workshop-copy";
import { trackMaterialOpened } from "@/lib/analytics/events";
import { workshopStage } from "@/features/workshops/catalog/workshop-stage";
import { getWorkshops, type Workshop } from "@/features/workshops/catalog/workshops";
import { DETAIL_COPY } from "./detail-copy";
import { KIT_FACTS } from "./kit-facts";
import { WorkshopStage } from "./workshop-stage";

vi.mock("@/lib/analytics/events", () => ({ trackMaterialOpened: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.mocked(trackMaterialOpened).mockReset();
});

describe("<WorkshopStage>", () => {
  for (const locale of ["de", "en"] as const) {
    for (const workshop of getWorkshops(locale)) {
      const page = WORKSHOP_PAGE_COPY[locale].detail;
      const copy = DETAIL_COPY[locale].material;
      const { a, b } = workshopStage(workshop, locale);

      it(`${locale}/${workshop.slug}: hands over the demo, the first material and the kit, one action each`, () => {
        const { container } = render(<WorkshopStage workshop={workshop} locale={locale} />);
        const stage = container.querySelector("section[data-workshop-stage]") as HTMLElement;
        expect(stage).toHaveAttribute("aria-labelledby", "workshop-stage-heading");
        expect(within(stage).getByRole("heading", { level: 2 })).toHaveTextContent(copy.heading);
        // In the order of use: the slides, the demo, the kit. Without slides the kit comes first.
        expect([...stage.querySelectorAll("li[data-material]")].map((item) => item.getAttribute("data-material"))).toEqual(
          a!.kind === "slides" ? ["slides", "demo", "kit"] : ["kit", "demo", "lab"],
        );
        expect(within(stage).getAllByRole("heading", { level: 3 })).toHaveLength(3);

        const demo = within(stage).getByRole("link", { name: page.demoAction });
        expect(demo).toHaveAttribute("href", `${locale === "en" ? "/en" : ""}/demos/${workshop.slug}?source=workshop`);
        expect(demo).not.toHaveAttribute("download");
        const first = within(stage).getByRole("link", { name: page.stage[a!.kind] });
        expect(first).toHaveAttribute("href", a!.href);
        expect(first).toHaveAttribute("hreflang", a!.material.language);
        expect(first).not.toHaveAttribute("download");
        expect(first).not.toHaveAttribute("target");
        const kit = within(stage).getByRole("link", { name: page.stage.kit });
        expect(kit).toHaveAttribute("href", b!.href);
        // Bare download attribute: the file keeps its published name.
        expect(kit).toHaveAttribute("download", "");
        // Three actions and, where the workshop has a kit page, the link to it.
        expect(within(stage).getAllByRole("link")).toHaveLength(b!.kitPageHref ? 4 : 3);
        if (b!.kitPageHref) {
          expect(within(stage).getByRole("link", { name: copy.kitPage })).toHaveAttribute("href", b!.kitPageHref);
        }
      });

      it(`${locale}/${workshop.slug}: says size, number of files and language before the click`, () => {
        render(<WorkshopStage workshop={workshop} locale={locale} />);
        const block = (name: string) => screen.getByRole("link", { name }).closest("li")!;
        const kit = block(page.stage.kit);
        expect(kit).toHaveTextContent(`ZIP, ${b!.material.sizeLabel}`);
        expect(kit.textContent).toMatch(new RegExp(`(?<!\\d)${KIT_FACTS[b!.href]!.files} \\p{L}`, "u"));
        for (const material of [a!.material, b!.material]) {
          const other = locale === "de" ? "auf Englisch" : "in German";
          const row = block(material === a!.material ? page.stage[a!.kind] : page.stage.kit);
          const meta = row.querySelector("h3 + p")!;
          if (material.language === locale) expect(meta).not.toHaveTextContent(other);
          else expect(meta).toHaveTextContent(other);
        }
      });

      it(`${locale}/${workshop.slug}: shows one real file from the kit, still and in the server's HTML`, () => {
        const html = renderToStaticMarkup(<WorkshopStage workshop={workshop} locale={locale} />);
        const { container } = render(<WorkshopStage workshop={workshop} locale={locale} />);
        const sheet = container.querySelector("[data-kit-sheet]")!;
        expect(sheet.textContent!.length).toBeGreaterThan(100);
        expect(html).toContain("data-kit-sheet");
        // Nothing that moves, so nothing to pause.
        expect(container.querySelectorAll("svg[data-hero-motion], input, button, [onclick]")).toHaveLength(0);
      });
    }
  }

  it("offers a case where a workshop has no kit", () => {
    const w01 = getWorkshops("en").find((entry) => entry.slug === "ki-prognosen-einschaetzen")!;
    const withCase: Workshop = {
      ...w01,
      materials: w01.materials.map((material) =>
        material.role === "kit"
          ? { label: "Case", href: "/workshops/ki-prognosen-einschaetzen/case-study/index.html", kind: "html", language: "en", role: "case", phase: "during", minutes: 30, description: "A case." }
          : material,
      ),
    };
    const { container } = render(<WorkshopStage workshop={withCase} locale="en" />);
    const link = screen.getByRole("link", { name: "See the case" });
    expect(link).toHaveAttribute("href", "/workshops/ki-prognosen-einschaetzen/case-study/index.html");
    expect(link).not.toHaveAttribute("download");
    expect(container.querySelector('li[data-material="case"]')).toContainElement(link);
  });

  it("counts an open by workshop and file kind", () => {
    const workshop = getWorkshops("en").find((entry) => entry.slug === "geschaeftsberichte-mit-ki-lesen")!;
    render(<WorkshopStage workshop={workshop} locale="en" />);
    for (const [name, kind] of [["View the slides", "html"], ["Download the kit", "zip"]] as const) {
      const link = screen.getByRole("link", { name });
      link.addEventListener("click", (event) => event.preventDefault());
      link.click();
      expect(trackMaterialOpened).toHaveBeenLastCalledWith("geschaeftsberichte-mit-ki-lesen", kind);
    }
  });

  it("is a server component with no script", () => {
    const source = readFileSync(join(__dirname, "workshop-stage.tsx"), "utf8");
    expect(source).not.toMatch(/^["']use client["']/m);
    expect(source).not.toMatch(/\buse(?:State|Effect|Ref|LayoutEffect)\b/);
  });
});
