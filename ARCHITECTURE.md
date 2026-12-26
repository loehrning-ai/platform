# Architecture

## Current shape

The repository contains one deployable Next.js application at `packages/website`. Root scripts are the stable command contract for local work and CI. The application is build-safe without credentials: optional Supabase, Anthropic, Sentry, and analytics features activate only when explicitly configured. Anthropic-backed exercises depend on the complete Supabase configuration because their durable production quota limiter fails closed without it.

The public-repository boundary is multi-license. Application code is open source, while source-visible editorial and brand material can remain rights-reserved. Route visibility, repository visibility, and reuse permission are separate decisions; `LICENSE_POLICY.md` is the canonical file-level policy.

The root `workspaces` array is an explicit allowlist, not a glob. Every direct real directory under `packages/` must contain a regular `package.json`, must be listed explicitly, and must expose a non-empty `scripts.verify` command. `scripts/verify-workspaces.mjs` also rejects absolute paths, traversal, patterns, duplicate entries, and symlinked workspace roots. This boundary applies equally to JavaScript, Python, and other future tools. `bun run verify:workspace-contract` checks it without executing package code. `bun run verify:workspaces` then runs every allowed package's verification command in declaration order.

The root `bun.lock` is the only JavaScript dependency lockfile. The platform scanner rejects Bun, npm, pnpm, and Yarn lockfiles at every other path, as well as alternative JavaScript lockfiles at the root. Frozen installation is the reproducibility gate for JavaScript packages. A future non-JavaScript workspace may carry its ecosystem-specific lockfile after scanner and license review. Clean production builds use repository-local and system fonts and do not download Google Fonts. Provider credentials are not a build dependency.

## Source layout

`packages/website/src` has four layers. Imports only point downwards.

| Layer | Holds | May import |
| --- | --- | --- |
| `app/` | Routes, metadata, route handlers. `app/en/` is generated. | everything below |
| `features/<area>/` | One product area: its components, logic, copy and tests. | `components/`, `lib/`, and the features listed for it in `packages/website/eslint.config.mjs` |
| `components/` | Shared interface parts: navigation, footer, the home page, `ui/`, `werk/`, `plakat/`. | `lib/` |
| `lib/` | Shared code without an interface: languages, security, Supabase, analytics, search data, the figure renderer. | `lib/` |

Every product area is one folder. A feature uses relative paths or its own `@/features/<area>/` path for its own files. It reads another feature only through that feature's `@/features/` path, because lint checks this form.

| Feature | Holds | May read |
| --- | --- | --- |
| `courses/` | `catalog/` (which courses exist, tracks, completion), `core/` (types, content loading, quizzes), `technical/` (routes and languages of the visual-learning courses), `lesson-engine/`, `widgets/`, `projects/`, `progress/`, `components/` (readers, course hub, certificate pages), `certificate-pdf/`, `discovery/` (machine-readable course data), and one folder for each course with its own code | `workshops/catalog` |
| `books/` | `library/` (the overview), `reader/`, `figures/`, `explorer/`, `book-pdf/`, `lib/` | `courses/progress` |
| `open-source/` | The tool pages and the artifact registry | none |
| `ki-check/` | The self-assessment | `courses/catalog`, `courses/core` |
| `tools/` | `catalog.ts` (every tool and the step of the path it helps with), `hub/` (the page `/werkzeuge`), `crm/` (the example CRM: `workbench/` with the wishes, `app/` and `report/` with its pages, `queries.ts`, and `starter/`, which packs the app people download from `content/tools/eigenes-crm/`), `simulator/` (the workflow simulator with its engine), `review/` (the test of the person who checks), titles and JSON-LD of these pages | none |
| `workshops/` | `catalog/` (the workshop and demo registries), `components/` (workshop pages, stage, kit page), `demos/` (what all demos share: page shell, hub, Glas, Claude scene), and one folder for each workshop | `courses/core` |
| `account/` | `login/`, `overview/` (`/konto`), `privacy/`, `progress-sync/`, `statistics/`, `cv-engine/` (the handover to the hosted tool) | `courses/catalog`, `courses/core`, `courses/progress`, `open-source/lib` |
| `ai-access/` | `mcp/` (tools, resources and bearer check of `/api/mcp`), `agent-store/` (tokens, audit rows), `keys/` (stored provider keys), `chat/`, `consent/`, `settings/` (`/konto/ki`), `help/` | `books/lib`, `courses/catalog`, `courses/core`, `courses/progress`, `open-source/lib`, `workshops/catalog` |
| `blog/` | `articles/<slug>/`, `components/`, `lib/`, `styles/` | `courses/catalog` |
| `about/` | The profile page | none |
| `feedback/` | The feedback form | none |

Lint enforces the direction with `no-restricted-imports` in `packages/website/eslint.config.mjs`. The `reads` list of a feature there is the binding version of the last column. Add an entry only when the dependency is meant to stay. Test files are not linted, so a test may compare two areas.

Four shared places still read features. They are listed in `SHARED_IMPORTS_FEATURE_LEGACY` in the same file, and that list may only shrink:

- `src/components/home/**` puts the home page together from courses, books and demos. It leaves the list when the home page becomes a feature.
- `src/lib/analytics/events.ts` names the events of every feature in one place and turns a lesson id into its number in the course.
- `src/lib/learning-graph/**` connects courses, books, demos and workshops, so it reads all their registries.
- `src/lib/observability/sentry-privacy.ts` needs the course slugs to recognise certificate addresses in error reports.

### Folders outside `src`

- `packages/website/content/` holds authored text: courses, books, skills, templates and the changelog. `content/recordings/<slug>/` holds the recorded Claude runs that the demos replay, as JSON with the files a run wrote. Recordings are evidence and are never edited.
- `packages/website/public/workshops/<slug>/` holds the published decks, kits and pages of a workshop.
- `workshops/<slug>/` at the repository root holds the sources and builders of those published files, and `workshops/shared/` holds what several workshops use. [workshops/README.md](workshops/README.md) describes how to build and check them.
- `scripts/` at the repository root holds verification, release and packaging tools. `packages/website/scripts/` holds the generators and checks of the website.

### Where new work goes

All paths in this table without a root folder are inside `packages/website`.

| New | Code | Content and published files | Registration and route |
| --- | --- | --- | --- |
| Workshop | `src/features/workshops/<slug>/`: `workshop.ts` (registry entry), `kit.ts` (kit page), `hero/` (stage scene) | Sources and builders in `workshops/<slug>/` at the repository root, results in `public/workshops/<slug>/` | `src/features/workshops/catalog/workshops.ts`. The routes `/workshops/<slug>` and `/workshops/<slug>/kit` exist already. Follow [the workshop standard](packages/website/docs/workshop-standard.md). |
| Demo | `src/features/workshops/<slug>/demo/` (components, hub tile) and `src/features/workshops/<slug>/case/` (data, logic, copy, intro) | Recorded runs in `content/recordings/<slug>/claude-runs/` | `src/features/workshops/catalog/demos.ts` and a route folder `src/app/demos/<slug>/`. `src/features/workshops/demos/components/demo-contract.test.ts` checks the folder contract. |
| Course | `src/features/courses/<course>/` for the parts that only this course has | `content/<course>/`, with the English version in `en/`. The visual-learning courses keep their lessons as code in their feature folder. | `src/features/courses/catalog/catalog.ts`, for account-backed courses also `config.ts` and `data.ts` in `src/features/courses/core/`. Routes are in `src/app/<course>/` or `src/app/kurse/open-source/<course>/`. |
| Article | `src/features/blog/articles/<slug>/` | The text sits in the article's `sections/` | `src/features/blog/lib/blog-metadata.ts` first, then `src/app/blog/<slug>/` |
| Browser tool | `src/features/tools/<tool>/`. Calculations are plain functions without React, with their own tests. | The picture `public/tools/<slug>.webp` (16:10) and its record in `ASSET_MANIFEST.json` | `src/features/tools/catalog.ts` and `page-copy.ts`, a route folder `src/app/werkzeuge/<slug>/`, and the path in `src/lib/crawl/contract.ts` and `src/lib/i18n/content-parity.ts` |
| Account page | A folder in `src/features/account/`, or in `src/features/ai-access/` when the page is about the learner's own AI | none | `src/app/konto/<page>/`, with its endpoints in `src/app/api/account/` |
| Product area | A new folder in `src/features/` and a `reads` entry for it in `eslint.config.mjs`. Without the entry lint stops with an error. | `content/<area>/` | `src/app/<area>/` |

A route file reads the locale, builds the metadata and puts components together. Code that a second file needs goes into the feature, because a feature may not import from `src/app`. Pages that are mostly text, such as the help and legal pages, have no feature folder. Never write a file in `src/app/en/` by hand. `bun run --cwd packages/website english-routes:generate` creates that tree from the German routes.

Content registries are the source of truth. The paths are inside `packages/website`:

- `src/features/courses/catalog/catalog.ts` for native courses and linked technical labs;
- `src/features/books/lib/books.ts` for books;
- `src/features/workshops/catalog/workshops.ts` for workshops;
- `src/features/workshops/catalog/demos.ts` for demonstrations;
- `src/features/tools/catalog.ts` for the browser tools under `/werkzeuge`;
- `src/lib/vorlagen/registry.ts` for templates;
- the folders in `content/skills/` for skills, read by `src/lib/skills/registry.ts`;
- `src/features/blog/lib/blog-metadata.ts` for articles;
- `src/features/open-source/lib/artifacts.ts` for future tools, projects, and videos published under the `loehrning-ai` GitHub organization (imported labs stay in `src/features/courses/catalog/catalog.ts`);
- `src/lib/crawl/contract.ts` for public indexing behavior.

New routes must be registered consistently in navigation, crawl policy, sitemap, machine-readable discovery, and tests.
The committed page inventory is generated from the same crawl and artifact
registries. `bun run --cwd packages/website page-inventory:check`
blocks drift; regenerate it only with the package's `page-inventory:generate`
command.

Deployment and runtime operations are documented in
[packages/website/docs/deployment.md](packages/website/docs/deployment.md).
The performance targets for a manual Lighthouse run are defined in
[packages/website/perf-budgets.md](packages/website/perf-budgets.md).

## Asset and media admission boundary

`ASSET_MANIFEST.json` is the reviewed ownership, provenance, licensing, redistribution, and integrity ledger for public assets. `scripts/scaffold-asset.mjs` accepts only an existing normalized repository-relative regular file. It rejects symlinks, path traversal, secret-bearing files, provider state, caches, generated output, and test output. It requires all descriptive metadata from the caller, computes the SHA-256 and exact byte size, and prints one candidate JSON record. It never writes the source file or manifest.

Use the helper only as a deterministic evidence generator. A human must validate the metadata and redistribution rights before adding its output to `ASSET_MANIFEST.json`. The public-tree scanner independently checks recognized assets against the reviewed manifest.

Future video and audio must satisfy [MEDIA_POLICY.md](MEDIA_POLICY.md), including captions, transcript, poster, provenance, license, hash, size, storage, privacy, Content Security Policy, and manual accessibility proof. No remote media origin or broader security-header allowance enters the application through an asset record alone.

Future tools and projects enter the public catalog only through the typed artifact registry. Their mandatory guide covers status, prerequisites, installation, usage, integration, documentation, screenshot dimensions, SHA-256, exact byte size, alternative text, and related learning. Every artifact license and tool/project screenshot must also have a matching `ASSET_MANIFEST.json` entry. `bun run artifact-assets:check` verifies registry metadata, manifest metadata, stored bytes, and cataloged image dimensions before publication. The registry validator fails closed before a partial entry can reach the shared detail-page renderer.

GitHub is the intentional public source-publication dependency for code artifacts. Provider-free runtime describes optional application integrations; it does not make source publication provider-neutral. Every new tool or project requires a public GitHub URL and immutable commit pin without a runtime credential. [ARTIFACT_PUBLICATION.md](ARTIFACT_PUBLICATION.md) defines the two-commit pinning sequence, exact registry shapes, supported launch choices, discovery updates, and proof gates.

## Adding a future module

A future course, code example, or tool belongs in a new workspace only when it has an independent package manifest and a clear runtime boundary. Before adding it:

1. establish ownership and a compatible license for every source file and asset;
2. remove secrets, local paths, internal plans, generated output, and provider state;
3. provide an environment example containing placeholders only;
4. expose a package-level `verify` script that proves its lint, type, test, and build contract without production credentials;
5. add unit, build, and browser proof that does not depend on production credentials;
6. add the package path to the explicit root workspace list;
7. extend the public-tree scanner and asset manifest when new file classes appear;
8. apply the media admission policy when the module contains video or audio;
9. add site navigation and discovery only after the module itself passes all gates.

Python and other non-JavaScript modules use a minimal `package.json` only as the root verification adapter. Its `scripts.verify` command invokes the module's native locked checks; application code and dependencies remain managed by that language's own tooling. This keeps one explicit admission path without pretending every future tool is a JavaScript package.

The root `bun run ci` command (alias `bun run verify`) runs what GitHub runs: application types, lint, application unit tests and one production build. The broader checks run locally with `bun run ci:full`. `bun run verify:workspace-contract` is part of its static group, so a new workspace cannot silently bypass the allowlist or enter CI through a wildcard match.

Do not embed an unrelated application directly into the learning app, weaken global security headers for one module, or rely on development authentication in a public runtime.
