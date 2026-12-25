import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import { listZipEntries, readZipText } from "@/lib/zip/read";
import { KitSheet } from "./kit-sheet";
import { KIT_SHEETS, type KitSheetBlock } from "./kit-sheets";

afterEach(cleanup);

/** Markdown marks and line breaks are layout, not words. */
const plain = (text: string) => text.replace(/[*`]/g, "").replace(/\|/g, " ").replace(/\s+/g, " ").trim();

function strings(block: KitSheetBlock): string[] {
  switch (block.kind) {
    case "title":
    case "text":
      return [block.text];
    case "facts":
    case "pairs":
      return block.rows.flat();
    case "list":
      return [...block.items];
    case "table":
      return [];
  }
}

const CASES = (["de", "en"] as const).flatMap((locale) =>
  getWorkshops(locale).map((workshop) => ({ locale, workshop, sheet: KIT_SHEETS[workshop.slug]?.[locale] })),
);

describe.each(CASES)("the sheet of $locale/$workshop.slug", ({ locale, workshop, sheet }) => {
  const zip = workshop.materials.find((material) => material.kind === "zip")!;
  const bytes = new Uint8Array(readFileSync(join(process.cwd(), "public", zip.href)));
  const path = listZipEntries(bytes)
    .map((entry) => entry.path)
    .find((entry) => entry.slice(entry.indexOf("/") + 1) === sheet?.path);

  it("shows a file of the kit this page hands out, word for word", () => {
    expect(sheet).toBeDefined();
    expect(path, `${sheet!.path} is in ${zip.href}`).toBeDefined();
    const source = readZipText(bytes, path!)!;
    const text = plain(source);
    for (const block of sheet!.blocks) {
      for (const value of strings(block)) expect(text).toContain(plain(value));
      if (block.kind !== "table") continue;
      // Every row stands in the file as one row, its cells in this order.
      const rows = source
        .split("\n")
        .map((line) => line.split(/[|;]/).map(plain))
        .map((cells) => (cells[0] === "" ? cells.slice(1) : cells));
      for (const row of [block.head, ...block.rows]) {
        const match = rows.find((cells) => {
          let from = 0;
          return cells[0] === row[0] && row.every((cell) => {
            const at = cells.indexOf(cell, from);
            from = at + 1;
            return at >= 0;
          });
        });
        expect(match, row.join(" ")).toBeDefined();
      }
    }
  });

  it("names the file and says when it is in another language", () => {
    const { container } = render(<KitSheet slug={workshop.slug} locale={locale} />);
    expect(container.querySelector("figcaption code")).toHaveTextContent(sheet!.path);
    const paper = container.querySelector("figure > div")!;
    if (sheet!.lang && sheet!.lang !== locale) expect(paper).toHaveAttribute("lang", sheet!.lang);
    // No heading of its own: the sheet is a picture of a file, not a part of the page's outline.
    expect(container.querySelectorAll("h1, h2, h3, h4")).toHaveLength(0);
  });
});

it("renders nothing for a workshop without a sheet", () => {
  const { container } = render(<KitSheet slug="missing" locale="de" />);
  expect(container).toBeEmptyDOMElement();
});
