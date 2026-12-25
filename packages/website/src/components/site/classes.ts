/**
 * The site's shared class strings, used by every page outside the readers and
 * the demos (docs/experience-system.md, "The site's look"). Figtree is used in
 * 400 and 700 only: the root layout preloads those two, and with
 * `font-display: optional` a weight that arrives late never shows on a first
 * visit.
 */

export const SITE_CONTAINER =
  "mx-auto w-full max-w-[80rem] px-5 sm:px-8 lg:px-12";

export const SITE_H1 =
  "font-headline proportional-nums text-[clamp(2.5rem,1.55rem+4vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.018em] text-balance";

export const SITE_H2 =
  "font-headline proportional-nums text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] font-semibold leading-[1.08] tracking-[-0.012em] text-balance";

export const SITE_H3 =
  "font-headline proportional-nums text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.005em] sm:text-2xl";

export const SITE_LEAD = "text-lg leading-relaxed text-pretty sm:text-xl";

const BUTTON =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-md px-5 py-2.5 text-center text-[1.0625rem] font-bold leading-snug outline-none transition-[color,background-color] duration-150 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 motion-reduce:transition-none";

/** The main action. Inside a coloured band it takes the band's colours. */
export const SITE_BUTTON = `${BUTTON} bg-[var(--day-button,#b73a15)] text-[var(--day-button-ink,#ffffff)] hover:bg-[var(--day-button-hover,#97300f)] focus-visible:outline-[var(--day-ink,#121212)]`;

export const SITE_BUTTON_QUIET = `${BUTTON} border border-[var(--day-ink,#121212)] bg-transparent text-[var(--day-ink,#121212)] hover:bg-[var(--day-ink,#121212)]/8 focus-visible:outline-[var(--day-ink,#121212)]`;

export const SITE_LINK =
  "inline-flex min-h-11 items-center font-bold underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)]";

/** A picture of a real sheet lying on the page: blank until it has loaded. */
export const SITE_PAPER =
  "bg-white shadow-[0_1px_2px_rgb(18_18_18/0.14),0_10px_28px_-10px_rgb(18_18_18/0.38)]";

/** The clickable row of a list: rows are separated by lines, never boxed. */
export const SITE_ROW =
  "group block outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** The row's title. It takes the underline for the whole row. */
export const SITE_ROW_TITLE = `${SITE_H3} group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4`;
