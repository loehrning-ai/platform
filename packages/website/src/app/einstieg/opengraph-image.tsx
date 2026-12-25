import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import type { Locale } from "@/lib/i18n/locale";
import { OG_FONT_FAMILY, OgColophon } from "@/lib/plakat/og";
import { PAPER } from "@/lib/plakat/palettes";

// One alt serves both locales: the /en mirror re-exports this module.
export const alt =
  "Was ist KI? Und wo fängst du an? / What is AI? And where do you start? loehrning.ai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Figtree Bold from src/fonts, read on the Node runtime on the first
// render, like the other share cards. The card reads the request locale, so
// it renders per request; the font reaches the deployed function through
// outputFileTracingIncludes in next.config.ts. The card is set in 700
// throughout, so one face is enough.
let boldFont: Promise<Buffer> | undefined;
function loadBoldFont(): Promise<Buffer> {
  boldFont ??= readFile(join(process.cwd(), "src/fonts/Figtree-Bold.ttf"));
  return boldFont;
}

const INSET = 64;

const COPY: Record<
  Locale,
  {
    readonly lines: readonly [string, string];
    readonly meta: string;
  }
> = {
  de: {
    lines: ["Was ist KI?", "Und wo fängst du an?"],
    meta: "Du brauchst kein Vorwissen.",
  },
  en: {
    lines: ["What is AI?", "And where do you start?"],
    meta: "You need no prior knowledge.",
  },
};

/**
 * /einstieg stays paper (SPEC §2.3): Kalkweiß, Druckschwarz type, Mennige
 * only for the line below the headline, a 2px Kopflinie above the shared colophon
 * strip with the header's L tile.
 */
export default async function Image() {
  const copy = COPY[await getRequestLocale()];
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: PAPER.kalkweiss,
          color: PAPER.druckschwarz,
          fontFamily: OG_FONT_FAMILY,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flexGrow: 1,
            padding: `0 ${INSET}px`,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 84,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: "-0.015em",
            }}
          >
            <div style={{ display: "flex" }}>{copy.lines[0]}</div>
            <div style={{ display: "flex" }}>{copy.lines[1]}</div>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 32,
              fontSize: 34,
              fontWeight: 700,
              lineHeight: 1.35,
              color: PAPER.mennige,
            }}
          >
            {copy.meta}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            margin: `0 ${INSET}px`,
            borderTop: `2px solid ${PAPER.druckschwarz}`,
          }}
        />
        <OgColophon inset={INSET} />
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: OG_FONT_FAMILY,
          data: await loadBoldFont(),
          weight: 700,
          style: "normal",
        },
      ],
    },
  );
}
