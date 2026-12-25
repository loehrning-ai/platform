import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DETAIL_COPY } from "@/components/workshops/detail-copy";
import { letterAnchor } from "@/features/home/lib/letter";
import { trackMaterialOpened } from "@/lib/analytics/events";
import { PLAKAT, PLAKAT_KEYS, WORKSHOP_PLAKAT } from "@/lib/plakat/palettes";
import { getWorkshopBySlug, getWorkshops, workshopFileMaterials, type Workshop } from "@/lib/workshops";
import { workshopStage } from "@/lib/workshop-stage";
import { expectNoMennigeInScene } from "@/test/plakat-scene";
import { WORKSHOP_PAGE_COPY } from "../workshop-copy";
import { bandLede, WorkshopDetailContent } from "./workshop-detail-content";

vi.mock("@/lib/analytics/events", () => ({ trackMaterialOpened: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.mocked(trackMaterialOpened).mockReset();
});

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const c = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function follows(first: Element, second: Element): boolean {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
}

/** A public second case as the page renders one; no catalogue entry carries one at the moment. */
function withRealWorldCase(workshop: Workshop): Workshop {
  return {
    ...workshop,
    provenance: { ...workshop.provenance, data: "synthetic-and-public" },
    realWorldCase: {
      companyName: "Example Corp",
      source: "Example Corp Q2 Results",
      sourceHref: "https://example.com/q2-results.htm",
      sourcePublishedAt: "2026-07-29",
      sourceReviewedAt: "2026-08-26",
      sourceLimitation: "Company release with unaudited figures.",
      narrative: "The same method on a public quarterly release.",
      metrics: [{ label: "Revenue", value: "+28%" }],
      decisionQuestion: "Which figure describes the quarter?",
    },
  };
}

describe("<WorkshopDetailContent>", () => {
  for (const locale of ["de", "en"] as const) {
    for (const workshop of getWorkshops(locale)) {
      const page = WORKSHOP_PAGE_COPY[locale].detail;
      const copy = DETAIL_COPY[locale];

      describe(`${locale}/${workshop.slug}`, () => {
        it("sets the band in the workshop's own poster scene, with one poster and no small type", () => {
          const { container } = render(<WorkshopDetailContent workshop={workshop} locale={locale} />);
          const scene = WORKSHOP_PLAKAT[workshop.slug as keyof typeof WORKSHOP_PLAKAT].plakat;
          const h1 = screen.getByRole("heading", { level: 1 });
          const band = h1.closest("[data-cover-band]") as HTMLElement;
          expect(band).toHaveClass(`plakat-${scene}`);
          expect(band).toHaveAttribute("data-plakat", scene);
          expect(container.querySelector("article")).toHaveAttribute("data-plakat-page", scene);
          // The title is fit to its longest word and reads as the full title.
          expect(h1.textContent).toBe(workshop.title);
          expect(h1.style.getPropertyValue("--fit")).not.toBe("");
          expect(band).toHaveTextContent(bandLede(workshop.lede ?? workshop.summary).replace(/\s/g, " "));

          const posters = band.querySelectorAll("svg[data-poster]");
          expect(posters).toHaveLength(1);
          expect(posters[0]).toHaveAttribute("aria-hidden", "true");
          expect(posters[0]).toHaveAttribute("focusable", "false");
          // The motion scene belongs to the material, never to the band.
          for (const motion of container.querySelectorAll("svg[data-hero-motion]")) {
            expect(motion.closest("[data-workshop-stage]")).not.toBeNull();
          }
          // No muted tier, no reduced opacity and no translucent colour on a
          // scene (Rost leaves no room: docs/plakat-pairings.md). A quiet
          // button tints its ground on hover, so none stands here.
          for (const node of band.querySelectorAll("*")) {
            for (const name of node.getAttribute("class")?.split(/\s+/) ?? []) {
              expect(["text-caption", "text-label", "text-xs", "text-sm", "text-muted-foreground"]).not.toContain(name);
              expect(name).not.toMatch(/(^|:)opacity-(?!100\b)/);
              expect(name).not.toMatch(/(^|:)(text|decoration|border|bg|fill|stroke)-[^\s/]+\/\d+$/);
            }
          }
          expectNoMennigeInScene(container);
        });

        it("offers every material in the band, one as the main action, and again with its facts below", () => {
          const { container } = render(<WorkshopDetailContent workshop={workshop} locale={locale} />);
          const actions = container.querySelector("[data-band-actions]") as HTMLElement;
          const stage = container.querySelector("[data-workshop-stage]") as HTMLElement;
          const { a, b } = workshopStage(workshop, locale);
          const demo = workshop.materials.find((material) => material.role === "demo")!;
          const hrefs = [a!.href, b!.href, demo.href];
          // The two files and the demo page are all there is.
          expect(workshopFileMaterials(workshop).every((material) => hrefs.includes(material.href))).toBe(true);
          const links = within(actions).getAllByRole("link");
          expect(links.map((link) => link.getAttribute("href")).sort()).toEqual([...hrefs].sort());
          // The slides open the workshop; a workshop without slides starts with its kit.
          expect(links[0]).toHaveAttribute("href", a!.kind === "slides" ? a!.href : b!.href);
          expect(links.filter((link) => link.className.includes("--day-button,"))).toEqual([links[0]]);
          for (const href of hrefs) expect(stage.querySelectorAll(`a[href="${href}"]`)).toHaveLength(1);

          links[0].addEventListener("click", (event) => event.preventDefault());
          fireEvent.click(links[0]);
          expect(trackMaterialOpened).toHaveBeenCalledWith(workshop.slug, a!.kind === "slides" ? "html" : "zip");
        });

        it("says in this order: the case, the steps, what you practise and need, the material, where it comes from", () => {
          const { container } = render(<WorkshopDetailContent workshop={workshop} locale={locale} />);
          expect(container.querySelectorAll("details, summary, [aria-expanded]")).toHaveLength(0);
          expect([...container.querySelectorAll("h2")].map((heading) => heading.id)).toEqual([
            "workshop-case-heading",
            "workshop-steps-heading",
            "workshop-practise-heading",
            "workshop-audience-heading",
            "workshop-needs-heading",
            "workshop-stage-heading",
            "workshop-team-heading",
            "workshop-more-heading",
          ]);
          const levels = [...container.querySelectorAll("h1, h2, h3, h4")].map((heading) => Number(heading.tagName[1]));
          expect(levels[0]).toBe(1);
          for (let at = 1; at < levels.length; at += 1) expect(levels[at] - levels[at - 1]).toBeLessThanOrEqual(1);

          expect(document.getElementById("workshop-case-heading")).toHaveTextContent(workshop.caseStudy.companyName);
          const steps = [...container.querySelectorAll("[data-workshop-steps] > li")];
          expect(steps).toHaveLength(workshop.steps.length);
          workshop.steps.forEach((step, index) => {
            expect(steps[index].querySelector("h3")).toHaveTextContent(`${index + 1}. ${step.title}`);
            expect(steps[index]).toHaveTextContent(step.description.replace(/\s/g, " "));
          });
          for (const line of [...workshop.outcomes, ...workshop.audience]) expect(container).toHaveTextContent(line);
          const needs = container.querySelector("[data-workshop-needs]") as HTMLElement;
          expect(needs).toHaveTextContent(copy.time(workshop.minutesLive, workshop.minutesSelfStudy));
          for (const line of [...workshop.needs, ...workshop.notNeeded, ...workshop.notCovered]) {
            expect(needs).toHaveTextContent(line);
          }
          if (workshop.accessNote) expect(needs).toHaveTextContent(workshop.accessNote);
          // Some of these sentences only make sense under their label ("Du brauchst Rechtsberatung …").
          if (workshop.notForYou) {
            expect(screen.getByText(copy.notForYou).parentElement).toHaveTextContent(workshop.notForYou);
          }
        });

        it("keeps the honest notes in one place at the end", () => {
          const { container } = render(<WorkshopDetailContent workshop={workshop} locale={locale} />);
          const footer = screen.getByRole("contentinfo", { name: page.provenanceHeading });
          expect(footer).toHaveAttribute("data-workshop-provenance");
          expect(follows(container.querySelector("[data-workshop-stage]")!, footer)).toBe(true);
          expect(footer).toHaveTextContent(workshop.provenance.author);
          expect(footer).toHaveTextContent(workshop.provenance.note);
          if (workshop.caseStudy.isFictional) expect(footer.textContent).toMatch(/erfunden|invented/i);
          if (/Rechtsberatung|legal advice/i.test(workshop.provenance.note)) {
            expect(footer.textContent).toMatch(/Keine Rechtsberatung|Not legal advice|No legal/i);
          }
        });

        it("leads back to the overview, on to two other workshops and to the letter form", () => {
          const { container } = render(<WorkshopDetailContent workshop={workshop} locale={locale} />);
          const prefix = locale === "en" ? "/en" : "";
          const back = screen.getByRole("link", { name: page.backAria });
          expect(back).toHaveAttribute("href", `${prefix}/workshops`);
          // The name starts with the visible text (WCAG 2.5.3).
          expect(page.backAria.startsWith(back.textContent!) || page.backAria.toLowerCase().includes(back.textContent!.toLowerCase())).toBe(true);
          const more = document.getElementById("workshop-more-heading")!.closest("section") as HTMLElement;
          const others = within(more).getAllByRole("link").map((link) => link.getAttribute("href"));
          expect(others).toHaveLength(2);
          expect(new Set(others).size).toBe(2);
          for (const href of others) {
            expect(getWorkshops(locale).map((entry) => `${prefix}/workshops/${entry.slug}`)).toContain(href);
            expect(href).not.toBe(`${prefix}/workshops/${workshop.slug}`);
          }
          expect(screen.getByRole("link", { name: copy.team.action })).toHaveAttribute(
            "href",
            `${prefix || "/"}#${letterAnchor("workshop")}`,
          );
          expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
        });
      });
    }
  }

  it("keeps every scene's ink at 4.5:1 or more on its ground, for the band's 17px text", () => {
    for (const key of PLAKAT_KEYS) {
      const [light, dark] = [luminance(PLAKAT[key].ground), luminance(PLAKAT[key].ink)].sort((x, y) => y - x);
      expect((light + 0.05) / (dark + 0.05), key).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("sets a title's subtitle on its own line and keeps the full title as the heading name", () => {
    for (const locale of ["de", "en"] as const) {
      const workshop = getWorkshopBySlug("audit-vorbereitung-mit-ki", locale)!;
      const { unmount } = render(<WorkshopDetailContent workshop={workshop} locale={locale} />);
      const [, subtitle] = workshop.title.split(": ");
      expect(subtitle).toBeTruthy();
      const h1 = screen.getByRole("heading", { level: 1, name: workshop.title });
      // The colon is in the text for the accessible name only, never drawn.
      expect(h1.querySelector(".sr-only")?.textContent).toBe(":");
      expect(h1.querySelector("[data-title-subtitle]")?.textContent).toBe(subtitle);
      unmount();
    }
    const w03 = getWorkshopBySlug("datenbereitschaft-fuer-ki", "de")!;
    render(<WorkshopDetailContent workshop={w03} locale="de" />);
    expect(screen.getByRole("heading", { level: 1 }).querySelector("[data-title-subtitle]")).toBeNull();
  });

  it("asks the case's question once: not again when the title already asks it", () => {
    const offers = getWorkshopBySlug("angebote-mit-ki-vergleichen", "de")!;
    expect(offers.caseStudy.decisionQuestion).toBe(offers.title);
    const first = render(<WorkshopDetailContent workshop={offers} locale="de" />);
    expect(screen.getAllByText(offers.title, { exact: true })).toHaveLength(1);
    first.unmount();
    const audit = getWorkshopBySlug("audit-vorbereitung-mit-ki", "de")!;
    render(<WorkshopDetailContent workshop={audit} locale="de" />);
    expect(screen.getByText(audit.caseStudy.decisionQuestion)).toBeInTheDocument();
  });

  it("writes the dates of the last check and of the recorded answers as sentences", () => {
    const esg = getWorkshopBySlug("esg-berichte-mit-ki", "de")!;
    const first = render(<WorkshopDetailContent workshop={esg} locale="de" />);
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Tim Löhr hat den Workshop zuletzt am 29. Oktober 2026 geprüft. Die gezeigten KI-Antworten wurden am 26. Oktober 2026 aufgezeichnet.",
    );
    first.unmount();
    // A date may be a month only.
    const data = getWorkshopBySlug("datenbereitschaft-fuer-ki", "en")!;
    render(<WorkshopDetailContent workshop={data} locale="en" />);
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Tim Löhr last checked the workshop on 26 September 2026. The AI answers shown were recorded in August 2026.",
    );
  });

  it("names the real source of a public case with publisher and date, and no German interface copy on /en", () => {
    const workshop = withRealWorldCase(getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen", "en")!);
    const { container } = render(<WorkshopDetailContent workshop={workshop} locale="en" />);
    const source = screen.getByRole("link", { name: /Example Corp Q2 Results/ });
    expect(source.closest("footer")).not.toBeNull();
    expect(source).toHaveAttribute("href", "https://example.com/q2-results.htm");
    expect(source).toHaveAttribute("target", "_blank");
    expect(source).toHaveAttribute("rel", "noopener noreferrer");
    expect(source).toHaveAccessibleName(/opens in a new window/);
    expect(container.querySelector('time[datetime="2026-07-29"]')).toHaveTextContent("29 July 2026");
    expect(container.textContent).not.toMatch(/Für wen|Alle Workshops|Der Fall|Schritt für Schritt|Das Material|Weitere|Kostenlos/);
  });

  it("opens HTML materials in the same tab and downloads archives", () => {
    const workshop = getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen", "de")!;
    const { container } = render(<WorkshopDetailContent workshop={workshop} locale="de" />);
    for (const material of workshop.materials) {
      const links = container.querySelectorAll(`a[href="${material.href}"]`);
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).not.toHaveAttribute("target");
        // Bare download attribute: the file keeps its published name.
        if (material.kind === "zip") expect(link).toHaveAttribute("download", "");
        else expect(link).not.toHaveAttribute("download");
      }
    }
  });

  it("offers at most two files per workshop, the deck and the kit, plus the optional practice demo", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const files = workshopFileMaterials(workshop);
        expect(files.length, workshop.slug).toBeLessThanOrEqual(2);
        expect(files.filter((material) => material.optional), workshop.slug).toEqual([]);
        // Workshop 01 has no slide deck: its labs play that part, next to its kit.
        const allowed = workshop.slug === "ki-prognosen-einschaetzen" ? ["lab", "kit"] : ["deck", "kit"];
        for (const material of files) expect(allowed, material.href).toContain(material.role);
        // The one non-file material is the demo page: optional, never primary.
        const demos = workshop.materials.filter((material) => material.role === "demo");
        expect(demos.map((material) => [material.optional, material.primary ?? false]), workshop.slug).toEqual([[true, false]]);
      }
    }
  });

  it("stays a server component in the site's type scale", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/app/workshops/[slug]/workshop-detail-content.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/^["']use client["']/m);
    expect(source).not.toMatch(/text-\[(?:9|10|11|12|13|14)(?:\.\d+)?px\]|text-xs|text-sm/);
    expect(source).not.toMatch(/animate-|shadow-|uppercase|font-(?:medium|semibold|black)|border-l-/);
    expect(source).not.toMatch(/<details|<summary|aria-expanded/);
  });
});

describe("the band lede", () => {
  it("keeps a short summary whole and cuts a long one after its first sentence", () => {
    const short = "In Browser-Laboren rechnest du aus, was eine falsche Prognose kostet.";
    expect(bandLede(short)).toBe(short);
    const long =
      "Eine erfundene nordmazedonische Weinkellerei bekommt drei ESG-Anfragen in einer Woche. Claude beantwortet alle aus denselben Dateien und benennt, was fehlt.";
    expect(bandLede(long)).toBe(
      "Eine erfundene nordmazedonische Weinkellerei bekommt drei ESG-Anfragen in einer Woche.",
    );
  });

  it("never leaves a band lede over the catalogue summary limit", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const lede = bandLede(workshop.summary);
        expect(lede.length, `${locale}/${workshop.slug}`).toBeLessThanOrEqual(150);
        expect(workshop.summary.startsWith(lede)).toBe(true);
        expect(lede).toMatch(/[.!?]$/);
      }
    }
  });
});
