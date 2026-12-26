# The look and behaviour of loehrning.ai

The interface contract for the site, in one place. Research informs the learning behaviour ([design research memo](./design-research-2026.md#canonical-research-decisions)); colours, sizes, durations and exclusions are platform policy, not research findings.

## Product position

loehrning.ai is a test lab for AI on everyday tasks. The homepage, `/tests` and `/so-teste-ich` belong to the lab. Workshops, apps, courses, one book, demos and the blog stay beside it.

Every part of a page does at least one job: orient the reader, ask for a decision, show evidence, support recall or transfer, or state source, ownership, access or limits. What does none of these is removed.

## The site's look

Every page outside the readers and demos shares `src/components/site/`: `classes.ts` (container, headlines, buttons, links, rows), `bands.css` (colour bands) and `page-head.tsx` (`PageHead`). A page uses these strings and does not restate them.

### Ground

White, Druckschwarz `#121212` for text and `text-muted-foreground` for secondary text. The base layer of `globals.css` swaps the paper tokens for white on every document without `data-reader="focus"`. No page sets its own ground.

### No black grounds

The owner's rule: never a black, graphit or near-black background. Code, logs and consoles are Beton (`--color-inset`) with ink type. A selected option is the Himmel-Blatt (`--color-sky-sheet`) with an ink edge. A hover never turns a button black. The one exception is [`/login`](#the-login-exception).

### Colour bands and posters

Colour comes from two places: real pictures, and one or two full-width bands per page. Never from a tint behind a single card.

- **Bands.** `data-band="apricot|sky|pink|acid|blue"` sets the ground and the ink that belong together. The lab names the same colours after the part of the day with `data-day`: morgen (apricot), mittag (sky), nachmittag (pink), abend (blue, white text). Buttons and links inside a band take its `--day-*` colours by themselves.
- **Posters.** Seven scenes of three colours each: Lemons, IDEA, Bloom, Autumn, Sage, Kraft and Tide. The first four are sampled from the owner's reference posters; the other three come from the workshops they belong to. They are pictures: they are not recoloured or redrawn.
- **Assignment.** `src/lib/plakat/palettes.ts` is the only mapping: one scene per workshop, one per course, IDEA for demos and blog. The page, the social card, the deck cover and the static materials read the same entry. `.plakat-*` in `globals.css` is its twin; `palettes.test.ts` keeps both equal.
- **Poster bands.** The book's chapters and the workshop pages open in their scene. Such a band holds the title, one body size of 17px or more and at most one plain line above the title. No card, chip, form field or progress bar stands inside it.
- **Contrast.** Every pairing and its ratio is in [`plakat-pairings.md`](./plakat-pairings.md), generated from the CSS. Inside a scene the focus ring is the scene's ink. Mennige is never a fill inside a poster band, a filled button there takes `--color-scene-button` with its own label colour, and no `/alpha` modifier sits on a `scene-*` utility.
- **Autumn.** Creme on Rost is 4.80:1, so its text is 17px or larger, with no muted tier, no reduced opacity and no tinted hover. A shape that carries meaning uses Ocker hell.

### Type

- Headlines and the wordmark: Familjen Grotesk 600 (`font-headline`) through `SITE_H1`, `SITE_H2`, `SITE_H3`. Titles in a poster band use `.poster-title`.
- Everything else: Figtree 400 and 700. The layout preloads these two; another weight arrives late and shows Arial first.
- Body text is 17px or larger, the smallest text 15px, for a few side facts. Text columns are at most 65 characters wide.
- Geist Mono only for code, commands, file names and IDs.
- Sentence case. No capitals or monospaced type for labels, no small line above every headline, and numbers only where an order exists.
- **Long words.** A headline never runs off a 320px screen. `src/lib/plakat/fit.ts` measures the longest unbreakable part of a poster title with the real advance widths of Familjen Grotesk, and `fit.test.ts` checks poster titles and the headlines of the main pages. After a change of the font file or the poster numerals run `node scripts/plakat/build-type-metrics.mjs`.

### Shape

- Lines separate rows. Lists and rows instead of cards.
- Buttons are flat and bold with a 6px radius and at least 48px high: `SITE_BUTTON` once per page for the main action, `SITE_BUTTON_QUIET` for the others, `SITE_LINK` for text links.
- Pictures have square corners. Only a picture of a real sheet of paper has a shadow (`SITE_PAPER`).
- Layout follows the content, so pages may differ. The container is 1280px wide.

Not used: tilted cards, offset shadows, marker strokes on words, pills and badges for plain facts, icons in coloured squares, rows of three equal cards, thick frames, accent bars at the left, gradients, glass outside the demos, fade-in on scroll, decorative status dots, an arrow on every link, rows of statistics.

### Words

Plain full sentences, du-form in German unless a course speaks in Sie-form. A page says what it has and what the reader can do with it. No slogans, no staged contrasts, no dashes as pauses. Every text exists in German and English. Results, readers, dates and prices are facts or they are not on the page. `bun run content:lint` and `bun run copy:lint` check part of this.

## The lab and the globe

- **Pictures.** The test papers are drawn from `scripts/lab-materials/materials.html` and lie on the page as sheets. Nothing decorative stands beside them.
- **Results.** A round is one file per task under `content/lab/` (format in its README). Results are counts and full answers, never a percentage, a ranking or a winner: three runs carry neither. A task without a round says that Tim has not tested it yet.
- **The globe** opens the homepage (`src/features/home/`). It shows where the sun stands over Germany, a ring of 24 hours and the task of the hour. The server renders a still picture for 13:00; after hydration the ring moves to the present time in Germany.
- **Control.** Nothing moves on its own, so there is no pause control. A stop on the ring, the arrow keys, Page Up, Page Down and dragging move the sun. A jump takes 600ms, and none under `prefers-reduced-motion`.
- **Cost.** One WebGL 2 shader in its own chunk, loaded after the first paint, draws one frame per change. Without WebGL 2, with Save-Data and without scripting the still picture stays. The terrain data requires the credit at the end of the homepage.

## Mobile companion shell

Below `lg` (1024px) the site runs as a companion app. The shell is server markup plus CSS: no client hook decides layout and nothing flips at hydration.

| Token | Value | Meaning |
| --- | --- | --- |
| `--nav-h` | 64px | Desktop header, hairline included |
| `--nav-h-compact` | 48px | Everything the compact top bar occupies |
| `--tabbar-h` | 56px | Tab bar row without device insets |
| `--tabbar-band-h` | `--tabbar-h` plus `--safe-area-bottom` | The whole band the tab bar covers |

- `<main>` reserves the top band. The bottom band is reserved on `<body>`, because the footer follows `<main>`. Fixed surfaces pad with `--safe-area-*`; nothing restates 48px or 56px. Shell heights use `100svh` or `100dvh`, never `100vh`.
- The viewport is `width=device-width, initial-scale=1, viewport-fit=cover`. Zoom stays free: no `maximum-scale`, no `user-scalable=no`.
- The tab bar has five destinations with visible labels: Start, Tests, Workshops, Lernen, Konto. The table is `src/lib/navigation/site-sections.ts`, the words are `GLOBAL_NAVIGATION_COPY`. Nothing in it reads a cookie: it is part of every public document, and `src/proxy.ts` caches those without `Vary: Cookie`.
- The active tab comes from the path and carries `aria-current="page"`.
- Scrolling lands in one step below `lg` (`scroll-behavior: auto`), so a tap never meets a moving page. `scroll-padding` keeps focus clear of both bars (WCAG 2.4.11).
- The footer's `<details>` works without JavaScript and keeps the legal links visible.
- Without scripting the menu button is hidden, the static link list appears and the top bar leaves its fixed position. The tab bar needs no rule in `src/lib/a11y/no-script.ts`: it is five links. A control that needs scripting carries `js-shell-only`.
- Stacking: focused skip link 100, reader drawers 70, top bar and menu 50, tab bar 40.
- A phone page keeps every destination and fact of the desktop page and never repeats a link set that is already visible at that width.

### Reader focus mode

A course lesson and a book chapter put `data-reader="focus"` on their outermost wrapper in the first response; nothing toggles it later. It keeps the paper ground and removes the tab bar. A sticky reader bar of the same height always takes its place and states the position, if the shell knows it, and the next action. It draws no second progress line. Workshop pages are not readers and keep the tab bar.

## Readers and demos keep their own look

The readers keep the paper look: Kalkweiß `#f7f1e7`, Bogen, Beton and one Mennige accent, where people read for a long time.

- **Lessons.** The four Grundlagen courses use the course-app system in [`lesson-engine.md`](./lesson-engine.md), the technical courses their own frame. The landing pages and `/kurse` have the site's look.
- **Demos.** The hub `/demos` has the site's look, with each demo's own drawing on its workshop's scene. A demo page uses Glas, a material for these routes only: [`demos-v4-glas.md`](./demos-v4-glas.md). A drawing in the hub shows its result. It plays its short story (at most 3.6 seconds) once when a mouse rests on it or the keyboard reaches its link, never on scroll or touch. `bun run demo-tiles:generate` compiles the motion; `src/features/workshops/demos/components/demo-contract.test.ts` checks each demo's folder.
- **The book.** `/buecher` and the page about a book have the site's look; the chapters are readers.

### Book motion exception

The data book is the one place where scroll position drives a figure. Every figure is a pure function of `progress` (`renderFigure(spec, progress)` in `src/lib/figures`). Reduced motion, print and no script show progress 1.

- **Iceberg (C2).** CSS `animation-timeline: view()` moves its parts; elsewhere one IntersectionObserver plays the same keyframes once. The text beside it says what it shows.
- **Waterfall (C4).** One sticky stage with four step cards. The steps are also buttons, so the keyboard has the whole path.
- **Chapter stage.** One pinned stage per insight chapter (`src/features/books/reader/stage`) with the claim, Weiter and Zurück, the step in words and the source line. Screens shorter than 560px, reduced motion, print, no script and the chapter's pause switch stack the steps as text, decided in CSS only.
- **Explorer.** Computed in the browser, nothing is sent, with a static table for print and no script.
- **The film.** Its code stays in `src/features/books/reader/reel` and `src/features/books/figures/reel`. No page plays it now; the page about the book shows its first picture.

A third scroll-linked effect needs an entry here first.

### Book data policy

- Aggregates only. A count from 1 to 4 is stored as `null` and printed as "weniger als 5". No firm names, addresses, URLs, prices or rankings of firms.
- Charts, text tokens, CSV files and PDF figures all read `content/books/ki-landschaft/figures/<id>.json`. An unknown token or a failed privacy check stops the build.
- Every figure has a visible source line, a CSV link and its numbers as a table for assistive technology. Preliminary data says "Vorläufige Daten".
- The book measures whether the word KI stands on a website and says that this is not adoption.

## Workshop stage and scenes

A workshop page opens with its poster band, which offers every material with one main action. The stage (`src/features/workshops/components/workshop-stage.tsx`, `data-workshop-stage`) lists the material again with its facts and shows one real file from the kit beside it. Nothing on the workshop pages collapses. Details: [`workshop-standard.md`](./workshop-standard.md).

The seven motion scenes (`src/components/plakat/hero-*`) belonged to the earlier stage. No page shows them now. Their files stay because the freeze guard protects the files of earlier workshops. A page that shows one again keeps their contract: one server-rendered SVG of 600 by 500, hidden from assistive technology, no text, no script; the base styles are the finished still frame; only transform, opacity and `stroke-dashoffset` move, inside `prefers-reduced-motion: no-preference`; and a pause control stands next to it (WCAG 2.2.2). Each scene's test checks its files.

## Learning behaviour

Every learning instrument follows three steps: **Commit** (predict, choose or build before the result), **Test** (change one thing, run it, look at the difference), **Revise** (explain what changed and apply it elsewhere).

- The learner tries before hints or a model answer appear. Feedback says what changed, why, and what to look at next.
- Progress means a decision, an explanation, a recall or a finished piece of work. No points, streaks or badges: `konto/page.test.tsx` checks the account page.
- Generated and invented examples are labelled. Provenance shows origin, not truth. AI never writes the learner's answer unexplained.
- `/kurse` names one course for the whole company, its presentation and the courses for one person, and shows no progress; `/konto` is one page with labelled sections, not a tree of routes.
- `/konto`, `/login`, `/feedback` and their forms stay flat: no shadows, no lifting on hover, no `transition-all`.

## Motion

- Motion shows cause, position, progress or feedback. State changes take 120 to 200ms, reveals 250 to 450ms.
- Transform and opacity only, never `transition: all`. One region moves at a time.
- No endless loops and no reveal on scroll. The exceptions are the book (above) and `/login` (below).
- Every gesture and animation has a keyboard path and a still version under `prefers-reduced-motion`.
- Exactly one global progress line at the top, and no second one on a route.

## Accessibility

WCAG 2.2 AA, plus these rules:

- One `<main>`, rendered by the root layout, one h1, headings in order. Every `<nav>` has its own name: "Hauptnavigation" and "Schnellnavigation", in English "Main navigation" and "Quick navigation".
- Text 4.5:1 or better, meaningful shapes and focus rings 3:1. Meaning never by colour alone.
- Targets are at least 44 by 44px, focus is always visible, and the skip link stays above every surface.
- No sideways scrolling at 320px, and zoom to 200% keeps everything reachable.

## The login exception

The owner asked for this page's background: a near-black `#050505` scene with a still dot grid, a vignette and eight drifting dot shapes under a dark card. It is scoped to `.login-scene` (`src/features/account/login/components/login-scene.css`), so the header and the footer keep the page's ground.

- The canvas is decoration: `aria-hidden`, no pointer events, loaded lazily, about 30 frames a second, and still while the tab is hidden.
- Reduced motion loads no canvas and shows no switch.
- While the shapes move, a 44px button with a fixed name ("Hintergrundbewegung anhalten", "Pause background motion") stops them (WCAG 2.2.2). The choice is remembered in this browser.

## Checks

| Rule | Check |
| --- | --- |
| Poster colours, pairings, one mapping | `src/lib/plakat/palettes.test.ts`, `node scripts/plakat/build-pairings.mjs --check` |
| Long words at 320px | `src/lib/plakat/fit.test.ts` |
| Poster rules in the source | `src/components/plakat/plakat.test.tsx`, `tests/e2e/plakat-contrast.spec.ts` |
| Glas only in the demos | `src/lib/glass.test.ts`, `src/features/workshops/demos/lib/glas.test.ts` |
| Shell and reader bar | `tests/e2e/mobile-shell.spec.ts`, `tests/e2e/reader-focus-mode.spec.ts` |
| Book stage, figures and data | `src/features/books/reader/stage/*.test.*`, `src/features/books/lib/book-figures.test.ts`, `tests/e2e/book-figures.spec.ts` |
| Reduced motion | `src/lib/motion-policy-contract.test.ts`, `tests/e2e/a11y-reduced-motion.spec.ts` |

A listed check does not claim that it passed. A new page family also gets a look at 1440, 390 and 320px in both languages.
