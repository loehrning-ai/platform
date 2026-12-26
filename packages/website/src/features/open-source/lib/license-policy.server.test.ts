import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readRootLicensePolicy } from "./license-policy.server";

describe("public license policy source", () => {
  it("returns the exact repository-root policy and its digest", () => {
    const expected = readFileSync(
      resolve(process.cwd(), "..", "..", "LICENSE_POLICY.md"),
      "utf8",
    );
    const policy = readRootLicensePolicy();

    expect(policy.markdown).toBe(expected);
    expect(policy.sha256).toBe(
      createHash("sha256").update(expected).digest("hex"),
    );
    expect(policy.markdown).toContain(
      "`packages/website/public/fonts/**` are not",
    );
    expect(policy.markdown).toContain(
      "The versioned runtime faces under `packages/website/public/fonts/**` and the `Figtree-*.ttf` files under `packages/website/src/fonts/**` are Figtree",
    );
    expect(policy.markdown).toContain(
      "The `Typing` faces under `packages/website/src/fonts/typing/**` are modified and renamed derivatives of Inter",
    );
  });

  it("retains the exact ISC notices and truthful geo-data provenance", () => {
    const repositoryRoot = resolve(process.cwd(), "..", "..");
    const packageRoot = process.cwd();

    for (const [dependency, notice] of [
      ["world-atlas", "world-atlas-ISC.txt"],
      ["topojson-client", "topojson-client-ISC.txt"],
    ] as const) {
      expect(
        readFileSync(resolve(repositoryRoot, "LICENSES", notice), "utf8"),
      ).toBe(
        readFileSync(resolve(packageRoot, "node_modules", dependency, "LICENSE"), "utf8"),
      );
    }

    // The geographic data that still ships: it names its source, and the policy names it.
    const policy = readRootLicensePolicy().markdown;
    for (const file of [
      "workshops/ursachen-mit-ki-finden/deck-src/europe-50m.json",
      "workshops/shared/deck-engine/geo.js",
    ]) {
      const source = readFileSync(resolve(repositoryRoot, file), "utf8");
      expect(source, file).toContain("Natural Earth");
      expect(source, file).toContain("via world-atlas 2.0.2");
      expect(policy).toContain(`\`${file}\``);
    }
  });
});
