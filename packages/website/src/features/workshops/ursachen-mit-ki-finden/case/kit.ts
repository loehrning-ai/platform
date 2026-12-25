import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { readZipText } from "@/lib/zip/read";
import type { Locale } from "@/lib/i18n/locale";
import { buildModel, STRATA, type Model, type RawKit } from "./model";

/**
 * Reads the shipped kit zip of one edition and builds the model the stage draws. The browser never loads
 * the zip or the CSV files: index.tsx hands the client this plain model. The edition changes only the
 * prose (the example briefing, the prompts, the instructions); the twelve data files are the same bytes.
 */

export const SLUG = "ursachen-mit-ki-finden";
export const KIT_ZIPS = { en: { zip: "sivec-rca-kit.zip", root: "sivec-rca-kit" }, de: { zip: "sivec-rca-kit-de.zip", root: "sivec-rca-kit-de" } } as const;
/** The example briefing of the first day Germany is flagged (answers/expected.json: digest.de_first_flag_asof). */
export const DIGEST_SAMPLE = "examples/briefing-2026-11-04.md";

export const kitHref = (locale: Locale): string => `/workshops/${SLUG}/${KIT_ZIPS[locale].zip}`;

export function readKitZip(locale: Locale, root = process.cwd()): Uint8Array {
  return new Uint8Array(readFileSync(path.join(root, "public", kitHref(locale))));
}

export function rawKit(locale: Locale, zip: Uint8Array = readKitZip(locale)): RawKit {
  const { root } = KIT_ZIPS[locale];
  const text = (file: string): string => {
    const value = readZipText(zip, `${root}/${file}`);
    if (value === null) throw new Error(`${KIT_ZIPS[locale].zip} has no ${file}`);
    return value;
  };
  const tables = [...new Set(STRATA.flatMap((stratum) => stratum.tables))];
  return {
    expected: JSON.parse(text("answers/expected.json")) as Record<string, unknown>,
    files: Object.fromEntries(tables.map((table) => [table, text(`data/${table}.csv`)])),
    example: text(DIGEST_SAMPLE).trim(),
    prompts: { step1: text("prompts/step1.md").trim(), step4: text("prompts/step4.md").trim() },
    instructions: text("project-instructions.md"),
    briefing: text("prompts/morning.md").trim(),
    digIn: text("prompts/dig-in.md").trim(),
  };
}

export function modelFor(locale: Locale): Model {
  return buildModel(rawKit(locale));
}
