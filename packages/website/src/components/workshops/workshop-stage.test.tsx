import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import postcss, { type AtRule, type Rule } from "postcss";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HERO_MOTION, isHeroSceneWired } from "@/components/plakat/hero-motion";
import { WORKSHOP_PAGE_COPY } from "@/app/workshops/workshop-copy";
import { trackMaterialOpened } from "@/lib/analytics/events";
import { workshopPlakat } from "@/lib/plakat/palettes";
import { workshopStage } from "@/lib/workshop-stage";
import { getWorkshops, type Workshop } from "@/lib/workshops";
import { DETAIL_COPY } from "./detail-copy";
import { KIT_FACTS } from "./kit-facts";
import { WorkshopStage } from "./workshop-stage";

vi.mock("@/lib/analytics/events", () => ({ trackMaterialOpened: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.mocked(trackMaterialOpened).mockReset();
});

const CSS = readFileSync(join(__dirname, "workshop-stage.css"), "utf8");
const ROOT = postcss.parse(CSS);

function media(query: string): string {
  let found: AtRule | undefined;
  ROOT.walkAtRules("media", (rule) => {
    if (rule.params.includes(query)) found = rule;
  });
  expect(found, query).toBeDefined();
  return found!.toString();
}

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
        const { container } = render(<WorkshopStage workshop={workshop} locale={locale} />);
        const block = (name: string) => screen.getByRole("link", { name }).closest("div:has(> h3)") as HTMLElement;
        const kit = block(page.stage.kit);
        expect(kit).toHaveTextContent(`ZIP, ${b!.material.sizeLabel}`);
        expect(kit.textContent).toMatch(new RegExp(`(?<!\\d)${KIT_FACTS[b!.href]!.files} \\p{L}`, "u"));
        const names = [...container.querySelectorAll("[data-stage-kit-files] li")].map((item) => item.textContent);
        const all = workshop.kit?.contents.map((item) => item.name) ?? KIT_FACTS[b!.href]!.entries!;
        expect(names).toEqual(all.slice(0, 8));
        for (const material of [a!.material, b!.material]) {
          const other = locale === "de" ? "auf Englisch" : "in German";
          const row = block(material === a!.material ? page.stage[a!.kind] : page.stage.kit);
          const meta = row.querySelector("h3 + p")!;
          if (material.language === locale) expect(meta).not.toHaveTextContent(other);
          else expect(meta).toHaveTextContent(other);
        }
      });

      it(`${locale}/${workshop.slug}: shows the workshop's own scene with one CSS-only pause control`, () => {
        const { container } = render(<WorkshopStage workshop={workshop} locale={locale} />);
        const stage = container.querySelector("[data-workshop-stage]")!;
        const wired = isHeroSceneWired(HERO_MOTION[workshop.slug]);
        expect(stage).toHaveAttribute("data-stage-scene", wired ? HERO_MOTION[workshop.slug] : "none");
        const scene = stage.querySelector("[data-workshop-scene]");
        if (!wired) {
          expect(scene).toBeNull();
          expect(stage.querySelector("[data-stage-pause]")).toBeNull();
          return;
        }
        expect(scene).toHaveClass("ws-scene", `plakat-${workshopPlakat(workshop.slug)!.plakat}`);
        expect(scene!.querySelectorAll("svg[data-hero-motion]")).toHaveLength(1);

        const label = container.querySelector("label.ws-pause")!;
        const input = label.querySelector("input.ws-pause-input") as HTMLInputElement;
        expect(input).toHaveAttribute("type", "checkbox");
        expect(input.checked).toBe(false);
        expect(label.querySelector(".ws-pause-off")).toHaveTextContent(page.stage.pauseOff);
        expect(label.querySelector(".ws-pause-on")).toHaveTextContent(page.stage.pauseOn);
        // One stable accessible name, so "on" always means "paused"; the two
        // labels only show what a tap will do and are hidden from AT.
        expect(screen.getByRole("switch", { name: page.stage.pauseLabel })).toBe(input);
        for (const part of [".ws-pause-icon", ".ws-pause-off", ".ws-pause-on"]) {
          expect(label.querySelector(part)).toHaveAttribute("aria-hidden", "true");
        }
        fireEvent.click(input);
        expect(input.checked).toBe(true);
        expect(container.querySelectorAll("button, [onclick]")).toHaveLength(0);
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
    expect(container.querySelector("[data-stage-kit-files]")).toBeNull();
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

describe("workshop-stage.css", () => {
  it("sets the story clock once on the stage", () => {
    expect(CSS).toMatch(/\.ws-stage \{\s*--ws-t:\s*9s;/);
  });

  it("fills a 4:3 box with the 6:5 art by a plain scale, and paints nothing off screen", () => {
    expect(CSS).toMatch(/\.ws-scene \{[^}]*aspect-ratio:\s*4 \/ 3/s);
    expect(CSS).toMatch(/\.ws-scene \{[^}]*overflow:\s*hidden/s);
    expect(CSS).toMatch(/\.ws-scene \{[^}]*content-visibility:\s*auto/s);
    expect(CSS).toMatch(/\.ws-scene \{[^}]*contain-intrinsic-size:\s*auto 0/s);
    expect(CSS).toMatch(/\.ws-scene > svg \{[^}]*scale:\s*var\(--ws-fit, 1\.1111\)/s);
  });

  it("stops every animation and transition on the stage when the pause box is checked", () => {
    const pausing = ROOT.nodes.find(
      (node): node is Rule =>
        node.type === "rule" && (node as Rule).selector.includes(".ws-pause-input:checked") && (node as Rule).selector.includes("*::before"),
    );
    expect(pausing, "the pause rule").toBeDefined();
    expect(pausing!.selector).toMatch(/^\.ws-stage:has\(\.ws-pause-input:checked\) :is\(\*, \*::before, \*::after\)$/);
    expect(pausing!.toString()).toMatch(/animation:\s*none\s*!important/);
    expect(pausing!.toString()).toMatch(/transition:\s*none\s*!important/);
  });

  it("keeps the control 44px, focusable, with a visible focus ring, and shows the label of the state", () => {
    expect(CSS).toMatch(/\.ws-pause \{[^}]*width:\s*2\.75rem;[^}]*height:\s*2\.75rem/s);
    // Visually hidden, but never display:none, so the keyboard reaches it.
    const input = ROOT.nodes.find((node): node is Rule => node.type === "rule" && (node as Rule).selector === ".ws-pause-input")!;
    expect(input.toString()).not.toMatch(/display:\s*none|visibility:\s*hidden/);
    expect(CSS).toMatch(/\.ws-pause:has\(\.ws-pause-input:focus-visible\) \{[^}]*outline:\s*3px solid/s);
    expect(CSS).toMatch(/\.ws-pause-on \{\s*display:\s*none/);
    expect(CSS).toMatch(/\.ws-pause:has\(\.ws-pause-input:checked\) \.ws-pause-on \{\s*display:\s*inline/);
    expect(CSS).toMatch(/\.ws-pause:has\(\.ws-pause-input:checked\) \.ws-pause-off \{\s*display:\s*none/);
  });

  it("hides the control under reduced motion, where nothing moves", () => {
    expect(media("prefers-reduced-motion: reduce")).toMatch(/\.ws-pause \{\s*display:\s*none/);
  });

  it("adds no motion of its own around the scene", () => {
    ROOT.walkDecls(/^(?:animation|transition)/, (declaration) => {
      expect(declaration.value, declaration.toString()).toMatch(/^none/);
    });
    expect(CSS).not.toMatch(/@keyframes/);
  });
});
