# Demos v4: Glas, the intro card and the Claude scene

The demos under `/demos`, one per workshop, run on the v4 shell. It is built
on **Glas**, a glass material system for the demos only. The older v3 shell
(beat rail, square Werkstatt look) still exists for a demo that has not opted
in to v4; today no demo uses it. This page is the short map; the code comments
carry the detail.

## Where things live

What all demos share is in `src/features/workshops/demos/`. What belongs to
one demo is in its workshop's folder: the components in
`src/features/workshops/<slug>/demo/`, the data, logic and copy in
`src/features/workshops/<slug>/case/`. Paths are inside `packages/website`
unless the table says otherwise.

| What | Path |
|---|---|
| Material, tones, contrast proofs, budget, radii | `src/features/workshops/demos/lib/glas.ts` |
| Springs and their CSS `linear()` twins | `src/features/workshops/demos/lib/glas-motion.ts` |
| Components and the only stylesheet that may draw glass | `src/features/workshops/demos/components/glas/` (`index.ts` exports everything, `glas.css` holds the look) |
| v4 page, stage and dock | `src/features/workshops/demos/components/shell/demo-page-v4.tsx`, `glas-demo-stage.tsx`, `shell-v4.css` |
| Intro card data per demo, and which shell it runs | `src/features/workshops/<slug>/case/intro.ts` (`SHELL`, `INTRO`), collected in `src/features/workshops/demos/lib/demo-intros.ts` |
| One demo: components and hub tile; data, logic, copy and beats | `src/features/workshops/<slug>/demo/`; `src/features/workshops/<slug>/case/` |
| Demo registry and routes | `src/features/workshops/catalog/demos.ts`, `src/app/demos/<slug>/` |
| Claude scene (replay of a recorded run) | `src/features/workshops/demos/components/claude-scene/` |
| Recordings | `content/recordings/<slug>/claude-runs/`, listed in `src/features/workshops/<slug>/case/claude-runs.ts` (registry: `src/features/workshops/demos/lib/claude-scenes.ts`). Workshop 04 plays its recordings (`content/recordings/esg-berichte-mit-ki/claude-app/`) inside the demo and has no scene. |
| Recorder | `workshops/shared/record-claude-run.mjs` (repo root) |
| Hub in Glas | `src/app/demos/page.tsx`, `src/features/workshops/demos/components/hub/` (`hub-glas.css`, `demo-tile.css`, `tiles.ts`) |

## Glas in one paragraph

Glas has three materials (`regular`, `clear`, `thin`) and three modes on the
root's `data-glas-mode`: `live` (backdrop blur), `frost` (a pre-blurred
picture of the field, no filter) and `solid` (opaque plates). "Weniger Glas"
gives `frost`; reduced transparency, more contrast and forced colours give
`solid`. Text always sits on a reading plate whose opacity is proven in
`glas.test.ts` to reach 4.5:1 with no credit for blur. At most 3 live layers
show on a phone and 5 on a desktop, the site's nav included; the root hands
out live slots by priority (`GLAS_PRIORITY`). `backdrop-filter` and blur radii
are never animated, nothing loops, and every spring jumps (or crossfades in
150ms) under reduced motion.

Glas overrides the brand's hard-edge rules on demo routes only. The tests
keep the rest of the site as it was: `src/lib/glass.test.ts` lets only
`features/workshops/demos/components/glas/glas.css` set a live `backdrop-filter` (under
`[data-glas-mode="live"] .glas[data-live="on"]`), and `src/features/workshops/demos/lib/glas.test.ts`
fails when a `--glas-` token or `data-glas` appears outside `src/app/demos/`,
the Glas files and components in `src/features/workshops/demos/`, and the
`demo/` and `case/` folders of a workshop.

## The v4 shell

A demo opts in with `export const SHELL = "v4"` in its `intro.ts`; the route
then renders `DemoPageV4` instead of `DemoPageV3`. The clock gains a phase:

- `intro`: the intro card (title, four sentences, a start button that names
  the first action, "Frei ausprobieren") covers the stage. Nothing moves.
- `guided`: the dock shows "Schritt n von m" with the step sentence and
  "Zurück" / "Weiter". The path never locks; a skipped estimate shows
  "Vorschlag übernommen".
- `free`: every control is open, and "Zur Führung" returns to the step.

The v3 keys, deep links (`?beat=`), "Von vorn" and reduced-motion behaviour
carry over unchanged. Beats on v4 follow `validateBeatsV4` in
`src/features/workshops/demos/lib/demo-beats.ts`: a commit first, exactly one own beat, the takehome
last, at most three apply beats and eight in all.

## The Claude scene

Under "Für deinen Claude" each demo may show a replay of one real Claude
Code run with the workshop's skill and kit files, drawn as a desktop window
(a phone window below 900px of container width). The scene plays only on a
press, streams at most 40 characters a second, and clamps waits but never
content. Every take carries its date, model and CLI version, the hashes of
the kit files and the skill digest; the test fails as "stale" when the kit or
the skill changes after recording. Nothing is invented: a take that broke a
rule (denied tools, a missing skill call) stays in `rejected/` and is
counted. A good take that a newer one replaced stays in `replaced/`, with the
reason in `reasons.json`. The scene shows no Anthropic logo and is labelled "Darstellung".

## Copy rules

`scripts/copy-lint.mjs` runs the v4 language rules (`v4-symbol`, `v4-caps`,
`v4-calque`, `v4-tipp`, `v4-jargon`, `v4-long`) on every `intro.ts`, on the
folders of demos whose `SHELL` is `"v4"`, and on the `v4`, `claudeScene`,
`catalog` and `hub` blocks of `src/features/workshops/demos/lib/demos-ui-copy.ts`. Labels may use the
middle dot; sentences may not.

## Checks

- Unit: `src/features/workshops/demos/lib/glas.test.ts`, `src/features/workshops/demos/components/glas/glas.test.tsx`,
  `src/features/workshops/demos/components/shell/beat-clock-v4.test.tsx`, `src/features/workshops/demos/lib/demo-intro.test.ts`,
  `src/features/workshops/demos/lib/claude-runs.test.ts`, `src/features/workshops/demos/components/claude-scene/claude-scene.test.tsx`.
- Scripts, from the repository root: `bun run test:scripts` runs the tests of
  the recorder (`workshops/shared/__tests__/record-claude-run.test.mjs`) and of
  the copy lint (`scripts/__tests__/copy-lint.test.mjs`) with all other script
  tests; `bun run copy:lint` runs the copy lint itself.
- Browser: `tests/e2e/claude-scene.spec.ts`, `tests/e2e/demos.spec.ts`,
  `tests/e2e/demo-v3-shell.spec.ts`, `tests/e2e/demo-v4-shell.spec.ts`;
  `tests/e2e/fixtures/glas-budget.ts`
  counts live layers against `GLAS_LIVE_BUDGET`.
