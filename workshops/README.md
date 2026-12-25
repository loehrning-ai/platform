# Workshop builders

This directory holds the sources and builders of the workshop decks and
practice kits. Each workshop has one folder, named after its page slug, and
`shared/` holds what several workshops use. Nothing here is served. The builders
write the published files to `packages/website/public/workshops/<slug>/`.

The page, the demo, the case and the stage scene of a workshop are application
code. They live in `packages/website/src/features/workshops/<slug>/`. The
recorded Claude runs are JSON in
`packages/website/content/recordings/<slug>/`. The product standard for all of
it is
[workshop-standard.md](../packages/website/docs/workshop-standard.md).

## What a folder contains

- `kit/`, `kit-de/` or `kit-src/`: the source files of the practice kits.
- `deck-src/`, or `source/` in Workshop 06: the sources of the deck.
- `*.mjs`: the builders and checkers. Run them from the repository root.
- `__tests__/`: tests that `bun run test:scripts` finds by itself.

| Workshop | Folder | Main commands |
| --- | --- | --- |
| 01 | `ki-prognosen-einschaetzen/` | `build-kit.mjs` |
| 02 | none | No builder is kept here. Only the published files exist. |
| 03 | `datenbereitschaft-fuer-ki/` | `refresh-published.mjs`, `overrides.mjs`, `export-data-readiness-workshop.mjs` |
| 04 | `esg-berichte-mit-ki/` | `deck-src/build.mjs`, `kit-v3.mjs`, `export-esg-passport.mjs` |
| 05 | `audit-vorbereitung-mit-ki/` | `build-kit.mjs`, `verify-kit.mjs`, `deck-src/build.mjs` |
| 06 | `angebote-mit-ki-vergleichen/` | `build-kit.mjs`, `build-deck.mjs` |
| 07 | `ursachen-mit-ki-finden/` | `build-kit.mjs`, `verify-kit.mjs`, `deck-src/build.mjs`, `record-runs.mjs`, `freeze.mjs` |

`export-data-readiness-workshop.mjs`, `kit-v3.mjs` and
`export-esg-passport.mjs` read a private course source and take its folder as an
argument. `kit-v3.mjs --refresh-published` works without it. The other builders
need only this repository. The comment at the top of a script states its inputs,
its options and the files it writes.

`shared/` contains:

- `deck-engine/`: the engine of the newer decks. `sync-deck-engine.mjs` copies
  it into every deck in its `ENGINE_DECKS` list.
- `deck-keys.js`: the bridge that passes slide keys between a deck and the page
  around it. `sync-deck-keys.mjs` copies it.
- `workshop-frame.css`: the frame of the static pages. `sync-frame.mjs` copies
  it.
- `record-claude-run.mjs`: records real Claude runs for a demo.
- `import-measured-run.mjs`: turns the measured Workshop 04 runs into the
  chat replay of its demo.

## Build and check

A builder without options writes the published files. With `--check` it compares
them with the sources, writes nothing and exits with 1 when they differ:

```bash
node workshops/ursachen-mit-ki-finden/build-kit.mjs
node workshops/ursachen-mit-ki-finden/build-kit.mjs --check
node workshops/shared/sync-deck-engine.mjs --check
```

`bun run ci:static` runs the checks that have a script in the root
`package.json`: `deck-keys:check`, `deck-engine:check`, `workshop05-deck:check`,
`workshop06-kit:check`, `workshop06-deck:check`, `workshop07-kit:check`,
`workshop07-deck:check` and `workshop07-freeze:check`. The kit check of Workshop 07
also needs `python3`. A new builder needs such a script and a line in
`scripts/ci.mjs`.

## Published files are never edited by hand

Do not edit a file under `packages/website/public/workshops/` directly. Change
the source here, run the builder, and commit the source and the output together.
Some builders also write files that the site reads, such as
`packages/website/src/features/workshops/audit-vorbereitung-mit-ki/case/kit.ts`.
A changed public file also needs its row in `ASSET_MANIFEST.json`.

Workshop 03 has one extra path for files that come from the private course
source. Reviewed fixes to them are kept in `datenbereitschaft-fuer-ki/overrides/`
and recorded with `overrides.mjs capture`.

## Earlier workshops are frozen

A new workshop may add its own files and edit a few shared ones, but it must not
change an earlier workshop. `ursachen-mit-ki-finden/freeze.mjs` fails when a
change does. At present every workshop except 07 counts as earlier.

```bash
bun run workshop07-freeze:check
```

The guard compares the working tree and the commits of the branch with the merge
base of `origin/main`, so that branch must be fetched. It covers these places:

- the builder folder in `workshops/`, and `shared/deck-engine/`;
- `packages/website/public/workshops/<slug>/`;
- `packages/website/src/features/workshops/<slug>/`;
- `packages/website/content/recordings/<slug>/`;
- the existing files in `packages/website/content/skills/` and
  `packages/website/content/vorlagen/`.

Files that all workshops share, such as the registry, `ASSET_MANIFEST.json` and
`package.json`, may change. The guard prints them for review. It exits with 1
when it finds a violation and with 2 when it cannot compare.

Comments in the files that `shared/` copies into decks still name
`scripts/workshops/`. They are part of published files and stay as they are.

### Moving a frozen file

A frozen file may change its place only as a declared move:

1. Move the file or folder with `git mv`.
2. Add one line, old path to new path, to
   `ursachen-mit-ki-finden/relocations.mjs`. `SRC_MOVES` takes paths relative to
   `packages/website/src`, `REPO_MOVES` takes paths relative to the repository
   root. When several lines fit a file, the longest one counts.
3. Run the guard.

The moved file may then differ only in the path text that the table explains,
such as an import. JSON, CSV, images, archives, kit folders and every file with a
published copy must stay byte for byte the same. Nothing under
`packages/website/public` can be listed, because those paths are public
addresses.

A test that builds a path while it runs cannot be compared this way. List that
one file in `HAND_EDITED` with a reason. A builder script needs `builder: true` as
well. The guard prints these entries with their changed lines, so a reviewer sees
them.

After the merge the guard names the lines that can be removed and the lines that
must stay.
