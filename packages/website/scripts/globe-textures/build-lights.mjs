/**
 * Draws the night lights of the homepage globe from two public-domain layers
 * of Natural Earth 10m: urban areas and populated places. Every city is as
 * bright as its population is large, so the picture is a map of towns and not
 * a satellite photo.
 *
 *   node scripts/globe-textures/build-lights.mjs <folder>
 *
 * <folder> holds ne_10m_urban_areas.geojson and
 * ne_10m_populated_places_simple.geojson from
 * https://github.com/nvkelso/natural-earth-vector (folder geojson).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WIDTH = 2048;
const HEIGHT = 1024;

const source = process.argv[2];
if (!source) throw new Error("Pass the folder with the two GeoJSON files.");
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../public/lab/globe/lights-2048.webp",
);

const layer = (name) =>
  JSON.parse(readFileSync(join(source, `${name}.geojson`), "utf8")).features;
const x = (longitude) => (((longitude + 180) / 360) * WIDTH).toFixed(2);
const y = (latitude) => (((90 - latitude) / 180) * HEIGHT).toFixed(2);

const urban = layer("ne_10m_urban_areas")
  .flatMap(({ geometry }) =>
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates,
  )
  .map(
    ([ring]) =>
      `M${ring.map(([lon, lat]) => `${x(lon)} ${y(lat)}`).join("L")}Z`,
  )
  .join("");

const places = layer("ne_10m_populated_places_simple")
  .map(({ geometry, properties }) => {
    const size = Math.sqrt(Math.max(properties.pop_max, 0) / 20_000_000);
    const [lon, lat] = geometry.coordinates;
    return `<circle cx="${x(lon)}" cy="${y(lat)}" r="${(0.45 + size * 1.7).toFixed(2)}" opacity="${Math.min(1, 0.22 + size * 1.5).toFixed(2)}"/>`;
  })
  .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><rect width="100%" height="100%"/><g fill="#fff"><path d="${urban}" opacity="0.5"/>${places}</g></svg>`;

await sharp(Buffer.from(svg), { unlimited: true })
  .blur(0.6)
  .grayscale()
  .webp({ quality: 80 })
  .toFile(out);
console.log(`Wrote ${out}`);
