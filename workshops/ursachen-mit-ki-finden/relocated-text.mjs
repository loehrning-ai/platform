/**
 * The two pure parts of the freeze guard's relocation rule: the table (which old path goes where) and the comparison of
 * a frozen file with its merge-base version when only path text may differ.
 *
 * No regex masks a whole line. Two lines are the same when everything between their path tokens is the same character
 * for character, and every token that differs names the same target: the old token is resolved from the old place of the
 * file in the merge base, the new token from its new place in the working tree, and the table has to connect the two.
 */
import path from "node:path";

const { basename, dirname, extname, join, normalize, relative } = path.posix;

export const WEB = "packages/website";
const SRC = `${WEB}/src`;
const within = (file, folder) => file === folder || file.startsWith(`${folder}/`);

/** Every folder of a file list, so that "does this folder exist" needs no scan. "" is the repository root. */
function tree(files) {
  const names = new Set(files);
  const folders = new Set([""]);
  for (const file of names) {
    for (let folder = dirname(file); folder !== "." && !folders.has(folder); folder = dirname(folder)) folders.add(folder);
  }
  return { has: (file) => names.has(file), hasFolder: (folder) => folders.has(folder) };
}

/**
 * The table from its two sections: `src` holds paths relative to packages/website/src, `repo` paths relative to the
 * repository root. Throws on a line that cannot be meant: the guard must not run on a table it misreads.
 */
export function relocationTable({ src = {}, repo = {} } = {}) {
  const problems = [];
  const seen = new Map();
  const isPath = (value) => typeof value === "string" && value !== "" && !/[\\*\s]|\/\/|^\/|\/$|(?:^|\/)\.{1,2}(?:\/|$)/.test(value);
  for (const [section, prefix, moves] of [["SRC_MOVES", `${SRC}/`, src], ["REPO_MOVES", "", repo]]) {
    for (const [from, to] of Object.entries(moves)) {
      const line = `${section} "${from}": "${to}"`;
      if (!isPath(from) || !isPath(to)) problems.push(`${line}: both sides must be plain paths without a leading or trailing slash, "..", a wildcard or a space`);
      else if (from === to) problems.push(`${line}: old and new path are equal`);
      else if (extname(from) !== extname(to)) problems.push(`${line}: a file needs a file as its new path, with the same extension, and a folder needs a folder`);
      else if ([from, to].some((side) => ["public", "content/skills", "content/vorlagen"].some((folder) => within(prefix + side, `${WEB}/${folder}`)))) problems.push(`${line}: public/, content/skills and content/vorlagen of ${WEB} hold public addresses and never move`);
      else if (seen.has(prefix + from)) problems.push(`${line}: the old path is listed twice`);
      else seen.set(prefix + from, { from: prefix + from, to: prefix + to });
    }
  }
  if (problems.length) throw new Error(`freeze guard: the relocation table is not usable:\n  ${problems.join("\n  ")}`);
  return tableOf([...seen.values()]);
}

/** The table object. The longest old path wins, for folders and files alike. */
export function tableOf(unsorted) {
  const entries = [...unsorted].sort((a, b) => b.from.length - a.from.length);
  const entryFor = (file) => entries.find((entry) => within(file, entry.from));
  const move = (file, entry) => (entry ? entry.to + file.slice(entry.from.length) : file);
  return {
    entries,
    entryFor,
    /** The declared new place of a file or folder; the path itself when nothing is declared. */
    relocate: (file) => move(file, entryFor(file)),
    /** The old paths that the table sends to this path. */
    origins: (file) => entries.filter((entry) => within(file, entry.to)).map((entry) => entry.from + file.slice(entry.to.length)).filter((from) => move(from, entryFor(from)) === file),
  };
}

const MODULE_ENDINGS = ["", ".ts", ".tsx", ".mjs", ".js", ".css", ".json", "/index.ts", "/index.tsx"];
/** The two path aliases of packages/website/tsconfig.json. */
const ALIASES = [["@/", `${SRC}/`], ["@content/", `${WEB}/content/`]];
/** A run of path characters; brackets count only as a route folder ("app/demos/[slug]"), not as Markdown or an index. */
const TOKEN = /(?:[A-Za-z0-9_@.\-/]|(?<=\/)\[[A-Za-z0-9_.-]+\])+/g;
/** What stands before the opening quote of a module specifier, also when the call breaks the line before it. */
const MODULE_LEAD = /(?:\bfrom|\bimport|\b(?:import(?!\.meta)|require|mock|doMock|unmock|doUnmock|importActual|importMock)\b[^;"'`]*\(|\b(?:mock|doMock|importActual)<[^;]*>\()\s*["'`]$/;

/** How the scripts and tests write "the folder of this file", and join(<that folder>, "..") with the names a file gives it. */
const FILE_FOLDER = String.raw`(?:__dirname|(?:path\.)?dirname\((?:fileURLToPath\(import\.meta\.url\)|new URL\(import\.meta\.url\)\.pathname)\))`;
const startsAtFileCache = new WeakMap();
function startsAtFile(lines) {
  if (!startsAtFileCache.has(lines)) {
    const names = [...lines.join("\n").matchAll(new RegExp(`\\bconst (\\w+) = ${FILE_FOLDER};`, "g"))].map((match) => match[1]);
    startsAtFileCache.set(lines, new RegExp(`\\b(?:join|resolve)\\(\\s*(?:${[FILE_FOLDER, ...names].join("|")}),\\s*["'\`]$`));
  }
  return startsAtFileCache.get(lines);
}

/** The changed lines as {line, before, after}, from a plain longest common subsequence over the lines. */
function lineDifferences(before, after, same) {
  let start = 0;
  while (start < before.length && start < after.length && same(start, start)) start += 1;
  let endBefore = before.length;
  let endAfter = after.length;
  while (endBefore > start && endAfter > start && same(endBefore - 1, endAfter - 1)) {
    endBefore -= 1;
    endAfter -= 1;
  }
  const rows = endBefore - start;
  const columns = endAfter - start;
  if (rows === 0 && columns === 0) return [];
  const out = [];
  // Same number of lines (the usual case after a rewrite), or a change too large to align: pair the lines by position.
  if (rows === columns || rows * columns > 1_000_000) {
    for (let index = 0; index < Math.max(rows, columns); index += 1) {
      const [b, a] = [start + index, start + index];
      if (index < rows && index < columns && same(b, a)) continue;
      out.push({ line: a + 1, before: index < rows ? before[b] : undefined, after: index < columns ? after[a] : undefined, at: b });
    }
    return out;
  }
  const length = Array.from({ length: rows + 1 }, () => new Uint32Array(columns + 1));
  for (let b = rows - 1; b >= 0; b -= 1) {
    for (let a = columns - 1; a >= 0; a -= 1) length[b][a] = same(start + b, start + a) ? length[b + 1][a + 1] + 1 : Math.max(length[b + 1][a], length[b][a + 1]);
  }
  for (let b = 0, a = 0; b < rows || a < columns; ) {
    if (b < rows && a < columns && same(start + b, start + a)) {
      b += 1;
      a += 1;
    } else if (a === columns || (b < rows && length[b + 1][a] >= length[b][a + 1])) {
      out.push({ line: start + a + 1, before: before[start + b], at: start + b });
      b += 1;
    } else {
      out.push({ line: start + a + 1, after: after[start + a] });
      a += 1;
    }
  }
  return out;
}

/**
 * The comparison for one change set. `headFiles` is the tree after the change; both lists are needed because a path is
 * only explained when it names something real on both sides.
 */
export function pathText({ table, baseFiles, headFiles }) {
  const base = tree(baseFiles);
  const head = tree(headFiles);
  const active = new Set(table.entries.filter((entry) => base.has(entry.from) || base.hasFolder(entry.from)));
  /** The declared new path, but only by a line that still has something to move: a merged line explains nothing. */
  const relocated = (target) => (active.has(table.entryFor(target)) ? table.relocate(target) : target);
  /**
   * Files whose own name changes ("workshops-audit.ts" is now "workshop.ts"), for comments that name a file without its
   * folder. Only a name that a single file had at the merge base: "index.ts" alone says nothing.
   */
  const named = new Map();
  for (const file of baseFiles) named.set(basename(file), (named.get(basename(file)) ?? 0) + 1);
  const renamed = new Map([...active].map(({ from, to }) => [basename(from), basename(to)]).filter(([old, next]) => old !== next && extname(old) && named.get(old) === 1));

  const resolveModule = (files, target) => MODULE_ENDINGS.map((ending) => target + ending).find(files.has);
  /** Where a file or folder of the merge base is now, or undefined when it is gone. */
  const fileNow = (file) => (head.has(file) ? file : [relocated(file)].find(head.has));
  const folderNow = (folder) => [relocated(folder), folder].find(head.hasFolder);

  /** Every place a token can mean. The style says how it is written, so that a path cannot change its kind unseen. */
  function readings(token, file) {
    const alias = ALIASES.find(([prefix]) => token.startsWith(prefix));
    if (alias) return [{ style: alias[0], root: alias[1], target: normalize(alias[1] + token.slice(alias[0].length)) }];
    const dotted = /^\.{1,2}(?:\/|$)/.test(token);
    if (token.startsWith("/")) return [];
    const roots = dotted ? [["from the file", dirname(file)], ["from the site", WEB]] : [["repository path", ""], ["site path", WEB], ["src path", SRC]];
    return roots.flatMap(([style, root]) => {
      const target = join(root, token).replace(/^\.$/, "");
      return target.startsWith("..") ? [] : [{ style, root: root && `${root}/`, target }];
    });
  }

  /** Sentence punctuation after a path ("see src/lib/x.ts.") and a folder's closing slash are not part of the target. */
  function split(token) {
    if (/^(?:\.{1,2}\/)+$/.test(token)) return [token.slice(0, -1), "/"];
    const end = token.endsWith("/..") ? null : /[A-Za-z0-9_\]]\/?[.-]*$/.exec(token);
    return end ? [token.slice(0, end.index + 1), token.slice(end.index + 1)] : [token, ""];
  }

  /** Do the two targets name the same thing, and is the difference one that a relocation makes? */
  function sameTarget(from, to, isModule, fileMoved) {
    const old = isModule ? resolveModule(base, from) : base.has(from) ? from : resolveModule(base, from);
    if (old) {
      const now = fileNow(old);
      // A path string keeps its ending; a module specifier may drop or add one that resolves to the same file.
      const reached = isModule ? resolveModule(head, to) : to + old.slice(from.length);
      if (now && now === reached && (now !== old || fileMoved)) return true;
    }
    if (base.hasFolder(from)) {
      const now = folderNow(from);
      return now === to && (now !== from || fileMoved);
    }
    // A path that is not in git (a generated file, a placeholder name) follows the table word for word.
    return !old && relocated(from) !== from && relocated(from) === to;
  }

  function sameToken(before, after, from, to, isModule) {
    const [old, oldTail] = split(before);
    const [next, nextTail] = split(after);
    if (oldTail !== nextTail || normalize(next) !== next.replace(/^\.\//, "")) return false;
    if (renamed.get(old) === next) return true;
    const nextReadings = readings(next, to);
    return readings(old, from).some((left) => nextReadings.some((right) => {
      // Only a module specifier may switch between "../y" and "@/x/y"; a path string is read by code that expects its kind.
      const sameKind = left.style === right.style || (isModule && /^(?:@|from the file)/.test(left.style) && /^(?:@|from the file)/.test(right.style));
      // The file's own move explains only a path that starts at the file; any other path needs a target that moved.
      const fileMoved = from !== to && (left.style === "from the file" || (isModule && right.style === "from the file"));
      return sameKind && sameTarget(left.target, right.target, isModule, fileMoved);
    }));
  }

  /** An import that kept its words but now reaches another file, or none: a change of content that no diff shows. */
  function stillReaches(token, from, to) {
    const [left] = readings(token, from);
    const [right] = readings(token, to);
    if (!left || !right || !/^(?:@|from the file)/.test(left.style)) return true;
    const old = resolveModule(base, left.target);
    return !old || resolveModule(head, right.target) === fileNow(old);
  }

  /**
   * What a token is where it stands: a module specifier, a path, or plain text that must not change at all. "./" also
   * ends a sentence inside a regex (/yet\\./), "../" is a page's own link prefix, and resolve(SITE, "../..") does not
   * start at the file. So a run of dots alone is a path only where the code says that it starts at the file's folder.
   */
  function roleOf(lines, index, at, token) {
    const lead = `${lines[index - 1] ?? ""}\n${lines[index].slice(0, at)}`;
    const dotted = /^\.{1,2}(?:\/|$)/.test(token);
    if (lead.endsWith("\\") || (dotted && /[$}]$/.test(lead))) return "text";
    const quoted = /["'`]$/.test(lead) && /^["'`]/.test(lines[index].slice(at + token.length));
    if (quoted && MODULE_LEAD.test(lead)) return "module";
    if (!/^[./]+$/.test(token)) return "path";
    const rest = lines[index].slice(at + token.length + 1);
    return quoted && (startsAtFile(lines).test(lead) || (/\bnew URL\(\s*["'`]$/.test(lead) && /^,\s*import\.meta\.url\)/.test(rest))) ? "path" : "text";
  }

  function sameLine(before, b, after, a, from, to) {
    if (before[b] === after[a] && !/["'`][.@]/.test(before[b])) return true;
    if (before[b].replace(TOKEN, "\0") !== after[a].replace(TOKEN, "\0")) return false;
    const old = [...before[b].matchAll(TOKEN)];
    const next = [...after[a].matchAll(TOKEN)];
    return old.every((match, index) => {
      const role = roleOf(before, b, match.index, match[0]);
      if (match[0] === next[index][0]) return role !== "module" || stillReaches(match[0], from, to);
      return role !== "text" && sameToken(match[0], next[index][0], from, to, role === "module");
    });
  }

  /** One token as the table writes it: the same kind of path, seen from the file's new place. */
  function expectedToken(token, from, to, isModule) {
    const [body, tail] = split(token);
    for (const { style, root, target } of readings(body, from)) {
      const old = isModule ? resolveModule(base, target) : base.has(target) ? target : undefined;
      const now = old ? fileNow(old) : base.hasFolder(target) ? folderNow(target) : relocated(target);
      if (now === undefined || (!old && now === target && !base.hasFolder(target))) continue;
      // The ending that the token leaves out; it can change when "x/index.ts" becomes "x.ts".
      const ending = old ? old.slice(target.length) : "";
      const short = now.endsWith(ending) ? now.slice(0, now.length - ending.length) : now.replace(/(?:\/index)?\.tsx?$/, "");
      if (style === "from the file" || style === "from the site") {
        if (short === target && (style === "from the site" || dirname(from) === dirname(to))) return token;
        const next = relative(style === "from the file" ? dirname(to) : WEB, short) || ".";
        return `${/^\.{1,2}(?:\/|$)/.test(next) ? next : `./${next}`}${tail}`;
      }
      if (!short.startsWith(root)) continue;
      if (short !== target) return `${style.startsWith("@") ? style : ""}${short.slice(root.length)}${tail}`;
    }
    return renamed.has(body) ? renamed.get(body) + tail : token;
  }

  const expectedLine = (lines, index, from, to) => lines[index].replace(TOKEN, (token, at) => {
    const role = roleOf(lines, index, at, token);
    // A bare word is prose unless it is a specifier or the name of a file that is renamed.
    const isWord = role === "path" && !token.includes("/") && token !== ".." && !renamed.has(split(token)[0]);
    return role === "text" || isWord ? token : expectedToken(token, from, to, role === "module");
  });

  return {
    active,
    /** The merge-base text of `from` as it has to read at `to`: every path that the table explains, rewritten. */
    expected: (text, from, to) => text.split("\n").map((_, index, lines) => expectedLine(lines, index, from, to)).join("\n"),
    /** Every line that differs by more than path text, each with the line the table would have written. */
    differences(before, after, from, to) {
      const [old, next] = [before.split("\n"), after.split("\n")];
      return lineDifferences(old, next, (b, a) => sameLine(old, b, next, a, from, to)).map(({ at, ...line }) => {
        const expected = at === undefined || line.before === undefined ? undefined : expectedLine(old, at, from, to);
        return { ...line, ...(expected !== undefined && expected !== line.before ? { expected } : {}) };
      });
    },
  };
}
