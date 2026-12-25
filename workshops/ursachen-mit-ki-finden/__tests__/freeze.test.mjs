import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { classify, frozenRoots, mergeBase, report, runFreezeGuard } from "../freeze.mjs";
import { pathText, relocationTable } from "../relocated-text.mjs";
import { HAND_EDITED, REPO_MOVES, SRC_MOVES } from "../relocations.mjs";

const WEB = "packages/website";
const BASE_FILES = [
  "scripts/workshop04/build.mjs",
  "scripts/workshop05/kit-gen/generate.mjs",
  "scripts/workshop06/build-kit.mjs",
  "scripts/workshops/deck-engine/engine.js",
  "scripts/course03/kit-archive.mjs",
  "scripts/__tests__/workshop05-oracle.test.mjs",
  "scripts/__tests__/ci.test.mjs",
  `${WEB}/public/workshops/esg-berichte-mit-ki/kit.zip`,
  `${WEB}/public/workshops/angebote-mit-ki-vergleichen/angebote-vergleichen-kit.zip`,
  `${WEB}/content/skills/esg-nachweise/SKILL.md`,
  `${WEB}/content/skills/angebote-vergleichen/SKILL.md`,
  `${WEB}/content/vorlagen/esg-checkliste.md`,
  `${WEB}/src/components/demos/esg-berichte-mit-ki/index.tsx`,
  `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki/check.ts`,
  `${WEB}/src/lib/workshops-audit.ts`,
  `${WEB}/src/lib/workshops-audit.test.ts`,
  `${WEB}/src/lib/workshops.ts`,
  `${WEB}/src/components/plakat/hero-links-scene.tsx`,
  `${WEB}/src/components/plakat/hero-links.css`,
  `${WEB}/src/components/plakat/plakat.test.tsx`,
  "ASSET_MANIFEST.json",
  "package.json",
];
const violationsOf = (changes) => classify({ changes, baseFiles: BASE_FILES }).violations.map((violation) => violation.path);

test("the roots of earlier workshops are read from the merge base", () => {
  const roots = frozenRoots(BASE_FILES);
  for (const root of ["scripts/workshop04", "scripts/workshop05", "scripts/workshop06", "scripts/workshops/deck-engine", "scripts/course03", `${WEB}/public/workshops/esg-berichte-mit-ki`, `${WEB}/content/skills/esg-nachweise`, `${WEB}/src/components/demos/esg-berichte-mit-ki`, `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki`]) {
    assert.ok(roots.includes(root), root);
  }
  assert.ok(!roots.some((root) => root.includes("workshop07") || root.includes("ursachen")));
});

test("changing, deleting or adding under an earlier workshop's root is a violation", () => {
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/workshop04/build.mjs" }]), ["scripts/workshop04/build.mjs"]);
  assert.deepEqual(violationsOf([{ status: "D", path: "scripts/workshop06/build-kit.mjs" }]), ["scripts/workshop06/build-kit.mjs"]);
  assert.deepEqual(violationsOf([{ status: "A", path: "scripts/workshop05/new-file.mjs" }]), ["scripts/workshop05/new-file.mjs"]);
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/workshops/deck-engine/engine.js" }]), ["scripts/workshops/deck-engine/engine.js"]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/public/workshops/esg-berichte-mit-ki/extra.png` }]), [`${WEB}/public/workshops/esg-berichte-mit-ki/extra.png`]);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/content/skills/angebote-vergleichen/SKILL.md` }]), [`${WEB}/content/skills/angebote-vergleichen/SKILL.md`]);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki/check.ts` }]), [`${WEB}/src/lib/demo-cases/esg-berichte-mit-ki/check.ts`]);
});

test("the two retired workshops (08, 09) may only be deleted, never edited or extended", () => {
  const changes = [
    { status: "D", path: "scripts/workshop08/build-kit.mjs" },
    { status: "D", path: "scripts/workshop09/deck-src/build.mjs" },
    { status: "D", path: `${WEB}/public/workshops/apps-mit-claude-ausliefern/slides.html` },
    { status: "D", path: `${WEB}/src/components/demos/betrieb-kosten-stilllegung/demo.tsx` },
    { status: "D", path: `${WEB}/content/skills/stilllegung-pruefen/SKILL.md` },
    { status: "D", path: `${WEB}/src/lib/workshops-decommission-kit.ts` },
    { status: "D", path: `${WEB}/src/components/plakat/hero-gate-scene.tsx` },
  ];
  const files = changes.map((change) => change.path);
  assert.deepEqual(classify({ changes, baseFiles: [...BASE_FILES, ...files] }).violations, []);
  const edits = [
    { status: "M", path: "scripts/workshop08/build-kit.mjs" },
    { status: "A", path: `${WEB}/public/workshops/apps-mit-claude-ausliefern/extra.png` },
  ];
  assert.equal(classify({ changes: edits, baseFiles: [...BASE_FILES, ...files] }).violations.length, 2);
  assert.deepEqual(violationsOf([{ status: "D", path: "scripts/workshop06/build-kit.mjs" }]), ["scripts/workshop06/build-kit.mjs"]);
});

test("after the merge, workshop 07's own paths stay editable while every other workshop stays frozen", () => {
  const own = [
    "scripts/workshop07/build-kit.mjs",
    "scripts/__tests__/workshop07-oracle.test.mjs",
    `${WEB}/public/workshops/ursachen-mit-ki-finden/slides.html`,
    `${WEB}/content/skills/ursachen-pruefen/SKILL.md`,
    `${WEB}/content/skills/root-cause-check/SKILL.md`,
    `${WEB}/src/components/demos/ursachen-mit-ki-finden/index.tsx`,
    `${WEB}/src/lib/demo-cases/ursachen-mit-ki-finden/copy.ts`,
    `${WEB}/src/lib/workshops-root-cause.ts`,
    `${WEB}/src/lib/workshops-root-cause-kit.ts`,
    `${WEB}/src/lib/workshops-root-cause-deck.test.ts`,
    `${WEB}/src/components/plakat/hero-roots-scene.tsx`,
  ];
  const others = ["scripts/workshop06/build-kit.mjs", `${WEB}/src/lib/workshops-audit.ts`, `${WEB}/public/workshops/esg-berichte-mit-ki/kit.zip`];
  const result = classify({ changes: [...own, ...others].map((file) => ({ status: "M", path: file })), baseFiles: [...BASE_FILES, ...own] });
  assert.deepEqual(result.violations.map((violation) => violation.path), others);
});

test("file sets freeze existing files only: vorlagen, registry modules, scenes and earlier tests", () => {
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/content/vorlagen/esg-checkliste.md` }]), [`${WEB}/content/vorlagen/esg-checkliste.md`]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/content/vorlagen/ursachen-bogen.md` }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/lib/workshops-audit.ts` }, { status: "D", path: `${WEB}/src/lib/workshops-audit.test.ts` }]), [`${WEB}/src/lib/workshops-audit.ts`, `${WEB}/src/lib/workshops-audit.test.ts`]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/src/lib/workshops-root-cause.ts` }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/components/plakat/hero-links-scene.tsx` }, { status: "M", path: `${WEB}/src/components/plakat/hero-links.css` }]), [`${WEB}/src/components/plakat/hero-links-scene.tsx`, `${WEB}/src/components/plakat/hero-links.css`]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/src/components/plakat/hero-roots-scene.tsx` }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/__tests__/workshop05-oracle.test.mjs" }]), ["scripts/__tests__/workshop05-oracle.test.mjs"]);
  assert.deepEqual(violationsOf([{ status: "A", path: "scripts/__tests__/workshop07-oracle.test.mjs" }]), []);
});

test("the new workshop's own files and the shared wiring pass; the wiring is printed", () => {
  const changes = [
    { status: "A", path: "scripts/workshop07/build-kit.mjs" },
    { status: "A", path: `${WEB}/public/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip` },
    { status: "A", path: `${WEB}/content/skills/ursachen-pruefen/SKILL.md` },
    { status: "A", path: `${WEB}/content/skills/root-cause-check/SKILL.md` },
    { status: "M", path: "ASSET_MANIFEST.json" },
    { status: "M", path: "package.json" },
    { status: "M", path: `${WEB}/src/lib/workshops.ts` },
    { status: "M", path: `${WEB}/src/components/plakat/plakat.test.tsx` },
  ];
  const result = classify({ changes, baseFiles: BASE_FILES });
  assert.deepEqual(result.violations, []);
  assert.deepEqual(result.shared, ["ASSET_MANIFEST.json", "package.json", `${WEB}/src/lib/workshops.ts`]);
});

// ---------------------------------------------------------------------------------------------------------------------
// The relocation rules. Every case is a small tree before and after, in memory: {path: text}.

const SRC = `${WEB}/src`;
const NEW = `${SRC}/features/workshops`;
const ESG = "esg-berichte-mit-ki";
const TABLE = {
  src: {
    [`components/demos/${ESG}`]: `features/workshops/${ESG}/demo`,
    [`lib/demo-cases/${ESG}`]: `features/workshops/${ESG}/case`,
    "lib/workshops-esg-reporting.ts": `features/workshops/${ESG}/workshop.ts`,
    "components/demos/glas": "features/workshops/demos/components/glas",
    "lib/workshops.ts": "features/workshops/catalog/workshops.ts",
  },
  repo: {
    "scripts/workshop04": `workshops/${ESG}`,
    "scripts/__tests__/workshop04-publication.test.mjs": `workshops/${ESG}/__tests__/publication.test.mjs`,
    "scripts/workshops/deck-engine": "workshops/shared/deck-engine",
    [`${SRC}/lib/demo-cases/${ESG}/claude-app`]: `${WEB}/content/recordings/${ESG}/claude-app`,
  },
};

const BEFORE = {
  [`${WEB}/public/workshops/${ESG}/slides.html`]: "<!-- built from src/lib/workshops-esg-reporting.ts -->\n",
  [`${WEB}/public/workshops/${ESG}/lib/engine.css`]: "/* scripts/workshops/deck-engine/engine.css */\n",
  [`${SRC}/components/demos/${ESG}/index.tsx`]: [
    "/** The contract is checked by src/lib/demo-cases/esg-berichte-mit-ki/check.ts. */",
    'import { check } from "@/lib/demo-cases/esg-berichte-mit-ki/check";',
    'import { Glas } from "../glas";',
    'import { fmt } from "./fmt";',
    "export const limit = 95;",
    "",
  ].join("\n"),
  [`${SRC}/components/demos/${ESG}/fmt.ts`]: "export const fmt = String;\n",
  [`${SRC}/components/demos/glas/index.ts`]: "export const Glas = 1;\n",
  [`${SRC}/lib/demo-cases/${ESG}/check.ts`]: 'import de from "./claude-app/de-schritt-1.json";\nexport const check = de;\n',
  [`${SRC}/lib/demo-cases/${ESG}/check.test.ts`]: [
    'import { join } from "node:path";',
    'const KIT = join(__dirname, "../../../../../../scripts/workshop04/kit");',
    'const SITE = join(__dirname, "../../../..");',
    'const RUNS = join(SITE, "src", "lib", "demo-cases", "esg-berichte-mit-ki");',
    "expect(KIT).toMatch(/not yet\\./);",
    "",
  ].join("\n"),
  [`${SRC}/lib/demo-cases/${ESG}/claude-app/de-schritt-1.json`]: '{ "text": "see src/lib/workshops-esg-reporting.ts" }\n',
  [`${SRC}/lib/workshops-esg-reporting.ts`]: 'import type { Workshop } from "./workshops";\nexport const minutes = 90;\n',
  [`${SRC}/lib/workshops.ts`]: "export type Workshop = string;\n",
  "scripts/workshop04/build.mjs": [
    'import { check } from "../../packages/website/src/lib/demo-cases/esg-berichte-mit-ki/check.ts";',
    'const TARGET = path.join(REPO, "packages/website/src/lib/demo-cases/esg-berichte-mit-ki");',
    'console.log("run node scripts/workshop04/build.mjs");',
    "",
  ].join("\n"),
  "scripts/workshop04/kit/daten.csv": "Jahr;MWh\n2025;279,7\n",
  "scripts/workshop04/kit/ANLEITUNG.md": "Siehe scripts/workshop04/kit/daten.csv\n",
  "scripts/workshop04/logo.png": "\u0089PNG\u0000",
  "scripts/workshops/deck-engine/engine.css": "/* scripts/workshops/deck-engine/engine.css */\n",
  "scripts/__tests__/workshop04-publication.test.mjs": 'import { build } from "../workshop04/build.mjs";\n',
  "scripts/workshop05/a.mjs": "export const a = 1;\n",
};

/** Runs the guard on two trees. `after` is a function that gets a copy of `before` to change. */
function guard(after, { before = BEFORE, sections = TABLE, handEdited = [], modes = {} } = {}) {
  const now = { ...before };
  after(now);
  const changes = [];
  for (const file of new Set([...Object.keys(before), ...Object.keys(now)])) {
    const mode = { oldMode: "100644", newMode: modes[file] ?? "100644" };
    if (!(file in now)) changes.push({ status: "D", path: file, ...mode });
    else if (!(file in before)) changes.push({ status: "A", path: file, ...mode });
    else if (before[file] !== now[file] || modes[file]) changes.push({ status: "M", path: file, ...mode });
  }
  const publicTexts = new Set(Object.keys(before).filter((file) => file.startsWith(`${WEB}/public/`)).map((file) => before[file]));
  const published = new Set(Object.keys(before).filter((file) => !file.startsWith(`${WEB}/public/`) && publicTexts.has(before[file])));
  return classify({ changes, baseFiles: Object.keys(before), read: { base: (file) => before[file], head: (file) => now[file] }, published, table: relocationTable(sections), handEdited });
}
const touched = (result) => result.violations.map((violation) => violation.path);

/** The whole declared move, with every path rewritten by the table; the engine keeps its text, the site publishes it. */
function moveAll(tree, before = BEFORE, sections = TABLE) {
  const table = relocationTable(sections);
  const files = Object.keys(before);
  const text = pathText({ table, baseFiles: files, headFiles: files.map(table.relocate) });
  for (const file of files) {
    delete tree[file];
    const exact = /\/public\/|\/kit\/|deck-engine/.test(file) || /\.(?:json|png|csv)$/.test(file);
    tree[table.relocate(file)] = exact ? before[file] : text.expected(before[file], file, table.relocate(file));
  }
}
const edit = (tree, file, from, to) => {
  assert.ok(tree[file]?.includes(from), `${file} holds ${from}`);
  tree[file] = tree[file].replace(from, to);
};

test("a declared move passes, with every path rewritten as the table says", () => {
  const result = guard((tree) => moveAll(tree));
  assert.deepEqual(result.violations, []);
  assert.equal(result.relocated, 12);
  assert.deepEqual(result.shared, [`${NEW}/catalog/workshops.ts`], "wiring that moved is printed once");
  assert.deepEqual(result.notes.pendingMoves, []);

  const after = {};
  moveAll(after);
  assert.equal(after[`${NEW}/${ESG}/demo/index.tsx`], [
    "/** The contract is checked by src/features/workshops/esg-berichte-mit-ki/case/check.ts. */",
    'import { check } from "@/features/workshops/esg-berichte-mit-ki/case/check";',
    'import { Glas } from "../../demos/components/glas";',
    'import { fmt } from "./fmt";',
    "export const limit = 95;",
    "",
  ].join("\n"));
  assert.equal(after[`${NEW}/${ESG}/case/check.ts`].split("\n")[0], `import de from "../../../../../content/recordings/${ESG}/claude-app/de-schritt-1.json";`);
  assert.deepEqual(after[`${NEW}/${ESG}/case/check.test.ts`].split("\n").slice(1, 5), [
    `const KIT = join(__dirname, "../../../../../../../workshops/${ESG}/kit");`,
    'const SITE = join(__dirname, "../../../../..");',
    'const RUNS = join(SITE, "src", "lib", "demo-cases", "esg-berichte-mit-ki");',
    "expect(KIT).toMatch(/not yet\\./);",
  ]);
  assert.equal(after[`workshops/${ESG}/__tests__/publication.test.mjs`], 'import { build } from "../build.mjs";\n');
  assert.equal(after[`workshops/${ESG}/build.mjs`].split("\n")[2], `console.log("run node workshops/${ESG}/build.mjs");`);
});

test("a declared move that has not happened, or a table without a move, changes nothing", () => {
  const result = guard(() => {});
  assert.deepEqual(result.violations, []);
  assert.equal(result.notes.pendingMoves.length, Object.keys(TABLE.src).length + Object.keys(TABLE.repo).length);
  assert.deepEqual(touched(guard((tree) => edit(tree, "scripts/workshop05/a.mjs", "1", "2"))), ["scripts/workshop05/a.mjs"]);
});

test("one changed character in a relocated file fails, and the line is printed", () => {
  const file = `${NEW}/${ESG}/demo/index.tsx`;
  const result = guard((tree) => {
    moveAll(tree);
    edit(tree, file, "95", "96");
  });
  assert.deepEqual(touched(result), [file]);
  assert.equal(result.violations[0].from, `${SRC}/components/demos/${ESG}/index.tsx`);
  assert.deepEqual(result.violations[0].lines, [{ line: 5, before: "export const limit = 95;", after: "export const limit = 96;" }]);
  const printed = report({ base: "0".repeat(40), ...result }).join("\n");
  assert.match(printed, /line 5 {2}- export const limit = 95;\n.*line 5 {2}\+ export const limit = 96;/);
});

test("a declared move with an extra, a removed or a reordered line fails", () => {
  const file = `${NEW}/${ESG}/workshop.ts`;
  const edits = [
    ["export const minutes = 90;\n", "export const minutes = 90;\nexport const extra = 1;\n"],
    ["export const minutes = 90;\n", ""],
    ["export const minutes = 90;", "export const minutes = 90; "],
    ["export const minutes = 90;", "export const minutes = 90;\r"],
  ];
  for (const [from, to] of edits) assert.deepEqual(touched(guard((tree) => { moveAll(tree); edit(tree, file, from, to); })), [file], JSON.stringify(to));
  const result = guard((tree) => {
    moveAll(tree);
    tree[file] = tree[file].trimEnd().split("\n").reverse().join("\n").concat("\n");
  });
  assert.deepEqual(touched(result), [file]);
});

test("an equivalent specifier for the same target passes; another target, or a target that is not there, fails", () => {
  const file = `${NEW}/${ESG}/demo/index.tsx`;
  const withGlas = (specifier) => touched(guard((tree) => { moveAll(tree); edit(tree, file, '"../../demos/components/glas"', `"${specifier}"`); }));
  assert.deepEqual(withGlas("@/features/workshops/demos/components/glas"), []);
  assert.deepEqual(withGlas("@/features/workshops/demos/components/glas/index"), []);
  assert.deepEqual(withGlas("../../demos/components/glass"), [file]);
  assert.deepEqual(withGlas("@/features/workshops/catalog/workshops"), [file]);
  assert.deepEqual(withGlas("../../demos/../demos/components/glas"), [file]);
  // The old words stay, but the import reaches nothing from the new place.
  const stale = guard((tree) => { moveAll(tree); edit(tree, file, '"../../demos/components/glas"', '"../glas"'); });
  assert.deepEqual(touched(stale), [file]);
  assert.equal(stale.violations[0].lines[0].before, stale.violations[0].lines[0].after);
  assert.equal(stale.violations[0].lines[0].expected, 'import { Glas } from "../../demos/components/glas";');
});

test("an unchanged import that silently reaches another file fails", () => {
  const before = { ...BEFORE, [`${SRC}/lib/zahlen.ts`]: "export const n = 1;\n", [`${SRC}/lib/workshops-esg-reporting.ts`]: 'import { n } from "./zahlen";\n' };
  const file = `${NEW}/${ESG}/workshop.ts`;
  const move = (specifier) => guard((tree) => {
    delete tree[`${SRC}/lib/workshops-esg-reporting.ts`];
    tree[file] = `import { n } from "${specifier}";\n`;
  }, { before });
  assert.deepEqual(touched(move("./zahlen")), [file]);
  assert.deepEqual(touched(move("../../../lib/zahlen")), []);
  assert.deepEqual(touched(move("@/lib/zahlen")), []);
});

test("a path string keeps its kind, and only a path is ever rewritten", () => {
  const file = `${NEW}/${ESG}/case/check.test.ts`;
  const change = (from, to) => touched(guard((tree) => { moveAll(tree); edit(tree, file, from, to); }));
  // An alias inside a file system path is an error, not another spelling.
  assert.deepEqual(change('"../../../../../../../workshops/esg-berichte-mit-ki/kit"', '"@/../../../workshops/esg-berichte-mit-ki/kit"'), [file]);
  assert.deepEqual(change('join(__dirname, "../../../../..")', 'join(__dirname, "../../../../../..")'), [file]);
  // Words that stay as they were are no change of content; that the test then looks in the wrong folder, the test says.
  assert.deepEqual(change('join(__dirname, "../../../../..")', 'join(__dirname, "../../../..")'), []);
  // "./" at the end of a regex names the file's folder only by accident.
  assert.deepEqual(change("/not yet\\./", "/not yet\\../../../../lib/demo-cases/esg-berichte-mit-ki/"), [file]);
  assert.deepEqual(change('"demo-cases"', '"features"'), [file]);
});

test("an undeclared move fails, at its old place and inside a frozen folder", () => {
  const old = `${SRC}/lib/demo-cases/${ESG}/check.ts`;
  const elsewhere = guard((tree) => { delete tree[old]; tree[`${SRC}/lib/anderswo/check.ts`] = BEFORE[old]; });
  assert.deepEqual(touched(elsewhere), [old]);
  assert.match(elsewhere.violations[0].reason, /no file is; a file of the same name was added at .*anderswo\/check\.ts/);
  const inside = `scripts/workshop05/b.mjs`;
  assert.deepEqual(touched(guard((tree) => { delete tree["scripts/workshop05/a.mjs"]; tree[inside] = BEFORE["scripts/workshop05/a.mjs"]; })), ["scripts/workshop05/a.mjs", inside]);
});

test("deleting, copying or adding a file inside a relocated frozen folder fails", () => {
  const removed = guard((tree) => { moveAll(tree); delete tree[`${NEW}/${ESG}/demo/fmt.ts`]; });
  assert.ok(touched(removed).includes(`${SRC}/components/demos/${ESG}/fmt.ts`));
  for (const extra of [`${NEW}/${ESG}/case/neu.ts`, `${NEW}/${ESG}/hero/neu.css`, `${NEW}/${ESG}/neu.ts`, `workshops/${ESG}/neu.mjs`, "workshops/shared/deck-engine/neu.js", `${WEB}/content/recordings/${ESG}/neu.json`, `${SRC}/lib/demo-cases/${ESG}/neu.ts`]) {
    assert.deepEqual(touched(guard((tree) => { moveAll(tree); tree[extra] = "neu\n"; })), [extra]);
  }
  const copy = `${NEW}/${ESG}/demo/fmt.ts`;
  assert.deepEqual(touched(guard((tree) => { tree[copy] = BEFORE[`${SRC}/components/demos/${ESG}/fmt.ts`]; })), [copy], "the old file is still there, so this is no move");
});

test("public files, data, binaries, kit folders and published copies must be byte identical, also in path text", () => {
  const cases = [
    [`${WEB}/public/workshops/${ESG}/slides.html`, "src/lib/workshops-esg-reporting.ts", `src/features/workshops/${ESG}/workshop.ts`],
    [`${WEB}/content/recordings/${ESG}/claude-app/de-schritt-1.json`, "src/lib/workshops-esg-reporting.ts", `src/features/workshops/${ESG}/workshop.ts`],
    [`workshops/${ESG}/kit/ANLEITUNG.md`, "scripts/workshop04/kit/daten.csv", `workshops/${ESG}/kit/daten.csv`],
    [`workshops/${ESG}/kit/daten.csv`, "279,7", "279,8"],
    [`workshops/${ESG}/logo.png`, "PNG", "PNg"],
    ["workshops/shared/deck-engine/engine.css", "scripts/workshops/deck-engine", "workshops/shared/deck-engine"],
  ];
  for (const [file, from, to] of cases) {
    const result = guard((tree) => { moveAll(tree); edit(tree, file, from, to); });
    assert.deepEqual(touched(result), [file]);
    assert.match(result.violations[0].reason, /byte identical/);
  }
  assert.match(guard((tree) => { moveAll(tree); edit(tree, "workshops/shared/deck-engine/engine.css", "scripts", "x"); }).violations[0].reason, /publishes a copy/);
});

test("a changed file mode fails, in place and after a declared move", () => {
  const moved = `workshops/${ESG}/build.mjs`;
  assert.deepEqual(touched(guard((tree) => moveAll(tree), { modes: { [moved]: "100755" } })), [moved]);
  assert.deepEqual(touched(guard(() => {}, { modes: { "scripts/workshop05/a.mjs": "120000" } })), ["scripts/workshop05/a.mjs"]);
});

test("a frozen file that stays in place may follow a target that moved, and nothing else", () => {
  const file = "scripts/workshop05/liest.mjs";
  const before = { ...BEFORE, [file]: 'import { check } from "../../packages/website/src/lib/demo-cases/esg-berichte-mit-ki/check.ts";\n// siehe src/lib/workshops-esg-reporting.ts, also workshops-esg-reporting.ts.\n' };
  const good = 'import { check } from "../../packages/website/src/features/workshops/esg-berichte-mit-ki/case/check.ts";\n// siehe src/features/workshops/esg-berichte-mit-ki/workshop.ts, also workshop.ts.\n';
  const run = (text) => touched(guard((tree) => { moveAll(tree); tree[file] = text; }, { before }));
  assert.deepEqual(run(good), []);
  assert.deepEqual(run(good.replace("siehe", "sieh")), [file]);
  assert.deepEqual(run(good.replace("also workshop.ts", "also workshops.ts")), [file]);
  // The same edit without the move itself: the table alone explains nothing.
  assert.deepEqual(touched(guard((tree) => { tree[file] = good; }, { before })), [file]);
});

test("after the merge the new places are guarded byte for byte, with the table still there and without it", () => {
  const before = {};
  moveAll(before);
  const ownFiles = [`workshops/ursachen-mit-ki-finden/build.mjs`, `${NEW}/ursachen-mit-ki-finden/workshop.ts`, `${NEW}/ursachen-mit-ki-finden/hero/hero-roots.css`, `${WEB}/content/recordings/ursachen-mit-ki-finden/claude-runs/a.json`];
  const retired = [`${NEW}/apps-mit-claude-ausliefern/demo/index.tsx`, "workshops/betrieb-kosten-stilllegung/build.mjs"];
  for (const file of [...ownFiles, ...retired]) before[file] = "x\n";
  before[`${WEB}/public/workshops/ursachen-mit-ki-finden/slides.html`] = "x\n";
  before[`${NEW}/catalog/workshops-frame.test.ts`] = "frame\n";
  for (const sections of [TABLE, {}]) {
    const run = (after, options = {}) => guard(after, { before, sections, ...options });
    assert.deepEqual(run(() => {}).violations, []);
    for (const file of Object.keys(before).filter((name) => !ownFiles.includes(name) && !/ursachen|\/glas\/|catalog\/workshops\.ts/.test(name))) {
      assert.deepEqual(touched(run((tree) => { tree[file] += "\n"; })), [file], `edit ${file}`);
      if (!retired.includes(file)) assert.deepEqual(touched(run((tree) => { delete tree[file]; })), [file], `delete ${file}`);
    }
    // Path text is frozen again too: the merged table explains nothing.
    const demo = `${NEW}/${ESG}/demo/index.tsx`;
    assert.deepEqual(touched(run((tree) => edit(tree, demo, "../../demos/components/glas", "@/features/workshops/demos/components/glas"))), [demo]);
    const added = [`${NEW}/${ESG}/demo/neu.ts`, `workshops/${ESG}/neu.mjs`, `${WEB}/content/recordings/${ESG}/neu.json`, "workshops/shared/deck-engine/neu.js"];
    assert.deepEqual(touched(run((tree) => { for (const file of added) tree[file] = "neu\n"; })), added);
    const free = run((tree) => {
      for (const file of ownFiles) tree[file] = "neu\n";
      for (const file of retired) delete tree[file];
      tree[`${NEW}/neuer-workshop/demo/index.tsx`] = "neu\n";
      tree["workshops/neuer-workshop/build.mjs"] = "neu\n";
      tree[`${NEW}/catalog/workshops.ts`] = "neu\n";
    });
    assert.deepEqual(free.violations, []);
    assert.deepEqual(free.shared, [`${NEW}/catalog/workshops.ts`]);
    assert.equal(run((tree) => { tree[retired[0]] = "edited\n"; }).violations.length, 1, "a retired workshop may only be deleted");
  }
  const notes = guard(() => {}, { before }).notes;
  assert.equal(notes.removableMoves.length, Object.keys(TABLE.src).length + Object.keys(TABLE.repo).length);
  assert.deepEqual(notes.neededMoves, []);
});

test("a merged line whose new place only the table knows is kept, and still guards that place", () => {
  const sections = { src: {}, repo: { "scripts/workshop05": "werkstatt/fuenf" } };
  const before = { "werkstatt/fuenf/a.mjs": "a\n", [`${WEB}/public/workshops/x/a.html`]: "x" };
  assert.ok(frozenRoots(Object.keys(before), relocationTable(sections)).includes("werkstatt/fuenf"));
  const result = guard((tree) => { tree["werkstatt/fuenf/a.mjs"] = "b\n"; }, { before, sections });
  assert.deepEqual(touched(result), ["werkstatt/fuenf/a.mjs"]);
  assert.deepEqual(result.notes.neededMoves, ["scripts/workshop05"]);
  assert.match(report({ base: "0".repeat(40), ...result }).join("\n"), /must stay/);
});

test("the table cannot be used to free, swap, merge or overwrite frozen files", () => {
  const a = "scripts/workshop05/a.mjs";
  const before = { ...BEFORE, "scripts/workshop05/b.mjs": "b\n", "scripts/workshop07/own.mjs": "own\n" };
  const run = (repo, after) => guard(after, { before, sections: { repo } });
  const toOwn = run({ [a]: "scripts/workshop07/a.mjs" }, (tree) => { delete tree[a]; tree["scripts/workshop07/a.mjs"] = before[a]; });
  assert.match(toOwn.violations[0].reason, /belongs to workshop 07/);
  const swap = run({ [a]: "scripts/workshop05/b.mjs", "scripts/workshop05/b.mjs": a }, (tree) => { tree[a] = "b\n"; tree["scripts/workshop05/b.mjs"] = before[a]; });
  assert.deepEqual(touched(swap), [a, "scripts/workshop05/b.mjs"]);
  const over = run({ [a]: "scripts/workshop05/b.mjs" }, (tree) => { delete tree[a]; tree["scripts/workshop05/b.mjs"] = before[a]; });
  assert.deepEqual(touched(over), [a, "scripts/workshop05/b.mjs"]);
  const merged = run({ [a]: "workshops/05/c.mjs", "scripts/workshop05/b.mjs": "workshops/05/c.mjs" }, (tree) => { delete tree[a]; delete tree["scripts/workshop05/b.mjs"]; tree["workshops/05/c.mjs"] = before[a]; });
  assert.equal(merged.violations.length, 2);
  // A file of workshop 07 does not take its freedom along into an earlier workshop's folder.
  const intoFrozen = run({ "scripts/workshop07/own.mjs": "scripts/workshop05/own.mjs" }, (tree) => { delete tree["scripts/workshop07/own.mjs"]; tree["scripts/workshop05/own.mjs"] = "changed\n"; });
  assert.deepEqual(touched(intoFrozen), ["scripts/workshop05/own.mjs"]);
});

test("the longest old path wins, and a line that cannot be meant is refused", () => {
  const table = relocationTable(TABLE);
  assert.equal(table.relocate(`${SRC}/lib/demo-cases/${ESG}/claude-app/a.json`), `${WEB}/content/recordings/${ESG}/claude-app/a.json`);
  assert.equal(table.relocate(`${SRC}/lib/demo-cases/${ESG}/check.ts`), `${NEW}/${ESG}/case/check.ts`);
  assert.equal(table.relocate(`${SRC}/lib/demo-cases/${ESG}-2/check.ts`), `${SRC}/lib/demo-cases/${ESG}-2/check.ts`);
  const refused = [
    [{ src: { "lib/a/": "lib/b" } }, /trailing slash/],
    [{ src: { "lib/a": "../content/a" } }, /"\.\."/],
    [{ src: { "lib/*": "lib/b" } }, /wildcard/],
    [{ src: { "lib/a": "lib/a" } }, /are equal/],
    [{ src: { "lib/a.ts": "features/a" } }, /a file needs a file/],
    [{ src: { "lib/a.ts": "features/a.mjs" } }, /same extension/],
    [{ repo: { [`${WEB}/public/workshops/${ESG}`]: `${WEB}/public/workshops/esg` } }, /public addresses/],
    [{ repo: { [`${WEB}/content/skills/esg-nachweise`]: `${WEB}/content/skills/esg` } }, /public addresses/],
    [{ src: { "lib/a": "lib/b" }, repo: { [`${SRC}/lib/a`]: "scripts/a" } }, /listed twice/],
  ];
  for (const [sections, message] of refused) assert.throws(() => relocationTable(sections), message);
});

test("the allowlist lets a named test or builder script change by hand, prints the lines and is spent after the move", () => {
  const file = `${NEW}/${ESG}/case/check.test.ts`;
  const old = `${SRC}/lib/demo-cases/${ESG}/check.test.ts`;
  const handEdit = (tree) => { moveAll(tree); edit(tree, file, '"src", "lib", "demo-cases", "esg-berichte-mit-ki"', '"src", "features", "workshops", "esg-berichte-mit-ki", "case"'); };
  assert.deepEqual(touched(guard(handEdit)), [file]);
  const reason = "joins the case folder from single words";
  const line = {
    reason,
    before: 'const RUNS = join(SITE, "src", "lib", "demo-cases", "esg-berichte-mit-ki");',
    after: 'const RUNS = join(SITE, "src", "features", "workshops", "esg-berichte-mit-ki", "case");',
  };
  for (const name of [file, old]) {
    const result = guard(handEdit, { handEdited: [{ file: name, ...line }] });
    assert.deepEqual(result.violations, []);
    assert.equal(result.handEdits[0].lines.length, 1);
    assert.match(report({ base: "0".repeat(40), ...result }).join("\n"), /hand edit .*check\.test\.ts {2}\(joins the case folder[^]*line 4 {2}\+ .*"features", "workshops"/);
  }
  // It names one file: the same edit next door still fails.
  const other = guard((tree) => { handEdit(tree); edit(tree, `${NEW}/${ESG}/demo/index.tsx`, "95", "96"); }, { handEdited: [{ file, ...line }] });
  assert.deepEqual(touched(other), [`${NEW}/${ESG}/demo/index.tsx`]);
  // It names one line: a second edit in the same file, or another text in the named line, still fails.
  for (const [from, to] of [["not yet", "never"], ['"case")', '"case", "x")']]) {
    assert.deepEqual(touched(guard((tree) => { handEdit(tree); edit(tree, file, from, to); }, { handEdited: [{ file, ...line }] })), [file]);
  }
  const builder = `workshops/${ESG}/build.mjs`;
  const said = `("run node workshops/${ESG}/build.mjs");`;
  assert.deepEqual(guard((tree) => { moveAll(tree); edit(tree, builder, "console.log", "console.info"); }, { handEdited: [{ file: builder, builder: true, reason, before: 'console.log("run node scripts/workshop04/build.mjs");', after: `console.info${said}` }] }).violations, []);

  const python = "scripts/workshop05/capture.py";
  const withPython = { ...BEFORE, [python]: 'KIT = os.path.join(REPO, "scripts", "workshop04", "kit")\n' };
  const pythonEdit = (tree) => { moveAll(tree, withPython); tree[python] = 'KIT = os.path.join(REPO, "workshops", "esg-berichte-mit-ki", "kit")\n'; };
  assert.deepEqual(touched(guard(pythonEdit, { before: withPython })), [python]);
  assert.deepEqual(guard(pythonEdit, { before: withPython, handEdited: [{ file: python, builder: true, reason, before: withPython[python], after: 'KIT = os.path.join(REPO, "workshops", "esg-berichte-mit-ki", "kit")' }] }).violations, []);

  // Unused: reported as removable, never a failure.
  const unused = guard((tree) => moveAll(tree), { handEdited: [{ file, ...line }] });
  assert.deepEqual(unused.violations, []);
  assert.deepEqual(unused.notes.removableHandEdits, [file]);
  // After the merge a forgotten entry opens nothing.
  const before = {};
  moveAll(before);
  const later = guard((tree) => { tree[file] += "// neu\n"; }, { before, handEdited: [{ file, reason, before: "// alt", after: "// neu" }] });
  assert.deepEqual(touched(later), [file]);
});

test("a declared move out of every protected place is refused, and a public address is not a path", () => {
  const take = `${SRC}/lib/demo-cases/${ESG}/claude-app/de-schritt-1.json`;
  const out = `${WEB}/content/schritt-1.json`;
  const moved = guard((tree) => { tree[out] = tree[take]; delete tree[take]; }, { sections: { repo: { [take]: out } } });
  assert.deepEqual(touched(moved), [take]);
  assert.match(moved.violations[0].reason, /no rule of this guard protects/);

  const page = `${SRC}/lib/workshops-esg-reporting.ts`;
  const before = { ...BEFORE, [`workshops/${ESG}/build.mjs`]: "x\n", [page]: `export const base = "/workshops/${ESG}";\n` };
  const renamed = guard((tree) => {
    tree["workshops/esg-neu/build.mjs"] = "x\n";
    delete tree[`workshops/${ESG}/build.mjs`];
    edit(tree, page, `/workshops/${ESG}`, "/workshops/esg-neu");
  }, { before, sections: { repo: { [`workshops/${ESG}`]: "workshops/esg-neu" } } });
  assert.deepEqual(touched(renamed), [page]);
});

test("the allowlist refuses anything but tests and named builder scripts", () => {
  const reason = "a reason that is long enough";
  const refused = [
    { file: `${SRC}/lib/workshops-audit.ts`, reason },
    { file: `${SRC}/lib/workshops-audit.ts`, builder: true, reason },
    { file: "scripts/workshop05/build-kit.mjs", reason },
    { file: "scripts/workshop05/kit/pruefen.mjs", builder: true, reason },
    { file: "scripts/workshop05/kit/pruefen.py", builder: true, reason },
    { file: "scripts/workshop05/takes.json", builder: true, reason },
    { file: `${WEB}/public/workshops/${ESG}/a.test.mjs`, reason },
    { file: "scripts/__tests__/*.test.mjs", reason },
    { file: "scripts/__tests__/workshop05-oracle.test.mjs" },
  ];
  const line = { before: "alt", after: "neu" };
  for (const entry of refused) assert.throws(() => guard(() => {}, { handEdited: [{ ...line, ...entry }] }), /HAND_EDITED list is not usable/, JSON.stringify(entry));
  const good = { file: "scripts/__tests__/workshop05-oracle.test.mjs", reason };
  assert.doesNotThrow(() => guard(() => {}, { handEdited: [{ ...line, ...good }] }));
  assert.throws(() => guard(() => {}, { handEdited: [good] }), /exact old and new line/);
});

test("every file of the six earlier workshops is guarded where it lies today, and workshop 07 is not", () => {
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter(Boolean);
  const own = "ursachen-mit-ki-finden";
  const homes = ["workshops", `${WEB}/src/features/workshops`, `${WEB}/content/recordings`, `${WEB}/public/workshops`];
  const slugs = readdirSync(path.join(root, `${WEB}/public/workshops`), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).filter((name) => name !== own);
  const inHomes = (slug) => tracked.filter((file) => homes.some((home) => file.startsWith(`${home}/${slug}/`)));
  const touchedBy = (list) => classify({ changes: list.map((file) => ({ status: "M", path: file })), baseFiles: tracked }).violations.map((violation) => violation.path);
  assert.equal(slugs.length, 6);
  for (const slug of slugs) {
    const files = inHomes(slug);
    assert.ok(files.length > 20, `${slug} has files`);
    assert.deepEqual(touchedBy(files).sort(), files.sort(), slug);
  }
  assert.deepEqual(touchedBy(inHomes(own)), []);
});

test("the committed table and list are usable", () => {
  assert.doesNotThrow(() => relocationTable({ src: SRC_MOVES, repo: REPO_MOVES }));
  assert.doesNotThrow(() => classify({ changes: [], baseFiles: [], handEdited: HAND_EDITED }));
});

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.test", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.test" } });
}

test("without origin/main the guard fails loudly instead of passing", () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), "w07-freeze-"));
  try {
    git(repo, "init", "-q", "-b", "main");
    writeFileSync(path.join(repo, "a.txt"), "a");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "a");
    assert.throws(() => mergeBase(repo), /cannot compute git merge-base HEAD origin\/main/);
    assert.throws(() => runFreezeGuard(repo), /never passes without it/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test("in a real repository it finds a committed, an uncommitted and an untracked change", () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), "w07-freeze-"));
  try {
    git(repo, "init", "-q", "-b", "main");
    mkdirSync(path.join(repo, "scripts/workshop05"), { recursive: true });
    mkdirSync(path.join(repo, "scripts/workshop06"), { recursive: true });
    writeFileSync(path.join(repo, "scripts/workshop05/a.mjs"), "a");
    writeFileSync(path.join(repo, "scripts/workshop06/b.mjs"), "b");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "base");
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
    git(repo, "checkout", "-q", "-b", "feature");
    mkdirSync(path.join(repo, "scripts/workshop07"), { recursive: true });
    writeFileSync(path.join(repo, "scripts/workshop07/own.mjs"), "own");
    writeFileSync(path.join(repo, "scripts/workshop05/a.mjs"), "changed and committed");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "touches 05");
    writeFileSync(path.join(repo, "scripts/workshop06/b.mjs"), "changed, not committed");
    writeFileSync(path.join(repo, "scripts/workshop05/untracked.mjs"), "new");
    const outcome = runFreezeGuard(repo);
    assert.deepEqual(outcome.violations.map((violation) => violation.path).sort(), ["scripts/workshop05/a.mjs", "scripts/workshop05/untracked.mjs", "scripts/workshop06/b.mjs"]);
    assert.ok(!outcome.violations.some((violation) => violation.path.startsWith("scripts/workshop07")));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test("in a real repository a declared move passes, and one more edited character fails", () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), "w07-freeze-"));
  const table = relocationTable({ repo: { "scripts/workshop05": "workshops/audit" } });
  const options = { table, handEdited: [] };
  try {
    git(repo, "init", "-q", "-b", "main");
    mkdirSync(path.join(repo, "scripts/workshop05"), { recursive: true });
    mkdirSync(path.join(repo, "workshops"), { recursive: true });
    writeFileSync(path.join(repo, "scripts/workshop05/a.mjs"), 'import "./prüfung.mjs";\n// node scripts/workshop05/a.mjs\n');
    writeFileSync(path.join(repo, "scripts/workshop05/prüfung.mjs"), "// Größe\n");
    writeFileSync(path.join(repo, "scripts/workshop05/leer.csv"), "");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "base");
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
    renameSync(path.join(repo, "scripts/workshop05"), path.join(repo, "workshops/audit"));
    writeFileSync(path.join(repo, "workshops/audit/a.mjs"), 'import "./prüfung.mjs";\n// node workshops/audit/a.mjs\n');
    const untracked = runFreezeGuard(repo, options);
    assert.deepEqual(untracked.violations, []);
    assert.equal(untracked.relocated, 3);
    git(repo, "add", "-A");
    git(repo, "commit", "-q", "-m", "move");
    assert.deepEqual(runFreezeGuard(repo, options).violations, []);
    assert.equal(runFreezeGuard(repo, { table: relocationTable({}), handEdited: [] }).violations.length, 3, "the same move without a table line");
    writeFileSync(path.join(repo, "workshops/audit/prüfung.mjs"), "// Grösse\n");
    const edited = runFreezeGuard(repo, options);
    assert.deepEqual(edited.violations.map((violation) => violation.path), ["workshops/audit/prüfung.mjs"]);
    assert.deepEqual(edited.violations[0].lines[0], { line: 1, before: "// Größe", after: "// Grösse" });
    writeFileSync(path.join(repo, "workshops/audit/prüfung.mjs"), "// Größe\n");
    chmodSync(path.join(repo, "workshops/audit/a.mjs"), 0o755);
    assert.match(runFreezeGuard(repo, options).violations[0].reason, /file mode/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test("the command exits 2 without a merge base", () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), "w07-freeze-"));
  try {
    git(repo, "init", "-q", "-b", "main");
    mkdirSync(path.join(repo, "scripts/workshop07"), { recursive: true });
    for (const name of ["freeze.mjs", "relocated-text.mjs", "relocations.mjs"]) copyFileSync(new URL(`../${name}`, import.meta.url), path.join(repo, "scripts/workshop07", name));
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "a");
    const run = spawnSync(process.execPath, [path.join(repo, "scripts/workshop07/freeze.mjs")], { encoding: "utf8" });
    assert.equal(run.status, 2);
    assert.match(run.stderr, /never passes without it/);
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
    assert.equal(spawnSync(process.execPath, [path.join(repo, "scripts/workshop07/freeze.mjs")]).status, 0);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
