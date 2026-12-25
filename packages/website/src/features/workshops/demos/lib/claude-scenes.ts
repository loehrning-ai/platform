/**
 * The Claude scenes of all seven demos, for the page. Each entry lives in the
 * demo's own folder (src/features/workshops/<slug>/case/claude-runs.ts), its recordings
 * in content/recordings/<slug>/; this file only collects them.
 */

import type { ClaudeSceneData } from "@/features/workshops/demos/lib/claude-runs";
import type { DemoSlug } from "@/features/workshops/catalog/demos";
import { SCENE as w01 } from "@/features/workshops/ki-prognosen-einschaetzen/case/claude-runs";
import { SCENE as w02 } from "@/features/workshops/geschaeftsberichte-mit-ki-lesen/case/claude-runs";
import { SCENE as w03 } from "@/features/workshops/datenbereitschaft-fuer-ki/case/claude-runs";
import { SCENE as w05 } from "@/features/workshops/audit-vorbereitung-mit-ki/case/claude-runs";
import { SCENE as w06 } from "@/features/workshops/angebote-mit-ki-vergleichen/case/claude-runs";
import { SCENE as w07 } from "@/features/workshops/ursachen-mit-ki-finden/case/claude-runs";

export const CLAUDE_SCENES: Readonly<Record<DemoSlug, ClaudeSceneData | null>> = {
  "ki-prognosen-einschaetzen": w01,
  "geschaeftsberichte-mit-ki-lesen": w02,
  "datenbereitschaft-fuer-ki": w03,
  // W04 plays its recordings inside the depicted Claude app (content/recordings/esg-berichte-mit-ki/claude-app), not as a scene under the stage.
  "esg-berichte-mit-ki": null,
  "audit-vorbereitung-mit-ki": w05,
  "angebote-mit-ki-vergleichen": w06,
  "ursachen-mit-ki-finden": w07,
};
