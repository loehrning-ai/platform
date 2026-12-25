/**
 * The parts every blog article is made of. An article is a text column of
 * about 65 characters with a margin beside it: law references, sources and
 * short facts always stand in the margin, and move under their heading on
 * narrow screens. Styles in ../_styles/article.css.
 */

import Link from "next/link";
import {
  Children,
  cloneElement,
  isValidElement,
  type ReactNode,
} from "react";
import {
  SITE_CONTAINER,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import "@/components/site/bands.css";
import { cx } from "@/components/werk/cx";
import type { BlogPost } from "@/lib/blog-metadata";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { SITE_URL } from "@/lib/seo/json-ld";
import { formatSheetDate } from "@/lib/vorlagen/question-sheet";
import { ArticleToc, type TocItem } from "./article-toc";
import { keepLegalRefsTogether } from "./legal-text";
import { POSTS_NEWEST_FIRST, postFace, postTitle } from "./posts";
import { UrlText } from "./url-text";

export const ARTICLE_H1 =
  "font-headline proportional-nums text-[clamp(2rem,1.35rem+3.2vw,4rem)] font-semibold leading-[1.04] tracking-[-0.018em] text-balance";

const ARTICLE_H2 =
  "font-headline proportional-nums text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.012em] text-balance";

const COPY = {
  de: {
    all: "Alle Artikel",
    by: "Von",
    published: "erschienen am",
    both: "erschienen und zuletzt geprüft am",
    checked: "zuletzt geprüft am",
    minutes: (count: number) => `${count}\u00a0Minuten Lesezeit.`,
    contents: "Inhalt",
    cite: "So zitierst du diesen Artikel",
    more: "Mehr dazu",
  },
  en: {
    all: "All articles",
    by: "By",
    published: "published on",
    both: "published and last checked on",
    checked: "last checked on",
    minutes: (count: number) => `${count}\u00a0minute read.`,
    contents: "Contents",
    cite: "How to cite this article",
    more: "More on this",
  },
} as const;

/**
 * Keeps "Art. 50", "§ 87" and dates on one line in everything below, so a
 * line never ends in "Art.".
 */
function keepRefs(node: ReactNode): ReactNode {
  if (typeof node === "string") return keepLegalRefsTogether(node);
  if (Array.isArray(node)) return Children.map(node, keepRefs);
  if (
    isValidElement<{ children?: ReactNode }>(node) &&
    node.props.children !== undefined
  ) {
    return cloneElement(node, undefined, keepRefs(node.props.children));
  }
  return node;
}

export function PostDate({
  iso,
  locale,
}: {
  readonly iso: string;
  readonly locale: Locale;
}) {
  return (
    <time dateTime={iso}>
      {keepLegalRefsTogether(formatSheetDate(iso, locale))}
    </time>
  );
}

/** The coloured head: title, lead, author, both dates, and the article's own figure. */
export function ArticleHead({
  post,
  locale,
  title,
  lead,
  actions,
  paper,
}: {
  readonly post: BlogPost;
  readonly locale: Locale;
  readonly title: string;
  readonly lead: ReactNode;
  readonly actions?: ReactNode;
  readonly paper: ReactNode;
}) {
  const copy = COPY[locale];
  const sameDay = post.datePublished === post.dateModified;

  return (
    <header
      id="hero"
      data-band={postFace(post).band}
      data-cover-band=""
      className="art-head relative overflow-hidden bg-[var(--day-ground)] text-[var(--day-ink)]"
    >
      <div
        className={`${SITE_CONTAINER} grid gap-x-16 pt-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:pt-8`}
      >
        <div className="pb-12 lg:pb-20">
          <Link
            href={localizeHref("/blog", locale)}
            className={`${SITE_LINK} art-noprint`}
          >
            {copy.all}
          </Link>
          <h1 className={`${ARTICLE_H1} mt-5`}>{title}</h1>
          <p className={`${SITE_LEAD} mt-6 max-w-[50ch]`}>{keepRefs(lead)}</p>
          <p className="mt-6 max-w-[56ch] text-[1.0625rem] leading-relaxed">
            {copy.by}{" "}
            <Link
              href={localizeHref("/ueber-mich", locale)}
              prefetch={false}
              rel="author"
              className="font-bold underline decoration-1 underline-offset-4 outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink)]"
            >
              Tim Löhr
            </Link>
            , {sameDay ? copy.both : copy.published}{" "}
            <PostDate iso={post.datePublished} locale={locale} />
            {sameDay ? null : (
              <>
                , {copy.checked}{" "}
                <PostDate iso={post.dateModified} locale={locale} />
              </>
            )}
            . {copy.minutes(post.readingTimeMin)}
          </p>
          {actions ? (
            <div className="art-noprint mt-8 flex flex-wrap gap-3">{actions}</div>
          ) : null}
        </div>
        <div className="art-noprint relative hidden lg:block">
          <div className="absolute inset-x-0 top-6">{paper}</div>
        </div>
      </div>
    </header>
  );
}

/** Contents beside the text, then what belongs after it. */
export function ArticleBody({
  toc,
  locale,
  children,
}: {
  readonly toc: readonly TocItem[];
  readonly locale: Locale;
  readonly children: ReactNode;
}) {
  return (
    <div className={`${SITE_CONTAINER} art-layout`}>
      <ArticleToc label={COPY[locale].contents} items={toc} />
      <div className="art-main">{children}</div>
    </div>
  );
}

export interface Note {
  readonly title: string;
  readonly text: ReactNode;
  /** Says again what the text beside it says. Left out where it would follow that text directly. */
  readonly repeats?: boolean;
}

/** Running text with its margin notes. */
export function Text({
  notes,
  children,
}: {
  readonly notes?: readonly Note[];
  readonly children: ReactNode;
}) {
  return (
    <div className="art-cols">
      <div className="art-prose">{keepRefs(children)}</div>
      {notes ? (
        <dl className="art-notes">
          {notes.map((note) => (
            <div key={note.title} data-repeats={note.repeats ? "" : undefined}>
              <dt>{keepRefs(note.title)}</dt>
              <dd>{keepRefs(note.text)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

export function Section({
  id,
  title,
  children,
}: {
  readonly id: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="art-section">
      <h2 id={`${id}-h`} className={`${ARTICLE_H2} max-w-[24ch]`}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function SubHeading({ children }: { readonly children: ReactNode }) {
  return <h3 className={`${SITE_H3} art-sub`}>{keepRefs(children)}</h3>;
}

/** A source named in the running text. */
export function Ref({ children }: { readonly children: ReactNode }) {
  return <span className="art-ref">{children}</span>;
}

/** A site's name, never broken at its hyphen. */
export function Domain({ children }: { readonly children: string }) {
  return <span className="whitespace-nowrap">{children}</span>;
}

/** Rows between lines: a heading, its text, and the law it rests on in the margin. */
export function Rows({
  ordered = false,
  children,
}: {
  readonly ordered?: boolean;
  readonly children: ReactNode;
}) {
  const List = ordered ? "ol" : "ul";
  return (
    <List role="list" className="art-rows">
      {children}
    </List>
  );
}

export function Row({
  heading,
  margin,
  children,
}: {
  readonly heading?: ReactNode;
  readonly margin?: ReactNode;
  readonly children?: ReactNode;
}) {
  // Where there is no margin, the law reads right below the heading.
  const law = margin ? (
    <div className="art-margin">{keepRefs(margin)}</div>
  ) : null;
  return (
    <li className="art-row art-cols">
      {heading ? <h3 className={SITE_H3}>{keepRefs(heading)}</h3> : null}
      {heading ? law : null}
      {children ? <div className="art-prose">{keepRefs(children)}</div> : null}
      {heading ? null : law}
    </li>
  );
}

/** A row that is one link: the title is underlined, the facts stand in the margin. */
export function LinkRow({
  href,
  title,
  text,
  margin,
  hrefLang,
  newTab,
}: {
  readonly href: string;
  readonly title: ReactNode;
  readonly text: ReactNode;
  readonly margin: ReactNode;
  readonly hrefLang?: string;
  /** The words a screen reader hears when the link opens a new tab. */
  readonly newTab?: string;
}) {
  const content = (
    <>
      <span className="art-linkrow__title">{keepRefs(title)}</span>
      <span className="art-linkrow__text">{keepRefs(text)}</span>
      <span className="art-margin">
        {keepRefs(margin)}
        {newTab ? <span className="sr-only"> ({newTab})</span> : null}
      </span>
    </>
  );
  return (
    <li className="art-row">
      {href.startsWith("/") ? (
        <Link href={href} className="art-linkrow art-cols">
          {content}
        </Link>
      ) : (
        <a
          href={href}
          hrefLang={hrefLang}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
          className="art-linkrow art-cols"
        >
          {content}
        </a>
      )}
    </li>
  );
}

interface FootLink {
  readonly href: string;
  readonly label: string;
}

/** After the sources: how to cite the article, and where to go on. */
export function ArticleFoot({
  post,
  locale,
  title,
  courses,
}: {
  readonly post: BlogPost;
  readonly locale: Locale;
  readonly title: string;
  readonly courses?: { readonly label: string; readonly links: readonly FootLink[] };
}) {
  const copy = COPY[locale];
  const others = POSTS_NEWEST_FIRST.filter((entry) => entry.slug !== post.slug);
  const url = `${SITE_URL}${localizeHref(`/blog/${post.slug}`, locale)}`;

  return (
    <div className={`${SITE_CONTAINER} pb-20 pt-16 lg:pb-28 lg:pt-24`}>
      <div className="grid gap-x-16 gap-y-12 border-t border-foreground pt-8 lg:grid-cols-2">
        <section aria-labelledby="zitieren-h" id="zitieren">
          <h2 id="zitieren-h" className={SITE_H3}>
            {copy.cite}
          </h2>
          <p className="mt-3 max-w-[56ch] text-[1.0625rem] leading-relaxed">
            Löhr, Tim ({post.datePublished.slice(0, 4)}): {title}.
            loehrning.ai, {copy.checked}{" "}
            <PostDate iso={post.dateModified} locale={locale} />.{" "}
            <UrlText url={url} />
          </p>
        </section>
        <nav aria-labelledby="mehr-h">
          <h2 id="mehr-h" className={SITE_H3}>
            {copy.more}
          </h2>
          <ul role="list" className="mt-2 text-[1.0625rem]">
            {others.map((entry) => (
              <li key={entry.slug}>
                <Link
                  href={localizeHref(`/blog/${entry.slug}`, locale)}
                  className={cx(SITE_LINK, "py-1")}
                >
                  {postTitle(entry, locale)}
                </Link>
              </li>
            ))}
            {courses?.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={localizeHref(link.href, locale)}
                  className={SITE_LINK}
                >
                  {link.label}
                </Link>
                <span className="text-muted-foreground">, {courses.label}</span>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
