import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BLOG_POSTS, type BlogPost } from "@/features/blog/lib/blog-metadata";
import type { Locale } from "@/lib/i18n/locale";
import { fitEm, HEADLINE_TRACKING_EM } from "@/lib/plakat/fit";
import { OG_COLOPHON_HEIGHT, OG_FONT_FAMILY, OG_SIZE, OgColophon } from "@/lib/plakat/og";
import { PLAKAT, ROUTE_PLAKAT } from "@/lib/plakat/palettes";
import { courseOgFonts } from "@/lib/plakat/course-og-card";

/**
 * The blog post share cards (Werkzeichnung v2, SPEC §3.15), in the /blog
 * index scene (IDEA): Kreide ground, a plain line in Kobalt that says what the
 * link opens, the title in Himbeere in the headline face (display only, 3.67:1), one
 * Kobalt subtitle, and the blog's cloud halftone in Kobalt as the full-height
 * art on the right, where the workshop and course cards place their poster.
 * The Kalkweiß colophon strip with the header lockup sits under the text
 * column, below a 2px Kobalt rule. Colours come from PLAKAT only.
 *
 * Node runtime: the fonts and the halftone are read from the project root.
 */

const SCENE = PLAKAT[ROUTE_PLAKAT.blog];
const INSET = 64;
/** The text column, as on the workshop cards; the art takes the rest. */
const TEXT_COLUMN = 696;
const ART_WIDTH = OG_SIZE.width - TEXT_COLUMN;
const TITLE_MAX = 104;
/** The title's line box: the column less its left inset and a 40px gutter. */
const TITLE_MEASURE = TEXT_COLUMN - INSET - 40;

/**
 * The halftone field (scripts/plakat/build-halftone.mjs) is an alpha PNG of
 * 1600 × 560. Scaled to the card height it is 1800 wide; the offset shows the
 * larger cloud, cut by the card's top and bottom edges like a poster shape.
 */
const HALFTONE_SIZE = { width: 1800, height: 630 } as const;
const HALFTONE_OFFSET_X = -330;

const TITLE_FONT_FAMILY = "Familjen Grotesk";

// next.config.ts lists the font for the two posts' card routes.
let titleFont: Promise<Buffer> | undefined;
function loadTitleFont(): Promise<Buffer> {
  titleFont ??= readFile(join(process.cwd(), "src/fonts/FamiljenGrotesk-SemiBold.ttf"));
  return titleFont;
}

let halftone: Promise<string> | undefined;
function halftoneDataUri(): Promise<string> {
  halftone ??= readFile(join(process.cwd(), "public/plakat/halftone-blog.png"), "base64").then(
    (data) => `data:image/png;base64,${data}`,
  );
  return halftone;
}

/**
 * The halftone in Kobalt on Kreide. The PNG holds black dots whose alpha is
 * the shape; an SVG filter floods the ink into that alpha, as the CSS mask
 * does on the site. (Satori turns CSS mask-image into a luminance mask, which
 * a black alpha image cannot drive.) Called as a function, not rendered as a
 * component: Satori preloads <image> sources from the element tree before it
 * resolves components, and would miss the href inside one.
 */
function halftoneArt(href: string) {
  return (
    <svg width={ART_WIDTH} height={OG_SIZE.height} viewBox={`0 0 ${ART_WIDTH} ${OG_SIZE.height}`}>
      <defs>
        <filter id="halftone-ink" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feFlood floodColor={SCENE.ink} />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
      <image
        href={href}
        x={HALFTONE_OFFSET_X}
        y="0"
        width={HALFTONE_SIZE.width}
        height={HALFTONE_SIZE.height}
        filter="url(#halftone-ink)"
      />
    </svg>
  );
}

const MONTHS: Record<Locale, readonly string[]> = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

function manifestEntry(slug: string): BlogPost {
  const post = BLOG_POSTS.find((entry) => entry.slug === slug);
  if (!post) throw new Error(`blog manifest has no entry for ${slug}`);
  return post;
}

/** "September 2026": the month of the post's dateModified in the manifest. */
export function blogStandMonth(slug: string, locale: Locale): string {
  const [year, month] = manifestEntry(slug).dateModified.split("-").map(Number) as [number, number];
  return `${MONTHS[locale][month - 1]} ${year}`;
}

/** "Blogartikel, 17 Minuten Lesezeit": the reading time is the manifest's. */
export function blogKindLine(slug: string, locale: Locale): string {
  const { readingTimeMin } = manifestEntry(slug);
  return locale === "de"
    ? `Blogartikel, ${readingTimeMin}\u00a0Minuten Lesezeit`
    : `Blog article, ${readingTimeMin}\u00a0minute read`;
}

export type BlogOgCardText = {
  /** What the link opens, e.g. "Blogartikel, 17 Minuten Lesezeit" (blogKindLine). */
  readonly kind: string;
  readonly title: string;
  readonly subtitle: string;
  /** The colophon's right-hand line, e.g. "Stand September 2026". */
  readonly trailing: string;
};

/** The title size: its longest word fits the column, capped at TITLE_MAX. */
export function blogOgTitleSize(title: string): number {
  return Math.min(TITLE_MAX, Math.floor(TITLE_MEASURE / fitEm(title)));
}

export async function renderBlogOgCard({ kind, title, subtitle, trailing }: BlogOgCardText): Promise<ImageResponse> {
  const [fonts, titleFontData, halftoneHref] = await Promise.all([
    courseOgFonts(),
    loadTitleFont(),
    halftoneDataUri(),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: SCENE.ground,
          fontFamily: OG_FONT_FAMILY,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: TEXT_COLUMN, flexShrink: 0 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flexGrow: 1,
              padding: `60px 40px 0 ${INSET}px`,
              color: SCENE.ink,
            }}
          >
            <div style={{ display: "flex", fontSize: 28, fontWeight: 700, lineHeight: 1.3 }}>{kind}</div>
            <div
              style={{
                display: "flex",
                marginTop: 32,
                fontFamily: TITLE_FONT_FAMILY,
                fontSize: blogOgTitleSize(title),
                fontWeight: 600,
                lineHeight: 1,
                letterSpacing: `${HEADLINE_TRACKING_EM}em`,
                color: SCENE.mid,
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 28,
                fontSize: 28,
                fontWeight: 400,
                lineHeight: 1.35,
              }}
            >
              {subtitle}
            </div>
          </div>
          <div style={{ display: "flex", borderTop: `2px solid ${SCENE.ink}`, height: OG_COLOPHON_HEIGHT }}>
            <OgColophon trailing={trailing} inset={INSET} />
          </div>
        </div>
        {halftoneArt(halftoneHref)}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [...fonts, { name: TITLE_FONT_FAMILY, data: titleFontData, weight: 600 as const, style: "normal" as const }],
    },
  );
}
