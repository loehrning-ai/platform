import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ENTRY_PAGE_COPY } from "@/app/einstieg/einstieg-copy";
import { splitTitle } from "@/features/workshops/components/workshop-title";
import { SITE_CONTAINER, SITE_H1 } from "@/components/site/classes";
import { getBookDisplay } from "@/features/books/lib/book-copy";
import { books } from "@/features/books/lib/books";
import { HOME_COPY } from "@/features/home/lib/home-copy";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import { DEMOS_PAGE_COPY } from "@/features/workshops/demos/lib/demos-ui-copy";
import { PROFILE_COPY } from "@/features/about/lib/profile-copy";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import {
  breakSegments,
  fitEm,
  HEADLINE_FIT_SAFETY,
  HEADLINE_TRACKING_EM,
  longestSegment,
  posterTitleStyle,
  segmentEm,
} from "./fit";
import { HEADLINE_ADVANCES, HEADLINE_FONT_SHA256, HEADLINE_WEIGHT } from "./type-metrics";

const WEBSITE = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(WEBSITE, path), "utf8");
const css = read("src/app/globals.css");
const LOCALES = ["de", "en"] as const;

// ─── The size rules, read from the classes and the CSS that set them ────────

/** A `clamp(<min>rem, <base>rem + <vw>vw, <max>rem)` as px at a viewport width. */
function clampSize(source: string): (viewport: number) => number {
  const match = /clamp\(([\d.]+)rem,\s*([\d.]+)rem\s*\+\s*([\d.]+)vw,\s*([\d.]+)rem\)/.exec(source);
  if (!match) throw new Error(`no clamp() in: ${source.slice(0, 120)}`);
  const [min, base, vw, max] = match.slice(1).map(Number) as [number, number, number, number];
  return (viewport) => Math.min(max * 16, Math.max(min * 16, base * 16 + (vw / 100) * viewport));
}

const WORKSHOP_BAND = "src/features/workshops/components/workshop-band.tsx";
const CHAPTER_BAND = "src/features/books/reader/chapter-band.tsx";
const CHAPTER_CSS = "src/features/books/reader/stage/chapter-stage.css";

/** `.poster-title` never sets a title smaller than this (px). */
const POSTER_FLOOR = 34;
const posterSize = clampSize(/--text-poster:\s*(clamp\([^;]+\))/.exec(css)?.[1] ?? "");
const workshopSize = clampSize(/--text-poster:(clamp\([^\]]+\))\]/.exec(read(WORKSHOP_BAND))?.[1].replace("rem+", "rem + ") ?? "");
const siteH1Size = clampSize(SITE_H1.replace("rem+", "rem + "));

// ─── The columns, as content boxes in px ────────────────────────────────────
// Desktop widths assume a 15px classic scrollbar, which narrows the layout
// but not the vw that the sizes read.

const SCROLLBAR = 15;
const VIEWPORTS = [320, 390, 768, 1024, 1280, 1440] as const;

/** SITE_CONTAINER: 20px at the sides, 32px from sm, 48px from lg, 80rem at most. */
function siteColumn(viewport: number): number {
  if (viewport < 640) return viewport - 40;
  if (viewport < 1024) return viewport - 64;
  return Math.min(viewport - SCROLLBAR, 1280) - 96;
}

/** The text column of a workshop page takes 58% of the container from lg. */
function workshopColumn(viewport: number): number {
  return viewport < 1024 ? siteColumn(viewport) : siteColumn(viewport) * 0.58;
}

/** PlakatBand: 16px at the sides, 24px from sm, the art column on the right from lg. */
function chapterColumn(viewport: number): number {
  if (viewport < 640) return viewport - 32;
  if (viewport < 1024) return viewport - 48;
  return Math.min(viewport - SCROLLBAR, 1200) - 24 - (Math.min(0.36 * viewport, 480) + 48);
}

// ─── The titles ─────────────────────────────────────────────────────────────

interface Title {
  readonly id: string;
  /** The text as the H1 sets it, no-break spaces and soft hyphens included. */
  readonly text: string;
}

const WORKSHOP_TITLES: readonly Title[] = LOCALES.flatMap((locale) =>
  getWorkshops(locale).map((workshop) => ({
    id: `${workshop.slug} ${locale}`,
    text: splitTitle(workshop.title).head,
  })),
);

const CHAPTER_TITLES: readonly Title[] = (["", "en/"] as const).flatMap((folder) => {
  const path = `content/books/ki-landschaft/${folder}manifest.json`;
  const { chapters } = JSON.parse(read(path)) as { chapters: { slug: string; title: string }[] };
  return chapters.map((chapter) => ({ id: `${folder}${chapter.slug}`, text: chapter.title }));
});

/** Pages whose H1 is a plain SITE_H1, on its own or through PageHead: no `--fit`, so every word has to fit as it is. */
const SITE_H1_PAGES: readonly { readonly file: string; readonly titles: readonly Title[] }[] = [
  {
    file: "src/features/home/components/home-page.tsx",
    titles: LOCALES.map((locale) => ({ id: `home ${locale}`, text: HOME_COPY[locale].hero.title })),
  },
  {
    file: "src/features/lab/components/task-page.tsx",
    titles: LAB_TASKS.map((task) => ({ id: `test ${task.slug}`, text: task.question.de })),
  },
  {
    file: "src/app/einstieg/page.tsx",
    titles: LOCALES.map((locale) => ({ id: `einstieg ${locale}`, text: ENTRY_PAGE_COPY[locale].title })),
  },
  {
    file: "src/features/about/components/ueber-mich-content.tsx",
    titles: LOCALES.map((locale) => ({ id: `ueber-mich ${locale}`, text: PROFILE_COPY[locale].hero.title })),
  },
  {
    file: "src/app/demos/page.tsx",
    titles: LOCALES.map((locale) => ({ id: `demos ${locale}`, text: DEMOS_PAGE_COPY[locale].catalog.heading })),
  },
  {
    file: "src/features/books/reader/book-landing.tsx",
    titles: LOCALES.flatMap((locale) =>
      books.map((book) => ({ id: `book ${book.id} ${locale}`, text: getBookDisplay(book, locale).title })),
    ),
  },
];

/** The size of a page's SITE_H1, with the smaller step some pages set for a 320px screen. */
function pageH1Size(file: string): (viewport: number) => number {
  const step = /max-\[22rem\]:text-\[([\d.]+)rem\]/.exec(read(file));
  return (viewport) => (step && viewport <= 22 * 16 ? Number(step[1]) * 16 : siteH1Size(viewport));
}

/** What a title's widest word needs and has, for a readable failure. */
function overflow(title: Title, viewport: number, em: number, size: number, column: number): string[] {
  if (size * em <= column + 1e-9) return [];
  return [
    `${title.id} at ${viewport}px: "${longestSegment(title.text).segment}" needs ${(size * em).toFixed(1)}px of ${column.toFixed(1)}px at ${size.toFixed(1)}px. Add a soft hyphen (U+00AD) or reword.`,
  ];
}

// ─── Tests ──────────────────────────────────────────────────────────────────

describe("headline metrics", () => {
  it("were measured from the headline face on disk, at the weight the headlines use", () => {
    const font = readFileSync(join(WEBSITE, "public/fonts/familjen-grotesk-v1.woff2"));
    expect(
      createHash("sha256").update(font).digest("hex"),
      "the font changed: run node scripts/plakat/build-type-metrics.mjs",
    ).toBe(HEADLINE_FONT_SHA256);
    expect(HEADLINE_WEIGHT).toBe(600);
    expect(css).toMatch(/--font-headline:\s*"Familjen Grotesk"/);
    expect(SITE_H1).toMatch(/\bfont-headline\b.*\bfont-semibold\b/);
  });

  it("match the widths Chromium sets with -0.018em tracking", () => {
    // DOM widths of a span at 1000px, Familjen Grotesk 600, letter-spacing
    // -0.018em, measured when the table was built.
    const measured = {
      "Gesch\u00e4ftsberichte": 7.7332,
      "Arbeitsabl\u00e4ufe": 6.2513,
      Datenbereitschaft: 7.6186,
      Workshops: 4.8163,
      "verstehen.": 4.4225,
      "KI-Prognosen": 5.6794,
    };
    for (const [word, em] of Object.entries(measured)) {
      expect(segmentEm(word), word).toBeCloseTo(em, 2);
    }
  });

  it("use the tracking of the headline classes", () => {
    expect(SITE_H1).toContain(`tracking-[${HEADLINE_TRACKING_EM}em]`);
    expect(css).toMatch(new RegExp(`--text-poster--letter-spacing:\\s*${HEADLINE_TRACKING_EM}em`));
  });
});

describe("the size rules", () => {
  it("cap .poster-title at the column over --fit, in the headline face", () => {
    const rule = /\.poster-title \{[^}]+\}/.exec(css)?.[0] ?? "";
    expect(rule).toMatch(
      new RegExp(
        `font-size:\\s*max\\(${POSTER_FLOOR / 16}rem,\\s*min\\(var\\(--text-poster\\),\\s*calc\\(100cqi / var\\(--fit`,
      ),
    );
    expect(rule).toMatch(/font-family:\s*var\(--font-headline\)/);
    expect(rule).toMatch(/font-weight:\s*600/);
    expect(css).toMatch(/--text-poster--line-height:\s*1;/);
    // 44px on a phone, 80px from about 1240px.
    expect(posterSize(320)).toBe(44);
    expect(posterSize(390)).toBeCloseTo(44.38, 2);
    expect(posterSize(1280)).toBe(80);
  });

  it("cap a workshop's headline the same way", () => {
    const source = read(WORKSHOP_BAND);
    expect(source).toContain("text-[length:min(var(--text-poster),calc(100cqi/var(--fit,0.01)))]");
    expect(source).toMatch(/@container[^"]*lg:w-\[58%\]/);
    expect(workshopSize(320)).toBe(40);
  });

  it("read the columns this test models", () => {
    expect(SITE_CONTAINER).toBe("mx-auto w-full max-w-[80rem] px-5 sm:px-8 lg:px-12");
    expect(read("src/components/plakat/plakat-band.tsx")).toContain(
      '"@container relative mx-auto max-w-[75rem] px-4 pt-5 sm:px-6 sm:pt-10 lg:py-16"',
    );
  });

  it.each([WORKSHOP_BAND, CHAPTER_BAND])("%s hands --fit to its H1", (file) => {
    expect(read(file)).toMatch(/style=\{posterTitleStyle\(title\)\}/);
  });
});

describe("breakSegments", () => {
  it("splits at spaces and after hyphens and dashes, never at a no-break space", () => {
    expect(breakSegments("KI-Arbeitsabl\u00e4ufe pr\u00fcfen")).toEqual(["KI-", "Arbeitsabl\u00e4ufe", "pr\u00fcfen"]);
    expect(breakSegments("ESG-Berichte mit\u00a0KI")).toEqual(["ESG-", "Berichte", "mit\u00a0KI"]);
    expect(breakSegments("a\u2013b c\u2014d")).toEqual(["a\u2013", "b", "c\u2014", "d"]);
  });

  it("turns a soft hyphen into a break that shows a hyphen", () => {
    expect(breakSegments("zusammen\u00adh\u00e4ngendes")).toEqual(["zusammen-", "h\u00e4ngendes"]);
  });
});

describe("fitEm", () => {
  it("is the longest segment with the safety headroom, rounded up", () => {
    const title = "Gesch\u00e4ftsberichte mit KI lesen";
    const { segment, em } = longestSegment(title);
    expect(segment).toBe("Gesch\u00e4ftsberichte");
    const fit = fitEm(title);
    expect(fit).toBeGreaterThanOrEqual(em * HEADLINE_FIT_SAFETY);
    expect(fit - em * HEADLINE_FIT_SAFETY).toBeLessThan(0.001);
    expect(posterTitleStyle(title)).toEqual({ "--fit": String(fit) });
  });

  it("returns the fallback fit for an empty title", () => {
    expect(fitEm("")).toBe(0.01);
    expect(posterTitleStyle("")).toEqual({ "--fit": "0.01" });
  });
});

describe("every headline fits its column", () => {
  it("knows the glyphs of every title", () => {
    const titles = [...WORKSHOP_TITLES, ...CHAPTER_TITLES, ...SITE_H1_PAGES.flatMap((page) => page.titles)];
    for (const title of titles) {
      expect(title.text.trim(), title.id).not.toBe("");
      for (const character of title.text.normalize("NFC")) {
        // A soft hyphen is no glyph: the font's "-" shows only at a break,
        // and breakSegments() already counts it there.
        if (/\s/.test(character) || character === "\u00ad") continue;
        expect(HEADLINE_ADVANCES[character], `${title.id}: "${character}"`).toBeDefined();
      }
    }
  });

  it("workshop pages, with hyphenated words kept whole where the band keeps them whole", () => {
    expect(WORKSHOP_TITLES.length).toBeGreaterThanOrEqual(14);
    const overflows = WORKSHOP_TITLES.flatMap((title) =>
      VIEWPORTS.flatMap((viewport) => {
        const column = workshopColumn(viewport);
        const fit = fitEm(title.text);
        const size = Math.min(workshopSize(viewport), column / fit);
        // wholeWords() in workshop-band.tsx: up to 12 characters always, longer ones from a 21rem column.
        const whole = title.text
          .split(" ")
          .filter((word) => word.includes("-") && (word.length <= 12 || column >= 336))
          .map(segmentEm);
        return overflow(title, viewport, Math.max(fit, ...whole), size, column);
      }),
    );
    expect(overflows).toEqual([]);
  });

  it("the book's chapter bands", () => {
    expect(CHAPTER_TITLES.length).toBeGreaterThanOrEqual(16);
    // On a phone the band above a pinned stage sets one fixed size.
    const phoneSize = /\.poster-title \{\s*font-size:\s*([\d.]+)rem/.exec(read(CHAPTER_CSS));
    if (!phoneSize) throw new Error(`${CHAPTER_CSS} no longer sets the phone size of the chapter title`);
    const overflows = CHAPTER_TITLES.flatMap((title) =>
      VIEWPORTS.flatMap((viewport) => {
        const column = chapterColumn(viewport);
        const fit = fitEm(title.text);
        const size =
          viewport < 640
            ? Number(phoneSize[1]) * 16
            : Math.max(POSTER_FLOOR, Math.min(posterSize(viewport), column / fit));
        return overflow(title, viewport, fit, size, column);
      }),
    );
    expect(overflows).toEqual([]);
  });

  it.each(SITE_H1_PAGES)("$file on phones of 320 and 390px", ({ file, titles }) => {
    expect(read(file)).toMatch(/\bSITE_H1\b|<PageHead\b/);
    const sizeAt = pageH1Size(file);
    const overflows = titles.flatMap((title) =>
      ([320, 390] as const).flatMap((viewport) =>
        overflow(title, viewport, longestSegment(title.text).em, sizeAt(viewport), siteColumn(viewport)),
      ),
    );
    expect(overflows).toEqual([]);
  });
});
