import type { NextConfig } from "next";
import createBundleAnalyzer from "@next/bundle-analyzer";
import { withSentryConfig } from "@sentry/nextjs/config";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeSupabaseOrigin } from "./src/lib/supabase/config.ts";
import { buildResourcePolicyHeaderRules } from "./src/lib/security/resource-policy.ts";
import { buildDeckFrameHeaderRules, buildSecurityHeaders } from "./security-headers.ts";
import { BOOK_ID, legacyChapterRedirects } from "./src/features/books/lib/book-chapter-redirects.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SUPABASE_PUBLIC_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const SUPABASE_ORIGIN = SUPABASE_PUBLIC_URL
  ? normalizeSupabaseOrigin(SUPABASE_PUBLIC_URL)
  : null;
const SECURITY_HEADERS = buildSecurityHeaders(process.env, SUPABASE_ORIGIN);

/** Chapter slugs of the data book per locale, read once at config time (the manifests are build inputs). */
function bookChapterSlugs(locale: "de" | "en"): string[] {
  try {
    const dir = locale === "de" ? "" : "en";
    const manifest = JSON.parse(
      readFileSync(join(__dirname, "content", "books", BOOK_ID, dir, "manifest.json"), "utf-8"),
    ) as { chapters?: { slug?: string }[] };
    return (manifest.chapters ?? []).flatMap((chapter) => (typeof chapter.slug === "string" ? [chapter.slug] : []));
  } catch {
    return [];
  }
}

/** Workshop 03 kit v3: published paths that moved or became part of the demo. */
const DATA_READINESS_KIT = "/workshops/datenbereitschaft-fuer-ki/data-readiness-kit";
const DATA_READINESS_KIT_MOVES = [
  { source: `${DATA_READINESS_KIT}/readiness-lab.html`, destination: "/demos/datenbereitschaft-fuer-ki?beat=test", permanent: true },
  { source: `${DATA_READINESS_KIT}/FOLDLINE-SCENARIOS.md`, destination: `${DATA_READINESS_KIT}/QUESTION-CARD.md`, permanent: true },
  { source: `${DATA_READINESS_KIT}/READY-CANVAS.md`, destination: `${DATA_READINESS_KIT}/builder/READY-CANVAS.md`, permanent: true },
  { source: `${DATA_READINESS_KIT}/semantic-template/:file`, destination: `${DATA_READINESS_KIT}/builder/semantic-template/:file`, permanent: true },
  { source: `${DATA_READINESS_KIT}/agent/CLAUDE.example.md`, destination: `${DATA_READINESS_KIT}/builder/claude/CLAUDE.short.example.md`, permanent: true },
];

/** Workshop files that moved to one naming pattern (English decks under en/, German kit names). */
const WORKSHOP_FILE_MOVES = [
  // Workshop 01: the German kit got its own name, so it never reads like the skill prognose-pruefen.zip.
  {
    source: "/workshops/ki-prognosen-einschaetzen/prognose-pruefen.zip",
    destination: "/workshops/ki-prognosen-einschaetzen/prognose-pruefen-kit.zip",
    permanent: true,
  },
  {
    source: "/workshops/audit-vorbereitung-mit-ki/slides.en.html",
    destination: "/workshops/audit-vorbereitung-mit-ki/en/slides.html",
    permanent: true,
  },
];

const nextConfig: NextConfig = {
  // No `output: "standalone"` — the website deploys to Vercel, which uses its own
  // build output and ignores standalone. It was unused here and broke monorepo
  // page-data collection in this monorepo. Re-add only for Docker self-hosting.
  outputFileTracingRoot: join(__dirname, "../../"),
  // The agent endpoint is the only dynamic function that reads book chapters
  // off disk at request time: get_book_chapter and the book:// resources go
  // through loadBookChapter, which resolves against process.cwd(). Every other
  // reader of content/books is statically generated, so the tracer treats
  // those files as build inputs and would not ship them into this function.
  // Without this declaration the tool degrades honestly (body_available: false
  // plus the reader URL) rather than serving the chapter text.
  //
  // Blog post Nº 02 is dynamic (it reads the request locale) and renders the
  // question sheet from content/vorlagen at request time through
  // loadQuestionSheet, so both locale routes ship the sheet sources.
  outputFileTracingIncludes: {
    "/api/mcp": ["./content/books/**"],
    "/blog/ki-in-der-ausbildung": ["./content/vorlagen/**"],
    "/en/blog/ki-in-der-ausbildung": ["./content/vorlagen/**"],
    // Node-runtime share cards read the site face (and the demo or blog halftone)
    // with readFile(process.cwd() + ...) at request time, because they read
    // the request locale; list the files so the trace never misses them.
    // Keys are picomatch globs, so a dynamic segment's brackets are escaped.
    "/opengraph-image": ["./src/fonts/FamiljenGrotesk-SemiBold.ttf", "./public/lab/papers/fahrplan.png"],
    "/en/opengraph-image": ["./src/fonts/FamiljenGrotesk-SemiBold.ttf", "./public/lab/papers/fahrplan.png"],
    "/einstieg/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/einstieg/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/kurse/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/kurse/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/kurse/twitter-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/kurse/twitter-image": ["./src/fonts/Figtree-*.ttf"],
    "/ki-fuehrerschein/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/ki-fuehrerschein/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/ki-und-gesellschaft/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/ki-und-gesellschaft/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/eu-ai-act-kurs/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/eu-ai-act-kurs/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/ai-native/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/ai-native/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/kurse/open-source/data-engineering-fundamentals/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/kurse/open-source/data-engineering-fundamentals/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/open-source/\\[kind\\]/\\[slug\\]/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/en/open-source/\\[kind\\]/\\[slug\\]/opengraph-image": ["./src/fonts/Figtree-*.ttf"],
    "/blog/ki-in-der-ausbildung/opengraph-image": ["./src/fonts/Figtree-*.ttf", "./public/plakat/halftone-blog.png"],
    "/en/blog/ki-in-der-ausbildung/opengraph-image": ["./src/fonts/Figtree-*.ttf", "./public/plakat/halftone-blog.png"],
    "/blog/eu-ai-act-grundlagen/opengraph-image": ["./src/fonts/Figtree-*.ttf", "./public/plakat/halftone-blog.png"],
    "/en/blog/eu-ai-act-grundlagen/opengraph-image": ["./src/fonts/Figtree-*.ttf", "./public/plakat/halftone-blog.png"],
    "/demos/\\[slug\\]/opengraph-image": ["./src/fonts/Figtree-*.ttf", "./public/plakat/halftone-demos.png"],
    "/en/demos/\\[slug\\]/opengraph-image": ["./src/fonts/Figtree-*.ttf", "./public/plakat/halftone-demos.png"],
  },
  // Drop the X-Powered-By: Next.js banner so we don't hand attackers a
  // free fingerprint of our stack version.
  poweredByHeader: false,
  // The build type-checks app code only. Test files are checked by
  // `tsc -p tsconfig.tests.json` in CI, so a test-only type error never
  // breaks a preview or production build.
  typescript: { tsconfigPath: "tsconfig.typecheck.json" },
  // Keep browser source maps unavailable as public Next.js assets. When the
  // optional Sentry upload group is configured, the wrapper below generates,
  // uploads, and then deletes its private upload artifacts.
  productionBrowserSourceMaps: false,
  // Serve AVIF/WebP via the image optimizer (performance hardening). Request-time
  // optimization activates on Vercel post-launch; locally this only affects
  // the generated srcset/accept negotiation and keeps the build green.
  images: {
    formats: ["image/avif", "image/webp"],
  },
  serverExternalPackages: ["@react-pdf/renderer", "@anthropic-ai/sdk"],
  experimental: {
    // Tree-shake lucide-react icon imports — without this, every page
    // that imports a Lucide icon pulls the full ~1000-icon barrel.
    optimizePackageImports: ["lucide-react"],
    // Next 16.3.8 promotes prerendered route-handler responses (robots,
    // sitemap, llms.txt, the knowledge graph) into .next/server/route-cache
    // on their first request. Keep the production build output immutable at
    // runtime so the build-freshness receipt still matches after serving.
    isrFlushToDisk: false,
    // No `sri` here: Vercel stamps the deployment ID into the webpack runtime
    // chunk after the build, so build-time integrity hashes no longer match
    // and the browser blocks the chunk — killing hydration site-wide.
  },
  // Retired commercial routes are handled in middleware so status,
  // X-Robots-Tag, and cache behavior stay in the crawl contract. The only
  // infrastructure redirect establishes one canonical host so cookies,
  // analytics, and search signals do not split across apex and www.
  redirects: async () => [
    {
      source: "/:path*",
      has: [{ type: "host", value: "www.loehrning.ai" }],
      destination: "https://loehrning.ai/:path*",
      permanent: true,
    },
    {
      source: "/en/site.webmanifest",
      destination: "/site.en.webmanifest",
      permanent: true,
    },
    {
      source: "/en/site.en.webmanifest",
      destination: "/site.en.webmanifest",
      permanent: true,
    },
    // Workshop 03 kit v3: the browser lab became the demo's test beat, the
    // optional worksheets moved into the builder kit.
    ...DATA_READINESS_KIT_MOVES,
    // English decks live under en/slides.html; old file names keep working.
    ...WORKSHOP_FILE_MOVES,
    // Old chapter links of the data book keep working (see src/features/books/lib/book-chapter-redirects.ts).
    ...legacyChapterRedirects(bookChapterSlugs("de"), ""),
    ...legacyChapterRedirects(bookChapterSlugs("en"), "/en"),
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: SECURITY_HEADERS,
    },
    // Workshop decks: the presenter view frames its own deck for the
    // next-slide preview. Overrides only frame-src / frame-ancestors on the
    // deck files (security-headers.ts, buildDeckFrameHeaderRules).
    ...buildDeckFrameHeaderRules(process.env, SUPABASE_ORIGIN),
    // Cross-Origin-Resource-Policy: same-origin on the per-session surfaces
    // (/api, the account and the OAuth consent trees). Not site-wide: social
    // preview images, covers and fonts must stay loadable by other origins.
    // See src/lib/security/resource-policy.ts for why CORS reads of the public
    // machine JSON under /api are unaffected.
    ...buildResourcePolicyHeaderRules(),
    {
      // Font filenames are explicitly versioned, so they can use immutable
      // caching without trapping a future face revision behind the same URL.
      source: "/fonts/:path*.woff2",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      // Course covers carry a vN filename contract and are also used directly
      // as social previews. Cache the source files as aggressively as their
      // optimized Next Image variants without making unversioned art stale.
      source: "/course-covers/:path*.webp",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      // Simplified build disables original book PDFs; middleware returns 410.
      source: "/downloads/:path*.pdf",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "Cache-Control", value: "public, max-age=3600" },
      ],
    },
    ...[
      "/api/progress/:path*",
      "/api/scan/:path*",
      "/api/v1/scan/:path*",
      "/api/journey/:path*",
      "/api/ai-native/:path*",
    ].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
    })),
  ],
};

// Bundle analyzer (performance hardening): opt-in via `bun run analyze`
// (ANALYZE=true next build). Writes interactive treemaps to .next/analyze/.
// Budgets + baselines live in perf-budgets.md (report-only v1).
const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

// Wrap with Sentry. When SENTRY_AUTH_TOKEN is unset (local dev / preview
// without Sentry configured), uploadSourceMaps is a no-op and the build
// still succeeds.
export default withSentryConfig(withBundleAnalyzer(nextConfig), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // Sentry's build plugin has separate product-improvement telemetry. Keep it
  // off even when runtime error reporting is explicitly configured.
  telemetry: false,
  silent: !process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  sourcemaps: {
    deleteSourcemapsAfterUpload: true,
  },
  webpack: {
    treeshake: {
      removeDebugLogging: true,
    },
    automaticVercelMonitors: false,
  },
});
