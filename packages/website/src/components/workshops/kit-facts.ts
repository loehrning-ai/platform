/**
 * How many files lie in each published kit, by the zip's address.
 * kit-facts.test.ts opens every zip and compares, so a new edition of a kit
 * cannot leave an old number on a page.
 */
export interface KitFacts {
  readonly files: number;
}

export const KIT_FACTS: Readonly<Record<string, KitFacts>> = {
  "/workshops/ki-prognosen-einschaetzen/prognose-pruefen-kit.zip": { files: 11 },
  "/workshops/ki-prognosen-einschaetzen/forecast-check.zip": { files: 11 },
  "/workshops/geschaeftsberichte-mit-ki-lesen/northwind-analyst-kit-de.zip": { files: 15 },
  "/workshops/geschaeftsberichte-mit-ki-lesen/northwind-analyst-kit.zip": { files: 15 },
  "/workshops/datenbereitschaft-fuer-ki/data-readiness-kit.zip": { files: 88 },
  "/workshops/esg-berichte-mit-ki/crvena-zemja-nachweisprobe.zip": { files: 26 },
  "/workshops/esg-berichte-mit-ki/crvena-zemja-esg-kit.zip": { files: 26 },
  "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit-de.zip": { files: 41 },
  "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit.zip": { files: 41 },
  "/workshops/angebote-mit-ki-vergleichen/angebote-vergleichen-kit.zip": { files: 19 },
  "/workshops/ursachen-mit-ki-finden/sivec-rca-kit-de.zip": { files: 51 },
  "/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip": { files: 51 },
};
