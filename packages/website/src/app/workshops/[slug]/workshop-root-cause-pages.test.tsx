import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitPage } from "@/components/workshops/kit-page";
import { trackMaterialOpened } from "@/lib/analytics/events";
import { readZipText } from "@/lib/zip/read";
import { getWorkshopBySlug } from "@/lib/workshops";
import { bandLede, WorkshopDetailContent } from "./workshop-detail-content";

vi.mock("@/lib/analytics/events", () => ({ trackMaterialOpened: vi.fn() }));
const trackMock = vi.mocked(trackMaterialOpened);

/**
 * Workshop 07: the detail page and the kit page as they render, in both locales, held against the built zips.
 * The detail page stays lean (the band's one sentence, the explainer, three facts, the provenance line); the kit
 * page names what rounds 4 and 6 added and mirrors the seven steps of the zip's START-HERE.md. Neither page names paper:
 * since round 6 the room takes part by voice, hands or chat, and Claude writes each prediction before it queries.
 */

const slug = "ursachen-mit-ki-finden";
const ZIP = {
  de: { file: resolve(process.cwd(), "public", "workshops", slug, "sivec-rca-kit-de.zip"), root: "sivec-rca-kit-de/" },
  en: { file: resolve(process.cwd(), "public", "workshops", slug, "sivec-rca-kit.zip"), root: "sivec-rca-kit/" },
} as const;

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** The words of the paper sheets round 6 removed (a cited paper's URL is not page copy, so no exception is needed). */
const PAPER_WORDS = /Papier|\bpaper\b|Ursachenbogen|Quellenplan|Regelkarte|root cause sheet|source plan|\bsheets?\b|Stift|Bogen\b/i;

/** The numbered lines of the zip's START-HERE.md. */
function startLines(locale: "de" | "en"): string[] {
  const bytes = new Uint8Array(readFileSync(ZIP[locale].file));
  const text = readZipText(bytes, `${ZIP[locale].root}START-HERE.md`);
  expect(text, `${locale}: START-HERE.md is in the zip`).not.toBeNull();
  return (text as string).split("\n").filter((line) => /^\d+\. /.test(line));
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

  it("has one h1, the three numbers, five tabs and a file list that names what rounds 4 and 6 added, and no paper", () => {
    const { container } = render(<KitPage workshop={workshop} locale={locale} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(kit.title);
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    const contents = container.querySelector("[data-kit-contents]") as HTMLElement;
    for (const needle of ["notes/", "CONNECT.md", "meetings.md", "on-alert.md", "known-causes.md", "own-morning-check.md", "dbhub.toml"]) {
      expect(contents, needle).toHaveTextContent(needle);
    }
    expect(contents).not.toHaveTextContent("paper/");
    expect(container.querySelectorAll("details, summary, [aria-expanded]")).toHaveLength(0);
    expect(container.textContent ?? "").not.toMatch(PAPER_WORDS);
  });

  it("mirrors START-HERE: seven steps, and the files rounds 4 and 6 added sit on the same step as in the zip", () => {
    const start = startLines(locale);
    expect(start).toHaveLength(7);
    expect(kit.setup).toHaveLength(7);
    const { container } = render(<KitPage workshop={workshop} locale={locale} />);
    const items = [...container.querySelectorAll("[data-kit-setup-list] > li")].map((li) => li.textContent ?? "");
    expect(items).toHaveLength(7);
    const added: ReadonlyArray<readonly [name: string, line: number]> = [
      ["known-causes.md", 0],
      ["ursachen-pruefen.zip", 1],
      ["CONNECT.md", 2],
      ["prompts/setup.md", 2],
      ["notes/", 3],
      ["prompts/meetings.md", 3],
      ["answers/expected.json", 4],
      ["prompts/withheld.md", 4],
      ["tools/build_db.py", 5],
      ["tools/daily_digest.py", 5],
      ["SCHEDULING.md", 5],
      ["prompts/on-alert.md", 5],
      ["known-causes.md", 5],
      ["prompts/own-morning-check.md", 6],
      ["CONNECT.md", 6],
    ];
    for (const [name, line] of added) {
      expect(start[line], `START-HERE line ${line + 1} names ${name}`).toContain(name);
      expect(items[line], `page line ${line + 1} names ${name}`).toContain(name);
    }
    // The transcript count the page states is the one START-HERE states, and so are the DBHub pin and the read-only switch.
    expect(start[3]).toMatch(/\b4\b/);
    expect(items[3]).toMatch(/\b4\b/);
    for (const needle of ["DBHub 2.1.0", "readonly = true", "--dsn"]) {
      expect(start[2], needle).toContain(needle);
      expect(items[2], needle).toContain(needle);
    }
  });
});
