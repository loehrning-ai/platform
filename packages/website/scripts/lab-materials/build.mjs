/**
 * Photographs the eight test papers in materials.html.
 *
 *   node scripts/lab-materials/build.mjs --fonts <folder with the .ttf files>
 *
 * Writes public/lab/papers/<paper>.png (what a visitor saves and hands to their AI)
 * and public/lab/papers/<paper>.webp (what the page shows). The typefaces are open
 * licence and only appear inside the pictures: Caveat, PT Sans, Lora and
 * Playfair Display, from https://github.com/google/fonts/tree/main/ofl.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const FACES = [
  ["Caveat", "Caveat[wght].ttf", "400 700", "normal"],
  ["PT Sans", "PT_Sans-Web-Regular.ttf", "400", "normal"],
  ["PT Sans", "PT_Sans-Web-Bold.ttf", "700", "normal"],
  ["Lora", "Lora[wght].ttf", "400 700", "normal"],
  ["Lora", "Lora-Italic[wght].ttf", "400 700", "italic"],
  ["Playfair Display", "PlayfairDisplay[wght].ttf", "400 900", "normal"],
];

const { values } = parseArgs({ options: { fonts: { type: "string" } } });
const missing = values.fonts
  ? FACES.filter(([, file]) => !existsSync(join(values.fonts, file)))
  : FACES;
if (missing.length > 0) {
  console.error(
    `Pass --fonts <folder> holding: ${missing.map(([, file]) => file).join(", ")}`,
  );
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "../../public/lab/papers");
mkdirSync(outDir, { recursive: true });

const faceCss = FACES.map(([family, file, weight, style]) => {
  const data = readFileSync(join(values.fonts, file)).toString("base64");
  return `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};src:url(data:font/ttf;base64,${data})}`;
}).join("\n");

const browser = await chromium.launch({
  executablePath: process.env.LAB_CHROMIUM || undefined,
});
const page = await browser.newPage({
  viewport: { width: 1300, height: 1200 },
  deviceScaleFactor: 2,
});
await page.setContent(readFileSync(join(here, "materials.html"), "utf8"));
await page.addStyleTag({ content: faceCss });
await page.evaluate(() => document.fonts.ready);

for (const paper of await page.locator("[data-paper]").all()) {
  const name = await paper.getAttribute("data-paper");
  const shot = await paper.screenshot();
  const png = await sharp(shot).png({ compressionLevel: 9 }).toBuffer();
  const webp = await sharp(shot).webp({ quality: 82 }).toBuffer();
  const { width, height } = await sharp(shot).metadata();
  writeFileSync(join(outDir, `${name}.png`), png);
  writeFileSync(join(outDir, `${name}.webp`), webp);
  console.log(name, `${width}x${height}`, `png ${png.length}`, `webp ${webp.length}`);
}
await browser.close();
