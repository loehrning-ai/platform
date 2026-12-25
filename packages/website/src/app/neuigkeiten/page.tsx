import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { TEXT_GRID } from "@/components/site/text-layout";
import { SITE_CONTAINER, SITE_H3, SITE_LINK } from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { MarkdownRenderer } from "@/features/courses/components/kurs/markdown-renderer";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { NEWS_COPY } from "@/lib/i18n/public-info-copy";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

const PATH = "/neuigkeiten";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = NEWS_COPY[locale].metadata;
  const localizedPath = localizeHref(PATH, locale);
  const metadata = createPublicPageMetadata({
    title: copy.title,
    description: copy.description,
    path: localizedPath,
    locale,
  });

  return {
    ...metadata,
    alternates: {
      ...buildLocaleAlternates(PATH, contentLocalesForPath(PATH)),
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

const PAGE_COPY: Readonly<
  Record<
    Locale,
    { readonly title: string; readonly lead: string; readonly courses: string }
  >
> = {
  de: {
    title: "Was ist neu",
    lead: "Hier steht, was auf loehrning.ai dazugekommen ist und was ich korrigiert habe. Der neueste Eintrag steht oben.",
    courses: "Alle Kurse ansehen",
  },
  en: {
    title: "What's new",
    lead: "This page lists what has been added to loehrning.ai and what I have corrected. The newest entry comes first.",
    courses: "See all courses",
  },
};

interface ChangelogEntry {
  /** ISO date, also the entry's anchor. */
  readonly date: string;
  readonly title: string;
  readonly body: string;
}

/** Each "## 2026-09-27: Title" in content/changelog.md opens one entry. */
function readChangelog(locale: Locale): readonly ChangelogEntry[] {
  const filename = locale === "de" ? "changelog.md" : "changelog.en.md";
  const source = readFileSync(join(process.cwd(), "content", filename), "utf-8");
  return source
    .split(/^(?=## \d{4}-\d{2}-\d{2}: )/m)
    .flatMap((part) => {
      const heading = /^## (\d{4}-\d{2}-\d{2}): (.+)$/m.exec(part);
      if (!heading) return [];
      const [line, date = "", title = ""] = heading;
      return [{ date, title, body: part.slice(line.length).trim() }];
    });
}

function longDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

function NeuigkeitenContent({ locale }: { readonly locale: Locale }) {
  const copy = PAGE_COPY[locale];

  return (
    <article className="pb-20 lg:pb-28">
      <PageHead title={copy.title} lead={copy.lead} />

      <ol className={SITE_CONTAINER}>
        {readChangelog(locale).map((entry) => (
          <li
            key={entry.date}
            id={entry.date}
            className={`${TEXT_GRID} gap-y-2 border-t border-foreground py-7 lg:py-10`}
          >
            <time dateTime={entry.date} className="text-lg lg:pt-1">
              {longDate(entry.date, locale)}
            </time>
            <div className="min-w-0">
              <h2 className={SITE_H3}>{entry.title}</h2>
              <div className="mt-4 break-words text-[1.0625rem] [&_.prose-kupfer]:max-w-[60ch] [&_h3]:mb-1.5 [&_h3]:mt-5 [&_h3]:font-sans [&_h3]:text-[1.0625rem] [&_h3]:font-bold [&_h3]:tracking-normal [&_li]:text-foreground [&_p]:text-foreground [&_ul]:ml-5">
                <MarkdownRenderer content={entry.body} />
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className={SITE_CONTAINER}>
        <p className="border-t border-foreground pt-4">
          <Link
            href={localizeHref("/kurse", locale)}
            prefetch={false}
            className={SITE_LINK}
          >
            {copy.courses}
          </Link>
        </p>
      </div>
    </article>
  );
}

export default async function NeuigkeitenPage() {
  const locale = await getRequestLocale();
  return <NeuigkeitenContent locale={locale} />;
}
