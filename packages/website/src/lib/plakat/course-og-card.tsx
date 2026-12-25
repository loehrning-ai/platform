import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactElement } from "react";
import { OG_FONT_FAMILY, OG_SIZE, OgPoster } from "@/lib/plakat/og";
import { PAPER, PLAKAT, SITE_GROUNDS, type CoursePlakat } from "@/lib/plakat/palettes";

/**
 * The share cards of the courses: the course's name, its title and one
 * sentence on the ground of its poster, the poster at the right, and a white
 * foot with the site's name as the header sets it. The /kurse card stands on
 * the page's own sky band and shows four posters.
 */

const INK = PAPER.druckschwarz;
const WHITE = SITE_GROUNDS.white;
/** The accent of the wordmark, and the sky band (components/site/bands.css). */
const ACCENT = PAPER.mennige;
const SKY = SITE_GROUNDS.sky;

const INSET = 64;
const FOOT_HEIGHT = 80;
/** The poster's height is the card above the foot; its width follows 4:5. */
const POSTER_HEIGHT = OG_SIZE.height - FOOT_HEIGHT;
const POSTER_WIDTH = Math.round((POSTER_HEIGHT * 4) / 5);

// The site face from src/fonts, read on the Node runtime. The cards are set in
// 700 and 400; next.config.ts lists these two files for every card's route.
let fontData: Promise<{ bold: Buffer; regular: Buffer }> | undefined;
export async function courseOgFonts() {
  fontData ??= Promise.all([
    readFile(join(process.cwd(), "src/fonts/Figtree-Bold.ttf")),
    readFile(join(process.cwd(), "src/fonts/Figtree-Regular.ttf")),
  ]).then(([bold, regular]) => ({ bold, regular }));
  const { bold, regular } = await fontData;
  return [
    { name: OG_FONT_FAMILY, data: bold, weight: 700 as const, style: "normal" as const },
    { name: OG_FONT_FAMILY, data: regular, weight: 400 as const, style: "normal" as const },
  ];
}

interface CardText {
  /** The line above the title: the course's name. Left out when empty. */
  readonly caps?: string;
  readonly title: string;
  readonly subtitle: string;
  /** The foot's right-hand line, such as the route. */
  readonly trailing: string;
  /** Title size in px; the default suits two short lines. */
  readonly titleSize?: number;
}

function TextColumn({
  caps,
  title,
  subtitle,
  titleSize = 80,
  ink,
}: CardText & { readonly ink: string }): ReactElement {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        padding: `60px 40px 0 ${INSET}px`,
        color: ink,
      }}
    >
      {caps ? (
        <div style={{ display: "flex", marginBottom: 22, fontSize: 30, fontWeight: 400, lineHeight: 1.3 }}>
          {caps}
        </div>
      ) : null}
      <div
        style={{
          display: "flex",
          fontSize: titleSize,
          fontWeight: 700,
          lineHeight: 1.02,
          letterSpacing: "-0.025em",
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div style={{ display: "flex", marginTop: 28, fontSize: 30, fontWeight: 400, lineHeight: 1.4 }}>
          {subtitle}
        </div>
      ) : null}
    </div>
  );
}

/** "loehrning.ai" as in the header, and the route. */
function Foot({ trailing, background }: { readonly trailing: string; readonly background: string }): ReactElement {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        height: FOOT_HEIGHT,
        padding: `0 ${INSET}px`,
        background,
        color: INK,
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", fontSize: 32, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em" }}>
        loehrning<span style={{ color: ACCENT }}>.ai</span>
      </div>
      <div style={{ display: "flex", fontSize: 22, fontWeight: 400, lineHeight: 1 }}>{trailing}</div>
    </div>
  );
}

/** A course's card on the ground of its poster, the poster at the right. */
export function CourseOgCard({
  scene,
  ...text
}: CardText & { readonly scene: CoursePlakat }): ReactElement {
  const palette = PLAKAT[scene.plakat];
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: palette.ground,
        fontFamily: OG_FONT_FAMILY,
      }}
    >
      <div style={{ display: "flex", height: POSTER_HEIGHT }}>
        <TextColumn {...text} ink={palette.ink} />
        <OgPoster plakat={scene.plakat} motif={scene.motif} width={POSTER_WIDTH} />
      </div>
      <Foot trailing={text.trailing} background={WHITE} />
    </div>
  );
}

/** Two posters side by side, two rows: the full height of the card. */
const CATALOG_ART_WIDTH = 504;

/** The /kurse card: the page's title on its sky band beside four posters. */
export function CatalogOgCard({
  posters,
  ...text
}: CardText & { readonly posters: readonly [CoursePlakat, CoursePlakat, CoursePlakat, CoursePlakat] }): ReactElement {
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: SKY,
        fontFamily: OG_FONT_FAMILY,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: OG_SIZE.width - CATALOG_ART_WIDTH,
          flexShrink: 0,
          paddingBottom: 16,
        }}
      >
        <TextColumn {...text} ink={INK} />
        <Foot trailing={text.trailing} background={SKY} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", width: CATALOG_ART_WIDTH, height: OG_SIZE.height }}>
        {posters.map((poster) => (
          <OgPoster
            key={poster.motif}
            plakat={poster.plakat}
            motif={poster.motif}
            width={CATALOG_ART_WIDTH / 2}
          />
        ))}
      </div>
    </div>
  );
}
