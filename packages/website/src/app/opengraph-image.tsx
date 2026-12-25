import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_SIZE } from "@/lib/plakat/og";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import type { Locale } from "@/lib/i18n/locale";
import { DEFAULT_SOCIAL_IMAGE_ALT } from "@/lib/seo/page-metadata";

// One alt serves both locales: the /en mirror re-exports this module, and a
// static export cannot read the request.
export const alt = DEFAULT_SOCIAL_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The root social card: the homepage's promise beside one of the test papers,
 * on the noon colour of the day (features/lab/components/day.css). The paper
 * runs off the right and the bottom edge, so it reads as a real sheet at
 * thumbnail size.
 */
const SKY = "#a9ddfc";
const INK = "#121212";
const ACCENT = "#b73a15";
const PAPER = { width: 640, height: 625, left: 660, top: 72 } as const;

const HEADLINE: Record<Locale, string> = {
  de: "Prüf deine KI an acht Alltags\u00adaufgaben",
  en: "Test your AI on eight everyday tasks",
};

const FONT_FAMILY = "Familjen Grotesk";

// Read on the Node runtime on the first render. The card reads the request
// locale, so it renders per request; both files reach the deployed function
// through outputFileTracingIncludes in next.config.ts.
let files: Promise<readonly [Buffer, string]> | undefined;
function loadFiles() {
  files ??= Promise.all([
    readFile(join(process.cwd(), "src/fonts/FamiljenGrotesk-SemiBold.ttf")),
    readFile(join(process.cwd(), "public/lab/papers/fahrplan.png")).then(
      (bytes) => `data:image/png;base64,${bytes.toString("base64")}`,
    ),
  ]);
  return files;
}

export default async function Image() {
  const locale = await getRequestLocale();
  const [font, paper] = await loadFiles();
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          background: SKY,
          color: INK,
          fontFamily: FONT_FAMILY,
          fontWeight: 600,
        }}
      >
        <img
          src={paper}
          alt=""
          width={PAPER.width}
          height={PAPER.height}
          style={{
            position: "absolute",
            left: PAPER.left,
            top: PAPER.top,
            boxShadow: "0 12px 40px rgba(18, 18, 18, 0.35)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 620,
            height: "100%",
            padding: "60px 0 52px 60px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 92,
              lineHeight: 1.02,
              letterSpacing: "-0.018em",
            }}
          >
            {HEADLINE[locale]}
          </div>
          <div style={{ display: "flex", fontSize: 44, lineHeight: 1 }}>
            loehrning<span style={{ color: ACCENT }}>.ai</span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: FONT_FAMILY, data: font, weight: 600, style: "normal" }],
    },
  );
}
