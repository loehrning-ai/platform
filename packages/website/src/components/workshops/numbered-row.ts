/**
 * One row of a numbered list (the list sets `counter-reset: line`). The
 * browser counts: the number stands in its own column, and the row's text
 * stays the kit's own.
 */
export const NUMBERED_ROW =
  "grid grid-cols-[2rem_minmax(0,1fr)] [counter-increment:line] before:font-bold before:tabular-nums before:content-[counter(line)_'.']";
