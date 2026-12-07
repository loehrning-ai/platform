import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { readZipText } from "@/lib/zip/read";
import type { Locale } from "@/lib/i18n/locale";
import { buildModel, type Model, type RawKit } from "./model";

/**
 * Reads the shipped kit zip of one edition and builds the model the stage draws. The browser never loads the zip or the
 * data files: index.tsx hands the client this plain model. The edition changes the prose (the prompts, the instructions,
 * the FACTS file and the language column the model picks from actions.csv and steps-shuffled.txt); the data files are
 * the same bytes in both zips.
 */

export const SLUG = "betrieb-kosten-stilllegung";
export const KIT_ZIPS = { en: { zip: "birkenhof-close-kit.zip", root: "birkenhof-close-kit" }, de: { zip: "birkenhof-close-kit-de.zip", root: "birkenhof-close-kit-de" } } as const;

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
  const expected = JSON.parse(text("answers/expected.json")) as Record<string, unknown>;
  const prompt = (id: string): string => text(`prompts/${id}.md`).trim();
  return {
    expected,
    bill: text("workspace/bill.csv"),
    usage: text("workspace/usage.csv"),
    inventory: text("workspace/inventory.json"),
    actions: text("workspace/actions.csv"),
    steps: text("workspace/steps-shuffled.txt"),
    facts: text(`workspace/${String(expected["facts.file"])}`),
    instructions: text("project-instructions.md"),
    prompts: { step1: prompt("step1"), step2: prompt("step2"), step3: prompt("step3"), step4: prompt("step4"), step5: prompt("step5"), ownApps: prompt("own-apps") },
  };
}

export function modelFor(locale: Locale): Model {
  return buildModel(rawKit(locale), locale);
}
