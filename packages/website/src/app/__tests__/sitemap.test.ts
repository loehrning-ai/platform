import { describe, it, expect } from "vitest";
import sitemap from "../sitemap";
import robots from "../robots";
import { BLOG_POSTS } from "@/features/blog/lib/blog-metadata";
import { books } from "@/features/books/lib/books";
import { getBookChapterList } from "@/features/books/lib/book-reader-content";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import { demos } from "@/features/workshops/catalog/demos";
import { ALL_COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { OPEN_SOURCE_ARTIFACTS } from "@/features/open-source/lib/artifacts";
import { TOOLS } from "@/features/tools/catalog";
import { getWorkshopKitSlugs, getWorkshopSlugs } from "@/features/workshops/catalog/workshops";
import { CRAWL_CONTRACT } from "@/lib/crawl/contract";
import { hasEnglishContentParity } from "@/lib/i18n/content-parity";

const result = await sitemap();
const publishedBookChapters = (
  await Promise.all(
    books.map(async (book) => {
      const chapters = await getBookChapterList(book.id, "de");
      return chapters.map((chapter) => ({
        book,
        chapter,
        url: `https://loehrning.ai/buecher/${book.id}/${chapter.slug}`,
      }));
    }),
  )
).flat();

describe("sitemap()", () => {
  it("includes the home page with priority 1.0", () => {
    const home = result.find((e) => e.url === "https://loehrning.ai");
    expect(home).toBeDefined();
    expect(home?.priority).toBe(1.0);
  });

  it("returns only public indexable routes", () => {
    // Sitemap composition (public-content contract):
    //   every non-dynamic public-indexable contract entry
    //   + catalog detail pages (books, published book chapters, demos, lab tasks,
    //     workshops)
    //   + every published open-source artifact (tools, projects, and videos)
    //     from the canonical registry
    //   + BLOG_POSTS.length (manifest-driven)
    const detailPageCount =
      books.length +
      publishedBookChapters.length +
      demos.length +
      LAB_TASKS.length +
      getWorkshopSlugs().length +
      getWorkshopKitSlugs().length;
    const expectedStatic = CRAWL_CONTRACT.filter(
      (entry) => entry.includeInSitemap && !entry.pattern.includes(":"),
    ).length;
    const germanCanonicalEntries = result.filter(
      (entry) => !new URL(entry.url).pathname.startsWith("/en"),
    );
    expect(germanCanonicalEntries.length).toBe(
      expectedStatic +
        detailPageCount +
        BLOG_POSTS.length +
        OPEN_SOURCE_ARTIFACTS.length,
    );
    expect(result.some((e) => e.url.endsWith("/ueber-die-plattform"))).toBe(false);
    expect(result.some((e) => e.url.endsWith("/einstieg"))).toBe(true);
    expect(result.some((e) => e.url.endsWith("/wie-ki-funktioniert"))).toBe(false);
  });

  it("emits reciprocal locale sitemap records only for reviewed English routes", () => {
    const byUrl = new Map(result.map((entry) => [entry.url, entry]));
    const germanEntries = result.filter(
      (entry) => !new URL(entry.url).pathname.startsWith("/en"),
    );

    for (const entry of germanEntries) {
      const pathname = new URL(entry.url).pathname;
      const englishUrl = `https://loehrning.ai${
        pathname === "/" ? "/en" : `/en${pathname}`
      }`;

      if (hasEnglishContentParity(pathname)) {
        expect(byUrl.has(englishUrl), pathname).toBe(true);
        expect(entry.alternates?.languages, pathname).toEqual({
          de: entry.url,
          en: englishUrl,
          "x-default": entry.url,
        });
        expect(byUrl.get(englishUrl)?.alternates).toEqual(entry.alternates);
      } else {
        expect(byUrl.has(englishUrl), pathname).toBe(false);
        expect(entry.alternates, pathname).toBeUndefined();
      }
    }
  });

  it("includes maintained entry routes and excludes retired explainers", () => {
    const urls = result.map((e) => e.url);
    expect(urls).toContain("https://loehrning.ai/ki-check");
    expect(urls).not.toContain("https://loehrning.ai/glossar");
    expect(urls).toContain("https://loehrning.ai/einstieg");
    for (const retired of [
      "/wie-ki-funktioniert",
      "/wie-ki-funktioniert/lektion-1-vorhersage",
      "/bekannte-grenzen",
      "/ueber-die-plattform",
    ]) {
      expect(urls).not.toContain(`https://loehrning.ai${retired}`);
    }
  });

  it("includes public course previews, blog, and legal routes", () => {
    const urls = result.map((e) => e.url);
    expect(urls).toContain("https://loehrning.ai/kurse");
    expect(urls).toContain("https://loehrning.ai/ki-fuehrerschein");
    expect(urls).toContain("https://loehrning.ai/eu-ai-act-kurs");
    expect(urls).toContain("https://loehrning.ai/ai-native");
    expect(urls).toContain("https://loehrning.ai/ki-und-gesellschaft");
    expect(urls).toContain("https://loehrning.ai/blog");
    expect(urls).toContain("https://loehrning.ai/buecher");
    expect(urls).toContain("https://loehrning.ai/demos");
    expect(urls).toContain("https://loehrning.ai/workshops");
    expect(urls).toContain("https://loehrning.ai/open-source");
    expect(urls).toContain(
      "https://loehrning.ai/open-source/lizenzrichtlinie",
    );
    expect(urls).toContain("https://loehrning.ai/impressum");
    expect(urls).toContain("https://loehrning.ai/datenschutz");
  });

  it("uses a frozen lastModified across two calls (no Date.now() per call)", async () => {
    const first = await sitemap();
    const second = await sitemap();
    const firstHome = first.find((e) => e.url === "https://loehrning.ai");
    const secondHome = second.find((e) => e.url === "https://loehrning.ai");
    expect(firstHome?.lastModified).toEqual(secondHome?.lastModified);
  });

  it("emits every canonical URL exactly once", () => {
    const urls = result.map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("includes all manifest blog posts (manifest is source of truth)", () => {
    const urls = result.map((e) => e.url);
    for (const post of BLOG_POSTS) {
      expect(urls).toContain(`https://loehrning.ai/blog/${post.slug}`);
    }
  });

  it("does NOT include retired blog posts", () => {
    const urls = result.map((e) => e.url);
    expect(urls).not.toContain("https://loehrning.ai/blog/digify");
    expect(urls).not.toContain("https://loehrning.ai/blog/ki-beratungsluecke");
  });

  it("blog post lastModified matches manifest dateModified", () => {
    for (const post of BLOG_POSTS) {
      const entry = result.find((e) => e.url === `https://loehrning.ai/blog/${post.slug}`);
      expect(entry, `missing sitemap entry for ${post.slug}`).toBeDefined();
      if (entry) {
        const expectedDate = new Date(post.dateModified).toISOString().slice(0, 10);
        const actualDate = (entry.lastModified as Date).toISOString().slice(0, 10);
        expect(actualDate, `${post.slug} date mismatch`).toBe(expectedDate);
      }
    }
  });

  it("includes /ueber-mich as a public indexable route", () => {
    const urls = result.map((e) => e.url);
    expect(urls).toContain("https://loehrning.ai/ueber-mich");
  });

  it("does not include protected state, utility, admin, or api paths", () => {
    const urls = result.map((e) => e.url);
    for (const url of urls) {
      expect(url).not.toMatch(/\/admin/);
      expect(url).not.toMatch(/\/konto\/statistik/);
      expect(url).not.toMatch(/\/api\//);
      expect(url).not.toMatch(/\/ki-fuehrerschein\/kurs/);
      expect(url).not.toMatch(/\/eu-ai-act-kurs\/kurs/);
      expect(url).not.toMatch(/\/ai-native\/kurs/);
      expect(url).not.toMatch(/\/ai-native\/demos/);
      expect(url).not.toMatch(/\/kurse\/open-source\/data-infrastructure\/kurs/);
      expect(url).not.toMatch(/\/ai-native\/glossar/);
      expect(url).not.toMatch(/\/kontakt$/);
      expect(url).not.toMatch(/\/ki-transformation-check$/);
      expect(url).not.toMatch(/\/foerdermittel$/);
      expect(url).not.toMatch(/\/arbeitsweise$/);
    }
  });

  it("never lists the owner statistics page in the sitemap or a robots line", () => {
    for (const { url } of result) {
      expect(url).not.toMatch(/statistik/);
    }
    const rules = robots().rules;
    const lines = (Array.isArray(rules) ? rules : [rules]).flatMap((rule) => [
      ...[rule.allow ?? []].flat(),
      ...[rule.disallow ?? []].flat(),
    ]);
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line).not.toMatch(/statistik/);
    }
  });

  it("includes catalog detail pages for buecher, demos, and workshops (public-content contract)", () => {
    const urls = result.map((e) => e.url);
    for (const book of books) {
      expect(urls).toContain(`https://loehrning.ai/buecher/${book.id}`);
    }
    for (const demo of demos) {
      expect(urls).toContain(`https://loehrning.ai/demos/${demo.slug}`);
    }
    for (const slug of getWorkshopSlugs()) {
      expect(urls).toContain(`https://loehrning.ai/workshops/${slug}`);
    }
    for (const slug of getWorkshopKitSlugs()) {
      expect(urls).toContain(`https://loehrning.ai/workshops/${slug}/kit`);
      expect(urls).toContain(`https://loehrning.ai/en/workshops/${slug}/kit`);
    }
  });

  it("includes every tool of the tool catalog exactly once per language", () => {
    const urls = result.map((entry) => entry.url);
    for (const href of ["/werkzeuge", ...TOOLS.map((tool) => tool.href)]) {
      for (const prefix of hasEnglishContentParity(href) ? ["", "/en"] : [""]) {
        const url = `https://loehrning.ai${prefix}${href}`;
        expect(urls.filter((entry) => entry === url), url).toHaveLength(1);
      }
    }
    for (const { href } of TOOLS.filter((tool) => tool.own)) {
      expect(hasEnglishContentParity(href), href).toBe(true);
    }
  });

  it("includes every native open-source course landing exactly once", () => {
    const urls = result.map((entry) => entry.url);
    for (const course of ALL_COURSE_CATALOG.filter((entry) =>
      entry.href.startsWith("/kurse/open-source/"),
    )) {
      expect(urls.filter((url) => url === `https://loehrning.ai${course.href}`)).toHaveLength(1);
    }
  });

  it("lists no page of the removed Claude and Codex courses", () => {
    for (const { url } of result) {
      expect(url).not.toMatch(/\/kurse\/open-source\/(?:claude|codex)(?:\/|$)/);
    }
  });

  it("includes the data-infrastructure landing but not its reader", () => {
    const urls = result.map((entry) => entry.url);
    expect(urls).toContain(
      "https://loehrning.ai/kurse/open-source/data-infrastructure",
    );
    expect(urls).not.toContain(
      "https://loehrning.ai/kurse/open-source/data-infrastructure/kurs",
    );
  });

  it("includes every chapter of every published book exactly once", () => {
    const urls = result.map((e) => e.url);
    for (const { book, url } of publishedBookChapters) {
      expect(urls.filter((entry) => entry === url)).toHaveLength(1);
      const sitemapEntry = result.find((entry) => entry.url === url);
      expect(sitemapEntry?.lastModified).toEqual(new Date(book.lastReviewed));
    }
  });

  it("does not include noindex utility routes (quiz, zertifikat, verifizierung)", () => {
    const urls = result.map((e) => e.url);
    for (const url of urls) {
      expect(url).not.toMatch(/\/quiz$/);
      expect(url).not.toMatch(/\/zertifikat$/);
      expect(url).not.toMatch(/\/verifizierung$/);
    }
  });
});
