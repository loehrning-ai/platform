import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Every lab widget of the lesson engine announces its result through a live
 * region and reports completion to the reader.
 */

const ROOT = join(__dirname, "../..");
const DIRECTORIES = ["lesson-engine/components", "widgets/components/lab"] as const;

function productionFiles(): readonly string[] {
  return DIRECTORIES.flatMap((directory) =>
    readdirSync(join(ROOT, directory))
      .filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx"))
      .map((name) => join(ROOT, directory, name)),
  );
}

const FILES = productionFiles();
const LAB_WIDGETS = FILES.filter(
  (file) => file.includes("widgets/components/lab/") && !/\/_lab\.tsx$/.test(file),
);
const read = (file: string) => readFileSync(file, "utf8");
const name = (file: string) => relative(ROOT, file);

describe("lesson-engine lab widgets", () => {
  it("covers the reader, the overview and every lab widget", () => {
    expect(FILES.map(name)).toEqual(
      expect.arrayContaining([
        "lesson-engine/components/lesson-flow.tsx",
        "lesson-engine/components/lesson-checks.tsx",
        "lesson-engine/components/module-overview.tsx",
        "lesson-engine/components/progress-ring.tsx",
        "widgets/components/lab/_lab.tsx",
      ]),
    );
    expect(LAB_WIDGETS.map(name).sort()).toEqual([
      "widgets/components/lab/bucket-sort.tsx",
      "widgets/components/lab/calculator.tsx",
      "widgets/components/lab/claim-checker.tsx",
      "widgets/components/lab/decision-wizard.tsx",
      "widgets/components/lab/doc-builder.tsx",
      "widgets/components/lab/live-prompt-ab.tsx",
      "widgets/components/lab/pii-redactor.tsx",
      "widgets/components/lab/scenario-run.tsx",
      "widgets/components/lab/sequence-order.tsx",
      "widgets/components/lab/threshold-lab.tsx",
      "widgets/components/lab/timeline-check.tsx",
      "widgets/components/lab/triage-matrix.tsx",
    ]);
  });

  it.each(LAB_WIDGETS.map((file) => [name(file), file]))(
    "announces results through a live region in %s",
    (_, file) => {
      expect(read(file)).toMatch(/<LabLive\b|aria-live=/);
    },
  );

  it.each(LAB_WIDGETS.map((file) => [name(file), file]))(
    "reports completion to the reader in %s",
    (_, file) => {
      expect(read(file)).toContain("useLabCompletion(");
    },
  );
});
