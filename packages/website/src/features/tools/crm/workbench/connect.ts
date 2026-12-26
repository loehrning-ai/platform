/** The time a wish takes until the app changes, and the scrolling it may need. */

/** New lines draw themselves; see workbench.css for the single steps. */
const NEW_LINES_MS = 620;
const KNOWN_LINES_MS = 440;
const SCROLL_LIMIT_MS = 700;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
  });

const belowHeader = () => (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 4;

/** The change of shape photographs the page, so it has to wait for the end of the scrolling. */
async function scrollToBench(bench: HTMLElement, signal: AbortSignal): Promise<void> {
  const ended = new Promise<void>((resolve) => {
    window.addEventListener("scrollend", () => resolve(), { once: true, signal });
  });
  bench.scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" });
  await Promise.race([ended, wait(SCROLL_LIMIT_MS, signal)]);
}

/** Scrolls down to the workbench when the app window would change out of sight. */
async function bringIntoView(bench: HTMLElement, signal: AbortSignal): Promise<void> {
  const app = bench.querySelector("[data-crm-window]");
  if (!app || app.getBoundingClientRect().bottom <= window.innerHeight) return;
  if (bench.getBoundingClientRect().top > belowHeader()) await scrollToBench(bench, signal);
}

/** On a phone the list of wishes stands far below the sentence and the app it changes. */
export async function scrollBackUp(bench: HTMLElement | null, part: "wish" | "window", signal: AbortSignal): Promise<void> {
  const target = bench?.querySelector(`[data-crm-${part}]`);
  if (!bench || !target) return;
  const { top, bottom } = target.getBoundingClientRect();
  const hidden = part === "wish" ? top : (top + bottom) / 2;
  if (hidden < belowHeader()) await scrollToBench(bench, signal);
}

/** Resolves when the app may change. */
export async function connect(bench: HTMLElement | null, hasNewLines: boolean, signal: AbortSignal): Promise<void> {
  const seen = bench ? bringIntoView(bench, signal) : Promise.resolve();
  if (reducedMotion()) return seen;
  await Promise.all([seen, wait(hasNewLines ? NEW_LINES_MS : KNOWN_LINES_MS, signal)]);
}
