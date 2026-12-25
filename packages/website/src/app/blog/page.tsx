import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import "@/components/site/bands.css";
import type { BlogPost } from "@/features/blog/lib/blog-metadata";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { SITE_URL } from "@/lib/seo/json-ld";
import { defaultSocialImage } from "@/lib/seo/page-metadata";
import { loadQuestionSheet } from "@/lib/vorlagen/registry";
import { ARTICLE_H1, PostDate } from "@/features/blog/components/article";
import { DatesPaper, QuestionsPaper } from "@/features/blog/components/papers";
import { POSTS_NEWEST_FIRST, postFace, postTitle } from "@/features/blog/components/posts";
import { POST_SLUG, SHEET_SLUG } from "@/features/blog/articles/ki-in-der-ausbildung/post-copy";

const PATH = "/blog";

const COPY = {
  de: {
    metadataTitle: "Blog | loehrning.ai",
    metadataDescription:
      "Artikel zum EU AI Act und zu KI in der Ausbildung. Jeder nennt seine Quellen und das Datum der letzten Prüfung.",
    lead: "Hier erkläre ich, was Gesetze zu KI im Alltag und in der Ausbildung bedeuten. Jeder Artikel nennt oben das Datum der letzten Prüfung und am Ende die Quellen.",
    readingTime: (minutes: number) => `${minutes} Minuten Lesezeit`,
    read: "Artikel lesen",
  },
  en: {
    metadataTitle: "Blog | loehrning.ai",
    metadataDescription:
      "Articles on the EU AI Act and on AI in apprenticeships. Each one gives its sources and the date of its last check.",
    lead: "Here I explain what laws on AI mean in everyday life and in apprenticeships. Each article gives the date of its last check at the top and its sources at the end.",
    readingTime: (minutes: number) => `${minutes} minute read`,
    read: "Read the article",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = COPY[locale];
  const localizedPath = localizeHref(PATH, locale);
  const alternates = buildLocaleAlternates(PATH, contentLocalesForPath(PATH));

  return {
    title: { absolute: copy.metadataTitle },
    description: copy.metadataDescription,
    robots: { index: true, follow: true },
    alternates: { ...alternates, canonical: localizedPath },
    openGraph: {
      title: copy.metadataTitle,
      description: copy.metadataDescription,
      url: `${SITE_URL}${localizedPath}`,
      locale: locale === "de" ? "de_DE" : "en_GB",
      alternateLocale: [locale === "de" ? "en_GB" : "de_DE"],
      type: "website",
      images: [defaultSocialImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.metadataTitle,
      description: copy.metadataDescription,
      images: [defaultSocialImage(locale)],
    },
  };
}

/** One article on its colour, with its figure cut off by the band's edge. */
function ArticleBand({
  post,
  locale,
  figure,
}: {
  readonly post: BlogPost;
  readonly locale: Locale;
  readonly figure?: ReactNode;
}) {
  const face = postFace(post);
  const title = postTitle(post, locale);

  return (
    <li
      data-band={face.band}
      data-cover-band=""
      className="group relative overflow-hidden bg-[var(--day-ground)] text-[var(--day-ink)]"
    >
      <div
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 pt-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:pt-16`}
      >
        <div className="lg:min-h-[24rem] lg:pb-16">
          <h2 className={ARTICLE_H1}>{title}</h2>
          <p className={`${SITE_LEAD} mt-6 max-w-[48ch]`}>
            {face.question[locale]}
          </p>
          <p className="mt-6 text-[1.0625rem]">
            <PostDate iso={post.datePublished} locale={locale} />
            , {COPY[locale].readingTime(post.readingTimeMin)}
          </p>
          <Link
            href={localizeHref(`${PATH}/${post.slug}`, locale)}
            aria-label={`${COPY[locale].read}: ${title}`}
            className={`${SITE_LINK} mt-2 text-[1.0625rem] after:absolute after:inset-0 after:z-[1] after:content-[''] group-hover:decoration-[3px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-solid focus-visible:after:-outline-offset-6 focus-visible:after:outline-[var(--day-ink)]`}
          >
            {COPY[locale].read}
          </Link>
        </div>
        {figure ? (
          <div className="relative h-52 sm:h-72 lg:h-auto">
            <div className="absolute inset-x-0 top-0">{figure}</div>
          </div>
        ) : null}
      </div>
    </li>
  );
}

export default async function BlogIndexPage() {
  const locale = await getRequestLocale();
  const sheet = await loadQuestionSheet(SHEET_SLUG, locale);
  const figures: Readonly<Record<string, ReactNode>> = {
    "eu-ai-act-grundlagen": <DatesPaper locale={locale} />,
    [POST_SLUG]: <QuestionsPaper sheet={sheet} />,
  };

  return (
    <>
      <div className={`${SITE_CONTAINER} pb-10 pt-10 lg:pb-16 lg:pt-20`}>
        <h1 className={SITE_H1}>Blog</h1>
        <p className={`${SITE_LEAD} mt-6 max-w-[52ch] text-muted-foreground`}>
          {COPY[locale].lead}
        </p>
      </div>
      <ul role="list">
        {POSTS_NEWEST_FIRST.map((post) => (
          <ArticleBand
            key={post.slug}
            post={post}
            locale={locale}
            figure={figures[post.slug]}
          />
        ))}
      </ul>
    </>
  );
}
