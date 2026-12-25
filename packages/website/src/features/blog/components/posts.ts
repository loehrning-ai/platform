import type { SiteBand } from "@/components/site/page-head";
import { BLOG_POSTS, type BlogPost } from "@/features/blog/lib/blog-metadata";
import type { Locale } from "@/lib/i18n/locale";

/** The colour a post keeps on /blog and above its article, and the question it answers. */
interface PostFace {
  readonly band: SiteBand;
  readonly question: Readonly<Record<Locale, string>>;
}

const POST_FACES: Readonly<Record<string, PostFace>> = {
  "eu-ai-act-grundlagen": {
    band: "blue",
    question: {
      de: "Was gilt schon, was kommt später, und welche Rechte hast du, wenn KI über dich mitentscheidet?",
      en: "What already applies, what comes later, and which rights do you have when AI affects a decision about you?",
    },
  },
  "ki-in-der-ausbildung": {
    band: "acid",
    question: {
      de: "Welche Rechte haben Betriebsrat und Jugend- und Auszubildendenvertretung (JAV), wenn KI in die Ausbildung kommt? Dazu gibt es 20 Fragen zum Ausdrucken.",
      en: "Which rights do works councils and youth representatives (JAV) in Germany have when AI enters apprenticeship training? The article comes with 20 questions to print.",
    },
  },
};

export function postFace(post: BlogPost): PostFace {
  return (
    POST_FACES[post.slug] ?? {
      band: "sky",
      question: { de: post.summary, en: post.summaryEn },
    }
  );
}

export function postTitle(post: BlogPost, locale: Locale): string {
  return locale === "de" ? post.titleDe : post.titleEn;
}

export function postBySlug(slug: string): BlogPost {
  const post = BLOG_POSTS.find((entry) => entry.slug === slug);
  if (!post) throw new Error(`blog manifest has no entry for ${slug}`);
  return post;
}

export const POSTS_NEWEST_FIRST: readonly BlogPost[] = [...BLOG_POSTS].sort(
  (a, b) =>
    b.datePublished.localeCompare(a.datePublished) ||
    b.postNumber - a.postNumber,
);
