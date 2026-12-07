import type { TileMotion } from "@/lib/demo-tiles/types";

/*
 * W08 "Das stille Grün", hub miniature motion. The ten checks appear, the line is drawn and the release square runs along
 * it until the gate. The heartbeat dots beat from the left, then a stretch of hollow dots stays where the beats should
 * be, and the hour appears. Import-free apart from types. The last key of a track is the base style, the finished
 * still frame.
 */
export const MOTION: TileMotion = {
  storyMs: 3400,
  tracks: [
    { id: "checks", prop: "o", keys: [[0, 0], [0.04, 0], [0.2, 1, "ease"], [1, 1]] },
    { id: "line", prop: "dash", keys: [[0, 1], [0.16, 1], [0.42, 0, "ease"], [1, 0]] },
    { id: "gate", prop: "o", keys: [[0, 0], [0.34, 0], [0.44, 1], [1, 1]] },
    { id: "release", prop: "tx", keys: [[0, -190], [0.3, -190], [0.62, 0, "ease"], [1, 0]] },
    { id: "beats", prop: "o", keys: [[0, 0], [0.5, 0], [0.64, 1, "ease"], [1, 1]] },
    { id: "after", prop: "o", keys: [[0, 0], [0.64, 0], [0.74, 1], [1, 1]] },
    { id: "gap", prop: "o", keys: [[0, 0], [0.72, 0], [0.84, 1, "snap"], [1, 1]] },
    { id: "n", prop: "o", keys: [[0, 0], [0.86, 0], [0.94, 1], [1, 1]] },
  ],
};
