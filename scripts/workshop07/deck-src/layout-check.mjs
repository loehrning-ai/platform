#!/usr/bin/env node
/**
 * The layout check of the Workshop 07 deck, in a real browser: every press of every main slide, settled (#id/k).
 *   1. no two visible world labels overlap (getBoundingClientRect over the label classes below)
 *   2. no visible world label leaves the 1920 x 1080 canvas or sits outside its slide's camera clip
 *   3. at 1280 x 720 the back chip of the page never touches a headline
 * Not checked yet: a label crossing a block edge (a hairline under a knocked-out label is allowed today).
 *
 *   node scripts/workshop07/deck-src/layout-check.mjs [--lang de|en|all] [--chrome <headless shell>]
 * exits 1 and lists every finding. It runs from the repo root and borrows @playwright/test from packages/website.
 */
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../../..");
const { chromium } = createRequire(path.join(repo, "packages/website/package.json"))("@playwright/test");
const DECK = path.join(repo, "packages/website/public/workshops/ursachen-mit-ki-finden");
const LABELS = [".w07-lb", ".w07-cty", ".w07-dlab", ".w07-val", ".w07-tool", ".w07-stop", ".w07-why", ".w07-count", ".w07-name", ".w07-tag", ".w07-chipg", ".w07-plate", ".w07-stratum", ".w07-big--wedge"];
/** Overlaps smaller than this many pixels on either axis are anti-aliasing, not a collision. */
const SLACK = 2;

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const langs = arg("--lang", "all") === "all" ? ["de", "en"] : [arg("--lang")];
const chrome = arg("--chrome", process.env.W07_CHROME);

/** Runs in the page: the visible labels of the active slide with their boxes on the 1920 canvas, and the slide's clip. */
function collect(selectors) {
  const slide = document.querySelector("deck-stage > section.slide[data-deck-active]");
  if (!slide) return null;
  const canvas = slide.getBoundingClientRect(), scale = canvas.width / 1920;
  const opacity = (el) => {
    let o = 1;
    for (let e = el; e && e !== slide; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden") return 0;
      o *= Number(cs.opacity);
    }
    return o;
  };
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x0: (r.left - canvas.left) / scale, y0: (r.top - canvas.top) / scale, x1: (r.right - canvas.left) / scale, y1: (r.bottom - canvas.top) / scale };
  };
  const seen = new Set(), items = [];
  for (const el of slide.querySelectorAll(selectors.join(","))) {
    if (seen.has(el) || [...seen].some((s) => s.contains(el))) continue;
    seen.add(el);
    if (opacity(el) < 0.35) continue;
    const b = box(el);
    if (b.x1 - b.x0 < 1 || b.y1 - b.y0 < 1) continue;
    items.push({ name: `${el.className.split(" ")[0]}#${el.closest("[data-zone]")?.getAttribute("data-zone") ?? el.id ?? "?"}`, text: el.textContent.trim().slice(0, 28), ...b, world: !!el.closest(".w07-labels") });
  }
  const labels = slide.querySelector(".w07-labels");
  const clip = labels ? /inset\(([\d.]+)px ([\d.]+)px ([\d.]+)px ([\d.]+)px\)/.exec(labels.style.clipPath || "") : null;
  return { id: slide.id, items, clip: clip ? { x0: Number(clip[4]), y0: Number(clip[1]), x1: 1920 - Number(clip[2]), y1: 1080 - Number(clip[3]) } : null };
}

/** Runs in the page at 1280 x 720: the back chip and the active slide's headline, in viewport pixels. */
function chip() {
  const slide = document.querySelector("deck-stage > section.slide[data-deck-active]");
  const back = document.querySelector(".deck-back") ?? document.querySelector("deck-stage")?.shadowRoot?.querySelector(".deck-back");
  const head = slide?.querySelector(".headline");
  const r = (el) => { const b = el.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; };
  if (!back) return { missing: true };
  return head && getComputedStyle(head).opacity !== "0" ? { back: r(back), head: r(head) } : null;
}

const hit = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > SLACK && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > SLACK;

const browser = await chromium.launch(chrome ? { executablePath: chrome } : {});
const findings = [];
try {
  for (const lang of langs) {
    const file = path.join(DECK, lang === "de" ? "slides.html" : "en/slides.html");
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.goto(`${pathToFileURL(file).href}#cover/0`);
    await page.waitForTimeout(500);
    const slides = await page.evaluate(() => Array.from(document.querySelectorAll("deck-stage > section.slide")).filter((s) => !/^a\d/.test(s.id)).map((s) => ({ id: s.id, n: Number(s.dataset.stepTotal) })));
    for (const s of slides) {
      for (let k = 0; k <= s.n; k++) {
        await page.evaluate((h) => { window.location.hash = h; }, `${s.id}/${k}`);
        await page.waitForTimeout(160);
        const got = await page.evaluate(collect, LABELS);
        if (!got) continue;
        const where = `${lang} ${s.id}/${k}`;
        for (let i = 0; i < got.items.length; i++) {
          const a = got.items[i];
          if (a.x0 < -SLACK || a.y0 < -SLACK || a.x1 > 1920 + SLACK || a.y1 > 1080 + SLACK) findings.push(`${where}: ${a.name} "${a.text}" leaves the canvas`);
          else if (a.world && got.clip && !hit(a, got.clip)) findings.push(`${where}: ${a.name} "${a.text}" sits outside the camera clip`);
          else if (a.world && got.clip && (a.x0 < got.clip.x0 - SLACK || a.x1 > got.clip.x1 + SLACK || a.y0 < got.clip.y0 - SLACK)) findings.push(`${where}: ${a.name} "${a.text}" is cut by the camera clip`);
          for (let j = i + 1; j < got.items.length; j++) if (hit(a, got.items[j])) findings.push(`${where}: ${a.name} "${a.text}" overlaps ${got.items[j].name} "${got.items[j].text}"`);
        }
      }
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    let compared = 0;
    for (const s of slides) {
      await page.evaluate((h) => { window.location.hash = h; }, `${s.id}/${s.n}`);
      await page.waitForTimeout(160);
      const c = await page.evaluate(chip);
      if (c?.missing) { findings.push(`${lang} ${s.id} at 1280 x 720: no back chip found, the chip check did not run`); break; }
      if (c) compared += 1;
      if (c && hit(c.back, c.head)) findings.push(`${lang} ${s.id} at 1280 x 720: the back chip touches the headline`);
    }
    if (!compared) findings.push(`${lang}: no headline was compared with the back chip`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (findings.length) {
  console.error(`layout-check: ${findings.length} finding(s)\n  ${findings.join("\n  ")}`);
  process.exit(1);
}
console.log(`layout-check: ok (${langs.join(", ")}): no label overlaps, no label off the canvas or its clip, the back chip clear of every headline at 1280 x 720`);
