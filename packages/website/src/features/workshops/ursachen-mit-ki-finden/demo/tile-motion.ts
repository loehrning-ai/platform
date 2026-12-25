import type { TileMotion } from "@/features/workshops/demos/lib/demo-tiles/types";

/*
 * W07 "Schichten und Bohrung", hub miniature motion. The line of orders is drawn from left to
 * right and falls at the middle; the dashed line shows where it would have run. A borehole then
 * drills down through the layers, a root grows from its foot, and the counter appears. Import-free
 * apart from types. The last key of a track is the base style, the finished still frame.
 */
export const MOTION: TileMotion = {
  storyMs: 3400,
  tracks: [
    { id: "ridge", prop: "dash", keys: [[0, 1], [0.04, 1], [0.38, 0, "ease"], [1, 0]] },
    { id: "before", prop: "o", keys: [[0, 0], [0.3, 0], [0.4, 1], [1, 1]] },
    { id: "hole", prop: "dash", keys: [[0, 1], [0.42, 1], [0.72, 0, "ease"], [1, 0]] },
    { id: "root", prop: "dash", keys: [[0, 1], [0.7, 1], [0.92, 0, "snap"], [1, 0]] },
    { id: "n", prop: "o", keys: [[0, 0], [0.82, 0], [0.9, 1], [1, 1]] },
  ],
};
