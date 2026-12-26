import { SITE_LINK, SITE_PAPER } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { CV_EXAMPLE_COPY, OPEN_SOURCE_PAGE_COPY } from "@/features/open-source/lib/display-copy";
import { composeCvYaml, type CvLiveChoice } from "@/features/open-source/lib/cv-live/compose";
import {
  CV_LIVE_DATA,
  cvLiveFontFaceCss,
  cvLiveState,
} from "@/features/open-source/lib/cv-live/live-data";
import { CvPage } from "./cv-page";

/** Four earlier jobs: the page is full, still one page, and has its PDF. */
export function cvExampleChoice(locale: Locale): CvLiveChoice {
  return {
    lang: locale === "en" ? "en" : "de",
    template: "classic",
    density: "normal",
    stations: 4,
  };
}

const KEY = /^(- )?([\w-]+:)(.*)$/;

/**
 * One line of the file. A long line wraps under its own text, and the key is
 * bold, so the structure can be read at a glance.
 */
function YamlLine({ line }: { readonly line: string }) {
  const text = line.trimStart();
  const indent = line.length - text.length + 2;
  const [, dash = "", key, rest = ""] = KEY.exec(text) ?? [];
  return (
    <span
      className="block"
      style={{ paddingLeft: `${indent}ch`, textIndent: "-2ch" }}
    >
      {key ? (
        <>
          {dash}
          <b>{key}</b>
          {rest}
        </>
      ) : (
        text || " "
      )}
    </span>
  );
}

/**
 * The cv.yaml of the example as a sheet. It fills its box and scrolls. The
 * file opens with two comment lines that say Mira is invented; the note under
 * the page says so already, so the sheet starts with her name.
 */
export function CvYamlSheet({
  locale,
  className = "",
}: {
  readonly locale: Locale;
  readonly className?: string;
}) {
  const choice = cvExampleChoice(locale);
  const yaml = composeCvYaml(CV_LIVE_DATA.base[choice.lang], choice);
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={CV_EXAMPLE_COPY[locale].file}
      lang={choice.lang}
      className={`${SITE_PAPER} overflow-y-auto outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)] ${className}`}
    >
      <pre className="whitespace-pre-wrap break-words px-5 py-5 font-mono text-[0.9375rem] leading-[1.6] text-[#121212] sm:px-7 sm:py-6">
        <code>
          {yaml
            .replace(/^(?:#.*\n)+/, "")
            .replace(/\n$/, "")
            .split("\n")
            .map((line, index) => (
              <YamlLine key={index} line={line} />
            ))}
        </code>
      </pre>
    </div>
  );
}

/** The page CV Engine made from that file. */
export function CvExamplePage({ locale }: { readonly locale: Locale }) {
  const choice = cvExampleChoice(locale);
  const state = cvLiveState(choice);
  return (
    <>
      {/* Chromium ignores @font-face inside a shadow root, so the page's
          fonts are declared here, on the document. */}
      <style>{cvLiveFontFaceCss()}</style>
      <CvPage
        choice={choice}
        bodyHref={CV_LIVE_DATA.bodies[state.body].href}
        pagePx={CV_LIVE_DATA.pagePx}
        label={CV_EXAMPLE_COPY[locale].page}
      />
    </>
  );
}

/** Who Mira is, and the PDF itself. */
export function CvExampleNote({
  locale,
  className = "",
}: {
  readonly locale: Locale;
  readonly className?: string;
}) {
  const copy = CV_EXAMPLE_COPY[locale];
  const pdf = cvLiveState(cvExampleChoice(locale)).pdf;
  return (
    <div className={`text-base leading-relaxed ${className}`}>
      <p className="max-w-[60ch] text-[var(--day-soft,#4f4640)]">
        {copy.caption}
      </p>
      {pdf ? (
        <a
          href={pdf.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${SITE_LINK} mt-1`}
        >
          {copy.pdf}
          <span className="sr-only">
            {OPEN_SOURCE_PAGE_COPY[locale].externalTab}
          </span>
        </a>
      ) : null}
    </div>
  );
}
