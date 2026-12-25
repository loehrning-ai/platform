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

/** Paths relative to packages/website/src: the format of the restructure maps, so a map's JSON can be pasted here. */
export const SRC_MOVES = {
  // One folder per workshop: the demo, its case, its registry modules and its stage scene.
  "components/demos/ki-prognosen-einschaetzen": "features/workshops/ki-prognosen-einschaetzen/demo",
  "lib/demo-cases/ki-prognosen-einschaetzen": "features/workshops/ki-prognosen-einschaetzen/case",
  "lib/workshops-forecasting-kit.ts": "features/workshops/ki-prognosen-einschaetzen/kit.ts",
  "lib/workshops-forecasting.test.ts": "features/workshops/ki-prognosen-einschaetzen/workshop.test.ts",
  "components/plakat/hero-cone.css": "features/workshops/ki-prognosen-einschaetzen/hero/hero-cone.css",
  "components/plakat/hero-cone-scene.tsx": "features/workshops/ki-prognosen-einschaetzen/hero/hero-cone-scene.tsx",
  "components/plakat/hero-cone-scene.test.tsx": "features/workshops/ki-prognosen-einschaetzen/hero/hero-cone-scene.test.tsx",

  "components/demos/geschaeftsberichte-mit-ki-lesen": "features/workshops/geschaeftsberichte-mit-ki-lesen/demo",
  "lib/demo-cases/geschaeftsberichte-mit-ki-lesen": "features/workshops/geschaeftsberichte-mit-ki-lesen/case",
  "components/plakat/hero-trace.css": "features/workshops/geschaeftsberichte-mit-ki-lesen/hero/hero-trace.css",
  "components/plakat/hero-trace-scene.tsx": "features/workshops/geschaeftsberichte-mit-ki-lesen/hero/hero-trace-scene.tsx",
  "components/plakat/hero-trace-scene.test.tsx": "features/workshops/geschaeftsberichte-mit-ki-lesen/hero/hero-trace-scene.test.tsx",

  "components/demos/datenbereitschaft-fuer-ki": "features/workshops/datenbereitschaft-fuer-ki/demo",
  "lib/demo-cases/datenbereitschaft-fuer-ki": "features/workshops/datenbereitschaft-fuer-ki/case",
  "lib/workshops-data-readiness.ts": "features/workshops/datenbereitschaft-fuer-ki/workshop.ts",
  "lib/workshops-data-readiness.test.ts": "features/workshops/datenbereitschaft-fuer-ki/workshop.test.ts",
  "components/plakat/hero-mend.css": "features/workshops/datenbereitschaft-fuer-ki/hero/hero-mend.css",
  "components/plakat/hero-mend-scene.tsx": "features/workshops/datenbereitschaft-fuer-ki/hero/hero-mend-scene.tsx",
  "components/plakat/hero-mend-scene.test.tsx": "features/workshops/datenbereitschaft-fuer-ki/hero/hero-mend-scene.test.tsx",

  "components/demos/esg-berichte-mit-ki": "features/workshops/esg-berichte-mit-ki/demo",
  "lib/demo-cases/esg-berichte-mit-ki": "features/workshops/esg-berichte-mit-ki/case",
  "lib/workshops-esg-reporting.ts": "features/workshops/esg-berichte-mit-ki/workshop.ts",
  "lib/workshops-esg-reporting-kit.ts": "features/workshops/esg-berichte-mit-ki/kit.ts",
  "lib/workshops-esg-reporting.test.ts": "features/workshops/esg-berichte-mit-ki/workshop.test.ts",
  "lib/workshops-esg-reporting-deck.test.ts": "features/workshops/esg-berichte-mit-ki/deck.test.ts",
  "components/plakat/hero-weave.css": "features/workshops/esg-berichte-mit-ki/hero/hero-weave.css",
  "components/plakat/hero-weave-scene.tsx": "features/workshops/esg-berichte-mit-ki/hero/hero-weave-scene.tsx",
  "components/plakat/hero-weave-scene.test.tsx": "features/workshops/esg-berichte-mit-ki/hero/hero-weave-scene.test.tsx",

  "components/demos/audit-vorbereitung-mit-ki": "features/workshops/audit-vorbereitung-mit-ki/demo",
  "lib/demo-cases/audit-vorbereitung-mit-ki": "features/workshops/audit-vorbereitung-mit-ki/case",
  "lib/workshops-audit.ts": "features/workshops/audit-vorbereitung-mit-ki/workshop.ts",
  "lib/workshops-audit-kit.ts": "features/workshops/audit-vorbereitung-mit-ki/kit.ts",
  "lib/workshops-audit.test.ts": "features/workshops/audit-vorbereitung-mit-ki/workshop.test.ts",
  "lib/workshops-audit-deck.test.ts": "features/workshops/audit-vorbereitung-mit-ki/deck.test.ts",
  "components/plakat/hero-links.css": "features/workshops/audit-vorbereitung-mit-ki/hero/hero-links.css",
  "components/plakat/hero-links-scene.tsx": "features/workshops/audit-vorbereitung-mit-ki/hero/hero-links-scene.tsx",
  "components/plakat/hero-links-scene.test.tsx": "features/workshops/audit-vorbereitung-mit-ki/hero/hero-links-scene.test.tsx",

  "components/demos/angebote-mit-ki-vergleichen": "features/workshops/angebote-mit-ki-vergleichen/demo",
  "lib/demo-cases/angebote-mit-ki-vergleichen": "features/workshops/angebote-mit-ki-vergleichen/case",
  "lib/workshops-offers.ts": "features/workshops/angebote-mit-ki-vergleichen/workshop.ts",
  "lib/workshops-offers-kit.ts": "features/workshops/angebote-mit-ki-vergleichen/kit.ts",
  "lib/workshops-offers.test.ts": "features/workshops/angebote-mit-ki-vergleichen/workshop.test.ts",
  "components/plakat/hero-converge.css": "features/workshops/angebote-mit-ki-vergleichen/hero/hero-converge.css",
  "components/plakat/hero-converge-scene.tsx": "features/workshops/angebote-mit-ki-vergleichen/hero/hero-converge-scene.tsx",
  "components/plakat/hero-converge-scene.test.tsx": "features/workshops/angebote-mit-ki-vergleichen/hero/hero-converge-scene.test.tsx",

  "components/demos/ursachen-mit-ki-finden": "features/workshops/ursachen-mit-ki-finden/demo",
  "lib/demo-cases/ursachen-mit-ki-finden": "features/workshops/ursachen-mit-ki-finden/case",
  "lib/workshops-root-cause.ts": "features/workshops/ursachen-mit-ki-finden/workshop.ts",
  "lib/workshops-root-cause-kit.ts": "features/workshops/ursachen-mit-ki-finden/kit.ts",
  "lib/workshops-root-cause.test.ts": "features/workshops/ursachen-mit-ki-finden/workshop.test.ts",
  "lib/workshops-root-cause-deck.test.ts": "features/workshops/ursachen-mit-ki-finden/deck.test.ts",
  "components/plakat/hero-roots.css": "features/workshops/ursachen-mit-ki-finden/hero/hero-roots.css",
  "components/plakat/hero-roots-scene.tsx": "features/workshops/ursachen-mit-ki-finden/hero/hero-roots-scene.tsx",
  "components/plakat/hero-roots-scene.test.tsx": "features/workshops/ursachen-mit-ki-finden/hero/hero-roots-scene.test.tsx",

  // Shared by all workshops. These files are not frozen; they are listed because frozen files import them.
  "components/workshops": "features/workshops/components",
  "components/plakat/hero-motion.tsx": "features/workshops/components/hero-motion.tsx",
  "components/plakat/hero-motion.test.tsx": "features/workshops/components/hero-motion.test.tsx",
  "app/workshops/workshop-copy.ts": "features/workshops/components/workshop-copy.ts",
  "app/workshops/workshop-title.ts": "features/workshops/components/workshop-title.ts",
  "app/workshops/workshops-content.tsx": "features/workshops/components/workshops-content.tsx",
  "app/workshops/workshops-content.test.tsx": "features/workshops/components/workshops-content.test.tsx",
  "app/workshops/[slug]/workshop-detail-content.tsx": "features/workshops/components/workshop-detail-content.tsx",
  "app/workshops/[slug]/workshop-detail-content.test.tsx": "features/workshops/components/workshop-detail-content.test.tsx",
  "app/workshops/[slug]/workshop-material-link.tsx": "features/workshops/components/workshop-material-link.tsx",
  "app/workshops/[slug]/workshop-material-link.test.tsx": "features/workshops/components/workshop-material-link.test.tsx",

  "components/demos/shell": "features/workshops/demos/components/shell",
  "components/demos/hub": "features/workshops/demos/components/hub",
  "components/demos/take-home": "features/workshops/demos/components/take-home",
  "components/demos/glas": "features/workshops/demos/components/glas",
  "components/demos/claude-scene": "features/workshops/demos/components/claude-scene",
  "components/demos/demo-contract.test.ts": "features/workshops/demos/components/demo-contract.test.ts",
  "components/demos/demo-open-tracker.tsx": "features/workshops/demos/components/demo-open-tracker.tsx",
  "components/demos/demo-page.tsx": "features/workshops/demos/components/demo-page.tsx",
  "components/demos/engagement-tracker.tsx": "features/workshops/demos/components/engagement-tracker.tsx",
  "components/demos/engagement-tracker.test.tsx": "features/workshops/demos/components/engagement-tracker.test.tsx",

  "lib/demo-beats.ts": "features/workshops/demos/lib/demo-beats.ts",
  "lib/demo-beats.test.ts": "features/workshops/demos/lib/demo-beats.test.ts",
  "lib/demo-intro.ts": "features/workshops/demos/lib/demo-intro.ts",
  "lib/demo-intro.test.ts": "features/workshops/demos/lib/demo-intro.test.ts",
  "lib/demo-intros.ts": "features/workshops/demos/lib/demo-intros.ts",
  "lib/demo-keys.ts": "features/workshops/demos/lib/demo-keys.ts",
  "lib/demo-keys.test.ts": "features/workshops/demos/lib/demo-keys.test.ts",
  "lib/demo-sentences.ts": "features/workshops/demos/lib/demo-sentences.ts",
  "lib/demo-sentences.test.ts": "features/workshops/demos/lib/demo-sentences.test.ts",
  "lib/demo-takehome.ts": "features/workshops/demos/lib/demo-takehome.ts",
  "lib/demo-takehome.server.ts": "features/workshops/demos/lib/demo-takehome.server.ts",
  "lib/demo-takehome.test.ts": "features/workshops/demos/lib/demo-takehome.test.ts",
  "lib/demo-tiles": "features/workshops/demos/lib/demo-tiles",
  "lib/demos-ui-copy.ts": "features/workshops/demos/lib/demos-ui-copy.ts",
  "lib/glas.ts": "features/workshops/demos/lib/glas.ts",
  "lib/glas.test.ts": "features/workshops/demos/lib/glas.test.ts",
  "lib/glas-motion.ts": "features/workshops/demos/lib/glas-motion.ts",
  "lib/claude-runs.ts": "features/workshops/demos/lib/claude-runs.ts",
  "lib/claude-runs.test.ts": "features/workshops/demos/lib/claude-runs.test.ts",
  "lib/claude-scenes.ts": "features/workshops/demos/lib/claude-scenes.ts",
  "lib/claude-ui.ts": "features/workshops/demos/lib/claude-ui.ts",

  "lib/workshops.ts": "features/workshops/catalog/workshops.ts",
  "lib/workshops.test.ts": "features/workshops/catalog/workshops.test.ts",
  "lib/workshops-frame.test.ts": "features/workshops/catalog/workshops-frame.test.ts",
  "lib/workshops-kit.test.ts": "features/workshops/catalog/workshops-kit.test.ts",
  "lib/workshops-static-links.test.ts": "features/workshops/catalog/workshops-static-links.test.ts",
  "lib/workshop-kit.ts": "features/workshops/catalog/workshop-kit.ts",
  "lib/workshop-objectives.ts": "features/workshops/catalog/workshop-objectives.ts",
  "lib/workshop-objectives.test.ts": "features/workshops/catalog/workshop-objectives.test.ts",
  "lib/workshop-stage.ts": "features/workshops/catalog/workshop-stage.ts",
  "lib/workshop-stage.test.ts": "features/workshops/catalog/workshop-stage.test.ts",
  "lib/demos.ts": "features/workshops/catalog/demos.ts",
  "lib/demos.test.ts": "features/workshops/catalog/demos.test.ts",
  "lib/demo-cases/evidence-lockstep.test.ts": "features/workshops/catalog/evidence-lockstep.test.ts",
  "lib/deck-keys-copy.ts": "features/workshops/catalog/deck-keys-copy.ts",
  "lib/deck-keys-copy.test.ts": "features/workshops/catalog/deck-keys-copy.test.ts",
  "app/skills/_lib": "lib/skills",
};

/**
 * Paths relative to the repository root, for everything outside packages/website/src: the builder folders and their
 * tests, and recorded runs that leave src (old path "packages/website/src/...", new path "packages/website/content/...").
 * Nothing under packages/website/public can be listed: its paths are public addresses.
 */
export const REPO_MOVES = {
  // Recorded Claude runs leave src; the hand-written scene module of each demo stays in its case folder.
  "packages/website/src/lib/demo-cases/angebote-mit-ki-vergleichen/claude-runs/index.ts": "packages/website/src/features/workshops/angebote-mit-ki-vergleichen/case/claude-runs.ts",
  "packages/website/src/lib/demo-cases/angebote-mit-ki-vergleichen/claude-runs": "packages/website/content/recordings/angebote-mit-ki-vergleichen/claude-runs",
  "packages/website/src/lib/demo-cases/audit-vorbereitung-mit-ki/claude-runs/index.ts": "packages/website/src/features/workshops/audit-vorbereitung-mit-ki/case/claude-runs.ts",
  "packages/website/src/lib/demo-cases/audit-vorbereitung-mit-ki/claude-runs": "packages/website/content/recordings/audit-vorbereitung-mit-ki/claude-runs",
  "packages/website/src/lib/demo-cases/datenbereitschaft-fuer-ki/claude-runs/index.ts": "packages/website/src/features/workshops/datenbereitschaft-fuer-ki/case/claude-runs.ts",
  "packages/website/src/lib/demo-cases/datenbereitschaft-fuer-ki/claude-runs": "packages/website/content/recordings/datenbereitschaft-fuer-ki/claude-runs",
  "packages/website/src/lib/demo-cases/esg-berichte-mit-ki/claude-app": "packages/website/content/recordings/esg-berichte-mit-ki/claude-app",
  "packages/website/src/lib/demo-cases/geschaeftsberichte-mit-ki-lesen/claude-runs/index.ts": "packages/website/src/features/workshops/geschaeftsberichte-mit-ki-lesen/case/claude-runs.ts",
  "packages/website/src/lib/demo-cases/geschaeftsberichte-mit-ki-lesen/claude-runs": "packages/website/content/recordings/geschaeftsberichte-mit-ki-lesen/claude-runs",
  "packages/website/src/lib/demo-cases/ki-prognosen-einschaetzen/claude-runs/index.ts": "packages/website/src/features/workshops/ki-prognosen-einschaetzen/case/claude-runs.ts",
  "packages/website/src/lib/demo-cases/ki-prognosen-einschaetzen/claude-runs": "packages/website/content/recordings/ki-prognosen-einschaetzen/claude-runs",
  "packages/website/src/lib/demo-cases/ursachen-mit-ki-finden/claude-runs/index.ts": "packages/website/src/features/workshops/ursachen-mit-ki-finden/case/claude-runs.ts",
  "packages/website/src/lib/demo-cases/ursachen-mit-ki-finden/claude-runs": "packages/website/content/recordings/ursachen-mit-ki-finden/claude-runs",

  // One builder folder per workshop, named like the workshop's public folder.
  "scripts/workshop01": "workshops/ki-prognosen-einschaetzen",
  "scripts/workshop04": "workshops/esg-berichte-mit-ki",
  "scripts/workshop05": "workshops/audit-vorbereitung-mit-ki",
  "scripts/workshop06": "workshops/angebote-mit-ki-vergleichen",
  "scripts/workshop07": "workshops/ursachen-mit-ki-finden",
  "scripts/course03": "workshops/datenbereitschaft-fuer-ki",
  "scripts/export-data-readiness-workshop.mjs": "workshops/datenbereitschaft-fuer-ki/export-data-readiness-workshop.mjs",
  "scripts/workshops": "workshops/shared",
  "scripts/demos/record-claude-run.mjs": "workshops/shared/record-claude-run.mjs",
  "scripts/demos/import-measured-run.mjs": "workshops/shared/import-measured-run.mjs",
  "scripts/__tests__/course03-builder-escaping.test.mjs": "workshops/datenbereitschaft-fuer-ki/__tests__/builder-escaping.test.mjs",
  "scripts/__tests__/course03-publication.test.mjs": "workshops/datenbereitschaft-fuer-ki/__tests__/publication.test.mjs",
  "scripts/__tests__/deck-engine.test.mjs": "workshops/shared/__tests__/deck-engine.test.mjs",
  "scripts/__tests__/deck-keys.test.mjs": "workshops/shared/__tests__/deck-keys.test.mjs",
  "scripts/__tests__/record-claude-run.test.mjs": "workshops/shared/__tests__/record-claude-run.test.mjs",
  "scripts/__tests__/sync-frame.test.mjs": "workshops/shared/__tests__/sync-frame.test.mjs",
  "scripts/__tests__/workshop04-publication.test.mjs": "workshops/esg-berichte-mit-ki/__tests__/publication.test.mjs",
  "scripts/__tests__/workshop05-glyphs.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/glyphs.test.mjs",
  "scripts/__tests__/workshop05-kit-answers.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/kit-answers.test.mjs",
  "scripts/__tests__/workshop05-kit-labels.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/kit-labels.test.mjs",
  "scripts/__tests__/workshop05-lockstep.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/lockstep.test.mjs",
  "scripts/__tests__/workshop05-motion.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/motion.test.mjs",
  "scripts/__tests__/workshop05-oracle.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/oracle.test.mjs",
  "scripts/__tests__/workshop05-polls.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/polls.test.mjs",
  "scripts/__tests__/workshop05-register.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/register.test.mjs",
  "scripts/__tests__/workshop05-sources.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/sources.test.mjs",
  "scripts/__tests__/workshop05-take-render.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/take-render.test.mjs",
  "scripts/__tests__/workshop05-take-verdict.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/take-verdict.test.mjs",
  "scripts/__tests__/workshop05-takes.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/takes.test.mjs",
  "scripts/__tests__/workshop05-visual.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/visual.test.mjs",
  "scripts/__tests__/workshop05-w05js.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/w05js.test.mjs",
  "scripts/__tests__/workshop05-words.test.mjs": "workshops/audit-vorbereitung-mit-ki/__tests__/words.test.mjs",
  "scripts/__tests__/workshop07-cloudflare-data.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/cloudflare-data.test.mjs",
  "scripts/__tests__/workshop07-freeze.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/freeze.test.mjs",
  "scripts/__tests__/workshop07-kit-answers.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/kit-answers.test.mjs",
  "scripts/__tests__/workshop07-kit-connect.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/kit-connect.test.mjs",
  "scripts/__tests__/workshop07-kit-health.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/kit-health.test.mjs",
  "scripts/__tests__/workshop07-kit-labels.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/kit-labels.test.mjs",
  "scripts/__tests__/workshop07-kit-robust.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/kit-robust.test.mjs",
  "scripts/__tests__/workshop07-kit-short.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/kit-short.test.mjs",
  "scripts/__tests__/workshop07-kit-wording.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/kit-wording.test.mjs",
  "scripts/__tests__/workshop07-layout.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/layout.test.mjs",
  "scripts/__tests__/workshop07-oracle.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/oracle.test.mjs",
  "scripts/__tests__/workshop07-qr.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/qr.test.mjs",
  "scripts/__tests__/workshop07-skill-editions.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/skill-editions.test.mjs",
  "scripts/__tests__/workshop07-takes.test.mjs": "workshops/ursachen-mit-ki-finden/__tests__/takes.test.mjs",
};

/**
 * Single lines of earlier workshops whose path logic has to change by hand because they build a path at runtime, so no
 * line of the table explains the edit. `before` and `after` are the exact lines (indentation aside); any other edit to
 * the file still fails. Allowed in a test (*.test.ts, *.test.tsx, *.test.mjs), or in a builder script (.mjs, .py) when
 * the entry says `builder: true`. `file` is the old or the new path from the repository root. The guard prints every
 * used entry on every run, and an entry counts only while a relocation is under way.
 */
export const HAND_EDITED = [
  {
    file: "packages/website/src/features/workshops/audit-vorbereitung-mit-ki/demo/static-privacy.test.ts",
    reason: "a regex names the case folder; left alone it would match no import any more and the test would pass unseen",
    before: String.raw`if (/demo-cases\/audit-vorbereitung-mit-ki\/(kit|oracle|vocab|lines|copy|model)$/.test(from as string)) {`,
    after: String.raw`if (/audit-vorbereitung-mit-ki\/case\/(kit|oracle|vocab|lines|copy|model)$/.test(from as string)) {`,
  },
  {
    file: "packages/website/src/features/workshops/audit-vorbereitung-mit-ki/deck.test.ts",
    reason: "a comment names the builder tests with a wildcard",
    before: String.raw`* scripts/__tests__/workshop05-*.test.mjs.`,
    after: String.raw`* workshops/audit-vorbereitung-mit-ki/__tests__/.`,
  },
  {
    file: "workshops/audit-vorbereitung-mit-ki/__tests__/takes.test.mjs",
    reason: "a regex names the recordings folder of the builder",
    before: String.raw`assert.match(plain[0], /--prompt-file scripts\/workshop05\/recordings\/prompts\/prompt-en-chain-1\.txt/);`,
    after: String.raw`assert.match(plain[0], /--prompt-file workshops\/audit-vorbereitung-mit-ki\/recordings\/prompts\/prompt-en-chain-1\.txt/);`,
  },
  {
    file: "workshops/ki-prognosen-einschaetzen/build-kit.mjs",
    builder: true,
    reason: "joins the path of kit-series.ts from SLUG at runtime",
    before: String.raw`out.set(path.join(SITE, "src/lib/demo-cases", SLUG, "kit-series.ts"), Buffer.from(kitSeriesSource(), "utf8"));`,
    after: String.raw`out.set(path.join(SITE, "src/features/workshops", SLUG, "case/kit-series.ts"), Buffer.from(kitSeriesSource(), "utf8"));`,
  },
  {
    file: "workshops/audit-vorbereitung-mit-ki/build-kit.mjs",
    builder: true,
    reason: "joins the path of kit.ts from SLUG at runtime",
    before: String.raw`export const KIT_TS_PATH = path.join(WEBSITE, "src/lib/demo-cases", SLUG, "kit.ts");`,
    after: String.raw`export const KIT_TS_PATH = path.join(WEBSITE, "src/features/workshops", SLUG, "case/kit.ts");`,
  },
  {
    file: "workshops/audit-vorbereitung-mit-ki/recordings/recipe.mjs",
    builder: true,
    reason: "joins the path of the claude-runs folder from SLUG at runtime",
    before: String.raw`export const RUNS_DIR = path.join(REPO_ROOT, "packages/website/src/lib/demo-cases", SLUG, "claude-runs");`,
    after: String.raw`export const RUNS_DIR = path.join(REPO_ROOT, "packages/website/content/recordings", SLUG, "claude-runs");`,
  },
  {
    file: "workshops/datenbereitschaft-fuer-ki/demo/capture.py",
    builder: true,
    reason: "joins the path of the builder kit from single folder names",
    before: String.raw`KIT = os.path.join(REPO, "scripts", "course03", "builder", "kit", "builder")`,
    after: String.raw`KIT = os.path.join(REPO, "workshops", "datenbereitschaft-fuer-ki", "builder", "kit", "builder")`,
  },
];
