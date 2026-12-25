import Link from "next/link";
import { Github, Linkedin } from "@/components/icons/brand";
import { STAND_DATE, LAST_UPDATED } from "@/lib/content-meta";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { GITHUB_ORG, TIM_ENTITY } from "@/lib/seo/entity";

type FooterLinkKey =
  | "allTasks"
  | "rules"
  | "allCourses"
  | "aiCheck"
  | "learningBooks"
  | "workshops"
  | "appliedExamples"
  | "apps"
  | "blog"
  | "aboutTim"
  | "help"
  | "feedback"
  | "imprint"
  | "privacy"
  | "licensePolicy";

type FooterGroupKey = "tests" | "work" | "learning" | "contact";

interface FooterCopy {
  readonly navigationLabel: string;
  readonly disclosureLabel: string;
  readonly groups: Readonly<Record<FooterGroupKey, string>>;
  readonly links: Readonly<Record<FooterLinkKey, string>>;
  readonly legalNavigationLabel: string;
  readonly githubLabel: string;
  readonly linkedInLabel: string;
  readonly opensNewTab: string;
  readonly contentDate: string;
  readonly homeLabel: string;
}

const FOOTER_COPY: Readonly<Record<Locale, FooterCopy>> = {
  de: {
    navigationLabel: "Navigation in der Fußzeile",
    disclosureLabel: "Alle Bereiche",
    groups: {
      tests: "Tests",
      work: "Workshops und Apps",
      learning: "Lernen",
      contact: "Kontakt",
    },
    links: {
      allTasks: "Alle acht Aufgaben",
      rules: "So teste ich",
      allCourses: "Alle Kurse",
      aiCheck: "KI-Check",
      learningBooks: "Lernbücher",
      workshops: "Workshops",
      appliedExamples: "Praxisbeispiele",
      apps: "Apps",
      blog: "Blog",
      aboutTim: "Über mich",
      help: "Hilfe",
      feedback: "Schreib mir",
      imprint: "Impressum",
      privacy: "Datenschutz",
      licensePolicy: "Lizenzrichtlinie",
    },
    legalNavigationLabel: "Rechtliche Informationen",
    githubLabel: "GitHub",
    linkedInLabel: "LinkedIn",
    opensNewTab: "öffnet in einem neuen Tab",
    contentDate: "Datenstand",
    homeLabel: "Startseite",
  },
  en: {
    navigationLabel: "Footer navigation",
    disclosureLabel: "All sections",
    groups: {
      tests: "Tests",
      work: "Workshops and apps",
      learning: "Learning",
      contact: "Contact",
    },
    links: {
      allTasks: "All eight tasks (German)",
      rules: "How I test (German)",
      allCourses: "All courses",
      aiCheck: "AI check",
      learningBooks: "Learning books",
      workshops: "Workshops",
      appliedExamples: "Applied examples",
      apps: "Apps",
      blog: "Blog",
      aboutTim: "About me",
      help: "Help",
      feedback: "Write to me",
      imprint: "Legal notice",
      privacy: "Privacy",
      licensePolicy: "Licence policy",
    },
    legalNavigationLabel: "Legal information",
    githubLabel: "GitHub",
    linkedInLabel: "LinkedIn",
    opensNewTab: "opens in a new tab",
    contentDate: "Content date",
    homeLabel: "Home",
  },
};

// The header's places, each with the pages below it.
const FOOTER_GROUPS: readonly {
  readonly id: FooterGroupKey;
  readonly links: readonly {
    readonly href: string;
    readonly key: FooterLinkKey;
  }[];
}[] = [
  {
    id: "tests",
    links: [
      { href: "/tests", key: "allTasks" },
      { href: "/so-teste-ich", key: "rules" },
    ],
  },
  {
    id: "work",
    links: [
      { href: "/workshops", key: "workshops" },
      { href: "/open-source", key: "apps" },
    ],
  },
  {
    id: "learning",
    links: [
      { href: "/kurse", key: "allCourses" },
      { href: "/ki-check", key: "aiCheck" },
      { href: "/buecher", key: "learningBooks" },
      { href: "/demos", key: "appliedExamples" },
      { href: "/blog", key: "blog" },
    ],
  },
  {
    id: "contact",
    links: [
      { href: "/ueber-mich", key: "aboutTim" },
      { href: "/feedback", key: "feedback" },
      { href: "/hilfe", key: "help" },
    ],
  },
] as const;

const LEGAL_LINKS: readonly {
  readonly href: string;
  readonly key: FooterLinkKey;
}[] = [
  { href: "/impressum", key: "imprint" },
  { href: "/datenschutz", key: "privacy" },
  { href: "/open-source/lizenzrichtlinie", key: "licensePolicy" },
] as const;

const INTERNAL_LINK_CLASS =
  "inline-flex min-h-11 min-w-11 max-w-full items-center break-words py-2 text-sm leading-snug text-muted-foreground underline decoration-transparent underline-offset-4 outline-none transition-colors duration-150 hover:text-foreground hover:decoration-current focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

// The two profile links. Below sm they are 44px icon squares on the wordmark's
// row; the accessible name comes from aria-label, and the word returns from sm.
const EXTERNAL_LINK_CLASS =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-border py-2 text-sm text-foreground outline-none transition-colors duration-150 hover:border-foreground hover:bg-card-hover focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none sm:px-3";

const FOOTER_HEADING_CLASS = "text-base font-bold text-foreground";

// Below lg the link columns are twelve 44px targets stacked two abreast,
// roughly 450px of footer before the legal row even starts, so they live
// inside a native <details>. On a phone the closed footer is then four rows:
// wordmark with the two profile squares, the disclosure, the legal links and
// one caption. The element owns its open state, which means the
// disclosure works with scripting disabled and nothing flips at hydration.
//
// From lg the same markup has to render as the plain column grid it was
// before, down to the pixel. ::details-content is the only handle CSS has on a
// closed <details> (the old `details:not([open]) > *` override reveals nothing
// in any current engine), so the desktop rule lifts the user-agent
// content-visibility on that pseudo-element and lets the grid lay out
// normally. The summary is hidden only where that pseudo-element is actually
// supported: an engine without it keeps a working summary at every width
// instead of a column grid nothing can open.
const GROUP_DISCLOSURE_CLASS =
  "group min-w-0 lg:[&::details-content]:[block-size:auto] lg:[&::details-content]:[content-visibility:visible]";

const GROUP_SUMMARY_CLASS =
  "flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 border-t border-hairline py-2 text-label text-foreground outline-none transition-colors duration-150 hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none [&::-webkit-details-marker]:hidden lg:supports-[selector(::details-content)]:hidden";

export async function Footer() {
  const locale = await getRequestLocale();
  const copy = FOOTER_COPY[locale];
  // Static output stays reproducible. The reviewed content date, not the wall
  // clock, determines the public copyright year.
  const year = LAST_UPDATED.slice(0, 4);

  return (
    // The page's own ground with one line above it, so the footer belongs to
    // whatever page it closes. Below lg the body reserves the fixed tab bar's
    // band under the footer in the same colour.
    <footer className="border-t border-foreground bg-background text-foreground">
      <div className="mx-auto w-full max-w-[80rem] px-5 py-6 sm:px-8 sm:py-12 lg:px-12">
        <div className="grid min-w-0 gap-2 border-b border-hairline sm:gap-6 lg:grid-cols-[minmax(12rem,0.4fr)_minmax(0,2fr)] lg:gap-8">
          {/* Below sm a single row: the wordmark, then the profile squares at
              the right edge. */}
          <div className="flex min-w-0 items-center justify-between gap-3 sm:block">
            <Link
              href={localizeHref("/", locale)}
              prefetch={false}
              className="inline-flex min-h-11 max-w-full items-center py-1 font-headline text-[1.375rem] font-semibold leading-none tracking-[-0.02em] text-foreground outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-4 focus-visible:ring-offset-background motion-reduce:transition-none sm:text-[1.625rem]"
              aria-label={`loehrning.ai - ${copy.homeLabel}`}
              translate="no"
            >
              loehrning<span className="text-brand-orange">.ai</span>
            </Link>

            <div className="flex shrink-0 gap-2 sm:mt-3 sm:flex-wrap">
              <a
                href={GITHUB_ORG.url}
                target="_blank"
                rel="noopener noreferrer"
                className={EXTERNAL_LINK_CLASS}
                aria-label={`${copy.githubLabel} (${copy.opensNewTab})`}
                translate="no"
              >
                <Github size={17} aria-hidden="true" />
                <span className="hidden sm:inline">{copy.githubLabel}</span>
                <span className="sr-only"> ({copy.opensNewTab})</span>
              </a>
              <a
                href={TIM_ENTITY.linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={EXTERNAL_LINK_CLASS}
                aria-label={`${copy.linkedInLabel} (${copy.opensNewTab})`}
                translate="no"
              >
                <Linkedin size={17} aria-hidden="true" />
                <span className="hidden sm:inline">{copy.linkedInLabel}</span>
                <span className="sr-only"> ({copy.opensNewTab})</span>
              </a>
            </div>
          </div>

          <nav aria-label={copy.navigationLabel} className="min-w-0">
            <details
              data-testid="footer-group-disclosure"
              className={GROUP_DISCLOSURE_CLASS}
            >
              <summary className={GROUP_SUMMARY_CLASS}>
                <span>{copy.disclosureLabel}</span>
                {/* The glyph swaps with the native open state: + closed,
                    − open. No rotation, no script. */}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-lg leading-none group-open:hidden"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="hidden shrink-0 text-lg leading-none group-open:inline"
                >
                  {"\u2212"}
                </span>
              </summary>
              {/* The 32px space above the legal line lives here, so a closed
                  disclosure (sm to lg) ends on its summary row with no empty
                  band below it. */}
              <div className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-4 pb-3 sm:gap-y-6 sm:pb-8 sm:pt-4 md:grid-cols-4 md:gap-x-6 lg:pt-0">
                {FOOTER_GROUPS.map((group) => (
                  <section key={group.id} className="min-w-0">
                    <h2 className={FOOTER_HEADING_CLASS}>
                      {copy.groups[group.id]}
                    </h2>
                    <ul className="mt-1">
                      {group.links.map((link) => (
                        <li key={link.href} className="min-w-0">
                          <Link
                            href={localizeHref(link.href, locale)}
                            prefetch={false}
                            className={INTERNAL_LINK_CLASS}
                          >
                            {copy.links[link.key]}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </details>
          </nav>
        </div>

        <div className="pt-1 sm:pt-4">
          <nav
            aria-label={copy.legalNavigationLabel}
            className="flex min-w-0 flex-wrap gap-x-5 gap-y-1"
          >
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={localizeHref(link.href, locale)}
                prefetch={false}
                className={INTERNAL_LINK_CLASS}
              >
                {copy.links[link.key]}
              </Link>
            ))}
          </nav>

          {/* One caption line on a phone: the copyright holder and the
              content date. The domain (the wordmark says it two rows up) and
              the second date return from sm, where the caption is two lines
              again, and from md the two ends of one row. */}
          <div className="mt-1 flex min-w-0 flex-wrap gap-x-5 gap-y-1 border-t border-hairline pt-3 text-caption text-muted-foreground sm:mt-3 sm:flex-col sm:flex-nowrap sm:gap-2 md:flex-row md:items-baseline md:justify-between">
            <span data-testid="footer-copyright" className="break-words">
              &copy; {year}{" "}
              <span className="hidden sm:inline">
                <span translate="no">loehrning.ai</span> ·{" "}
              </span>
              Tim Löhr
            </span>
            <span
              data-testid="footer-data-pill"
              className="contents sm:flex sm:min-w-0 sm:flex-wrap sm:gap-x-5 sm:gap-y-1"
            >
              {/* One date line at every width, sentence-case label. "Q3 2026"
                  is a label and stays in the site face; the reviewed ISO date
                  stays machine-readable on its <time>. */}
              <span className="whitespace-nowrap">
                {`${copy.contentDate}: `}
                <time dateTime={LAST_UPDATED} className="tabular-nums">
                  {STAND_DATE}
                </time>
              </span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
