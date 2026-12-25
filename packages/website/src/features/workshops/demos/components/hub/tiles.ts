import type { ComponentType } from "react";
import type { DemoSlug } from "@/features/workshops/catalog/demos";
import KiPrognosen from "../../../ki-prognosen-einschaetzen/demo/tile";
import Geschaeftsberichte from "../../../geschaeftsberichte-mit-ki-lesen/demo/tile";
import Datenbereitschaft from "../../../datenbereitschaft-fuer-ki/demo/tile";
import Esg from "../../../esg-berichte-mit-ki/demo/tile";
import AuditVorbereitung from "../../../audit-vorbereitung-mit-ki/demo/tile";
import Angebote from "../../../angebote-mit-ki-vergleichen/demo/tile";
import Ursachen from "../../../ursachen-mit-ki-finden/demo/tile";
import type { TileProps } from "./tile-kit";

/**
 * The seven hub miniatures, imported statically: a tile is a server component
 * (SVG, no script, no CSS import), so the hub carries no demo code. The scene
 * key `w01`..`w07` in tile-scenes.css is the slug's position in DEMO_SLUGS.
 */
export const TILES: Readonly<Record<DemoSlug, ComponentType<TileProps>>> = {
  "ki-prognosen-einschaetzen": KiPrognosen,
  "geschaeftsberichte-mit-ki-lesen": Geschaeftsberichte,
  "datenbereitschaft-fuer-ki": Datenbereitschaft,
  "esg-berichte-mit-ki": Esg,
  "audit-vorbereitung-mit-ki": AuditVorbereitung,
  "angebote-mit-ki-vergleichen": Angebote,
  "ursachen-mit-ki-finden": Ursachen,
};
