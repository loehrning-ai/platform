import { createView } from "./camera";
import { NAME_PLACE, PIECE_SIZE, PLACE } from "./layout";
import type { ByShape, Camera, PieceId, Vec3 } from "./types";

/** Height divided by width of the picture for which the cameras are set up. */
export const RATIO: ByShape<number> = { wide: 0.54, tall: 0.95 };

const RAD = Math.PI / 180;

/** The longest names decide, so both languages use the same camera. */
const NAME_LENGTH: Partial<Record<PieceId, number>> = { shops: 6.2, mail: 4.5, claude: 3.9, slack: 3.2, erp: 8.4, notion: 3.8, bigquery: 5, crm: 6, auswertung: 8.6 };

/** Corners of the pieces and the ends of their names. */
function outline(ids: readonly PieceId[], turned: boolean): Vec3[] {
  return ids.flatMap((id) => {
    const [x, y] = PLACE[id];
    const [across, deep, h] = PIECE_SIZE[id];
    // The boards for ads turn with the picture.
    const [w, d] = turned && id === "ads" ? [deep, across] : [across, deep];
    const points: Vec3[] = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const z of [0, h]) points.push([x + sx * w, y + sy * d, z]);
    const name = NAME_PLACE[id];
    const length = NAME_LENGTH[id] ?? 0;
    if (!name) return points;
    if (turned) {
      const [nx, ny] = [x + name.tall[0], y + name.tall[1]];
      const end = name.tallAlign === "right" ? ny + length : ny - length;
      points.push([nx + name.size / 2, ny, 0], [nx + name.size / 2, end, 0], [nx - name.size / 2, end, 0]);
    } else {
      const [nx, ny] = [x + name.wide[0], y + name.wide[1]];
      const from = name.align === "center" ? -length / 2 : name.align === "right" ? -length : 0;
      points.push([nx + from, ny + name.size / 2, 0], [nx + from + length, ny + name.size / 2, 0]);
    }
    return points;
  });
}

/** Finds the place from which all of these points fill the picture. */
function fit(points: readonly Vec3[], yaw: number, pitch: number, ratio: number, margin: number): Camera {
  let camera: Camera = { x: 0, y: 0, span: 40, yaw, pitch };
  const cos = Math.cos(yaw * RAD);
  const sin = Math.sin(yaw * RAD);
  const flat = Math.sin(pitch * RAD);
  // Things in front look larger, so the middle moves a little with each round.
  for (let round = 0; round < 14; round++) {
    const view = createView(camera, 1, ratio, ratio);
    const places = points.map(([x, y, z]) => view.project(x, y, z));
    const left = Math.min(...places.map(([x]) => x));
    const right = Math.max(...places.map(([x]) => x));
    const top = Math.min(...places.map(([, y]) => y));
    const bottom = Math.max(...places.map(([, y]) => y));
    const aside = ((left + right) / 2 - 0.5) * camera.span;
    const ahead = (((top + bottom) / 2 - ratio / 2) * camera.span) / flat;
    camera = {
      ...camera,
      x: camera.x + aside * cos + ahead * sin,
      y: camera.y - aside * sin + ahead * cos,
      span: camera.span * Math.max(right - left, (bottom - top) / ratio) * (1 + margin),
    };
  }
  return camera;
}

/** A view of these pieces with their names, for both shapes of the picture. */
export function boardView(ids: readonly PieceId[], margin = 0.09): ByShape<Camera> {
  return {
    wide: fit(outline(ids, false), 21, 40, RATIO.wide, margin),
    tall: fit(outline(ids, true), 58, 46, RATIO.tall, margin),
  };
}
