import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { trackMaterialOpened } from "@/lib/analytics/events";
import { workshopText } from "@/features/workshops/components/workshop-copy";
import { getWorkshopBySlug, getWorkshopKitSlugs } from "@/features/workshops/catalog/workshops";
import { kitLead } from "./kit-copy";
import { KIT_FACTS } from "./kit-facts";
import { KitPage, resultJoint } from "./kit-page";

vi.mock("@/lib/analytics/events", () => ({ trackMaterialOpened: vi.fn() }));

const trackMock = vi.mocked(trackMaterialOpened);
const ESG = "esg-berichte-mit-ki";

afterEach(() => {
  cleanup();
  trackMock.mockReset();
});

const follows = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("<KitPage>", () => {
  it("renders nothing for a workshop without a kit block", () => {
    const workshop = getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen", "de")!;
    const { container } = render(<KitPage workshop={workshop} locale="de" />);
    expect(container).toBeEmptyDOMElement();
  });

  for (const slug of getWorkshopKitSlugs()) {
    for (const locale of ["de", "en"] as const) {
      describe(`${slug} ${locale}`, () => {
        const workshop = getWorkshopBySlug(slug, locale)!;
        const kit = workshop.kit!;
        const howTo = workshopText(workshop, locale).kitHowTo ?? kit.howTo;
        const zip = workshop.materials.find((material) => material.kind === "zip")!;

        it("has one h1 in the band and the plain poster, with no motion scene", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          const h1 = screen.getByRole("heading", { level: 1 });
          expect(h1).toHaveTextContent(kit.title);
          expect(h1.closest("[data-cover-band]")).toHaveTextContent(kitLead(workshop, locale));
          expect(container.querySelectorAll("svg[data-hero-motion]")).toHaveLength(0);
          expect(container.querySelectorAll("svg[data-poster]")).toHaveLength(1);
        });

        it("goes from the download to the contents, the setup, the steps and the rules, all open", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          for (const heading of container.querySelectorAll("h2, h3")) {
            expect(heading.textContent, "a numbered heading").not.toMatch(/^\d/);
          }
          expect(container.querySelectorAll("details, summary, [aria-expanded], [role=tab]")).toHaveLength(0);
          const order = [
            "[data-kit-download]",
            "[data-kit-contents]",
            slug === ESG ? "[data-kit-setup]" : "[data-kit-setup-list]",
            "[data-kit-steps]",
            "[data-kit-rules]",
          ].map((selector) => {
            const found = container.querySelector(selector);
            expect(found, selector).not.toBeNull();
            return found!;
          });
          for (let at = 1; at < order.length; at += 1) expect(follows(order[at - 1], order[at])).toBe(true);

          const rules = order[4];
          const shown = kit.rulesShort ?? kit.rules;
          expect(shown).toHaveLength(kit.rules.length);
          expect([...rules.querySelectorAll("ol > li")].map((item) => item.textContent)).toEqual([...shown]);
        });

        it("shows every step with what goes in, what happens and what comes out", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          expect(screen.getByRole("heading", { level: 2, name: kit.stepsHeading })).toBeInTheDocument();
          const rows = [...container.querySelectorAll<HTMLElement>("[data-kit-step]")];
          expect(rows).toHaveLength(kit.steps.length);
          kit.steps.forEach((step, index) => {
            const row = rows[index];
            expect(within(row).getByRole("heading", { level: 3 })).toHaveTextContent(`${step.tag}: ${step.title}`);
            for (const text of [step.input, step.action, step.output, step.file, step.note, step.line?.text, step.line?.result]) {
              if (text) expect(row).toHaveTextContent(text);
            }
            for (const segment of step.segments ?? []) {
              expect(row).toHaveTextContent(`${segment.label}: ${segment.display ?? segment.value}`);
            }
          });
        });

        it("shows the setup as one open numbered list", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          const list = container.querySelector("[data-kit-setup-list]");
          if (slug === ESG) {
            expect(list).toBeNull();
            const guide = container.querySelector("[data-kit-setup]") as HTMLElement;
            expect(guide.querySelectorAll("[data-kit-setup-step]")).toHaveLength(4);
            for (const text of [
              "Haiku",
              "Instructions → Edit",
              "Upload from computer",
              locale === "en" ? "START-HERE.md" : "START-HIER.md",
              locale === "en" ? "answers/" : "loesungen/",
              howTo,
            ]) {
              expect(guide).toHaveTextContent(text);
            }
            expect(within(guide).getByRole("link")).toHaveAttribute(
              "href",
              locale === "en" ? "/skills/esg-evidence.zip" : "/skills/esg-nachweise.zip",
            );
            return;
          }
          expect(list?.tagName).toBe("OL");
          expect(container).toHaveTextContent(howTo);
          const lines = [...list!.querySelectorAll(":scope > li")].map((item) => item.textContent);
          if (kit.setup) {
            expect(lines).toEqual([...kit.setup]);
          } else {
            // Without its own list: unzip the file, then open the one the kit puts first.
            expect(lines).toHaveLength(2);
            expect(lines[0]).toContain(kit.fileName);
            expect(kit.contents[0].name).toMatch(/^START-HI?ER/);
            expect(lines[1]).toContain(kit.contents[0].name);
          }
        });

        it("has one download link to the zip, says name, size and number of files, and counts the open", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          const links = [...container.querySelectorAll<HTMLAnchorElement>(`a[href="/workshops/${slug}/${kit.fileName}"]`)];
          expect(links).toHaveLength(1);
          const block = container.querySelector("#download[data-kit-download]") as HTMLElement;
          expect(block).toContainElement(links[0]);
          expect(links[0]).toHaveAttribute("download");
          expect(block).toHaveTextContent(zip.sizeLabel!);
          expect(block.textContent).toMatch(new RegExp(`\\b${KIT_FACTS[zip.href]!.files} (?:Dateien|files)`));
          expect(block.querySelector("[data-kit-filename]")).toHaveTextContent(kit.fileName);
          links[0].addEventListener("click", (event) => event.preventDefault());
          fireEvent.click(links[0]);
          expect(trackMock).toHaveBeenCalledTimes(1);
          expect(trackMock).toHaveBeenCalledWith(slug, "zip");
        });

        it("explains every file and folder, says what is invented, and asks for no email", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          const rows = [...container.querySelectorAll("[data-kit-contents] > li")].map((item) => item.textContent);
          expect(rows).toEqual(kit.contents.map((item) => `${item.name}${item.description}`));
          expect(container.querySelector("article > footer")).toHaveTextContent(kit.fictionalNote);
          expect(container.querySelector("input, form")).toBeNull();
        });

        it("links back to the workshop in the page locale", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          const detail = locale === "en" ? `/en/workshops/${slug}` : `/workshops/${slug}`;
          const back = container.querySelector(`a[href="${detail}"]`);
          expect(back).toHaveAccessibleName(expect.stringContaining(workshop.title));
        });

        it("never jumps a heading level and never uses an en or em dash", () => {
          const { container } = render(<KitPage workshop={workshop} locale={locale} />);
          const levels = [...container.querySelectorAll("h1, h2, h3, h4")].map((heading) => Number(heading.tagName[1]));
          expect(levels[0]).toBe(1);
          for (let at = 1; at < levels.length; at += 1) expect(levels[at] - levels[at - 1]).toBeLessThanOrEqual(1);
          expect(container.textContent).not.toMatch(/[–—]/);
        });
      });
    }
  }
});

describe("resultJoint", () => {
  it.each([
    ["729 + 19", " = "],
    ["23.000 + 2.600 − 690 =", " "],
    ["Der Einbruch in Deutschland beginnt am", " "],
    ["Österreich fällt ab dem", " "],
    ["Austria drops from", " "],
    ["First change in the change log after that:", " "],
    ["33,3 statt 42,2 Gläser", ", "],
  ])("%s", (text, joint) => {
    expect(resultJoint(text)).toBe(joint);
  });
});
