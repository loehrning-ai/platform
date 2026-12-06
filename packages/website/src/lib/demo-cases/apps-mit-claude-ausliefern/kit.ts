import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { readZipText } from "@/lib/zip/read";
import type { Locale } from "@/lib/i18n/locale";
import { buildModel, type Model, type RawKit } from "./model";

/**
 * Reads the shipped kit zip of one edition and builds the model the stage draws. The browser never loads the zip or the
 * data files: index.tsx hands the client this plain model. The edition changes the prose (the actions, the prompts, the
 * instructions); the other data files are the same bytes in both zips.
 */

export const SLUG = "apps-mit-claude-ausliefern";
export const KIT_ZIPS = { en: { zip: "birkenhof-ship-kit.zip", root: "birkenhof-ship-kit" }, de: { zip: "birkenhof-ship-kit-de.zip", root: "birkenhof-ship-kit-de" } } as const;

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
  const prompt = (id: string): string => text(`prompts/${id}.md`).trim();
  return {
    expected: JSON.parse(text("answers/expected.json")) as Record<string, unknown>,
    services: text("workspace/services.csv"),
    actions: text("workspace/actions.csv"),
    checks: text("workspace/checks.csv"),
    deployments: text("workspace/deployments.jsonl.txt"),
    log: text("workspace/checks-24h.jsonl.txt"),
    claimsA: text("workspace/claims-a.json"),
    claimsB: text("workspace/claims-b.json"),
    bindings: text("workspace/bindings.txt"),
    apply: text("workspace/apply.sh"),
    instructions: text("project-instructions.md"),
    prompts: { step1: prompt("step1"), step2: prompt("step2"), step3: prompt("step3"), step4: prompt("step4"), step5: prompt("step5"), ownApp: prompt("own-app") },
  };
}

export function modelFor(locale: Locale): Model {
  return buildModel(rawKit(locale));
}
