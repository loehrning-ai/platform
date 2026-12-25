/**
 * The relocation table of the freeze guard: the only way a file of an earlier workshop may change its place.
 *
 * This module holds data only; freeze.mjs and relocated-text.mjs hold the rules. Every line is an old path and a new
 * path, a folder (no trailing slash) or a file, and the longest match wins. A move that is not listed here is a
 * violation, and so is a listed move that changes more than the path text these lines explain.
 *
 * A line is harmless once it is merged: it explains something only while the merge base still has a file at the old
 * path. After that the guard prints it as removable, or says that it must stay because the new place is known only from
 * this table.
 */

/**
 * Paths relative to packages/website/src, for example
 * "lib/workshops-offers.ts": "features/workshops/angebote-mit-ki-vergleichen/workshop.ts".
 */
export const SRC_MOVES = {};

/**
 * Paths relative to the repository root, for everything outside packages/website/src: the builder folders and their
 * tests, and recorded runs that leave src (old path "packages/website/src/...", new path "packages/website/content/...").
 * Nothing under packages/website/public can be listed: its paths are public addresses.
 */
export const REPO_MOVES = {};

/**
 * Single lines of earlier workshops whose path logic has to change by hand because they build a path at runtime, so no
 * line of the table explains the edit. An entry is { file, reason, before, after }. `before` and `after` are the exact
 * lines (indentation aside); any other edit to the file still fails. Allowed in a test (*.test.ts, *.test.tsx,
 * *.test.mjs), or in a builder script (.mjs, .py) when the entry says `builder: true`. `file` is the old or the new path
 * from the repository root. The guard prints every used entry on every run, and an entry counts only while a relocation
 * is under way.
 */
export const HAND_EDITED = [];
