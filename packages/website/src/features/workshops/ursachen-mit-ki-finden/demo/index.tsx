/*
 * DEMO · /demos/ursachen-mit-ki-finden (and /en/demos/ursachen-mit-ki-finden)
 * Workshop 07 "Ursachen prüfen" on the v4 shell (Glas): the case "Schichten und Bohrung", an invented
 * online shop in Skopje with eight data sources and five suspects. Server component: it picks the locale
 * pack, reads the kit zip of that edition (kit.ts, server-only) and computes the model from the shipped
 * CSV files and the answer key, so the browser never loads the kit. The hub miniature is tile.tsx
 * (+ tile-motion.ts); the contract of this folder is checked by demo-contract.test.ts.
 */
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { skillZip } from "@/lib/skills/skill-zip";
import type { DemoComponentProps } from "../../demos/components/demo-page";
import { CLAUDE_SCENES } from "@/features/workshops/demos/lib/claude-scenes";
import { COPY } from "@/features/workshops/ursachen-mit-ki-finden/case/copy";
import { modelFor, SLUG } from "@/features/workshops/ursachen-mit-ki-finden/case/kit";
import { takeHomeFor } from "@/features/workshops/demos/lib/demo-takehome";
import type { Locale } from "@/lib/i18n/locale";
import Demo from "./demo";
import type { TakeFiles } from "./digest";

function filesFor(locale: Locale): TakeFiles {
  const takeHome = takeHomeFor(SLUG);
  if (!takeHome) throw new Error(`${SLUG}: no take-home kit for ${locale}`);
  const kit = takeHome.kit[locale];
  const skillName = takeHome.skill.locales?.[locale] ?? takeHome.skill.name;
  const document = readFileSync(path.join(process.cwd(), "content/skills", skillName, "SKILL.md"), "utf8");
  const kilobytes = Math.max(1, Math.round(skillZip(skillName, document).length / 1024));
  const megabytes = statSync(path.join(process.cwd(), "public", kit.href)).size / (1024 * 1024);
  return {
    skill: { href: `/skills/${skillName}.zip`, download: `${skillName}.zip`, size: `${kilobytes} KB` },
    kit: { href: kit.href, download: kit.href.split("/").pop() ?? kit.href, size: `${megabytes.toFixed(1)} MB` },
    shown: kit.shown.map((entry) => entry.split("/").pop() ?? entry),
  };
}

export default function UrsachenDemo({ locale }: DemoComponentProps) {
  return <Demo copy={COPY[locale]} model={modelFor(locale)} files={filesFor(locale)} recorded={CLAUDE_SCENES[SLUG] !== null} />;
}
