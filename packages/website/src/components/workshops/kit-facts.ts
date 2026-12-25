/**
 * What lies in each published kit, by the zip's address: how many files, and
 * the entries of its top folder. kit-facts.test.ts opens every zip and
 * compares, so a new edition of a kit cannot leave an old number on a page.
 */
export interface KitFacts {
  readonly files: number;
  /** Shown where the workshop has no kit page that explains the contents. */
  readonly entries?: readonly string[];
}

export const KIT_FACTS: Readonly<Record<string, KitFacts>> = {
  "/workshops/ki-prognosen-einschaetzen/prognose-pruefen-kit.zip": { files: 11 },
  "/workshops/ki-prognosen-einschaetzen/forecast-check.zip": { files: 11 },
  "/workshops/geschaeftsberichte-mit-ki-lesen/northwind-analyst-kit-de.zip": {
    files: 15,
    entries: [
      "START-HERE.md",
      "data/",
      "reports/",
      "metric-cards.md",
      "metrics/",
      "dashboard/",
      "claude/",
      "project-instructions.md",
    ],
  },
  "/workshops/geschaeftsberichte-mit-ki-lesen/northwind-analyst-kit.zip": {
    files: 15,
    entries: [
      "START-HERE.md",
      "data/",
      "reports/",
      "metric-cards.md",
      "metrics/",
      "dashboard/",
      "claude/",
      "project-instructions.md",
    ],
  },
  "/workshops/datenbereitschaft-fuer-ki/data-readiness-kit.zip": {
    files: 88,
    entries: [
      "START-HIER.md",
      "START-HERE.md",
      "FRAGEKARTE.md",
      "QUESTION-CARD.md",
      "UEBUNG.md",
      "claude/",
      "builder/",
    ],
  },
  "/workshops/esg-berichte-mit-ki/crvena-zemja-nachweisprobe.zip": { files: 26 },
  "/workshops/esg-berichte-mit-ki/crvena-zemja-esg-kit.zip": { files: 26 },
  "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit-de.zip": { files: 41 },
  "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit.zip": { files: 41 },
  "/workshops/angebote-mit-ki-vergleichen/angebote-vergleichen-kit.zip": { files: 19 },
  "/workshops/ursachen-mit-ki-finden/sivec-rca-kit-de.zip": { files: 51 },
  "/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip": { files: 51 },
};
