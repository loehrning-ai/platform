#!/usr/bin/env node
/**
 * The collision audit of the Workshop 07 deck, in a real browser: every press of every slide (main and appendix, found in the
 * built deck, never from a list), settled (#id/k), in both editions and at 1920 x 1080 and 1280 x 720.
 *
 * Findings and severities (what each kind means is in layout-page.mjs and layout-geometry.mjs):
 *   blocker  two text or icon objects overlap (labels, chips, display numbers, glyphs, panels such as the Claude window, the
 *            sheet, the slip, cards, the headline, the page chip); text clipped by its container, the camera clip or the canvas
 *   major    a stroke painted over a label, chip, display number or icon (or running through one that has no knockout); a label
 *            crossing a block face edge; a display number under 24 px from another object or touching a stroke; a leader that
 *            crosses another label or a headline; a thin rule through an object
 *   minor    a knocked-out label with a line running under it for more than 8 px; a leader end more than 6 px from its label;
 *            anything but a full-bleed drawing within 48 px of the canvas edge
 *
 *   node workshops/ursachen-mit-ki-finden/deck-src/layout-check.mjs [--lang de|en|all] [--sizes 1920,1280] [--slides id,id]
 *        [--report out.json] [--crops dir] [--allow file] [--report-only] [--chrome <headless shell>] [--verbose]
 *
 * Exit 1 on any blocker or major that the allow-list (layout-allow.json: [{slide, press|"*", match, reason}]) does not cover,
 * unless --report-only. It runs from the repo root and borrows @playwright/test from packages/website. Not part of ci:static
 * (it needs a browser).
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { collectState } from "./layout-page.mjs";
import * as geometry from "./layout-geometry.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../../..");
const DECK = path.join(repo, "packages/website/public/workshops/ursachen-mit-ki-finden");
const PAGE_HELPERS = ["overlapExtent", "boxesHit", "insetBox", "unionBox", "intersectBox", "boxArea", "boxContains", "pointInBox", "boxGap", "pointBoxDistance", "overhang", "parseInset", "colorAlpha", "parseDashArray", "dashOn", "parseSubpaths", "runsOf", "classifyStroke"];

/** The source that puts the geometry helpers on window.__lg inside the page. */
export function helperSource() {
  const fns = PAGE_HELPERS.map((name) => {
    if (typeof geometry[name] !== "function") throw new Error(`layout-check: helper ${name} is missing from layout-geometry.mjs`);
    return geometry[name].toString();
  });
  return `(() => { ${fns.join("\n")}\nwindow.__lg = { ${PAGE_HELPERS.join(", ")} }; })();`;
}

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const arg = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
};

function parseArgs() {
  const lang = arg("--lang", "all");
  if (!["de", "en", "all"].includes(lang)) throw new Error(`--lang must be de, en or all, got ${lang}`);
  const sizes = arg("--sizes", "1920,1280").split(",").map((v) => Number.parseInt(v, 10));
  if (sizes.some((w) => !Number.isFinite(w) || w < 640)) throw new Error("--sizes takes widths like 1920,1280");
  return {
    langs: lang === "all" ? ["de", "en"] : [lang],
    sizes: sizes.map((w) => ({ w, h: Math.round((w * 9) / 16) })),
    slides: arg("--slides", "") ? arg("--slides").split(",").map((s) => s.trim()).filter(Boolean) : null,
    report: arg("--report", ""),
    crops: arg("--crops", ""),
    allow: arg("--allow", path.join(here, "layout-allow.json")),
    reportOnly: flag("--report-only"),
    verbose: flag("--verbose"),
    chrome: arg("--chrome", process.env.W07_CHROME)
  };
}

function loadAllow(file) {
  if (!existsSync(file)) return [];
  const list = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(list)) throw new Error(`${file}: expected a JSON array`);
  for (const e of list) {
    if (!e.slide || !e.reason || (!e.match && !e.kind)) throw new Error(`${file}: every entry needs slide, match (or kind) and reason: ${JSON.stringify(e)}`);
  }
  return list;
}

async function gotoState(page, id, k) {
  await page.evaluate((h) => { window.location.hash = h; }, `${id}/${k}`);
  await page
    .waitForFunction(([want, step]) => {
      const s = document.querySelector("deck-stage > section.slide[data-deck-active]");
      return !!s && s.id === want && (s.dataset.stepCurrent ?? "0") === String(step);
    }, [id, k], { timeout: 4000 })
    .catch(() => {});
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

/** Draws a red box around every finding on the live page, takes the screenshot, removes the boxes. */
async function shoot(page, file, list) {
  await page.evaluate((items) => {
    const slide = document.querySelector("deck-stage > section.slide[data-deck-active]");
    const cr = slide.getBoundingClientRect(), S = cr.width / 1920;
    const host = document.createElement("div");
    host.id = "__lg_overlay";
    host.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none";
    const color = { blocker: "#e00000", major: "#e00000", minor: "#e87800" };
    items.forEach((f, i) => {
      for (const side of [f.a, f.b]) {
        if (!side || !side.box) continue;
        for (const b of side.boxes || [side.box]) {
          const el = document.createElement("div");
          el.style.cssText = `position:absolute;left:${cr.left + b.x0 * S - 2}px;top:${cr.top + b.y0 * S - 2}px;width:${(b.x1 - b.x0) * S + 4}px;height:${(b.y1 - b.y0) * S + 4}px;border:2px solid ${color[f.severity]};box-sizing:border-box`;
          host.appendChild(el);
        }
      }
      const b = f.a.box;
      const tag = document.createElement("div");
      tag.textContent = `${f.severity[0].toUpperCase()}${i + 1}`;
      tag.style.cssText = `position:absolute;left:${cr.left + b.x0 * S - 2}px;top:${Math.max(0, cr.top + b.y0 * S - 18)}px;background:${color[f.severity]};color:#fff;font:700 12px/14px monospace;padding:0 3px`;
      host.appendChild(tag);
    });
    document.body.appendChild(host);
  }, list);
  await page.screenshot({ path: file });
  await page.evaluate(() => document.getElementById("__lg_overlay")?.remove());
}

function describeSide(o) {
  return o ? `${o.selector}${o.text ? ` "${o.text}"` : ""}` : "";
}

function line(f) {
  return `${f.lang} ${f.size}  ${f.slide}/${f.press}  ${f.severity} ${f.kind}: ${describeSide(f.a)}${f.b ? ` <> ${describeSide(f.b)}` : ""}  [${f.detail}]`;
}

function summaryMarkdown(slide, findings) {
  const rows = findings.filter((f) => f.slide === slide);
  const counts = { blocker: 0, major: 0, minor: 0 };
  for (const f of rows) counts[f.severity] += 1;
  const lines = [`# ${slide}`, "", `${counts.blocker} blocker, ${counts.major} major, ${counts.minor} minor finding records (all states, both sizes, both editions).`, ""];
  const byState = new Map();
  for (const f of rows) {
    const key = `${f.lang} ${f.size} press ${f.press}`;
    if (!byState.has(key)) byState.set(key, []);
    byState.get(key).push(f);
  }
  for (const [key, list] of byState) {
    const [lang, size, , press] = key.split(" ");
    lines.push(`## ${key}`, "", `![${key}](${slide}-${press}-${lang}-${size}.png)`, "");
    list.forEach((f, i) => lines.push(`- ${f.severity[0].toUpperCase()}${i + 1} ${f.kind}: ${describeSide(f.a)}${f.b ? ` and ${describeSide(f.b)}` : ""}. ${f.detail}`));
    lines.push("");
  }
  return lines.join("\n");
}

async function main() {
  const o = parseArgs();
  const allow = loadAllow(o.allow);
  const { chromium } = createRequire(path.join(repo, "packages/website/package.json"))("@playwright/test");
  const browser = await chromium.launch(o.chrome ? { executablePath: o.chrome } : {});
  const started = Date.now();
  const all = [];
  const allowed = [];
  const states = [];
  const slideMeta = new Map();
  const problems = [];
  if (o.crops) mkdirSync(o.crops, { recursive: true });
  const helper = helperSource();
  try {
    for (const lang of o.langs) {
      for (const size of o.sizes) {
        const file = path.join(DECK, lang === "de" ? "slides.html" : "en/slides.html");
        const context = await browser.newContext({ viewport: { width: size.w, height: size.h }, reducedMotion: "reduce" });
        const page = await context.newPage();
        await page.goto(`${pathToFileURL(file).href}#cover/0`);
        await page.waitForSelector("deck-stage > section.slide", { state: "attached" });
        await page.waitForTimeout(400);
        await page.addStyleTag({ content: "*{pointer-events:auto!important}" });
        await page.evaluate(helper);
        let slides = await page.evaluate(() => Array.from(document.querySelectorAll("deck-stage > section.slide")).map((s) => ({ id: s.id, n: Number(s.dataset.stepTotal) || 0 })));
        if (o.slides) slides = slides.filter((s) => o.slides.includes(s.id));
        if (!slides.length) problems.push(`${lang} ${size.w}: no slide matched (${o.slides ?? "all"})`);
        for (const s of slides) {
          slideMeta.set(s.id, Math.max(slideMeta.get(s.id) ?? 0, s.n));
          for (let k = 0; k <= s.n; k++) {
            await gotoState(page, s.id, k);
            const got = await page.evaluate(collectState, {});
            if (!got) { problems.push(`${lang} ${size.w} ${s.id}/${k}: no active slide`); continue; }
            if (got.slide !== s.id) { problems.push(`${lang} ${size.w} ${s.id}/${k}: the deck showed ${got.slide}`); continue; }
            states.push({ lang, size: size.w, slide: s.id, press: k, stats: got.stats });
            const rows = got.findings.map((f) => ({ slide: s.id, press: k, lang, size: size.w, ...f }));
            const kept = [];
            for (const f of rows) {
              const hit = geometry.allowedBy(f, allow);
              if (hit) allowed.push({ ...f, reason: hit.reason });
              else kept.push(f);
            }
            kept.sort((a, b) => geometry.severityRank(a.severity) - geometry.severityRank(b.severity));
            all.push(...kept);
            if (o.crops && kept.length) await shoot(page, path.join(o.crops, `${s.id}-${k}-${lang}-${size.w}.png`), kept);
            if (o.verbose) console.error(`${lang} ${size.w} ${s.id}/${k}: ${kept.length} finding(s)  ${JSON.stringify(got.stats)}`);
          }
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  const counts = geometry.countBySlide(all);
  const seconds = Math.round((Date.now() - started) / 1000);
  const total = { blocker: 0, major: 0, minor: 0 };
  for (const row of Object.values(counts)) for (const sev of Object.keys(total)) total[sev] += row[sev];
  if (o.report) {
    mkdirSync(path.dirname(path.resolve(o.report)), { recursive: true });
    const meta = { langs: o.langs, sizes: o.sizes.map((s) => `${s.w}x${s.h}`), slides: [...slideMeta].map(([id, presses]) => ({ id, presses })), states: states.length, seconds };
    writeFileSync(o.report, `${JSON.stringify({ meta, distinct: total, bySlide: counts, allowed: allowed.length, findings: all }, null, 1)}\n`);
  }
  if (o.crops) {
    const ids = [...new Set(all.map((f) => f.slide))];
    for (const id of ids) writeFileSync(path.join(o.crops, `${id}.md`), `${summaryMarkdown(id, all)}\n`);
    const idx = ["# Layout audit", "", `${states.length} states in ${seconds} s. Distinct findings: ${total.blocker} blocker, ${total.major} major, ${total.minor} minor.`, "", "| slide | blocker | major | minor | finding records |", "|---|---|---|---|---|"];
    for (const [id, row] of Object.entries(counts)) idx.push(`| [${id}](${id}.md) | ${row.blocker} | ${row.major} | ${row.minor} | ${row.states} |`);
    writeFileSync(path.join(o.crops, "index.md"), `${idx.join("\n")}\n`);
  }
  for (const p of problems) console.error(`layout-check: ${p}`);
  const bad = all.filter((f) => f.severity !== "minor");
  const seen = new Set();
  const shown = [];
  for (const f of all) {
    const key = geometry.findingKey(f);
    if (seen.has(key)) continue;
    seen.add(key);
    shown.push(f);
  }
  console.log(`layout-check: ${states.length} states (${o.langs.join(", ")}; ${o.sizes.map((s) => `${s.w}x${s.h}`).join(", ")}) in ${seconds} s; distinct findings: ${total.blocker} blocker, ${total.major} major, ${total.minor} minor; ${allowed.length} allowed`);
  for (const [id, row] of Object.entries(counts)) console.log(`  ${id.padEnd(12)} blocker ${String(row.blocker).padStart(3)}  major ${String(row.major).padStart(3)}  minor ${String(row.minor).padStart(3)}  (${row.states} records)`);
  const limit = o.verbose ? shown.length : 40;
  for (const f of shown.slice(0, limit)) console.log(`  ${line(f)}`);
  if (shown.length > limit) console.log(`  ... ${shown.length - limit} more (use --report to write them all)`);
  if (problems.length) process.exit(2);
  if (bad.length && !o.reportOnly) {
    console.error(`layout-check: FAILED: ${total.blocker} blocker and ${total.major} major finding(s) (add --report-only to list without failing)`);
    process.exit(1);
  }
  if (!bad.length) console.log(`layout-check: ok: no blocker or major finding${all.length ? ` (${total.minor} minor)` : ""}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error); process.exit(2); });
}
