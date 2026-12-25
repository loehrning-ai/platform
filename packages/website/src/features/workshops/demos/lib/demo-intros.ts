/**
 * The intros and shell versions of all seven demos, for the route (which shell
 * to render) and the hub. Each entry lives in the demo's own folder
 * (src/features/workshops/<slug>/case/intro.ts); this file only collects them.
 */

import type { DemoIntroData, DemoShellVersion } from "@/features/workshops/demos/lib/demo-intro";
import type { DemoSlug } from "@/features/workshops/catalog/demos";
import * as w01 from "@/features/workshops/ki-prognosen-einschaetzen/case/intro";
import * as w02 from "@/features/workshops/geschaeftsberichte-mit-ki-lesen/case/intro";
import * as w03 from "@/features/workshops/datenbereitschaft-fuer-ki/case/intro";
import * as w04 from "@/features/workshops/esg-berichte-mit-ki/case/intro";
import * as w05 from "@/features/workshops/audit-vorbereitung-mit-ki/case/intro";
import * as w06 from "@/features/workshops/angebote-mit-ki-vergleichen/case/intro";
import * as w07 from "@/features/workshops/ursachen-mit-ki-finden/case/intro";

/**
 * TAKEHOME_IN_STAGE: the demo draws its take-home and its Claude scene inside the stage (last beat),
 * so the page leaves out the shared "Für deinen Claude" block and the scene section below it.
 */
export const DEMO_INTROS: Readonly<Record<DemoSlug, { readonly SHELL: DemoShellVersion; readonly INTRO: DemoIntroData; readonly TAKEHOME_IN_STAGE?: boolean }>> = {
  "ki-prognosen-einschaetzen": w01,
  "geschaeftsberichte-mit-ki-lesen": w02,
  "datenbereitschaft-fuer-ki": w03,
  "esg-berichte-mit-ki": w04,
  "audit-vorbereitung-mit-ki": w05,
  "angebote-mit-ki-vergleichen": w06,
  "ursachen-mit-ki-finden": w07,
};

export function demoShell(slug: DemoSlug): DemoShellVersion {
  return DEMO_INTROS[slug].SHELL;
}
