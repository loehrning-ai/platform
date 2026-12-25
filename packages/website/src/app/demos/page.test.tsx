import { renderToStaticMarkup } from "react-dom/server";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const localeRef = vi.hoisted(() => ({ value: "de" as "de" | "en" }));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: vi.fn(async () => localeRef.value),
}));

import DemosPage, { generateMetadata } from "./page";
import { TILES } from "@/features/workshops/demos/components/hub/tiles";
import { DEMO_SLUGS, getDemosForLocale, type DemoSlug } from "@/features/workshops/catalog/demos";
import { DEMOS_PAGE_COPY } from "@/features/workshops/demos/lib/demos-ui-copy";

/** The matchers read a non-breaking space as a space. */
const plain = (text: string) => text.replace(/\u00a0/g, " ");

describe("/demos hub", () => {
  for (const locale of ["de", "en"] as const) {
    it(`${locale}: what the demos are, what happens to pasted text, then every demo as a picture in workshop order`, async () => {
      localeRef.value = locale;
      const copy = DEMOS_PAGE_COPY[locale].catalog;
      const { container } = render(await DemosPage());
      const demos = getDemosForLocale(locale);
      const minutes = demos.map((demo) => demo.minutes);

      const head = screen.getByRole("heading", { level: 1, name: copy.heading }).closest("header") as HTMLElement;
      expect(head).toHaveTextContent(plain(copy.lede(Math.min(...minutes), Math.max(...minutes))));
      expect(head.querySelector("[data-demo-privacy]")).toHaveTextContent(copy.privacy);

      const tiles = screen.getAllByTestId("demo-tile");
      expect(tiles).toHaveLength(demos.length);
      const prefix = locale === "en" ? "/en" : "";
      for (const [index, demo] of demos.entries()) {
        const tile = tiles[index] as HTMLElement;
        const item = tile.closest("li") as HTMLElement;
        expect(item).toHaveClass("dt-item");
        expect(item).toHaveAttribute("data-scene", `w0${index + 1}`);
        // The title says what you do in the demo; the visible link says that it opens it, the caption describes it.
        const name = demo.job.replace(/\.$/, "");
        expect(demo.job.length).toBeLessThanOrEqual(56);
        expect(within(tile).getByRole("heading", { level: 3, name })).toBeVisible();
        const link = within(tile).getByRole("link", { name: `${copy.open}: ${name}` });
        expect(link).toHaveTextContent(copy.open);
        expect(link).toHaveAttribute("href", `${prefix}/demos/${demo.slug}?source=gallery`);
        expect(link).toHaveAccessibleDescription(copy.captions[demo.slug]);
        expect(tile.querySelector("[data-demo-meta]")).toHaveTextContent(plain(copy.minutes(demo.minutes)));
        // The workshop has a link of its own, named after its topic.
        const toWorkshop = within(tile).getByRole("link", { name: new RegExp(`^${copy.workshop}: .+`) });
        expect(toWorkshop).toHaveAttribute("href", `${prefix}/workshops/${demo.workshopSlug}`);
        expect(within(tile).getAllByRole("link")).toHaveLength(2);
        // The workshop's scene class colours the picture and nothing else.
        const scene = tile.querySelector(".dt-scene");
        expect(scene).toHaveClass(`plakat-${demo.plakat}`);
        expect(scene).toHaveAttribute("aria-hidden", "true");
        expect(scene?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      }

      expect(container.querySelector("[data-demo-provenance]")).toHaveTextContent(copy.provenance);
      expect(screen.getByRole("link", { name: copy.toWorkshops })).toHaveAttribute("href", `${prefix}/workshops`);
      // No filters, no collapsible UI.
      expect(container.querySelector("select, details, summary, [role=combobox], [aria-expanded]")).toBeNull();
    });
  }

  it("explains the figures of every picture in its caption, with the same numbers", () => {
    const figures = {
      "ki-prognosen-einschaetzen": ["94,2%", "92,6%"],
      "geschaeftsberichte-mit-ki-lesen": ["2,51", "309", "168"],
      "datenbereitschaft-fuer-ki": ["75.890", "334.675"],
      "esg-berichte-mit-ki": ["46", "12", "40"],
      "audit-vorbereitung-mit-ki": ["13", "2"],
      "angebote-mit-ki-vergleichen": ["26.554"],
      "ursachen-mit-ki-finden": ["55%"],
    } as const satisfies Record<DemoSlug, readonly string[]>;
    const english = (text: string) => text.replace(/[.,]/g, (sign) => (sign === "." ? "," : "."));
    const flat = (text: string) => text.replace(/\s+%/g, "%");
    for (const locale of ["de", "en"] as const) {
      for (const slug of DEMO_SLUGS) {
        const Tile = TILES[slug];
        const picture = flat(renderToStaticMarkup(<Tile locale={locale} />).replace(/<[^>]+>/g, " "));
        const caption = flat(DEMOS_PAGE_COPY[locale].catalog.captions[slug]);
        for (const figure of figures[slug]) {
          const text = locale === "de" ? figure : english(figure);
          expect(picture, `${locale} ${slug} picture`).toContain(text);
          expect(caption, `${locale} ${slug} caption`).toContain(text);
        }
        expect(caption, `${locale} ${slug}`).not.toMatch(/[\u2013\u2014]/);
      }
    }
  });

  it("states the count in the metadata", async () => {
    localeRef.value = "de";
    const metadata = await generateMetadata();
    expect(metadata.title).toBe(DEMOS_PAGE_COPY.de.metadata.title);
    expect(metadata.description).toBe(DEMOS_PAGE_COPY.de.metadata.description(7));
    expect(metadata.alternates?.canonical).toBe("/demos");
  });
});
