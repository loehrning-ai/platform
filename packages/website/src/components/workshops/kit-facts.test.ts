import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getWorkshops } from "@/lib/workshops";
import { listZipEntries } from "@/lib/zip/read";
import { KIT_FACTS } from "./kit-facts";

const zipPaths = (href: string) =>
  listZipEntries(new Uint8Array(readFileSync(join(process.cwd(), "public", href))))
    .map((entry) => entry.path)
    .filter((path) => !path.endsWith("/"));

describe("KIT_FACTS", () => {
  it("knows every kit the workshops hand out, and no other", () => {
    const kits = (["de", "en"] as const).flatMap((locale) =>
      getWorkshops(locale).flatMap((workshop) =>
        workshop.materials.filter((material) => material.kind === "zip").map((material) => material.href),
      ),
    );
    expect(Object.keys(KIT_FACTS).sort()).toEqual([...new Set(kits)].sort());
  });

  it.each(Object.entries(KIT_FACTS))("%s holds that many files and those entries", (href, facts) => {
    const paths = zipPaths(href);
    expect(paths).toHaveLength(facts.files);
    const inside = paths.map((path) => path.slice(path.indexOf("/") + 1));
    for (const entry of facts.entries ?? []) {
      expect(
        inside.some((path) => (entry.endsWith("/") ? path.startsWith(entry) : path === entry)),
        entry,
      ).toBe(true);
    }
  });

  it("lists entries exactly where no kit page explains the contents", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const zip = workshop.materials.find((material) => material.kind === "zip")!;
        expect(Boolean(KIT_FACTS[zip.href]?.entries), `${locale}/${workshop.slug}`).toBe(!workshop.kit);
      }
    }
  });
});
