import type { TileMotion } from "@/lib/demo-tiles/types";

/*
 * W09 "Was übrig bleibt", hub miniature motion. The base line is drawn, the seven small bars rise, then the first bar
 * grows tall in the accent colour while only two dots stand under it. The DNS line runs from the name box to the target;
 * the solid target fades and a hollow dashed outline stays: the record still points at nothing. Import-free apart from
 * types. The last key of a track is the base style, the finished still frame.
 */
export const MOTION: TileMotion = {
  storyMs: 3400,
  tracks: [
    { id: "base", prop: "dash", keys: [[0, 1], [0.14, 0, "ease"], [1, 0]] },
    { id: "bars", prop: "sy", keys: [[0, 0], [0.1, 0], [0.3, 1, "ease"], [1, 1]], origin: "50% 100%" },
    { id: "top", prop: "sy", keys: [[0, 0], [0.28, 0], [0.5, 1, "snap"], [1, 1]], origin: "50% 100%" },
    { id: "people", prop: "o", keys: [[0, 0], [0.42, 0], [0.54, 1], [1, 1]] },
    { id: "name", prop: "o", keys: [[0, 0], [0.5, 0], [0.6, 1, "ease"], [1, 1]] },
    { id: "link", prop: "dash", keys: [[0, 1], [0.58, 1], [0.72, 0, "ease"], [1, 0]] },
    { id: "target", prop: "o", keys: [[0, 0], [0.68, 0], [0.76, 1], [0.86, 1], [0.96, 0, "ease"], [1, 0]] },
    { id: "hollow", prop: "o", keys: [[0, 0], [0.86, 0], [0.96, 1, "snap"], [1, 1]] },
  ],
};
