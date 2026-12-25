import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const clientSource = readFileSync(
  join(__dirname, "datenschutz-client.tsx"),
  "utf8",
);

describe("account privacy workspace design contract", () => {
  it("sets no small print and gives every route-owned control a 44px target", () => {
    expect(clientSource).not.toMatch(/\btext-(?:xs|sm|\[(?:9|1\d)(?:\.5)?px\])/);

    // Every control takes one of the three target classes declared above the
    // component, and each of those carries the 44px minimum height.
    for (const name of ["CONTROL", "CONTROL_CANCEL", "DISCLOSURE"]) {
      const declaration = clientSource.match(
        new RegExp(`const ${name} = \`([^\`]*)\``),
      );
      expect(declaration?.[1], name).toContain("min-h-11");
    }
    const controls = clientSource.match(/<(?:button|summary)\b/g) ?? [];
    const targets =
      clientSource.match(
        /className=\{(?:cx\(\s*CONTROL,|CONTROL_CANCEL\}|DISCLOSURE\})/g,
      ) ?? [];
    expect(controls.length).toBeGreaterThan(0);
    expect(targets).toHaveLength(controls.length);
  });

  it("keeps the workspace flat and free of decorative motion", () => {
    expect(clientSource).not.toMatch(
      /(?:shadow-(?:card|card-hover|tile)|shadow-\[|hover:-translate|active:translate|transition-all|rounded-full|linear-gradient)/,
    );
  });

  it("uses three explicit control-ledger regions and collapses secondary lineage", () => {
    expect(clientSource.match(/data-privacy-control=/g)).toHaveLength(3);
    expect(clientSource).toContain('data-privacy-control="export"');
    expect(clientSource).toContain('data-privacy-control="reset"');
    expect(clientSource).toContain('data-privacy-control="delete"');
    expect(clientSource.match(/<details/g)).toHaveLength(2);
  });
});
