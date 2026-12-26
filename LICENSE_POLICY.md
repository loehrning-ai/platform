# License Policy

This repository is multi-licensed. The application code is open source; the repository as a whole is not an open-content collection. A public or source-visible file is not automatically covered by the MIT License merely because it is stored beside application code.

## MIT License

The following original project material is licensed under [LICENSES/MIT.txt](LICENSES/MIT.txt):

- root configuration and public documentation, excluding `CODE_OF_CONDUCT.md`,
  `marketing/**`, and brand artwork;
- `scripts/**`, including root verification tools and their tests, excluding the two
  geographic data files named under "ISC geographic data";
- `packages/website/src/**`, excluding the exact reserved paths `src/fonts/**`, `src/app/blog/**`, `src/features/blog/**`, and `src/features/blog/lib/blog-metadata.ts`;
- `packages/website/scripts/**`;
- `packages/website/tests/**`;
- `packages/website/supabase/migrations/**`;
- `packages/website/content/recordings/**`, the recorded Claude runs that the demos replay;
- `packages/website/content/tools/**`, the apps that people download from the tool pages and change themselves;
- `workshops/**`, the builders of the workshop decks and kits and their tests;
- package, TypeScript, ESLint, Tailwind, PostCSS, Playwright, Vitest, Next.js, and Sentry configuration files.

The versioned runtime faces under `packages/website/public/fonts/**` are not
part of the MIT grant. They retain the SIL Open Font License described below.

Dependencies retain their own licenses.

The AI-native demo implementations under
`packages/website/src/features/courses/ai-native/components/demos/**` are first-party
project source by Tim Löhr and fall under the MIT grant above. Historical local
working archives are not dependencies and are not part of the public tree.

## Workshop bundles

`packages/website/public/workshops/**` is copyright Tim Löhr, all rights reserved, except vendored fonts under `public/workshops/**/assets/fonts/**`, which are SIL Open Font License 1.1 (see `LICENSES/OFL-1.1.txt` and `LICENSES/OFL-1.1-JetBrainsMono.txt`).

## ISC geographic data

`workshops/ursachen-mit-ki-finden/deck-src/europe-50m.json` and `workshops/shared/deck-engine/geo.js` contain transformed geographic outline data from `world-atlas`, which packages Natural Earth data. They are distributed under the upstream ISC license reproduced in `LICENSES/world-atlas-ISC.txt`. Both files name their source and are not included in this project's MIT grant. The development dependency `topojson-client` keeps its own ISC license, reproduced in `LICENSES/topojson-client-ISC.txt`.

## CC BY 4.0

Original governance templates under `packages/website/content/vorlagen/**` are licensed under the Creative Commons Attribution 4.0 International license in [LICENSES/CC-BY-4.0.txt](LICENSES/CC-BY-4.0.txt).

Attribution: `loehrning.ai, Tim Löhr` and the URL of the page that publishes the template, as stated in the template's `attribution` field. The source files are also served unchanged at `https://loehrning.ai/vorlagen/<file>.md`.

The project-specific adaptation in `CODE_OF_CONDUCT.md` is also licensed under CC BY 4.0. Its upstream Contributor Covenant attribution and modification notice are retained in that file.

The public editorial operating system is licensed under CC BY 4.0 at these
paths:

- `marketing/README.md`;
- `marketing/manifest.json`;
- `marketing/calendar/**`;
- `marketing/measurement/**`;
- `marketing/research/**`;
- `marketing/strategy/**`;
- `marketing/templates/**`.

Attribution: `loehrning.ai, Tim Löhr, https://loehrning.ai`.

This grant covers original project text in those paths. It does not relicense
third-party quotations, names, trademarks, linked material, or data. Those
items retain their original rights.

## SIL Open Font License 1.1

The versioned runtime faces under `packages/website/public/fonts/**` and the `Figtree-*.ttf` files under `packages/website/src/fonts/**` are Figtree, copyright 2022 The Figtree Project Authors. They are static weight instances of the upstream Figtree variable font, converted to WOFF2 or TrueType, and remain licensed under the SIL Open Font License 1.1; the licence text ships next to them as [packages/website/public/fonts/figtree-OFL.txt](packages/website/public/fonts/figtree-OFL.txt).

The `Typing` faces under `packages/website/src/fonts/typing/**` are modified and renamed derivatives of Inter. They remain licensed under [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt). The original Inter copyright belongs to The Inter Project Authors. The modified family name is `Typing`; the modifications are not endorsed by the Inter authors.

## Imported course material

Files under `packages/website/public/imported-courses/**` retain the license of their commit-pinned source project. Local license copies are stored under `public/imported-courses/licenses/`. Screenshots and hashes are mapped in [ASSET_MANIFEST.json](ASSET_MANIFEST.json).

## Editorial content: source-visible, reuse not granted

Unless a file contains a more permissive notice, the following material is copyright Tim Löhr, all rights reserved:

- `packages/website/content/books/**`;
- original course prose and quiz content under `packages/website/content/**` outside `content/vorlagen/**`, `content/recordings/**`, and `content/tools/**`;
- the blog editorial bundle under `packages/website/src/app/blog/**` and `packages/website/src/features/blog/**`, including its catalog metadata in `packages/website/src/features/blog/lib/blog-metadata.ts`;
- authored website and LinkedIn drafts under `marketing/drafts/**`;
- methodology material under `packages/website/public/methodology/**`;
- book-cover images under `packages/website/public/book-covers/**`.

The files are included so the application can be built, reviewed, and operated. Repository access does not grant permission to republish, adapt, sell, train on, or redistribute this editorial material beyond rights provided by applicable law.

## Brand and trademarks: reuse not granted

The `loehrning.ai` name, logo, icons, favicons, social artwork, and other brand assets remain copyright Tim Löhr, all rights reserved. The MIT License does not grant trademark rights or permission to present a modified deployment as an official loehrning.ai service.

Brand files are listed in [ASSET_MANIFEST.json](ASSET_MANIFEST.json). They may remain in a fork for development and compatibility, but public redistribution or modified branding requires separate permission or replacement assets.

Third-party identity and employer marks listed in the asset manifest remain the property of their owners. Their documented nominative or functional use is subject to the owner's guidelines; no repository license grants a right to reuse them or implies endorsement. The profile's inline monochrome Red Bull two-bulls silhouette is derived from the separately inventoried local Red Bull SVG; the inventory records that the exact upstream download URL and independent redistribution permission are not established.

## Contributions

By contributing code or repository documentation, a contributor agrees to license that contribution under MIT. Contributions to `CODE_OF_CONDUCT.md`, `content/vorlagen/**`, and the CC BY 4.0 marketing paths listed above are accepted under CC BY 4.0. Contributions to `marketing/drafts/**` and other content or assets require an explicit license statement and proof of the contributor's rights.
