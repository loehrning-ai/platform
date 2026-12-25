import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitPage } from "@/features/workshops/components/kit-page";
import { trackMaterialOpened } from "@/lib/analytics/events";
import { readZipText } from "@/lib/zip/read";
import { getWorkshopBySlug } from "@/features/workshops/catalog/workshops";
import { bandLede, WorkshopDetailContent } from "@/features/workshops/components/workshop-detail-content";

vi.mock("@/lib/analytics/events", () => ({ trackMaterialOpened: vi.fn() }));
const trackMock = vi.mocked(trackMaterialOpened);

/**
 * Workshop 07: the detail page and the kit page as they render, in both locales, held against the built zips.
 * The detail page stays lean (the band's one sentence, the explainer, three facts, the provenance line); the kit
 * page names the database route and the briefing and mirrors the three steps of the zip's START-HERE.md. Neither page
 * names paper: Claude writes each prediction before it queries.
 */

const slug = "ursachen-mit-ki-finden";
const ZIP = {
  de: { file: resolve(process.cwd(), "public", "workshops", slug, "sivec-rca-kit-de.zip"), root: "sivec-rca-kit-de/" },
  en: { file: resolve(process.cwd(), "public", "workshops", slug, "sivec-rca-kit.zip"), root: "sivec-rca-kit/" },
} as const;

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** The words of the paper sheets round 6 removed (a cited paper's URL is not page copy, so no exception is needed). */
const PAPER_WORDS = /Papier|\bpaper\b|Ursachenbogen|Quellenplan|Regelkarte|root cause sheet|source plan|\bsheets?\b|Stift|Bogen\b/i;

/** The three numbered "## " steps of the zip's START-HERE.md, each with its text. */
function startLines(locale: "de" | "en"): string[] {
  const bytes = new Uint8Array(readFileSync(ZIP[locale].file));
  const text = readZipText(bytes, `${ZIP[locale].root}START-HERE.md`);
  expect(text, `${locale}: START-HERE.md is in the zip`).not.toBeNull();
  return (text as string).split(/^## /m).filter((part) => /^\d\. /.test(part));
}

afterEach(() => {
  cleanup();
  trackMock.mockReset();
});

describe.each(["de", "en"] as const)("Workshop 07 detail page, %s", (locale) => {
  const workshop = getWorkshopBySlug(slug, locale)!;

  it("shows the case sentence, the explainer with its three facts and the provenance line, and nothing that collapses", () => {
    const { container } = render(<WorkshopDetailContent workshop={workshop} locale={locale} />);
    const band = bandLede(workshop.lede ?? workshop.summary);
    expect(screen.getByText(band)).toBeInTheDocument();
    const explainer = container.querySelector("[data-stage-explainer]") as HTMLElement;
    expect(explainer).toHaveTextContent(workshop.stageExplainer.body);
    const facts = [...explainer.querySelectorAll("[data-workshop-facts] li")].map((li) => li.textContent);
    expect(facts).toEqual(workshop.stageExplainer.facts);
    expect(container.querySelector("[data-workshop-provenance]")).toHaveTextContent(workshop.provenance.note);
    expect(container.querySelectorAll("details, summary, [aria-expanded]")).toHaveLength(0);
    expect(container.textContent ?? "").not.toMatch(PAPER_WORDS);
  });

  it("stays lean: the copy a reader meets is at most 110 words, the explainer at most 45", () => {
    const shown = [bandLede(workshop.lede ?? workshop.summary), workshop.stageExplainer.body, ...(workshop.stageExplainer.facts ?? []), workshop.provenance.note];
    expect(words(shown.join(" "))).toBeLessThanOrEqual(110);
    expect(words(workshop.stageExplainer.body)).toBeLessThanOrEqual(45);
    // The band keeps one sentence of the lede, so the first screen holds the title, the sentence and the cards.
    expect(words(bandLede(workshop.lede ?? workshop.summary))).toBeLessThanOrEqual(20);
  });
});

describe.each(["de", "en"] as const)("Workshop 07 kit page, %s", (locale) => {
  const workshop = getWorkshopBySlug(slug, locale)!;
  const kit = workshop.kit!;

  it("has one h1, the three numbers, five tabs and a file list that names the database route and the briefing, and no paper", () => {
    const { container } = render(<KitPage workshop={workshop} locale={locale} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(kit.title);
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    const contents = container.querySelector("[data-kit-contents]") as HTMLElement;
    for (const needle of ["notes/", "CONNECT.md", "SCHEDULING.md", "morning.md", "my-setup.md", "known-causes.md", "examples/", "dbhub.toml"]) {
      expect(contents, needle).toHaveTextContent(needle);
    }
    expect(contents).not.toHaveTextContent(/on-alert|samples\/|outbox/);
    expect(contents).not.toHaveTextContent("paper/");
    expect(container.querySelectorAll("details, summary, [aria-expanded]")).toHaveLength(0);
    expect(container.textContent ?? "").not.toMatch(PAPER_WORDS);
  });

  it("mirrors START-HERE: three steps, each naming the same files as in the zip, and the take-home page in the file list", () => {
    const start = startLines(locale);
    expect(start).toHaveLength(3);
    expect(kit.setup).toHaveLength(3);
    const { container } = render(<KitPage workshop={workshop} locale={locale} />);
    const items = [...container.querySelectorAll("[data-kit-setup-list] > li")].map((li) => li.textContent ?? "");
    expect(items).toHaveLength(3);
    const named: ReadonlyArray<readonly [name: string, line: number]> = [
      ["tools/build_db.py", 0],
      ["project-instructions.md", 1],
      ["data/data-dictionary.md", 1],
      ["known-causes.md", 1],
      [locale === "de" ? "Skill ursachen-pruefen" : "Root Cause Check", 1],
      ["METHODS.md", 1],
      ["prompts/look.md", 2],
      ["prompts/step1.md", 2],
      ["prompts/step5.md", 2],
      ["prompts/meetings.md", 2],
      ["notes/", 2],
    ];
    for (const [name, line] of named) {
      expect(start[line]?.replaceAll("`", ""), `START-HERE step ${line + 1} names ${name}`).toContain(name);
      expect(items[line], `page line ${line + 1} names ${name}`).toContain(name);
    }
    // The count of transcripts the page states is the one START-HERE states.
    expect(start[2]).toMatch(/\b4\b/);
    expect(items[2]).toMatch(/\b4\b/);
    const contents = container.querySelector("[data-kit-contents]") as HTMLElement;
    expect(contents).toHaveTextContent("YOUR-DATA.md");
  });

});
