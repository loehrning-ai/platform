#!/usr/bin/env node
/**
 * The freeze guard: a new workshop may add its own files and edit a few shared wiring files, but it must not change
 * anything that belongs to an earlier workshop. It protects content, wherever the files live.
 *
 *   node workshops/ursachen-mit-ki-finden/freeze.mjs   exits 1 and lists every violation; exits 2 when the
 *                                                      merge base is unknown or the relocation table is not usable
 *
 * This is workshop 07's guard, so workshop 07's own paths are not "earlier", also after it has been merged and shows
 * up in the merge base (OWN below). Everything of every other workshop stays frozen.
 *
 * It asks git for `git merge-base HEAD origin/main` and fails loudly when it cannot (a shallow clone without
 * origin/main would otherwise pass silently), and never pins hashes. The changes are the tracked files that differ from
 * the merge base, in the working tree as well as in commits, plus every untracked file that is not ignored.
 *
 * What an earlier workshop owns is read from the merge base itself, so the list can never go stale. Every rule knows
 * the old and the new layout, so it guards the same files before, during and after a restructure:
 *   - directory roots (any added, modified or deleted path under them is a violation):
 *       the builder folders (scripts/workshopNN/, scripts/courseNN/ and every folder of workshops/ but shared/) that
 *       exist at the merge base, the deck-engine folder, content/skills/<name>/, and for every slug that exists at the
 *       merge base packages/website/public/workshops/<slug>/, src/components/demos/<slug>/, src/lib/demo-cases/<slug>/,
 *       src/features/workshops/<slug>/ and packages/website/content/recordings/<slug>/
 *   - file sets (a modified or deleted file that exists at the merge base is a violation; a new file is fine):
 *       content/vorlagen/*, the registry modules src/lib/workshops-*.ts(x) and their tests, the stage scenes
 *       src/components/plakat/hero-*-scene.tsx with their css and tests, and the earlier workshops' tests in
 *       scripts/__tests__/ (workshopNN-* and courseNN-*)
 *   - every place the relocation table sends one of them to
 *
 * A frozen file may move only as relocations.mjs declares it, and may then differ from the merge base only in path text
 * that the table explains (relocated-text.mjs compares both sides line by line). JSON, CSV, images, archives, the public
 * folder, the kit folders and every file with a published copy stay byte identical even then. Everything else is a
 * violation: a move that is not declared, a deletion, an addition inside a frozen folder, one other character. A table
 * line counts only while the merge base still has a file at its old path; once the move is merged, frozen files are
 * frozen byte for byte.
 *
 * Shared wiring files (the registry, the palette list, the analytics registry, ASSET_MANIFEST.json, package.json and
 * scripts/ci.mjs) may change and are printed. That their edits are additive is not yet checked.
 */
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, readlinkSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pathText, relocationTable, tableOf, WEB } from "./relocated-text.mjs";
import { HAND_EDITED, REPO_MOVES, SRC_MOVES } from "./relocations.mjs";

const SLUG = "ursachen-mit-ki-finden";
const FEATURE = `${WEB}/src/features/workshops`;
const RECORDINGS = `${WEB}/content/recordings`;
const matches = (patterns, file) => patterns.some((pattern) => pattern.test(file));
const under = (file, folder) => file.startsWith(`${folder}/`);

/** What workshop 07 itself owns; exact roots and files, nothing wider. */
export const OWN = [
  /^(?:scripts|workshops)\/workshop07\//,
  /^workshops\/07(?:-[^/]+)?\//,
  new RegExp(`^workshops/${SLUG}/`),
  new RegExp(`^${WEB}/public/workshops/${SLUG}/`),
  new RegExp(`^${WEB}/src/components/demos/${SLUG}/`),
  new RegExp(`^${WEB}/src/lib/demo-cases/${SLUG}/`),
  new RegExp(`^${FEATURE}/${SLUG}/`),
  new RegExp(`^${RECORDINGS}/${SLUG}/`),
  new RegExp(`^${WEB}/content/skills/(?:ursachen-pruefen|root-cause-check)/`),
  new RegExp(`^${WEB}/src/lib/workshops-root-cause(?:-kit|-deck)?(?:\\.test)?\\.ts$`),
  new RegExp(`^${WEB}/src/components/plakat/hero-roots(?:-scene(?:\\.test)?\\.tsx|\\.css)$`),
  /^(?:scripts|workshops)\/__tests__\/workshop07-[^/]+$/,
];

/**
 * Workshops taken off the site on purpose (Tim, 2026-12-07: workshops 08 apps-mit-claude-ausliefern and 09
 * betrieb-kosten-stilllegung). Only the DELETION of a path they introduced is allowed; editing or adding is still a
 * violation. The list names their files exactly, so no other workshop can be removed through it.
 */
const RETIRED_SLUGS = ["apps-mit-claude-ausliefern", "betrieb-kosten-stilllegung"];
export const RETIRED = [
  /^(?:scripts|workshops)\/workshop0[89]\//,
  /^(?:scripts|workshops)\/__tests__\/workshop0[89]-[^/]+$/,
  ...RETIRED_SLUGS.flatMap((slug) => [
    new RegExp(`^workshops/${slug}/`),
    new RegExp(`^${WEB}/public/workshops/${slug}/`),
    new RegExp(`^${WEB}/src/components/demos/${slug}/`),
    new RegExp(`^${WEB}/src/lib/demo-cases/${slug}/`),
    new RegExp(`^${FEATURE}/${slug}/`),
    new RegExp(`^${RECORDINGS}/${slug}/`),
  ]),
  new RegExp(`^${WEB}/content/skills/(?:ausliefern-pruefen|ship-check|stilllegung-pruefen|decommission-check)/`),
  new RegExp(`^${WEB}/src/lib/workshops-(?:app-operations|decommission)(?:-kit|-deck|-deck-prompts)?(?:\\.test)?\\.ts$`),
  new RegExp(`^${WEB}/src/lib/workshops-business-reports(?:-kit\\.ts|\\.test\\.ts)$`),
  new RegExp(`^${WEB}/src/components/plakat/hero-(?:gate|dim)(?:-scene(?:\\.test)?\\.tsx|\\.css)$`),
];
const isRetiredDeletion = (status, file) => status === "D" && matches(RETIRED, file);

/** The builder folder of one workshop: numbered under scripts/, any folder under workshops/ that is not shared. */
const BUILDER = /^(?:scripts\/(?:workshop|course)\d{2}|workshops\/(?!shared\/|__tests__\/)[^/]+)(?=\/)/;
/** Every place where one workshop, known by its slug, has a folder of its own. */
const slugRoots = (slug) => [
  `${WEB}/public/workshops/${slug}`,
  `${WEB}/src/components/demos/${slug}`,
  `${WEB}/src/lib/demo-cases/${slug}`,
  `${FEATURE}/${slug}`,
  `${RECORDINGS}/${slug}`,
  `workshops/${slug}`,
];

/** The roots that the paths themselves give away, in the old and the new layout. */
function namedRoots(baseFiles) {
  const roots = new Set(["scripts/workshops/deck-engine"]);
  const slugs = new Set();
  for (const file of baseFiles) {
    const folder = BUILDER.exec(file) ?? /^workshops\/shared\/deck-engine(?=\/)/.exec(file) ?? new RegExp(`^${WEB}/content/skills/[^/]+(?=/)`).exec(file);
    if (folder) roots.add(folder[0]);
    const slug = new RegExp(`^${WEB}/public/workshops/([^/]+)/`).exec(file) ?? new RegExp(`^${FEATURE}/([^/]+)/(?:demo|case)/`).exec(file);
    if (slug) slugs.add(slug[1]);
  }
  for (const slug of slugs) for (const root of slugRoots(slug)) roots.add(root);
  return roots;
}

/**
 * The root directories that belong to earlier workshops, from the files that exist at the merge base: the named ones,
 * and every folder that the relocation table makes out of one of them.
 */
export function frozenRoots(baseFiles, table = defaultTable()) {
  const named = namedRoots(baseFiles);
  const roots = new Set([...named, ...[...named].map(table.relocate)]);
  for (const { from, to } of table.entries) {
    if (path.posix.extname(from) || matches(OWN, `${to}/`)) continue;
    if (BUILDER.test(`${from}/`) || [...named].some((root) => under(from, root))) roots.add(to);
  }
  return [...roots].sort();
}

const FILE_SETS = [
  { label: "content/vorlagen", test: (file) => file.startsWith(`${WEB}/content/vorlagen/`) },
  { label: "workshop registry module", test: (file) => new RegExp(`^${WEB}/src/(?:lib|features/workshops/catalog)/workshops-[^/]+\\.(?:ts|tsx)$`).test(file) },
  { label: "stage scene", test: (file) => new RegExp(`^${WEB}/src/components/plakat/hero-[^/]+(?:-scene(?:\\.test)?\\.tsx|\\.css)$`).test(file) },
  { label: "earlier workshop test", test: (file) => /^(?:scripts|workshops)\/__tests__\/(?:workshop|course)\d{2}-/.test(file) },
];

/** Shared wiring that a new workshop must touch; printed, never a violation. */
export const SHARED_WIRING = [
  "ASSET_MANIFEST.json",
  "package.json",
  "scripts/ci.mjs",
  `${WEB}/src/lib/workshops.ts`,
  `${FEATURE}/catalog/workshops.ts`,
  `${WEB}/src/lib/analytics/registry.ts`,
  `${WEB}/src/lib/plakat/palettes.ts`,
  `${WEB}/src/lib/plakat/motifs.ts`,
  `${WEB}/src/lib/demos.ts`,
  `${FEATURE}/catalog/demos.ts`,
  `${WEB}/src/lib/glas.ts`,
  `${FEATURE}/demos/lib/glas.ts`,
  `${WEB}/src/lib/i18n/content-parity.ts`,
];

/** Who owns a path. A file that the table moved keeps its owner, unless it lands on a place that belongs to another. */
function ownership(baseFiles, table) {
  const base = new Set(baseFiles);
  const named = [...namedRoots(baseFiles)];
  const roots = frozenRoots(baseFiles, table);
  const isForeign = (file) => !matches(OWN, file) && (named.some((root) => under(file, root)) || (base.has(file) && FILE_SETS.some(({ test }) => test(file))));
  const inherits = (file, test) => !isForeign(file) && table.origins(file).some(test);
  return {
    isOwn: (file) => matches(OWN, file) || inherits(file, (from) => matches(OWN, from)),
    isShared: (file) => SHARED_WIRING.includes(file) || inherits(file, (from) => SHARED_WIRING.includes(from)),
    rootOf: (file) => roots.find((root) => under(file, root)),
    /** What a path of the merge base belongs to: a root, or a set of files that are frozen one by one. */
    labelOf(file) {
      const root = roots.find((candidate) => under(file, candidate));
      if (root || !base.has(file)) return root;
      return FILE_SETS.find(({ test }) => test(file) || table.origins(file).some(test))?.label;
    },
  };
}

/** Only code and Markdown can name a path that has to follow a move. Everything else is frozen byte for byte. */
const REWRITABLE = /\.(?:ts|tsx|mjs|cjs|js|css|py|md)$/;
/** Byte identical whatever the ending: published files, the texts people download, the kit folders the zips are built from. */
const EXACT = [new RegExp(`^${WEB}/(?:public|content/(?:skills|vorlagen))/`), /^(?:scripts|workshops)\/(?:.+\/)?kit(?:-de|-src)?\//];
const isExactPlace = (file) => !REWRITABLE.test(file) || matches(EXACT, file);

/** The allowlist must stay small and exact: one line of one test or named builder script per entry, with its reason. */
function checkHandEdited(entries) {
  const problems = [];
  for (const { file, reason, builder, before, after } of entries) {
    const isTest = /\.test\.(?:ts|tsx|mjs)$/.test(file ?? "");
    const isBuilder = builder === true && /^(?:scripts|workshops)\/.+\/[^/]+\.(?:mjs|py)$/.test(file ?? "");
    if (!isTest && !isBuilder) problems.push(`${file}: only a test (*.test.ts, *.test.tsx, *.test.mjs), or a builder script (.mjs, .py) with builder: true, can be edited by hand`);
    else if (/[*\\]/.test(file) || isExactPlace(file)) problems.push(`${file}: name one file; published files and kit folders cannot be listed`);
    if (![before, after].every((line) => typeof line === "string" && line.trim() !== "")) problems.push(`${file}: give the exact old and new line as before and after`);
    if (typeof reason !== "string" || reason.trim().length < 10) problems.push(`${file}: say in the reason why the table cannot explain the edit`);
  }
  if (problems.length) throw new Error(`freeze guard: the HAND_EDITED list is not usable:\n  ${problems.join("\n  ")}`);
}

let builtTable;
/** Built on first use, so that a mistake in the table reaches the caller as a message and not as an import error. */
function defaultTable() {
  builtTable ??= relocationTable({ src: SRC_MOVES, repo: REPO_MOVES });
  return builtTable;
}

/**
 * changes: [{status: "A"|"M"|"D", path, oldMode?, newMode?}]; baseFiles: every path at the merge base; read: {base, head},
 * two functions that return the bytes of a path at the merge base and in the working tree. Without `read` no content can
 * be compared, so every changed frozen file is a violation. published: the merge-base paths that have a byte-identical
 * copy under packages/website/public, so that not even a path in them may change (the public copy could not follow).
 * Returns {violations: [{path, status, root, from?, reason?, lines?}], shared: [path], relocated, handEdits, notes}.
 */
export function classify({ changes: rawChanges, baseFiles, read, published = new Set(), table = defaultTable(), handEdited = HAND_EDITED }) {
  checkHandEdited(handEdited);
  // A path removed from the index but still on disk arrives as deleted and as untracked: it was modified.
  const changes = new Map();
  for (const change of rawChanges) {
    const known = changes.get(change.path);
    changes.set(change.path, known && known.status !== change.status ? { ...known, status: "M", newMode: change.newMode ?? known.newMode } : change);
  }
  const base = new Set(baseFiles);
  const head = new Set(baseFiles);
  for (const { status, path: file } of changes.values()) {
    if (status === "D") head.delete(file);
    else head.add(file);
  }
  const { isOwn, isShared, rootOf, labelOf } = ownership(baseFiles, table);
  /** Who owns what once this change is merged and its table lines are spent. */
  const later = ownership([...head], tableOf([]));
  const text = pathText({ table, baseFiles, headFiles: [...head] });
  const isGone = (file) => base.has(file) && !head.has(file);
  /** The declared new place of a merge-base file, or undefined when no live table line moves it. */
  const newPlace = (file) => (text.active.has(table.entryFor(file)) ? table.relocate(file) : undefined);

  const violations = [];
  const shared = [];
  const handEdits = [];
  const usedEntries = new Set();
  let relocated = 0;

  /** The frozen content of `from` against what is now at `to`; reports at most one violation. */
  function compare(from, to, root) {
    const violate = (reason, lines) => violations.push({ path: to, status: "M", root, ...(from === to ? {} : { from }), reason, ...(lines ? { lines } : {}) });
    const [oldMode, newMode] = [changes.get(from)?.oldMode, changes.get(to)?.newMode];
    if (oldMode && newMode && oldMode !== newMode) return violate(`the file mode changed from ${oldMode} to ${newMode}`);
    const [before, after] = [read?.base(from), read?.head(to)].map((content) => (typeof content === "string" ? Buffer.from(content) : content));
    if (!before || !after) return violate("its content cannot be compared");
    if (published.has(from) || isExactPlace(from) || isExactPlace(to) || before.includes(0) || after.includes(0)) {
      return before.equals(after) ? undefined : violate(`must stay byte identical${published.has(from) ? ", the site publishes a copy of it" : ""}`);
    }
    // Equal bytes are compared too: from its new place, the same import can reach another file.
    // latin1 keeps every byte apart, also in a file that is not valid UTF-8; path text is ASCII.
    const lines = text.differences(before.toString("latin1"), after.toString("latin1"), from, to).map((line) => Object.fromEntries(
      Object.entries(line).map(([key, value]) => [key, typeof value === "string" ? Buffer.from(value, "latin1").toString("utf8") : value]),
    ));
    if (lines.length === 0) return undefined;
    // The allowlist exists for the length of a move. Without a live table line it is spent, like the table itself.
    const entries = text.active.size > 0 ? handEdited.filter(({ file }) => file === from || file === to) : [];
    const entryOf = (line) => entries.find((entry) => entry.before.trim() === line.before?.trim() && entry.after.trim() === line.after?.trim());
    if (!lines.every(entryOf)) return violate(text.active.size > 0 ? "more changed than the path text that the table explains" : "its content changed", lines);
    for (const line of lines) usedEntries.add(entryOf(line));
    handEdits.push({ path: to, reason: entryOf(lines[0]).reason, lines });
    return undefined;
  }

  for (const { status, path: file } of changes.values()) {
    if (isOwn(file) || isRetiredDeletion(status, file)) continue;
    if (isShared(file)) {
      // Wiring that moved is printed once, at its new place.
      if (!(status === "D" && head.has(newPlace(file)))) shared.push(file);
      continue;
    }
    if (status === "A") {
      const root = rootOf(file);
      if (!root) continue;
      const from = table.origins(file).find((origin) => isGone(origin) && newPlace(origin) === file);
      if (!from) violations.push({ path: file, status, root });
      // A frozen file is compared where its old path is handled below; any other file may move in, but only unchanged.
      else if (isOwn(from) || !labelOf(from)) compare(from, file, root);
      continue;
    }
    const root = labelOf(file);
    if (!root) continue;
    if (status === "M") {
      compare(file, file, root);
      continue;
    }
    const to = newPlace(file);
    const violate = (reason) => violations.push({ path: file, status, root, reason });
    if (status !== "D") violate("the kind of file changed");
    else if (!to || !head.has(to)) {
      const name = path.posix.basename(file);
      const alike = [...changes.values()].filter((change) => change.status === "A" && path.posix.basename(change.path) === name).map((change) => change.path);
      const place = to ? `the table sends it to ${to}, where no file is` : "deleted, or moved without a line in relocations.mjs";
      violate(alike.length ? `${place}; a file of the same name was added at ${alike.slice(0, 3).join(", ")}` : place);
    } else if (base.has(to)) violate(`its declared new place ${to} already had a file at the merge base`);
    else if (isOwn(to)) violate(`its declared new place ${to} belongs to workshop 07, where nothing protects it`);
    else if (!later.labelOf(to)) violate(`its declared new place ${to} is one that no rule of this guard protects after the merge`);
    else if (table.origins(to).filter((origin) => isGone(origin) && newPlace(origin) === to).length > 1) violate(`the table sends more than one file to ${to}`);
    else {
      relocated += 1;
      compare(file, to, root);
    }
  }
  return { violations, shared, relocated, handEdits, notes: tableNotes({ table, text, baseFiles, head, handEdited, usedEntries }) };
}

/** What the lead can tidy up. Never a violation: a line or an entry that has done its work must not break the guard. */
function tableNotes({ table, text, baseFiles, head, handEdited, usedEntries }) {
  const covers = (folder, files) => files.some((file) => file === folder || under(file, folder));
  const headFiles = [...head];
  const spent = table.entries.filter((entry) => !text.active.has(entry));
  // A spent line is still needed when a frozen or an own file is recognised at its new place through this line only.
  const [full, lean] = [table, tableOf(table.entries.filter((entry) => text.active.has(entry)))].map((candidate) => ownership(baseFiles, candidate));
  const unknown = spent.length === 0 ? [] : baseFiles.filter((file) => (full.isOwn(file) ? !lean.isOwn(file) : full.labelOf(file) && !lean.labelOf(file)));
  const needed = spent.filter(({ to }) => covers(to, unknown));
  return {
    pendingMoves: [...text.active].filter(({ from }) => covers(from, headFiles)).map(({ from }) => from),
    removableMoves: spent.filter((entry) => !needed.includes(entry)).map(({ from }) => from),
    neededMoves: needed.map(({ from }) => from),
    removableHandEdits: handEdited.filter((entry) => !usedEntries.has(entry)).map(({ file }) => file),
  };
}

function git(args, cwd, options = {}) {
  return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"], ...options });
}

/** The merge base with origin/main; throws (never returns a fallback) when git cannot say. */
export function mergeBase(cwd = process.cwd()) {
  try {
    const base = git(["merge-base", "HEAD", "origin/main"], cwd).trim();
    if (!/^[0-9a-f]{40}$/.test(base)) throw new Error(`unexpected output: ${base}`);
    return base;
  } catch (error) {
    throw new Error(`freeze guard: cannot compute git merge-base HEAD origin/main (${String(error.message).split("\n")[0]}). Fetch origin/main; the guard never passes without it.`);
  }
}

/** NUL separated (-z) everywhere: without it git quotes a path with an umlaut, and a quoted path matches no root. */
const records = (output) => output.split("\0").filter(Boolean);
const modeOnDisk = (file) => {
  const stat = lstatSync(file);
  return stat.isSymbolicLink() ? "120000" : stat.mode & 0o100 ? "100755" : "100644";
};

export function gitChanges(base, cwd = process.cwd()) {
  const changes = [];
  const raw = records(git(["diff", "--raw", "-z", "--no-abbrev", "--no-renames", base], cwd));
  for (let index = 0; index + 1 < raw.length; index += 2) {
    const [oldMode, newMode, , , status] = raw[index].slice(1).split(" ");
    changes.push({ status: status[0], path: raw[index + 1], oldMode, newMode });
  }
  for (const file of records(git(["ls-files", "-z", "--others", "--exclude-standard"], cwd))) changes.push({ status: "A", path: file, newMode: modeOnDisk(path.join(cwd, file)) });
  return changes;
}

export function baseFilesAt(base, cwd = process.cwd()) {
  return records(git(["ls-tree", "-r", "-z", "--name-only", base], cwd));
}

/** The merge-base files outside packages/website/public whose bytes are also published there, by their git object. */
export function publishedCopies(base, cwd = process.cwd()) {
  const files = records(git(["ls-tree", "-r", "-z", base], cwd)).map((record) => {
    const [meta, file] = record.split("\t");
    return { file, object: meta.split(" ")[2], isPublic: file.startsWith(`${WEB}/public/`) };
  });
  const objects = new Set(files.filter(({ isPublic }) => isPublic).map(({ object }) => object));
  return new Set(files.filter(({ object, isPublic }) => !isPublic && objects.has(object)).map(({ file }) => file));
}

/** The merge-base bytes of many files in one git call; hundreds of moved files would each cost a process otherwise. */
function baseContents(base, files, cwd) {
  const wanted = files.filter((file) => !file.includes("\n"));
  const output = git(["cat-file", "--batch"], cwd, { encoding: null, input: Buffer.from(wanted.map((file) => `${base}:${file}\n`).join("")), maxBuffer: 1024 * 1024 * 1024, stdio: ["pipe", "pipe", "pipe"] });
  const contents = new Map();
  let at = 0;
  for (const file of wanted) {
    const end = output.indexOf(10, at);
    const [, type, size] = output.toString("utf8", at, end).split(" ");
    at = end + 1;
    if (type !== "blob") continue;
    contents.set(file, output.subarray(at, at + Number(size)));
    at += Number(size) + 1;
  }
  return contents;
}

export function runFreezeGuard(cwd = process.cwd(), { table = defaultTable(), handEdited = HAND_EDITED } = {}) {
  const base = mergeBase(cwd);
  const root = git(["rev-parse", "--show-toplevel"], cwd).trim();
  const changes = gitChanges(base, root);
  const baseFiles = baseFilesAt(base, root);
  const { isOwn, labelOf, rootOf } = ownership(baseFiles, table);
  const toCompare = changes.filter(({ status, path: file }) => status !== "A" && !isOwn(file) && (labelOf(file) || rootOf(table.relocate(file)))).map((change) => change.path);
  const contents = baseContents(base, toCompare, root);
  const read = {
    base: (file) => contents.get(file),
    head(file) {
      const absolute = path.join(root, file);
      try {
        return Buffer.from(readlinkSync(absolute));
      } catch (error) {
        // EINVAL: the path exists and is no symbolic link.
        if (error.code !== "EINVAL") throw error;
        return readFileSync(absolute);
      }
    },
  };
  return { base, ...classify({ changes, baseFiles, read, published: publishedCopies(base, root), table, handEdited }) };
}

/** The report as lines: what a reviewer must see on every run, then the verdict. */
export function report({ base, violations, shared, relocated, handEdits, notes }) {
  const out = [`freeze guard: merge base ${base.slice(0, 10)}; shared wiring touched: ${shared.length ? shared.join(", ") : "none"}`];
  const say = (line) => out.push(line);
  const some = (names) => `${names.slice(0, 5).join(", ")}${names.length > 5 ? ", ..." : ""}`;
  const quote = (lines, limit) => {
    for (const { line, before, after, expected } of lines.slice(0, limit)) {
      if (before !== undefined) say(`       line ${line}  - ${before.trim().slice(0, 300)}`);
      if (after !== undefined) say(`       line ${line}  + ${after.trim().slice(0, 300)}`);
      if (expected !== undefined) say(`       the table gives: ${expected.trim().slice(0, 300)}`);
      if (before !== undefined && before === after) say("       (same words, but the import now reaches another file or none)");
    }
    if (lines.length > limit) say(`       ... and ${lines.length - limit} more changed line(s)`);
  };
  if (relocated) say(`freeze guard: ${relocated} file(s) of earlier workshops moved as relocations.mjs declares.`);
  if (notes.pendingMoves.length) say(`freeze guard: ${notes.pendingMoves.length} declared move(s) have files at the old path still.`);
  if (handEdits.length) say(`freeze guard: ${handEdits.length} file(s) edited by hand under HAND_EDITED; review these lines:`);
  for (const { path: file, reason, lines } of handEdits) {
    say(`  hand edit  ${file}  (${reason})`);
    quote(lines, 40);
  }
  if (notes.removableHandEdits.length) say(`freeze guard: HAND_EDITED entries whose file has no hand edit against the merge base; remove them once the move is in: ${notes.removableHandEdits.join(", ")}`);
  if (notes.removableMoves.length) say(`freeze guard: ${notes.removableMoves.length} line(s) of relocations.mjs move nothing any more and can be removed: ${some(notes.removableMoves)}`);
  if (notes.neededMoves.length) say(`freeze guard: ${notes.neededMoves.length} merged line(s) of relocations.mjs must stay, only they say who owns the new place: ${some(notes.neededMoves)}`);
  if (violations.length === 0) {
    say(`freeze guard: no content of an earlier workshop was changed${handEdits.length ? ", apart from the hand edits above" : ""}.`);
    return out;
  }
  say(`freeze guard: ${violations.length} path(s) of earlier workshops were touched:`);
  for (const { status, path: file, root, from, reason, lines } of violations) {
    say(`  ${status}  ${file}  (belongs to ${root}${from ? `, was ${from}` : ""})${reason ? `: ${reason}` : ""}`);
    if (lines) quote(lines, 5);
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let outcome;
  try {
    outcome = runFreezeGuard(path.dirname(fileURLToPath(import.meta.url)));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  const failed = outcome.violations.length > 0;
  console[failed ? "error" : "log"](report(outcome).join("\n"));
  process.exitCode = failed ? 1 : 0;
}
