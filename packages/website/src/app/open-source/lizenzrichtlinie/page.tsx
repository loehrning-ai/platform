import type { Metadata } from "next";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { readRootLicensePolicy } from "@/features/open-source/lib/license-policy.server";
import { GITHUB_ORG } from "@/lib/seo/entity";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

const REPOSITORY_FILES = `${GITHUB_ORG.url}/platform/blob/main`;

const LICENSE_PAGE_COPY = {
  de: {
    title: "Lizenzrichtlinie",
    description:
      "Welche Lizenz für Code, Kurstexte, Bilder, Schriften und Marken von loehrning.ai gilt.",
    back: "Alle Apps",
    lead: "Hier steht, was du aus dem Code und den Inhalten dieser Website verwenden darfst.",
    summary: [
      {
        title: "Der Code",
        text: "Den Programmcode der Website darfst du benutzen, ändern und weitergeben. Dafür gilt die MIT-Lizenz.",
      },
      {
        title: "Die Vorlagen",
        text: "Checklisten und Mailvorlagen darfst du ebenfalls benutzen, ändern und weitergeben, wenn du Tim Löhr und die Quelle nennst (CC BY 4.0).",
      },
      {
        title: "Kurse, Workshops, Bücher und Blog",
        text: "Du kannst sie lesen und damit lernen. Wenn du sie weitergeben, verkaufen oder umschreiben willst, brauchst du meine Erlaubnis. Übernommene Kurse behalten ihre eigene Lizenz.",
      },
      {
        title: "Name und Logo",
        text: "Eine eigene Fassung der Website darf nicht so aussehen, als käme sie von loehrning.ai.",
      },
    ],
    fullText: "Verbindlich ist der vollständige englische Text.",
    sourceBefore: "Der Text kommt unverändert aus",
    sourceLink: "LICENSE_POLICY.md auf GitHub",
    digest: "SHA-256 der Datei:",
    externalTab: ", öffnet in neuem Tab",
  },
  en: {
    title: "Licence policy",
    description:
      "Which license covers the code, course texts, pictures, fonts and trademarks of loehrning.ai.",
    back: "All apps",
    lead: "This page says what you may use from the code and the content of this website.",
    summary: [
      {
        title: "The code",
        text: "You may use the program code of the website, change it and pass it on. The MIT license applies to it.",
      },
      {
        title: "The templates",
        text: "You may also use, change and pass on checklists and email templates if you name Tim Löhr and the source (CC BY 4.0).",
      },
      {
        title: "Courses, workshops, books and blog",
        text: "You can read them and learn with them. If you want to pass them on, sell them or rewrite them, you need my permission. Imported courses keep their own license.",
      },
      {
        title: "Name and logo",
        text: "Your own version of the website must not look as if it came from loehrning.ai.",
      },
    ],
    fullText: "This is the full text, and it is the one that applies.",
    sourceBefore: "The text comes unchanged from",
    sourceLink: "LICENSE_POLICY.md on GitHub",
    digest: "SHA-256 of the file:",
    externalTab: ", opens in a new tab",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = LICENSE_PAGE_COPY[locale];
  const localizedPath = localizeHref("/open-source/lizenzrichtlinie", locale);
  const metadata = createPublicPageMetadata({
    title: copy.title,
    description: copy.description,
    path: localizedPath,
    locale,
  });

  return {
    ...metadata,
    alternates: {
      ...buildLocaleAlternates(
        "/open-source/lizenzrichtlinie",
        contentLocalesForPath("/open-source/lizenzrichtlinie"),
      ),
      canonical: localizedPath,
    },
    openGraph: metadata.openGraph
      ? {
          ...metadata.openGraph,
          locale: locale === "de" ? "de_DE" : "en_GB",
        }
      : metadata.openGraph,
  };
}

const TEXT_LINK =
  "font-bold underline decoration-1 underline-offset-4 outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Paths in the file are relative to the repository root. */
function policyComponents(externalTab: string): Components {
  return {
    a: ({ href = "", children }) => (
      <a
        href={href.startsWith("https://") ? href : `${REPOSITORY_FILES}/${href}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${TEXT_LINK} [overflow-wrap:anywhere]`}
      >
        {children}
        <span className="sr-only">{externalTab}</span>
      </a>
    ),
    ul: ({ children }) => (
      <ul className="list-disc space-y-1.5 pl-5">{children}</ul>
    ),
    code: ({ children }) => (
      <code className="font-mono text-[0.9375rem] [overflow-wrap:anywhere]">
        {children}
      </code>
    ),
  };
}

/** The file's title and opening, then one part per `##` heading. */
function policyParts(markdown: string) {
  const [opening = "", ...parts] = markdown.split(/^## /m);
  return {
    opening: opening.replace(/^# .*\n+/, ""),
    parts: parts.map((part) => {
      const end = part.indexOf("\n");
      return { title: part.slice(0, end).trim(), text: part.slice(end + 1) };
    }),
  };
}

export default async function LicensePolicyPage() {
  const locale = await getRequestLocale();
  const copy = LICENSE_PAGE_COPY[locale];
  const policy = readRootLicensePolicy();
  const { opening, parts } = policyParts(policy.markdown);
  const components = policyComponents(copy.externalTab);
  const markdown = (text: string) => (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {text}
    </ReactMarkdown>
  );

  return (
    <article aria-labelledby="license-policy-title">
      <header className={`${SITE_CONTAINER} pb-5 pt-4 lg:pt-8`}>
        <Link href={localizeHref("/open-source", locale)} className={SITE_LINK}>
          {copy.back}
        </Link>
        <h1 id="license-policy-title" className={`${SITE_H1} mt-5`}>
          {copy.title}
        </h1>
        <p className={`${SITE_LEAD} mt-5 max-w-[52ch] text-muted-foreground`}>
          {copy.lead}
        </p>
        <dl className="mt-8 border-b border-border lg:mt-12">
          {copy.summary.map(({ title, text }) => (
            <div
              key={title}
              className="grid gap-x-16 gap-y-1 border-t border-border py-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <dt className={SITE_H3}>{title}</dt>
              <dd className="max-w-[62ch] text-[1.0625rem] leading-relaxed">
                {text}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-lg font-bold leading-relaxed lg:mt-12">
          {copy.fullText}
        </p>
      </header>

      <div className={SITE_CONTAINER} lang="en">
        <div className="max-w-[62ch] space-y-4 pb-10 text-lg leading-relaxed lg:pb-14">
          {markdown(opening)}
        </div>
        {parts.map((part) => (
          <section
            key={part.title}
            className="grid gap-x-16 gap-y-4 border-t border-foreground py-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-10"
          >
            <h2 className={`${SITE_H2} max-w-[18ch] lg:text-4xl`}>
              {part.title}
            </h2>
            <div className="min-w-0 max-w-[62ch] space-y-4 text-[1.0625rem] leading-relaxed">
              {markdown(part.text)}
            </div>
          </section>
        ))}
      </div>

      <div className={`${SITE_CONTAINER} pb-16 lg:pb-24`}>
        <div className="space-y-2 border-t border-foreground pt-7 text-base leading-relaxed text-muted-foreground">
          <p>
            {copy.sourceBefore}{" "}
            <a
              href={`${REPOSITORY_FILES}/LICENSE_POLICY.md`}
              target="_blank"
              rel="noopener noreferrer"
              className={TEXT_LINK}
            >
              {copy.sourceLink}
              <span className="sr-only">{copy.externalTab}</span>
            </a>
            .
          </p>
          <p>
            {copy.digest}{" "}
            <code className="break-all font-mono text-[0.9375rem]">
              {policy.sha256}
            </code>
          </p>
        </div>
      </div>
    </article>
  );
}
