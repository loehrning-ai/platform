import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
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

  it.each(Object.entries(KIT_FACTS))("%s holds that many files", (href, facts) => {
    expect(zipPaths(href)).toHaveLength(facts.files);
  });
});
