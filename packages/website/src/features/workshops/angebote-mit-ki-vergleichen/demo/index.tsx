/*
 * DEMO · /demos/angebote-mit-ki-vergleichen (and /en/demos/angebote-mit-ki-vergleichen)
 * Workshop 06 "Die Vergleichsbasis" on the v4 shell (Glas). Server component: picks the locale
 * pack, reads the three offers, the negotiation email, the project instructions and the prompt
 * from the shipped kit zip, runs "Unsere Prüfung" over the recorded takes with Brandtwerk's rates,
 * picks this language's recorded runs and the kit files they attached (for the Claude window of the
 * last beat), and renders the client demo with them, so the browser bundle holds one language and no text can
 * drift from the kit. The hub miniature is tile.tsx (+ tile-motion.ts); the contract of this
 * folder is checked by src/features/workshops/demos/components/demo-contract.test.ts.
 */
import { readFileSync } from "node:fs";
import type { DemoComponentProps } from "../../demos/components/demo-page";
import { formatBytes } from "@/features/workshops/demos/components/take-home/for-your-claude";
import { sceneKitFiles } from "@/features/workshops/demos/components/claude-scene/claude-scene-section";
import { SCENE } from "@/features/workshops/angebote-mit-ki-vergleichen/case/claude-runs";
import { HORIZON, kitRows, STACK } from "@/features/workshops/angebote-mit-ki-vergleichen/case/config";
import { COPY } from "@/features/workshops/angebote-mit-ki-vergleichen/case/copy";
import { FILES, OFFER_KEYS, type OfferKey } from "@/features/workshops/angebote-mit-ki-vergleichen/case/konditionen";
import { checkAnswer } from "@/features/workshops/angebote-mit-ki-vergleichen/case/our-check";
import { ALL_LINES } from "@/features/workshops/angebote-mit-ki-vergleichen/case/stage";
import { assemble } from "@/features/workshops/angebote-mit-ki-vergleichen/case/basis";
import { takeHomeFor } from "@/features/workshops/demos/lib/demo-takehome";
import { publicFile } from "@/features/workshops/demos/lib/demo-takehome.server";
import { readZipText } from "@/lib/zip/read";
import Demo, { type DemoData } from "./demo";
import type { CheckTake } from "./takehome";

const SLUG = "angebote-mit-ki-vergleichen";
const KIT = "angebote-vergleichen-kit";
const SKILL = "angebote-vergleichen";

function dataFor(locale: "de" | "en"): DemoData {
  const kit = takeHomeFor(SLUG)?.kit[locale];
  if (!kit) throw new Error(`${SLUG}: no take-home kit for ${locale}`);
  const zip = new Uint8Array(readFileSync(publicFile(kit.href)));
  const text = (path: string) => {
    const value = readZipText(zip, path);
    if (value === null) throw new Error(`${kit.href} has no ${path}`);
    return value;
  };
  const letters = Object.fromEntries(OFFER_KEYS.map((key) => [key, text(FILES[key])])) as Record<OfferKey, string>;
  const model = assemble(kitRows(locale), ALL_LINES, STACK, HORIZON);
  const totals = model.ranked.map((option) => ({ option: option.name, cents: option.total }));
  const prompt = SCENE?.prompts.find((entry) => entry.locale === locale && entry.id === "mit-saetzen");
  // The browser gets this language's takes only, and the kit files they attached, read from the zip.
  const prompts = SCENE?.prompts.filter((entry) => entry.locale === locale) ?? [];
  const ids = new Set(prompts.flatMap((entry) => [...entry.withSkill, ...entry.withoutSkill]));
  const scene = SCENE && prompts.length > 0 ? { ...SCENE, prompts, recordings: SCENE.recordings.filter((recording) => ids.has(recording.id)) } : null;
  const checks: CheckTake[] = prompt
    ? [...prompt.withSkill.map((id) => ({ id, withSkill: true })), ...prompt.withoutSkill.map((id) => ({ id, withSkill: false }))].flatMap(({ id, withSkill }) => {
        const take = SCENE?.recordings.find((recording) => recording.id === id);
        return take ? [{ id, withSkill, items: checkAnswer(take.final_text, totals, locale) }] : [];
      })
    : [];
  return {
    letters,
    takehome: {
      mail: text(`${KIT}/vorlagen/verhandlungsmail.md`),
      instructions: text(kit.instructions),
      prompt: text(`${KIT}/take-home/prompt.md`),
      kitHref: kit.href,
      kitName: kit.href.split("/").pop() ?? kit.href,
      kitSize: formatBytes(zip.length, locale),
      skillHref: `/skills/${SKILL}.zip`,
      skillName: `${SKILL}.zip`,
      checks,
      scene,
      kitFiles: scene ? sceneKitFiles(scene) : {},
      sceneSkill: SKILL,
    },
  };
}

export default function AngeboteMitKiVergleichenDemo({ locale }: DemoComponentProps) {
  return <Demo pack={COPY[locale]} data={dataFor(locale)} />;
}
