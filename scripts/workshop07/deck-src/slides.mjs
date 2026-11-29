/**
 * The Workshop 07 deck as HTML on the shared deck engine: 18 main slides (60 minutes) and the appendix a1 to a3. Every
 * visible word comes from deck-copy.json, every number from data.mjs (d.vars), every answer line from a recording
 * (recording.mjs). The world slides carry an empty SVG that lib/w07-world.js draws from the plan in views.mjs.
 *
 * Counting rule of the words check: an element is visible from its data-step to just before its data-out. Exempt classes:
 * .qd (quote), .prompt-body (kit prompt), .fig (drawing labels and chrome), .out (recorded lines), .focus, .foot.
 */
import { build, esc } from "./motion.mjs";
import { foot } from "./parts.mjs";
import * as a from "./slides-a.mjs";
import * as b from "./slides-b.mjs";

export { esc };
export const MAIN_TOTAL = 18;
export const APPENDIX_IDS = ["a1", "a2", "a3"];
/** The longest cover entry (one motion, then still). */
export const COVER_MAX_MS = a.COVER_SECONDS * 1000;

/**
 * The slides in deck order: id, ms per press (press 0 first), minutes, body, the agenda block it belongs to (index into the
 * registry agenda), live layout. A world slide's entry flight is its press 0 (1400 ms).
 */
export const SLIDES = [
  { id: "cover", ms: [a.COVER_SECONDS * 1000], minutes: 1, block: 0, body: a.cover },
  { id: "cloudflare", ms: [1400, 700, 700, 800, 900, 900], minutes: 4, block: 0, body: a.cloudflare },
  { id: "sivec", ms: [1400, 900, 900, 800, 800], minutes: 3, block: 1, body: a.sivec },
  { id: "question", ms: [1400, 800, 1400, 700], minutes: 2, block: 1, body: a.question },
  { id: "host", ms: [600, 800, 900, 700], minutes: 2, block: 2, body: a.host },
  { id: "plan", ms: [1400, 900, 700], minutes: 1, block: 2, body: a.plan },
  { id: "sources", ms: [1400, 700, 1600, 900, 900], minutes: 4, block: 3, body: a.sources },
  { id: "tools", ms: [1400, 1000, 1000, 1100, 900], minutes: 5, block: 4, body: a.tools },
  { id: "paper", ms: [600, 800, 900, 700], minutes: 2, block: 5, body: a.paper },
  { id: "setup", ms: [1400, 800, 1200, 800], minutes: 3, block: 6, body: b.setup, live: true },
  { id: "step1", ms: [1400, 800, 900, 900, 900], minutes: 4, block: 7, body: b.step1, live: true },
  { id: "step2", ms: [1400, 800, 900, 800, 800], minutes: 4, block: 8, body: b.step2, live: true },
  { id: "step3", ms: [1400, 800, 1100, 700, 700], minutes: 4, block: 9, body: b.step3, live: true },
  { id: "step4", ms: [1400, 800, 1200, 800, 900, 900], minutes: 5, block: 10, body: b.step4, live: true },
  { id: "step5", ms: [600, 1400, 900, 1600, 900], minutes: 6, block: 11, body: b.step5, live: true },
  { id: "limits", ms: [1400, 900, 900, 800, 900], minutes: 4, block: 12, body: b.limits },
  { id: "measured", ms: [1400, 900, 700, 800], minutes: 2, block: 13, body: b.measured },
  { id: "digest", ms: [1400, 900, 1400, 700, 700], minutes: 4, block: 14, body: b.digest },
  ...APPENDIX_IDS.map((id) => ({ id, ms: [600], minutes: 0, kind: "appendix" })),
];

/** Every section of one edition. data-label is the label of the notes' first line ("NN · Label"). */
export function renderSlides(c, d, takes, measured) {
  return SLIDES.map((slide, index) => {
    const steps = slide.ms.length - 1;
    if (Math.max(...slide.ms) > (slide.id === "cover" ? COVER_MAX_MS : 1600)) throw new Error(`${slide.id}: a press longer than the motion law allows`);
    const kind = slide.kind ?? "main";
    const label = c.notes[index].split("\n")[0].replace(/^[^·]*·\s*/, "");
    let inner;
    if (kind === "appendix") inner = b.appendixPage(slide.id, d, c, MAIN_TOTAL);
    else {
      const r = build((it, ctx) => slide.body(it, ctx, d, c, takes, measured));
      inner = `<header class="hd${r.head ? "" : " hd--empty"}">${r.head}</header>\n<div class="stage">\n${r.stage}\n</div>\n${foot(c, index + 1, MAIN_TOTAL)}`;
    }
    const block = kind === "main" ? ` data-agenda="${esc(c.agenda[slide.block])}"` : "";
    const cls = `${slide.id}${slide.live ? " slide--live" : ""}${kind === "appendix" ? " slide--app" : ""}`;
    return `<section class="slide ${cls}" id="${slide.id}" data-kind="${kind}" data-label="${esc(label)}"${block} data-seconds="${slide.minutes * 60}" data-step-total="${steps}" data-step-current="0" data-durations="${slide.ms.join(",")}">
${inner}
</section>`;
  });
}
