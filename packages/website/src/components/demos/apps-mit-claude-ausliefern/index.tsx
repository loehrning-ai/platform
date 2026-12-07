/*
 * DEMO · /demos/apps-mit-claude-ausliefern (and /en/demos/apps-mit-claude-ausliefern)
 * Workshop 08 "Apps mit Claude ausliefern und betreiben" on the v4 shell (Glas): the case "Das stille Grün", an invented
 * firm with four services whose checks all stay green while the app only shows its sign-in page. Server component: it
 * picks the locale pack, reads the kit zip of that edition (kit.ts, server-only) and computes the model from the shipped
 * data files and the answer key, so the browser never loads the kit. The hub miniature is tile.tsx (+ tile-motion.ts);
 * the contract of this folder is checked by demo-contract.test.ts.
 */
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { skillZip } from "@/app/skills/_lib/skill-zip";
import type { DemoComponentProps } from "../demo-page";
import { CLAUDE_SCENES } from "@/lib/claude-scenes";
import { COPY } from "@/lib/demo-cases/apps-mit-claude-ausliefern/copy";
import { modelFor, SLUG } from "@/lib/demo-cases/apps-mit-claude-ausliefern/kit";
import { takeHomeFor } from "@/lib/demo-takehome";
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
  const kitKilobytes = Math.max(1, Math.round(statSync(path.join(process.cwd(), "public", kit.href)).size / 1024));
  return {
    skill: { href: `/skills/${skillName}.zip`, download: `${skillName}.zip`, size: `${kilobytes} KB` },
    kit: { href: kit.href, download: kit.href.split("/").pop() ?? kit.href, size: `${kitKilobytes} KB` },
    shown: kit.shown.map((entry) => entry.split("/").pop() ?? entry),
  };
}

export default function AppsAusliefernDemo({ locale }: DemoComponentProps) {
  return <Demo copy={COPY[locale]} model={modelFor(locale)} files={filesFor(locale)} recorded={CLAUDE_SCENES[SLUG] !== null} />;
}
