/**
 * The Workshop 07 deck: 24 timed slides, a take-home close, and three appendix pages.
 * Every visible word comes from deck-copy.json, every number from data.mjs (d.vars), every answer line from a recording
 * (recording.mjs). The world slides carry an empty SVG that lib/w07-world.js draws from the plan in views.mjs.
 *
 * Counting rule of the words check: an element is visible from its data-step to just before its data-out. Exempt classes:
 * .qd (quote), .prompt-body (kit prompt), .fig (drawing labels and chrome), .out (recorded lines), .expect (the answer key's
 * line under a live prompt while no take is recorded), .focus, .foot.
 */
import { readFileSync } from "node:fs";
import { build, esc } from "./motion.mjs";
import { foot, head, rail, signature } from "./parts.mjs";
import * as a from "./slides-a.mjs";
import { cloudflare } from "./cloudflare.mjs";
import { closing } from "./closing.mjs";
import * as b from "./slides-b.mjs";
import * as c4 from "./slides-c.mjs";
import * as p2 from "./slides-past.mjs";

export { esc };
export const MAIN_TOTAL = 25;
export const APPENDIX_IDS = ["a1", "a2", "a3"];
/** The longest cover entry (one motion, then still). */
export const COVER_MAX_MS = a.COVER_SECONDS * 1000;
// Slide 3 replays the source chart and its recovery, not a text reveal.
const FRAGMENT_MAX_MS = { cover: COVER_MAX_MS, cloudflare: 2600 };

/** Class names engine.css styles on its own; a slide with such an id gets "slide--<id>" as its class instead. */
const ENGINE_NAMES = new Set(["now"]);
const COPY = JSON.parse(readFileSync(new URL("./deck-copy.json", import.meta.url), "utf8"));
export const ACTS = { de: COPY.de.acts, en: COPY.en.acts };

/**
 * The slides in deck order: id, ms per press (press 0 first), minutes, the act (1 to 4, the chapter rail's station), body, the
 * agenda block it belongs to (index into the registry agenda), live layout. A world slide's entry flight is its press 0.
 * past and now carry the presses of proto-past B and proto-now A; schedule, loop and yours the presses of proto-act4
 * schedule-A, loop-A and proto-yours A (their bodies are act 4's).
 * Minutes per act: 10, 19, 28, 18 (75 minutes, 4,500 s); the intro slide shows these sums (actMinutes), never typed.
 */
export const SLIDES = [
  { id: "cover", ms: [a.COVER_SECONDS * 1000], minutes: 1, act: 1, block: 0, body: a.cover },
  { id: "intro", ms: [1400, 850, 1000, 1000, 1000, 950, 1500], minutes: 1, act: 1, block: 0, body: a.intro },
  { id: "cloudflare", ms: [2360, 1420, 2310], minutes: 3, act: 1, block: 0, body: cloudflare },
  { id: "sivec", ms: [1400, 900, 900, 800, 800], minutes: 3, act: 1, block: 1, body: a.sivec },
  { id: "question", ms: [1400, 800, 1400, 700], minutes: 2, act: 1, block: 1, body: a.question },
  { id: "silos", ms: [1400, 800, 1600, 900], minutes: 3, act: 2, block: 2, body: a.silos },
  { id: "past", ms: [1400, 1300, 1600, 1200, 1200, 1400, 1600, 1500], minutes: 4, act: 2, block: 3, body: p2.past },
  { id: "now", ms: [1600, 1200, 1500, 1000, 1500, 900], minutes: 4, act: 2, block: 4, body: p2.now },
  { id: "sources", ms: [1400, 700, 1600, 900, 900], minutes: 3, act: 2, block: 5, body: a.sources },
  { id: "tools", ms: [1400, 1000, 1000, 1100, 900], minutes: 3, act: 2, block: 6, body: a.tools },
  { id: "plan", ms: [1400, 1000, 1000], minutes: 2, act: 2, block: 7, body: a.plan },
  { id: "setup", ms: [1400, 800, 1200, 800], minutes: 3, act: 3, block: 8, body: b.setup, live: true },
  { id: "step1", ms: [1400, 800, 900, 900, 900], minutes: 4, act: 3, block: 9, body: b.step1, live: true },
  { id: "step2", ms: [1400, 800, 900, 800, 800], minutes: 3, act: 3, block: 10, body: b.step2, live: true },
  { id: "step3", ms: [1400, 800, 1100, 700, 700], minutes: 4, act: 3, block: 11, body: b.step3, live: true },
  { id: "step4", ms: [1400, 800, 1200, 800, 900, 900], minutes: 5, act: 3, block: 12, body: b.step4, live: true },
  { id: "step5", ms: [600, 1400, 900, 1600, 900], minutes: 4, act: 3, block: 13, body: b.step5, live: true },
  { id: "notes", ms: [1400, 800, 900, 900, 900], minutes: 3, act: 3, block: 14, body: b.notes, live: true },
  { id: "limits", ms: [1400, 900, 900, 800], minutes: 2, act: 3, block: 15, body: b.limits },
  { id: "digest", ms: [1400, 900, 1400, 1200, 700], minutes: 4, act: 4, block: 16, body: c4.digest },
  { id: "health", ms: [1400, 900, 900, 900], minutes: 3, act: 4, block: 17, body: c4.health },
  { id: "schedule", ms: [1500, 1300, 1300, 1600, 1400], minutes: 3, act: 4, block: 18, body: c4.schedule },
  { id: "loop", ms: [1400, 1500, 1600, 1200], minutes: 3, act: 4, block: 19, body: c4.loop },
  { id: "yours", ms: [1400, 1500, 1500, 1500, 1500, 1500, 1600], minutes: 5, act: 4, block: 20, body: c4.yours },
  { id: "closing", ms: [1400], minutes: 0, act: 4, block: 20, body: closing },
  ...APPENDIX_IDS.map((id) => ({ id, ms: [600], minutes: 0, kind: "appendix" })),
];
const ACT_STARTS = [1, 2, 3, 4].map((act) => SLIDES.find((slide) => slide.act === act).id);

/** The minutes of the main slides, in all and per act: {minutes}, {act1Min} .. {act4Min} for the intro slide. */
export function actMinutes() {
  const main = SLIDES.filter((s) => !s.kind);
  const per = [1, 2, 3, 4].map((act) => main.filter((s) => s.act === act).reduce((sum, s) => sum + s.minutes, 0));
  return { minutes: per.reduce((a, b) => a + b, 0), ...Object.fromEntries(per.map((m, i) => [`act${i + 1}Min`, m])) };
}

/** Every section of one edition. data-label is the label of the notes' first line ("NN · Label"). */
export function renderSlides(c, d, takes, measured) {
  return SLIDES.map((slide, index) => {
    const steps = slide.ms.length - 1;
    if (Math.max(...slide.ms) > (FRAGMENT_MAX_MS[slide.id] ?? 1600)) throw new Error(`${slide.id}: a press longer than the motion law allows`);
    const kind = slide.kind ?? "main";
    const label = c.notes[index].split("\n")[0].replace(/^[^·]*·\s*/, "");
    let inner;
    if (kind === "appendix") inner = b.appendixPage(slide.id, d, c, MAIN_TOTAL);
    else {
      const r = build((it, ctx) => slide.body(it, ctx, d, c, takes, measured));
      inner = `<header class="hd${r.head ? "" : " hd--empty"}">${r.head}</header>\n<div class="stage">\n${r.stage}\n</div>\n${slide.id === "cover" ? "" : rail(slide.act, c.storyRail, ACT_STARTS, c.storyNav)}\n${foot(c, index + 1, MAIN_TOTAL)}`;
    }
    const block = kind === "main" ? ` data-agenda="${esc(c.agenda[slide.block])}" data-act="${slide.act}"` : "";
    // a slide's class is its id, except where the engine already styles that name (engine.css .now is the hands-on pill)
    const cls = `${ENGINE_NAMES.has(slide.id) ? `slide--${slide.id}` : slide.id}${slide.live ? " slide--live" : ""}${kind === "appendix" ? " slide--app" : ""}`;
    return `<section class="slide ${cls}" id="${slide.id}" data-kind="${kind}" data-label="${esc(label)}"${block} data-seconds="${slide.minutes * 60}" data-step-total="${steps}" data-step-current="0" data-durations="${slide.ms.join(",")}">
${signature()}
${inner}
</section>`;
  });
}
