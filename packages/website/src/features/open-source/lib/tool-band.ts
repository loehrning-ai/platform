import type { SiteBand } from "@/components/site/page-head";

/**
 * The one coloured band each tool owns, on the hub, on its own pages and on
 * its share card. A tool without an entry stands on white. The hex values
 * repeat src/components/site/bands.css for Satori, which reads no CSS.
 */
const BANDS: Readonly<Record<string, { band: SiteBand; ground: string }>> = {
  "tool:reelcode": { band: "acid", ground: "#ddf45a" },
  "tool:cv-engine": { band: "sky", ground: "#a9ddfc" },
};

export function toolBand(id: string): SiteBand | undefined {
  return BANDS[id]?.band;
}

export function toolGround(id: string): string {
  return BANDS[id]?.ground ?? "#ffffff";
}
