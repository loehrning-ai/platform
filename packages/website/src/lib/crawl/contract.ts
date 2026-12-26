import { absoluteUrl, SITE_ORIGIN } from "@/lib/seo/entity";
import { parseLocalePathname } from "@/lib/i18n/locale";
import { RETIRED_DEMO_REDIRECTS } from "@/lib/demo-redirects";

export type CrawlClass =
  | "public-indexable"
  | "public-access"
  | "public-noindex"
  | "public-machine"
  | "public-assets"
  | "protected"
  | "retired";

export type AuthBehavior =
  | "public"
  | "protected"
  | "route-level"
  | "gone"
  | "redirect";
export type RobotsBehavior = "allow" | "disallow";
export type CachePolicy = "public-static" | "public-short" | "private-no-store";

export interface CrawlRoute {
  readonly pattern: string;
  readonly routeClass: CrawlClass;
  readonly auth: AuthBehavior;
  readonly robots: RobotsBehavior;
  readonly includeInSitemap: boolean;
  readonly cache: CachePolicy;
  readonly xRobotsTag?: string;
  readonly redirectTo?: string;
  readonly status?: 301 | 308 | 410;
  readonly explanation: string;
  readonly owner: string;
  readonly priority?: number;
  readonly changeFrequency?: "daily" | "weekly" | "monthly" | "yearly";
}

export const NOINDEX_HEADER = "noindex, nofollow, noarchive";

const PUBLIC_INDEXABLE_PATHS = [
  "/",
  // The test lab: the eight everyday tasks, one lasting page per task, and
  // the rules Tim tests by.
  "/tests",
  "/tests/:slug",
  "/so-teste-ich",
  "/einstieg",
  "/ki-check",
  "/kurse",
  // The 4 formerly imported courses now own real static routes. The dormant
  // generic import route was removed when the pending catalog became empty;
  // a future import must add its route and crawl contract together.
  "/kurse/open-source/data-infrastructure",
  "/kurse/open-source/data-engineering-fundamentals",
  "/kurse/open-source/data-science",
  "/kurse/open-source/ai-native-operator",
  "/ki-fuehrerschein",
  "/eu-ai-act-kurs",
  "/ai-native",
  "/ki-und-gesellschaft",
  "/blog",
  "/blog/:slug",
  "/buecher",
  "/buecher/:slug",
  "/demos",
  "/demos/:slug",
  "/workshops",
  "/workshops/:slug",
  // The kit page of a workshop with a kit block (a page, not a bundle file); it
  // precedes the /workshops/:slug/:path* bundle pattern below.
  "/workshops/:slug/kit",
  // Tools a company runs in the browser. Each one has its own route folder;
  // src/features/tools/catalog.ts lists them for the pages.
  "/werkzeuge",
  "/werkzeuge/eigenes-crm",
  "/werkzeuge/ablauf-simulator",
  "/werkzeuge/fehler-finden",
  "/open-source",
  "/open-source/lizenzrichtlinie",
  "/open-source/:kind/:slug",
  // The CV Engine live example: pages the pinned engine rendered ahead of
  // time for an invented person. The registry links it as cv-engine's
  // internal-route launch target.
  "/open-source/tools/cv-engine/live",
  "/ueber-mich",
  "/neuigkeiten",
  "/hilfe",
  // The agent-access help page: how a person connects Claude Desktop, Claude
  // Code or Codex to the endpoint, mints a personal access token, and uses
  // the account chat. Public help content a person searches for, so it is
  // indexable and belongs in the sitemap like every other /hilfe page.
  "/hilfe/eigene-ki",
  "/impressum",
  "/datenschutz",
  // The public explainer for the research scanner (User-Agent loehrningBot):
  // site owners follow the link in the bot's User-Agent to this page.
  "/bot",
] as const;

const PUBLIC_NOINDEX_PATHS = [
  "/login",
  "/auth/callback",
  "/auth/logout",
  "/feedback",
  "/api/feedback",
  // Browsers POST Content-Security-Policy violation reports here on their
  // own, with no session, so the route is public like /api/feedback and
  // must never fall into the protected /api/* default.
  "/api/csp-report",
  "/api/ai-native/grade-exercise",
  // The 4 native certified courses' verification routes stay public-noindex
  // even though their /kurs* lesson content is now login-gated (below) —
  // verification exists for third parties (e.g. an employer) checking a
  // certificate is real, who have no loehrning.ai account and should not
  // need one.
  "/ki-fuehrerschein/verifizierung",
  "/eu-ai-act-kurs/verifizierung",
  "/ai-native/verifizierung",
  "/ki-und-gesellschaft/verifizierung",
  // Data Infrastructure course — added ahead of the
  // routes themselves (stage 10) so contract-completeness.test.ts never
  // goes red mid-plan. No "/kurs/quiz" entry: this course has no separate
  // gating quiz, it uses the generic all-lessons-completed "completion"
  // eligibility path.
  "/kurse/open-source/data-infrastructure/kurs/zertifikat",
  "/kurse/open-source/data-infrastructure/verifizierung",
  // Data Engineering Fundamentals course (, corrected stage
  // 10): unlike data-infrastructure, this course's Done
  // Criteria puts all 12 chapters directly under
  // data-engineering-fundamentals/[chapterId] — no "/kurs" segment, since
  // source has no natural index-vs-reader split (its own "Overview" chapter
  // already plays that role, ported as chapterId "home"). No "/quiz" entry:
  // this course has no quiz mechanism in source at all, it uses the same
  // generic all-lessons-completed "completion" eligibility path as
  // data-infrastructure.
  "/kurse/open-source/data-engineering-fundamentals/zertifikat",
  "/kurse/open-source/data-engineering-fundamentals/verifizierung",
  // Data Science course — added ahead of the routes
  // themselves (stage 5) so contract-completeness.test.ts never goes red
  // mid-plan. Same shape as data-engineering-fundamentals: chapters live
  // directly under data-science/[chapterSlug] — no "/kurs" segment — and
  // no "/quiz" entry, since this course has no quiz mechanism in source at
  // all and uses the generic all-lessons-completed "completion"
  // eligibility path.
  "/kurse/open-source/data-science/zertifikat",
  "/kurse/open-source/data-science/verifizierung",
  // AI-Native Operator course — added ahead of the real
  // routes (stages 7-10) so contract-completeness.test.ts never goes red
  // mid-plan. Same flat-course-root shape as data-engineering-fundamentals/
  // data-science (no "/kurs" segment): 9 modules x 39 lessons live directly
  // under the course root. Unlike those two, this course DOES have a real
  // quiz gate (9 module knowledge-checks pooled into one workshop quiz), so
  // it gets its own "/quiz" entry.
  "/kurse/open-source/ai-native-operator/quiz",
  "/kurse/open-source/ai-native-operator/zertifikat",
  "/kurse/open-source/ai-native-operator/verifizierung",
] as const;

// ─── Adding a new course's routes ───────────────────
//
// contract-completeness.test.ts walks the real src/app tree and fails the
// build the moment ANY page.tsx/route.ts lands without a matching entry
// below — this is not optional documentation, it is a CI gate. Every course
// plan (008-013) adding real native routes must add its contract entries in
// the SAME commit as the routes themselves, not as an afterthought once CI
// already failed.
//
// Mirror the existing Data Infrastructure entries as the template:
//   - the course-reader tree (lesson pages, block index, etc.) goes in
//     PUBLIC_ACCESS_PATHS below, as a "/:course/kurs" + "/:course/kurs/:path*"
//     pair — see "/kurse/open-source/data-infrastructure/kurs" +
//     "/kurse/open-source/data-infrastructure/kurs/:path*". Public learning content,
//     intentionally accessible without login, but deliberately NOT in the
//     sitemap (courses are discovered via /kurse, not indexed lesson-by-lesson).
//   - the workshop-quiz and certificate screens go in PUBLIC_NOINDEX_PATHS
//     as exact (non-wildcard) entries — see
//     "/kurse/open-source/ai-native-operator/quiz" and
//     "/kurse/open-source/data-infrastructure/kurs/zertifikat". Crawlable so crawlers can
//     SEE the noindex tag (never blocked via robots.txt), but never indexed:
//     a quiz/certificate page has no content value for search or AI
//     retrieval and the certificate route encodes a QR payload in the URL
//     hash that must never end up in a search snippet.
//   - the verification route (if the course issues a certificate) is also
//     PUBLIC_NOINDEX_PATHS — see "/kurse/open-source/data-infrastructure/verifizierung" —
//     for the same QR-payload-in-URL reason.
// Any other bespoke top-level route a course plan builds (a glossary, a
// demo gallery, ...) follows the same PUBLIC_ACCESS_PATHS pattern as
// "/ai-native/glossar" above: public, accessible, out of
// the sitemap unless there is a specific reason to index it.
//
// Exception — the 4 native certified courses (ki-fuehrerschein,
// eu-ai-act-kurs, ai-native, ki-und-gesellschaft): their lesson content
// (/:course/kurs + /:course/kurs/:path*, which also covers their nested
// quiz/zertifikat pages) is login-gated in PROTECTED_PATHS instead of this
// template — see the comment there. Only their landing pages and
// /verifizierung stay public.

const PUBLIC_ACCESS_PATHS = [
  "/ai-native/glossar",
  // Data Infrastructure course — see the noindex entries above.
  "/kurse/open-source/data-infrastructure/kurs",
  "/kurse/open-source/data-infrastructure/kurs/:path*",
  // Data Engineering Fundamentals course — see the
  // noindex-block comment above: the 12 chapters live directly under the
  // course root, so one wildcard covers them all instead of the "/kurs" +
  // "/kurs/:path*" pair every other course uses. The bare course root
  // itself has its own explicit static entry in PUBLIC_INDEXABLE_PATHS
  // above (it is a real page.tsx now, not the dynamic [slug] route).
  "/kurse/open-source/data-engineering-fundamentals/:path*",
  // Data Science course 
  // — same flat-chapter shape as data-engineering-fundamentals above.
  "/kurse/open-source/data-science/:path*",
  // AI-Native Operator course (, ahead of stages 7-8's real
  // routes) — one wildcard covers both the "/:moduleId" module-hub routes
  // and the "/:moduleId/:lessonNum" lesson routes (no "/kurs" segment),
  // same flat-course-root shape as data-engineering-fundamentals/data-science.
  "/kurse/open-source/ai-native-operator/:path*",
] as const;

const PUBLIC_MACHINE_PATHS = [
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/api/books.json",
  "/api/knowledge-graph.json",
  "/schema/knowledge-graph/v1",
  "/api/health",
  // Agent access. The MCP endpoint (POST is the Streamable HTTP transport,
  // GET is a human explainer), the two JSON catalogs that publish the same
  // registries the MCP tools read, the two RFC 9728 protected-resource
  // documents an agent client fetches after a 401, and the skills collection.
  // All of them are crawlable and none of them belongs in the sitemap: they
  // are documents for a machine, not pages a person searches for.
  //
  // The cache class lands differently per path, because src/proxy.ts splits
  // ownership: it stamps cacheHeaderFor() on a public GET document but leaves
  // every "/api/" path to its handler. So the JSON-RPC endpoint and the two
  // catalogs keep the policy their route sets (a POST answer is never marked
  // cacheable), while the two metadata documents inherit this class from the
  // proxy. public-short is the honest class for them either way: public,
  // unpersonalized documents that change only on a deployment. None of these
  // may be public-static, because a client that held a metadata document for
  // a year would keep probing a flow we had already retired.
  //
  // The endpoint and the metadata documents fail closed behind
  // isAgentAccessReady(); the catalogs and the skills serve content that
  // already ships on public pages, so they carry no readiness gate. The GET
  // explainer on the endpoint sets its own noindex header in the handler:
  // robots may fetch it, but a setup page is not worth an index entry, and
  // that is a handler concern rather than a route class.
  "/api/mcp",
  "/api/courses.json",
  "/api/workshops.json",
  "/.well-known/oauth-protected-resource",
  "/.well-known/oauth-protected-resource/api/mcp",
  // Exact document pattern on purpose: /skills/<name>/SKILL.md is the only
  // document route under /skills, so a sibling path falls through to the
  // fail-closed default instead of inheriting the machine class.
  "/skills/:name/SKILL.md",
  // The same skill as a claude.ai upload: /skills/<name>.zip (one static
  // param per skill, dynamicParams off, so any other name is a 404).
  "/skills/:name",
  // CC BY 4.0 template sources under content/vorlagen, served byte for byte.
  // Crawlable, never in the sitemap; the canonical is the page named in the
  // Link header. /vorlagen itself stays unlisted and fails closed.
  "/vorlagen/:file",
] as const;

const PUBLIC_ASSET_PATHS = [
  "/favicon.ico",
  "/favicon-16x16.png",
  "/favicon-32x32.png",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-192-maskable.png",
  "/icon-512-maskable.png",
  "/og-image.png",
  "/logo.svg",
  "/logo-white.svg",
  "/logo-square-512.png",
  "/site.webmanifest",
  "/book-covers/:path*",
  "/imported-courses/:path*",
  "/artifacts/:path*",
  "/ueber-mich/tim-loehr.jpg",
  "/lab/globe/:path*",
  "/logo/:path*",
  // Workshop fonts and images keep the year-long immutable class: their
  // content never changes under the same name. This entry must precede the
  // broader workshop bundle pattern below.
  "/workshops/:slug/assets/:path*",
  "/_next/:path*",
  "/opengraph-image",
] as const;

// Workshop bundles (HTML, JS, CSS, Markdown, YAML and the ZIP kit) are
// republished in place under unhashed names, so an immutable year-long cache
// would keep a returning learner or presenter on an old deck runtime, old
// speaker notes or an old guide. They stay public assets for crawling but
// revalidate hourly. Only /workshops/:slug/assets/ above stays immutable.
// The test papers are redrawn in place too when a task is corrected.
// So are the pictures of the tools whenever a tool's interface changes.
const REVALIDATING_ASSET_PATHS = [
  "/workshops/:slug/:path*",
  "/lab/papers/:path*",
  "/tools/:path*",
  // The CRM people download at the end of /werkzeuge/eigenes-crm.
  "/werkzeuge/eigenes-crm/starter.zip",
] as const;

// File-convention OG/Twitter images emit as .png, both at the root and under
// dynamic page prefixes (e.g. /blog/<slug>/opengraph-image.png). They must be
// classified before the broad dynamic page patterns (/blog/:slug etc.) or
// they would be shadowed into public-indexable/public-access.
const OG_IMAGE_ASSET_PATHS = [
  "/opengraph-image.png",
  "/twitter-image.png",
  "/:path*/opengraph-image.png",
  "/:path*/twitter-image.png",
] as const;

const PROTECTED_PATHS = [
  "/konto",
  // Also covers /konto/ki, the account page for agent access: personal
  // access tokens, granted OAuth clients, the agent audit trail and the chat
  // on the learner's own provider key.
  // Also covers /konto/statistik, the owner-only operating statistics. That
  // page relies on this wildcard for its authentication pre-gate, its
  // private/no-store headers and its sitemap and robots exclusion. Do not add
  // a more specific entry for it: a narrower pattern could only weaken those.
  "/konto/:path*",
  // Also covers the agent-access account routes /api/account/agent-tokens,
  // /api/account/llm-key, /api/account/chat and /api/account/oauth-grants.
  "/api/account/:path*",
  "/api/progress",
  "/api/progress/:path*",
  "/api/ai-native/:path*",
  "/api/course-workspace/:path*",
  // OAuth consent for the agent endpoint (the Supabase OAuth server's
  // authorization path) and its POST decision route below it. Both require a
  // signed-in learner. The proxy redirects a signed-out visitor to /login
  // with the whole query string carried in `next`, so the authorization id
  // survives the round trip, and stamps private, no-store plus Vary: Cookie
  // on the signed-in answer. The /en mirror resolves through the same entry.
  "/oauth/consent",
  "/oauth/consent/:path*",
  // The 4 native certified courses' lesson content requires login (unlike
  // every other course, which stays optional-account per policy D1 — see
  // src/lib/auth/routes.test.ts). Each course's "/kurs/:path*" wildcard also
  // covers its nested quiz/zertifikat pages, so no separate entries are
  // needed for those. Landing pages and /verifizierung stay public — see
  // PUBLIC_INDEXABLE_PATHS / PUBLIC_NOINDEX_PATHS above.
  "/ki-fuehrerschein/kurs",
  "/ki-fuehrerschein/kurs/:path*",
  "/eu-ai-act-kurs/kurs",
  "/eu-ai-act-kurs/kurs/:path*",
  "/ai-native/kurs",
  "/ai-native/kurs/:path*",
  "/ki-und-gesellschaft/kurs",
  "/ki-und-gesellschaft/kurs/:path*",
] as const;

const RETIRED_ROUTES: readonly CrawlRoute[] = [
  // Workshop 05 became "Audit-Vorbereitung mit KI" (audit-vorbereitung-mit-ki) in
  // its v3 rebuild. The released pages, the old kit zip and the old demo under
  // the previous slug resolve to the new ones; the /en mirror follows the same
  // entries. The rebuilt deck lives under the new slug; its former deck and
  // presenter paths resolve to the German edition.
  route(
    "/workshops/ki-im-unternehmen-sicher-nutzen",
    "retired",
    "The previous slug of Workshop 05 resolves to the audit preparation workshop.",
    { auth: "redirect", cache: "public-short", redirectTo: "/workshops/audit-vorbereitung-mit-ki", status: 301 },
  ),
  route(
    "/workshops/ki-im-unternehmen-sicher-nutzen/kit",
    "retired",
    "The previous kit page of Workshop 05 resolves to the new kit page.",
    { auth: "redirect", cache: "public-short", redirectTo: "/workshops/audit-vorbereitung-mit-ki/kit", status: 301 },
  ),
  route(
    "/workshops/ki-im-unternehmen-sicher-nutzen/ai-at-work-kit.zip",
    "retired",
    "The previous kit zip of Workshop 05 resolves to the new kit zip.",
    {
      auth: "redirect",
      cache: "public-short",
      redirectTo: "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit.zip",
      status: 301,
    },
  ),
  // The Workshop 05 rebuild (2026-11) renamed the kit zips and replaced the gap-request template.
  route(
    "/workshops/audit-vorbereitung-mit-ki/vardar-audit-kit.zip",
    "retired",
    "The first kit zip of the rebuilt Workshop 05 resolves to the new kit zip.",
    {
      auth: "redirect",
      cache: "public-short",
      redirectTo: "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit.zip",
      status: 301,
    },
  ),
  route(
    "/workshops/audit-vorbereitung-mit-ki/vardar-audit-kit-de.zip",
    "retired",
    "The first German kit zip of the rebuilt Workshop 05 resolves to the new German kit zip.",
    {
      auth: "redirect",
      cache: "public-short",
      redirectTo: "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit-de.zip",
      status: 301,
    },
  ),
  route(
    "/vorlagen/luecken-anfrage.md",
    "retired",
    "The retired gap-request template resolves to its replacement, the new-paper note.",
    { auth: "redirect", cache: "public-short", redirectTo: "/vorlagen/neues-papier.md", status: 301 },
  ),
  route(
    "/vorlagen/luecken-anfrage.en.md",
    "retired",
    "The retired English gap-request template resolves to its replacement, the new-paper note.",
    { auth: "redirect", cache: "public-short", redirectTo: "/vorlagen/neues-papier.en.md", status: 301 },
  ),
  route(
    "/workshops/ki-im-unternehmen-sicher-nutzen/slides.html",
    "retired",
    "The previous deck of Workshop 05 resolves to the rebuilt deck.",
    { auth: "redirect", cache: "public-short", redirectTo: "/workshops/audit-vorbereitung-mit-ki/slides.html", status: 301 },
  ),
  route(
    "/workshops/ki-im-unternehmen-sicher-nutzen/presenter.html",
    "retired",
    "The previous presenter view of Workshop 05 resolves to the rebuilt presenter view.",
    { auth: "redirect", cache: "public-short", redirectTo: "/workshops/audit-vorbereitung-mit-ki/presenter.html", status: 301 },
  ),
  route(
    "/demos/ki-im-unternehmen-sicher-nutzen",
    "retired",
    "The previous demo of Workshop 05 resolves to its evidence check demo.",
    { auth: "redirect", cache: "public-short", redirectTo: "/demos/audit-vorbereitung-mit-ki", status: 301 },
  ),
  // "Mit KI arbeiten" (ai-native) was rebuilt as nine tool-neutral lessons
  // (2026-10-04). Its self-assessment, simulation gallery and capstone rules
  // pages no longer serve the course; the simulations live on in /demos.
  route(
    "/ai-native/fluency-test",
    "retired",
    "The retired self-assessment resolves to the course landing.",
    { auth: "redirect", cache: "public-short", redirectTo: "/ai-native", status: 301 },
  ),
  route(
    "/ai-native/capstone-gallery",
    "retired",
    "The retired capstone rules page resolves to the course landing.",
    { auth: "redirect", cache: "public-short", redirectTo: "/ai-native", status: 301 },
  ),
  route(
    "/ai-native/demos",
    "retired",
    "The course simulation gallery merged into the demo gallery.",
    { auth: "redirect", cache: "public-short", redirectTo: "/demos", status: 301 },
  ),
  route(
    "/ai-native/demos/:path*",
    "retired",
    "Course simulations merged into the demo gallery.",
    { auth: "redirect", cache: "public-short", redirectTo: "/demos", status: 301 },
  ),
  // The twelve gallery demos were replaced by one demo per workshop
  // (2026-10-20). Each old slug resolves to its closest workshop demo or to
  // the hub (src/lib/demo-redirects.ts); the /en mirror follows the same
  // entry. Their briefing PDF API is removed and answers 410.
  ...RETIRED_DEMO_REDIRECTS.map(({ from, to }) =>
    route(
      `/demos/${from}`,
      "retired",
      to === "/demos"
        ? "A retired gallery demo resolves to the demo hub."
        : "A retired gallery demo resolves to its closest workshop demo.",
      {
        auth: "redirect",
        cache: "public-short",
        redirectTo: to,
        status: 308,
      },
    ),
  ),
  route("/api/demos/:path*", "retired", "The retired demo briefing API returns 410.", {
    auth: "gone",
    robots: "disallow",
    cache: "public-short",
    status: 410,
  }),
  // The Claude and Codex courses were removed from the catalogue. Their
  // landing pages, readers, quizzes, certificates and verification pages
  // resolve to the course hub; the /en mirror resolves to /en/kurse.
  ...(["claude", "codex"] as const).flatMap((slug) => [
    route(
      `/kurse/open-source/${slug}`,
      "retired",
      "A removed course landing now resolves to the course hub.",
      {
        auth: "redirect",
        cache: "public-short",
        redirectTo: "/kurse",
        status: 301,
      },
    ),
    route(
      `/kurse/open-source/${slug}/:path*`,
      "retired",
      "Removed course lessons and records now resolve to the course hub.",
      {
        auth: "redirect",
        cache: "public-short",
        redirectTo: "/kurse",
        status: 301,
      },
    ),
  ]),
  route(
    "/wie-ki-funktioniert",
    "retired",
    "The retired AI explainer now resolves to the maintained introduction.",
    {
      auth: "redirect",
      cache: "public-short",
      redirectTo: "/einstieg",
      status: 301,
    },
  ),
  route(
    "/wie-ki-funktioniert/:path*",
    "retired",
    "Retired AI explainer lessons now resolve to the maintained introduction.",
    {
      auth: "redirect",
      cache: "public-short",
      redirectTo: "/einstieg",
      status: 301,
    },
  ),
  route(
    "/bekannte-grenzen",
    "retired",
    "Known platform limitations are maintained in the help reference.",
    {
      auth: "redirect",
      cache: "public-short",
      redirectTo: "/hilfe#grenzen",
      status: 301,
    },
  ),
  route(
    "/ueber-die-plattform",
    "retired",
    "Platform stewardship now lives on the maintainer profile.",
    {
      auth: "redirect",
      cache: "public-short",
      redirectTo: "/ueber-mich",
      status: 301,
    },
  ),
  route("/api/scan", "retired", "Deleted commercial scan API returns 410.", {
    auth: "gone",
    robots: "disallow",
    cache: "public-short",
    status: 410,
  }),
  route(
    "/api/journey/scan-insight",
    "retired",
    "Deleted commercial scan-insight API returns 410.",
    {
      auth: "gone",
      robots: "disallow",
      cache: "public-short",
      status: 410,
    },
  ),
  route(
    "/api/journey/leads",
    "retired",
    "Deleted commercial lead-capture API returns 410.",
    {
      auth: "gone",
      robots: "disallow",
      cache: "public-short",
      status: 410,
    },
  ),
  route("/downloads/:path*.pdf", "retired", "Retired PDF downloads return 410.", {
    auth: "gone",
    robots: "disallow",
    cache: "public-short",
    status: 410,
  }),
  route("/foerdermittel", "retired", "Commercial funding page removed.", {
    auth: "gone",
    robots: "disallow",
    cache: "public-short",
    status: 410,
  }),
  route("/leistungen", "retired", "Commercial service page redirects to platform stewardship.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ueber-mich",
    status: 301,
  }),
  route("/leistungen/:path*", "retired", "Commercial service pages redirect to platform stewardship.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ueber-mich",
    status: 301,
  }),
  route("/kontakt", "retired", "Contact funnel retired; feedback is the public input path.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/feedback",
    status: 301,
  }),
  route("/ki-transformation-check", "retired", "Commercial diagnostic route retired.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ki-check",
    status: 301,
  }),
  route("/arbeitsweise", "retired", "Legacy platform route renamed.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ueber-mich",
    status: 301,
  }),
  route("/standortbestimmung", "retired", "Route renamed to /ki-check.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ki-check",
    status: 301,
  }),
  route("/daten-audit", "retired", "Commercial audit route retired.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ueber-mich",
    status: 301,
  }),
  route("/digifyde", "retired", "Legacy diagnostic brand route retired.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ki-check",
    status: 301,
  }),
  route("/ki-readiness", "retired", "Legacy readiness route retired.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ki-check",
    status: 301,
  }),
  route("/eu-ai-act-check", "retired", "Legacy diagnostic route retired.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ki-check",
    status: 301,
  }),
  route("/eu-ai-act-check/:path*", "retired", "Legacy diagnostic route retired.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ki-check",
    status: 301,
  }),
  route("/methodik", "retired", "Legacy methodology route consolidated into blog.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/blog",
    status: 301,
  }),
  route("/blog/digify", "retired", "Retired commercial blog post.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/blog",
    status: 301,
  }),
  route("/blog/ki-beratungsluecke", "retired", "Retired commercial blog post.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/blog/eu-ai-act-grundlagen",
    status: 301,
  }),
  // Retired in the open-source split (2026-07-16). These four were previously
  // indexable, so they need 301s rather than bare 404s: /glossar was in
  // PUBLIC_INDEXABLE_PATHS, and the three posts shipped with OG images.
  route("/glossar", "retired", "Glossary moved under the AI-native course.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/ai-native/glossar",
    status: 301,
  }),
  route("/blog/deepfake-erkennen", "retired", "Retired blog post.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/blog",
    status: 301,
  }),
  route("/blog/eu-ai-act-update-2026-06", "retired", "Superseded by the definitive EU AI Act post.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/blog/eu-ai-act-grundlagen",
    status: 301,
  }),
  route("/blog/ki-und-arbeit", "retired", "Retired blog post.", {
    auth: "redirect",
    robots: "disallow",
    cache: "public-short",
    redirectTo: "/blog",
    status: 301,
  }),
];

function route(
  pattern: string,
  routeClass: CrawlClass,
  explanation: string,
  overrides: Partial<CrawlRoute> = {},
): CrawlRoute {
  const protectedRoute = routeClass === "protected";
  const retiredRoute = routeClass === "retired";
  const permanentRedirect = retiredRoute && overrides.auth === "redirect";
  const noindex =
    routeClass === "public-noindex" ||
    protectedRoute ||
    (retiredRoute && !permanentRedirect);
  return {
    pattern,
    routeClass,
    auth: protectedRoute ? "protected" : retiredRoute ? "gone" : "public",
    // A permanent redirect must remain crawlable so crawlers can observe the
    // 301 and transfer canonical signals. Only terminal retired resources stay
    // disallowed and carry noindex.
    robots:
      protectedRoute || (retiredRoute && !permanentRedirect)
        ? "disallow"
        : "allow",
    // Sitemap membership is explicit per pattern (public-content contract):
    // public-indexable patterns default to inclusion; ":"-patterns are
    // enumerated per known slug in src/app/sitemap.ts. Keeping a pattern out
    // of the sitemap requires an explicit includeInSitemap: false override,
    // never a silent ":"-filter.
    includeInSitemap: routeClass === "public-indexable",
    cache: protectedRoute ? "private-no-store" : routeClass === "public-assets" ? "public-static" : "public-short",
    xRobotsTag: noindex ? NOINDEX_HEADER : undefined,
    explanation,
    owner: "crawl-contract",
    ...overrides,
    ...(permanentRedirect
      ? { robots: "allow" as const, xRobotsTag: undefined }
      : {}),
  };
}

export const CRAWL_CONTRACT: readonly CrawlRoute[] = [
  // Specific retired routes must precede broad dynamic patterns such as
  // /blog/:slug so redirects and 410 responses cannot be shadowed.
  ...RETIRED_ROUTES,
  ...OG_IMAGE_ASSET_PATHS.map((path) =>
    route(path, "public-assets", "Public OG/Twitter image asset.", {
      includeInSitemap: false,
    }),
  ),
  ...PUBLIC_INDEXABLE_PATHS.map((path) =>
    route(path, "public-indexable", "Public canonical HTML for search and AI retrieval.", {
      priority:
        path === "/"
          ? 1
          : path === "/tests"
            ? 0.9
            : path === "/kurse"
              ? 0.85
              : path.startsWith("/werkzeuge")
                ? 0.8
                : 0.6,
      changeFrequency:
        path === "/" || path === "/tests" || path === "/kurse" || path === "/blog"
          ? "weekly"
          : "monthly",
    }),
  ),
  // Published book chapter readers carry index metadata and are enumerated
  // from their manifests by src/app/sitemap.ts.
  route("/buecher/:slug/:chapter", "public-indexable", "Public book chapter reader for search and AI retrieval.", {
    priority: 0.6,
    changeFrequency: "monthly",
  }),
  // Exact noindex utility routes must precede course-reader catch-alls.
  ...PUBLIC_NOINDEX_PATHS.map((path) =>
    route(path, "public-noindex", "Public utility page; crawlable so crawlers can see noindex."),
  ),
  ...PUBLIC_ACCESS_PATHS.map((path) =>
    route(path, "public-access", "Public learning content intentionally accessible without login but not listed in sitemap."),
  ),
  ...PUBLIC_MACHINE_PATHS.map((path) =>
    route(path, "public-machine", "Public machine-readable surface.", {
      includeInSitemap: false,
    }),
  ),
  ...PUBLIC_ASSET_PATHS.map((path) =>
    route(path, "public-assets", "Public static proof or platform asset.", {
      includeInSitemap: false,
    }),
  ),
  ...REVALIDATING_ASSET_PATHS.map((path) =>
    route(path, "public-assets", "Public workshop bundle file, test paper or tool picture, republished in place; revalidates instead of caching immutably.", {
      includeInSitemap: false,
      cache: "public-short",
    }),
  ),
  route(
    "/api/buecher/:slug/download.pdf",
    "protected",
    "Private book PDF; the route validates publication and authenticates before delivery.",
    {
      // The route must validate the canonical public book before auth so an
      // unpublished or unavailable slug returns a real 404. Middleware still
      // applies the private crawl/cache boundary but leaves identity checks to
      // the handler.
      auth: "route-level",
    },
  ),
  ...PROTECTED_PATHS.map((path) =>
    route(path, "protected", "Private account, state, or provider-backed API surface."),
  ),
];

export function matchesPattern(pathname: string, pattern: string): boolean {
  if (pattern === pathname) return true;
  const regex = pattern
    .split("/")
    .map((segment) => {
      if (segment === "") return "";
      if (segment === ":path*") return ".*";
      if (segment === ":path*.pdf") return ".*\\.pdf";
      if (segment.startsWith(":")) return "[^/]+";
      return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return new RegExp(`^${regex}$`).test(pathname);
}

export function getCrawlRoute(pathname: string): CrawlRoute {
  // Concrete /en pages mirror the canonical route tree. Reuse the canonical
  // entry object so every crawl, indexing, cache, and auth distinction stays
  // identical without duplicating the contract registry.
  const localePath = parseLocalePathname(pathname);
  const contractPathname =
    localePath.valid && localePath.explicitLocale === "en"
      ? localePath.pathname
      : pathname;
  const explicit = CRAWL_CONTRACT.find((entry) =>
    matchesPattern(contractPathname, entry.pattern),
  );
  if (explicit) return explicit;
  // Fail-closed defaults: an unlisted route is noindex until it earns an
  // explicit CRAWL_CONTRACT class. An unlisted /api/* path additionally
  // defaults to auth "protected" so a future authenticated API route added
  // without a contract entry still gets the middleware auth gate
  // (src/proxy.ts via isProtectedPlatformPath). Page paths keep the
  // public default so they still resolve, with X-Robots-Tag: noindex.
  if (contractPathname.startsWith("/api/")) {
    return route(
      pathname,
      "protected",
      "Unlisted API route defaults to protected + noindex (fail-closed). Add an explicit contract class.",
    );
  }
  return route(
    pathname,
    "public-noindex",
    "Unlisted route defaults to noindex (fail-closed). Add an explicit contract class before indexing.",
  );
}

export function isPublicRoute(pathname: string): boolean {
  const entry = getCrawlRoute(pathname);
  return entry.auth === "public";
}

export function isProtectedRoute(pathname: string): boolean {
  return getCrawlRoute(pathname).auth === "protected";
}

export function isRetiredRoute(pathname: string): boolean {
  return getCrawlRoute(pathname).routeClass === "retired";
}

// Static (non-":") sitemap URLs only. Dynamic ":"-patterns with
// includeInSitemap: true are not silently dropped: src/app/sitemap.ts
// enumerates their known slugs from the catalogs.
export function sitemapStaticPaths(): readonly string[] {
  return CRAWL_CONTRACT
    .filter((entry) => entry.includeInSitemap && !entry.pattern.includes(":"))
    .map((entry) => entry.pattern);
}

// ─── AI agent policy (recorded decision) ────────────────────
//
// robots.txt names two kinds of AI traffic and treats them differently on
// purpose. src/app/robots.ts renders these lists; the decision lives here
// because it is part of the crawl contract, not of the file format.
//
// AI_RETRIEVAL_AGENTS act for a person. Claude-User, ChatGPT-User and
// Perplexity-User fetch a page because someone asked their assistant to read
// it; Claude-SearchBot, OAI-SearchBot and PerplexityBot index public pages so
// an answer can cite them. They get the same allow and disallow lists as every
// other crawler: a public page is readable, a protected or noindex path stays
// closed for them too.
//
// Claude-User is allowed by decision, not by omission. The platform publishes
// llms.txt, the JSON catalogs, the skills collection and an MCP endpoint so a
// learner's own assistant can work with the content, and a user-initiated
// fetch is that same use through a browser-shaped client. Blocking it would
// close the front door of a surface the platform opens deliberately, and it
// would change nothing for training crawlers, which identify themselves
// separately.
//
// AI_TRAINING_CRAWLERS are blocked from the whole site: ClaudeBot and
// anthropic-ai (Anthropic), GPTBot (OpenAI), CCBot (Common Crawl), Bytespider
// (ByteDance), Google-Extended and Applebot-Extended. They collect pages to
// build training corpora rather than to answer a person's request. The
// platform does not volunteer its content for that, and robots.txt is the
// only signal a well-behaved corpus crawler honours, so the block is recorded
// here rather than left to a default. The two decisions are independent:
// allowing a person's assistant to read a page grants nothing to a corpus
// crawler, and the training block does not touch the assistant.
export const AI_RETRIEVAL_AGENTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-User",
  "Claude-SearchBot",
] as const;

export const AI_TRAINING_CRAWLERS = [
  "GPTBot",
  "CCBot",
  "Bytespider",
  "Google-Extended",
  "Applebot-Extended",
  "ClaudeBot",
  "anthropic-ai",
] as const;

export function robotsAllowPaths(): readonly string[] {
  return Array.from(
    new Set(
      CRAWL_CONTRACT
        .filter((entry) => entry.robots === "allow")
        .map((entry) => robotsPattern(entry.pattern)),
    ),
  );
}

export function robotsDisallowPaths(): readonly string[] {
  const canonicalPaths = CRAWL_CONTRACT
    .filter((entry) => entry.robots === "disallow")
    .map((entry) => robotsPattern(entry.pattern));
  return Array.from(
    new Set(
      canonicalPaths.flatMap((path) =>
        path.startsWith("/api/") || path.startsWith("/auth/")
          ? [path]
          : [path, `/en${path}`],
      ),
    ),
  );
}

function robotsPattern(pattern: string): string {
  if (pattern.startsWith("/api/") && pattern.includes("/:slug/")) {
    return pattern.replace("/:slug/", "/*/");
  }
  const collapsed = pattern
    .replace(/\/:path\*\.pdf$/, "/")
    .replace(/\/:path\*$/, "/")
    .replace(/\/:kind\/:slug$/, "/")
    .replace(/\/:slug\/:chapter$/, "/")
    .replace(/\/:slug$/, "/")
    .replace(/\/:lektionId$/, "/");
  // Strip any residual interior route-matcher segment (e.g. /workshops/:slug/)
  // so no ":"-parameter literal ever ships in robots.txt.
  const interiorParam = collapsed.indexOf("/:");
  return interiorParam === -1
    ? collapsed
    : `${collapsed.slice(0, interiorParam)}/`;
}

export function canonicalFor(pathname: string): string {
  return absoluteUrl(pathname);
}

export function cacheHeaderFor(entry: CrawlRoute): string {
  if (entry.cache === "private-no-store") return "private, no-store";
  if (entry.cache === "public-static") return "public, max-age=31536000, immutable";
  return "public, max-age=3600, s-maxage=3600";
}

export { SITE_ORIGIN };
