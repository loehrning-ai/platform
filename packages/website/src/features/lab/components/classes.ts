/**
 * Shared class strings of the test lab and the homepage. Figtree is used in
 * 400 and 700 only: the root layout preloads those two, and with
 * `font-display: optional` a weight that arrives late never shows on a first
 * visit.
 */

export const LAB_CONTAINER =
  "mx-auto w-full max-w-[80rem] px-5 sm:px-8 lg:px-12";

export const LAB_H1 =
  "font-headline proportional-nums text-[clamp(2.5rem,1.55rem+4vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.018em] text-balance";

export const LAB_H2 =
  "font-headline proportional-nums text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] font-semibold leading-[1.08] tracking-[-0.012em] text-balance";

export const LAB_H3 =
  "font-headline proportional-nums text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.005em] sm:text-2xl";

export const LAB_LEAD = "text-lg leading-relaxed text-pretty sm:text-xl";

const BUTTON =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-md px-5 py-2.5 text-center text-[1.0625rem] font-bold leading-snug outline-none transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 motion-reduce:transition-none";

/** The main action. Inside a `data-day` scope it takes the day's colours. */
export const LAB_BUTTON = `${BUTTON} bg-[var(--day-button,#b73a15)] text-[var(--day-button-ink,#ffffff)] hover:bg-[var(--day-button-hover,#97300f)] focus-visible:outline-[var(--day-ink,#121212)]`;

export const LAB_BUTTON_QUIET = `${BUTTON} border border-[var(--day-ink,#121212)] bg-transparent text-[var(--day-ink,#121212)] hover:bg-[var(--day-ink,#121212)]/8 focus-visible:outline-[var(--day-ink,#121212)]`;

export const LAB_LINK =
  "inline-flex min-h-11 items-center font-bold underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)]";

/** A test paper lying on the page: blank until its picture is there. */
export const LAB_PAPER =
  "bg-white shadow-[0_1px_2px_rgb(18_18_18/0.14),0_10px_28px_-10px_rgb(18_18_18/0.38)]";
