/**
 * The Workshop 09 deck: 18 timed slides (3,600 s) and thirteen untimed appendix pages. Every visible word comes from
 * deck-copy.json, every number from data.mjs (the answer key), every answer line from a recording (recording.mjs).
 *
 * Counting rule of the words check (count-words.mjs): an element is visible from its data-step to just before its data-out.
 * Exempt classes: .qd (quote), .prompt-body (kit prompt), .fig (drawing labels and chrome; at most four words unless .fig-data),
 * .out (recorded lines), .expect (the answer key's line under a live prompt), .focus, .foot.
 */
import { build, esc } from "./motion.mjs";
import { foot } from "./parts.mjs";
import * as a from "./slides-a.mjs";
import * as b from "./slides-b.mjs";
import * as z from "./slides-c.mjs";

export { esc };
export const MAIN_TOTAL = 18;
export const APPENDIX_IDS = ["a-quellen", "a-zahlen", "a-claude", "a-schluessel", "a-fall2024", "a-dns", "a-recht", "a-step1", "a-step2", "a-step3", "a-step4", "a-step5", "a-takes"];
export const COVER_MAX_MS = z.COVER_SECONDS * 1000;
/** The parts of the hour: slides 1-5, 6-9, 10-15, 16-18 (the chapter names are deck-copy.json agenda blocks per slide). */
export const PARTS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4];

const press = (...ms) => ms;
/**
 * The slides in deck order: id, ms per press (press 0 first), minutes (the course shape: 2, 4, 3, 2, 2, 3, 3, 2, 3, 3, 5, 5, 4,
 * 6, 5, 2, 3, 3 = 60), body, live layout. The cut list frees slides 4, 8, 9 and 17.
 */
export const SLIDES = [
  { id: "cover", ms: [COVER_MAX_MS], minutes: 2, body: z.cover },
  { id: "case", ms: press(1000, 1100, 1000, 1000, 1200, 1000, 1400), minutes: 4, body: a.caseSlide },
  { id: "company", ms: press(1000, 1400, 1000, 1200, 1100, 1000), minutes: 3, body: a.company },
  { id: "request", ms: press(1000, 1000, 1000, 1100), minutes: 2, body: a.request },
  { id: "host", ms: press(1000, 1000, 1000, 1300, 1000), minutes: 2, body: a.host },
  { id: "plan", ms: press(1000, 1000, 1200, 1200, 1200, 1200, 1200), minutes: 3, body: a.plan },
  { id: "method", ms: press(1000, 1000, 1400, 1000, 1200, 1200, 1300), minutes: 3, body: a.method },
  { id: "paper", ms: press(1000, 1000, 1000, 1100, 900), minutes: 2, body: a.paper },
  { id: "facts", ms: press(1000, 1000, 1400, 1300, 1600), minutes: 3, body: a.facts },
  { id: "setup", ms: press(1000, 1000, 1400, 1400, 1000, 900), minutes: 3, body: b.setup, live: true },
  { id: "step1", ms: press(1000, 1000, 1000, 1000, 1200, 1400, 1000), minutes: 5, body: b.step1, live: true },
  { id: "step2", ms: press(1000, 1000, 1000, 1000, 1200, 1500, 1000), minutes: 5, body: b.step2, live: true },
  { id: "step3", ms: press(1000, 1000, 1000, 1000, 1400, 1200, 1000), minutes: 4, body: b.step3, live: true },
  { id: "step4", ms: press(1000, 1000, 1000, 1000, 1300, 1600, 1100, 1000), minutes: 6, body: b.step4, live: true },
  { id: "step5", ms: press(1000, 1000, 1000, 1000, 1200, 1200, 1600, 1000), minutes: 5, body: b.step5, live: true },
  { id: "limits", ms: press(1000, 1000, 1000, 1000), minutes: 2, body: z.limits },
  { id: "measured", ms: press(1000, 1000, 1100), minutes: 3, body: z.measured },
  { id: "takehome", ms: press(1000, 1100, 1200, 1100, 1000, 1000), minutes: 3, body: z.takehome },
  ...APPENDIX_IDS.map((id) => ({ id, ms: [600], minutes: 0, kind: "appendix", body: z.APPENDIX[id.slice(2)] })),
];

export const MAIN_SECONDS_SUM = SLIDES.filter((s) => !s.kind).reduce((sum, s) => sum + s.minutes * 60, 0);

/** The minutes of the main slides, in all and per part: {minutes}, {part1Min} .. {part4Min}. */
export function partMinutes() {
  const main = SLIDES.filter((s) => !s.kind);
  const per = [1, 2, 3, 4].map((p) => main.filter((_, i) => PARTS[i] === p).reduce((sum, s) => sum + s.minutes, 0));
  return { minutes: per.reduce((x, y) => x + y, 0), ...Object.fromEntries(per.map((m, i) => [`part${i + 1}Min`, m])) };
}

/** Every section of one edition. data-label is the label of the notes' first line ("NN · Label"). */
export function renderSlides(c, d, takes, measured) {
  return SLIDES.map((slide, index) => {
    const steps = slide.ms.length - 1;
    if (Math.max(...slide.ms) > (slide.id === "cover" ? COVER_MAX_MS : 1600)) throw new Error(`${slide.id}: a press longer than the motion law allows`);
    const kind = slide.kind ?? "main";
    const label = c.notes[index].split("\n")[0].replace(/^[^·]*·\s*/, "");
    const r = build((it, ctx) => slide.body(it, ctx, d, c, takes, measured));
    const mainIndex = kind === "main" ? index + 1 : null;
    const inner = r.raw !== undefined
      ? `${r.raw}\n${foot(c, mainIndex, MAIN_TOTAL)}`
      : `<header class="hd${r.head ? "" : " hd--empty"}">${r.head}</header>\n<div class="stage">\n${r.stage}\n</div>\n${foot(c, kind === "main" ? mainIndex : `A${index - MAIN_TOTAL + 1}`, MAIN_TOTAL)}`;
    const block = kind === "main" ? ` data-agenda="${esc(c.agenda[index])}" data-act="${PARTS[index]}"` : "";
    const cls = `${slide.id}${slide.live ? " slide--live" : ""}${kind === "appendix" ? " slide--app" : ""}`;
    return `<section class="slide ${cls}" id="${slide.id}" data-kind="${kind}" data-label="${esc(label)}"${block} data-seconds="${slide.minutes * 60}" data-step-total="${steps}" data-step-current="0" data-durations="${slide.ms.join(",")}">
${inner}
</section>`;
  });
}
