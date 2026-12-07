/**
 * The Claude scenes of all eight demos, for the page. Each entry lives in the
 * demo's own folder (src/lib/demo-cases/<slug>/claude-runs/index.ts) together
 * with its recordings; this file only collects them.
 */

import type { ClaudeSceneData } from "@/lib/claude-runs";
import type { DemoSlug } from "@/lib/demos";
import { SCENE as w01 } from "@/lib/demo-cases/ki-prognosen-einschaetzen/claude-runs";
import { SCENE as w02 } from "@/lib/demo-cases/geschaeftsberichte-mit-ki-lesen/claude-runs";
import { SCENE as w03 } from "@/lib/demo-cases/datenbereitschaft-fuer-ki/claude-runs";
import { SCENE as w05 } from "@/lib/demo-cases/audit-vorbereitung-mit-ki/claude-runs";
import { SCENE as w06 } from "@/lib/demo-cases/angebote-mit-ki-vergleichen/claude-runs";
import { SCENE as w07 } from "@/lib/demo-cases/ursachen-mit-ki-finden/claude-runs";
import { SCENE as w08 } from "@/lib/demo-cases/apps-mit-claude-ausliefern/claude-runs";
import { SCENE as w09 } from "@/lib/demo-cases/betrieb-kosten-stilllegung/claude-runs";

export const CLAUDE_SCENES: Readonly<Record<DemoSlug, ClaudeSceneData | null>> = {
  "ki-prognosen-einschaetzen": w01,
  "geschaeftsberichte-mit-ki-lesen": w02,
  "datenbereitschaft-fuer-ki": w03,
  // W04 plays its recordings inside the depicted Claude app (esg-berichte-mit-ki/claude-app), not as a scene under the stage.
  "esg-berichte-mit-ki": null,
  "audit-vorbereitung-mit-ki": w05,
  "angebote-mit-ki-vergleichen": w06,
  "ursachen-mit-ki-finden": w07,
  "apps-mit-claude-ausliefern": w08,
  "betrieb-kosten-stilllegung": w09,
};
