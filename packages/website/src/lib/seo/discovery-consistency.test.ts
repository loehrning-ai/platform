import { describe, expect, it } from "vitest";
import { GET as getKnowledgeGraph } from "@/app/api/knowledge-graph.json/route";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap";
import { COURSES_GRAPH, createCoursesGraph } from "@/features/courses/discovery/course-discovery";
import { COURSE, DECK, lessonPath, LESSONS } from "@/features/courses/ai-native-firma/program";
import { COURSE_CATALOG, IMPORTED_COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { localizeCatalog } from "@/features/courses/catalog/catalog-copy";
import { getCrawlRoute } from "@/lib/crawl/contract";
import { OPEN_SOURCE_ARTIFACTS } from "@/features/open-source/lib/artifacts";
import { absoluteUrl } from "@/lib/seo/entity";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { localizeHref } from "@/lib/i18n/locale";

type ItemListEntry = {
  readonly url: string;
  readonly item: {
    readonly inLanguage: string;
  };
};

type KnowledgeGraphPayload = {
  readonly site: { readonly language: readonly string[] };
  readonly nodes: readonly {
    readonly id: string;
    readonly url: string;
    readonly crawlClass: string;
    readonly availablePageLanguages: readonly string[];
    readonly sourceMaterialLanguages: readonly string[];
    readonly localizedPages: Readonly<
      Record<
        string,
        {
          readonly url: string;
          readonly pageLanguage: string;
          readonly title: string;
          readonly summary: string;
        }
      >
    >;
  }[];
  readonly catalogs: {
    readonly openSourceLabs: readonly {
      readonly id: string;
      readonly url: string;
    }[];
    readonly openSourceArtifacts: readonly {
      readonly id: string;
      readonly kind: string;
      readonly url: string;
      readonly localizedUrls: Readonly<Record<string, string>>;
      readonly sourceUrl: string;
      readonly sourceCommit: string;
      readonly licenseUrl: string;
      readonly accessUrl: string;
    }[];
  };
};

function courseItemListUrls(): readonly string[] {
  const itemLists = COURSES_GRAPH["@graph"].filter(
    (node) => node["@type"] === "ItemList",
  ) as readonly { readonly itemListElement: readonly ItemListEntry[] }[];
  return itemLists.flatMap((list) =>
    list.itemListElement.map((entry) => entry.url),
  );
}

function courseItemListEntries(): readonly ItemListEntry[] {
  const itemLists = COURSES_GRAPH["@graph"].filter(
    (node) => node["@type"] === "ItemList",
  ) as readonly { readonly itemListElement: readonly ItemListEntry[] }[];
  return itemLists.flatMap((list) => list.itemListElement);
}

describe("course discovery consistency", () => {
  it("lists the company course first, the foundation as an ordered path and visual learning as an unordered collection", () => {
    const lists = COURSES_GRAPH["@graph"].filter(
      (node) => node["@type"] === "ItemList",
    );
    expect(lists).toHaveLength(3);
    expect(lists[0]).toMatchObject({
      name: "Mach deine Firma AI native",
      numberOfItems: 1,
      itemListElement: [
        {
          url: `https://loehrning.ai${COURSE.href}`,
          item: {
            inLanguage: "de",
            hasCourseInstance: {
              url: `https://loehrning.ai${lessonPath(LESSONS[0]!.slug)}`,
            },
          },
        },
      ],
    });
    expect(lists[1]).toMatchObject({
      name: "Grundlagenpfad von loehrning.ai",
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      numberOfItems: 4,
    });
    expect(lists[2]).toMatchObject({
      name: "Visuelles Lernen von loehrning.ai",
      itemListOrder: "https://schema.org/ItemListUnordered",
      numberOfItems: COURSE_CATALOG.length - 4 + IMPORTED_COURSE_CATALOG.length,
    });
  });

  it("publishes every native course across human and machine discovery surfaces", async () => {
    const sitemapUrls = new Set((await sitemap()).map((entry) => entry.url));
    const llms = await getLlmsTxt({} as never).text();
    const knowledgeGraph = (await (
      await getKnowledgeGraph()
    ).json()) as KnowledgeGraphPayload;
    const jsonLdUrls = new Set(courseItemListUrls());

    for (const course of COURSE_CATALOG) {
      const url = `https://loehrning.ai${course.href}`;
      expect(getCrawlRoute(course.href).routeClass, course.slug).toBe(
        "public-indexable",
      );
      expect(sitemapUrls.has(url), course.slug).toBe(true);
      expect(llms, course.slug).toContain(url);
      expect(jsonLdUrls.has(url), course.slug).toBe(true);
      expect(
        knowledgeGraph.nodes.some(
          (node) =>
            node.id === `course:${course.slug}` &&
            node.url === url &&
            node.crawlClass === "public-indexable",
        ),
        course.slug,
      ).toBe(true);
    }
  });

  it("puts the company course and its presentation first among the learning material in llms.txt", async () => {
    const lines = (await getLlmsTxt({} as never).text()).split("\n");
    const first = lines.indexOf("## Kurs für die ganze Firma");

    expect(first).toBeGreaterThan(-1);
    expect(lines.slice(first + 2, first + 6)).toEqual([
      `- Mach deine Firma AI native: https://loehrning.ai${COURSE.href}`,
      `  - English: Make your company AI native: https://loehrning.ai/en${COURSE.href}`,
      `- Präsentation: Was es heißt, AI native zu werden: https://loehrning.ai${DECK.href}`,
      `  - English: Presentation: What it means to become AI native: https://loehrning.ai/en${DECK.href}`,
    ]);
    expect(first).toBeLessThan(lines.indexOf("## Grundlagenpfad"));
  });

  it("publishes every unprefixed native course as German content", () => {
    const entries = courseItemListEntries();

    for (const course of COURSE_CATALOG) {
      const entry = entries.find(
        (candidate) => candidate.url === `https://loehrning.ai${course.href}`,
      );
      expect(entry?.item.inLanguage, course.slug).toBe("de");
    }
  });

  it("publishes an English-owned graph on the English catalog route", () => {
    const graph = createCoursesGraph("en");
    const breadcrumb = graph["@graph"].find(
      (node) => node["@type"] === "BreadcrumbList",
    );
    expect(breadcrumb).toMatchObject({
      itemListElement: [
        {
          name: "Home",
          item: "https://loehrning.ai/en",
        },
        {
          name: "Courses",
          item: "https://loehrning.ai/en/kurse",
        },
      ],
    });

    const lists = graph["@graph"].filter(
      (node) => node["@type"] === "ItemList",
    );
    expect(lists.map((list) => list.name)).toEqual([
      "Make your company AI native",
      "loehrning.ai foundation path",
      "loehrning.ai visual learning",
    ]);

    const entries = lists.flatMap((list) => list.itemListElement);
    const localizedCourses = localizeCatalog(COURSE_CATALOG, "en");
    expect(entries).toHaveLength(1 + localizedCourses.length);

    for (const course of localizedCourses) {
      const entry = entries.find(
        (candidate) =>
          candidate.url === `https://loehrning.ai/en${course.href}`,
      );
      expect(entry, course.slug).toMatchObject({
        item: {
          name: course.title,
          description: course.description,
          inLanguage: "en",
          hasCourseInstance: {
            inLanguage: "en",
            url: `https://loehrning.ai/en${course.startHref}`,
          },
        },
      });
    }
  });

  it("publishes every imported lab locally while retaining its external launch boundary", async () => {
    const sitemapUrls = new Set((await sitemap()).map((entry) => entry.url));
    const llms = await getLlmsTxt({} as never).text();
    const knowledgeGraph = (await (
      await getKnowledgeGraph()
    ).json()) as KnowledgeGraphPayload;
    const jsonLdUrls = new Set(courseItemListUrls());

    for (const course of IMPORTED_COURSE_CATALOG) {
      const url = `https://loehrning.ai${course.href}`;
      expect(course.launchHref).not.toBe(url);
      expect(getCrawlRoute(course.href).routeClass, course.slug).toBe(
        "public-indexable",
      );
      expect(sitemapUrls.has(url), course.slug).toBe(true);
      expect(llms, course.slug).toContain(url);
      expect(jsonLdUrls.has(url), course.slug).toBe(true);
      expect(
        knowledgeGraph.catalogs.openSourceLabs.some(
          (node) =>
            node.id === `open-source-lab:${course.slug}` && node.url === url,
        ),
        course.slug,
      ).toBe(true);
      // Imported labs are course-catalog content; the open-source artifact
      // registry is reserved for the loehrning-ai GitHub organization.
      expect(
        knowledgeGraph.catalogs.openSourceArtifacts.some(
          (artifact) => artifact.id === `course:${course.slug}`,
        ),
        course.slug,
      ).toBe(false);
    }
  });
});

describe("localized machine discovery", () => {
  it("publishes exact reviewed locale URLs for bilingual public tools", async () => {
    const knowledgeGraph = (await (
      await getKnowledgeGraph()
    ).json()) as KnowledgeGraphPayload;

    expect(knowledgeGraph.site.language).toEqual(["de-DE", "en-GB"]);

    const bilingualCourse = knowledgeGraph.nodes.find(
      (node) => node.id === "course:ki-fuehrerschein",
    );
    expect(bilingualCourse).toMatchObject({
      availablePageLanguages: ["de-DE", "en-GB"],
      sourceMaterialLanguages: ["de"],
      localizedPages: {
        de: {
          url: "https://loehrning.ai/ki-fuehrerschein",
          pageLanguage: "de-DE",
          title: "KI-Führerschein",
        },
        en: {
          url: "https://loehrning.ai/en/ki-fuehrerschein",
          pageLanguage: "en-GB",
          title: "Everyday AI Literacy",
        },
      },
    });

    const bilingualCheck = knowledgeGraph.nodes.find(
      (node) => node.id === "self-test:ki-check",
    );
    expect(bilingualCheck).toMatchObject({
      availablePageLanguages: ["de-DE", "en-GB"],
      sourceMaterialLanguages: ["de"],
      localizedPages: {
        de: {
          url: "https://loehrning.ai/ki-check",
          pageLanguage: "de-DE",
          title: "KI-Check: Wo stehst du?",
        },
        en: {
          url: "https://loehrning.ai/en/ki-check",
          pageLanguage: "en-GB",
          title: "AI check: assess your current level",
        },
      },
    });
  });
});

describe("open-source artifact discovery consistency", () => {
  it("publishes every artifact with synchronized identity, provenance, license, and delivery", async () => {
    const sitemapUrls = (await sitemap()).map((entry) => entry.url);
    const llmsLines = (await getLlmsTxt({} as never).text()).split("\n");
    const knowledgeGraph = (await (
      await getKnowledgeGraph()
    ).json()) as KnowledgeGraphPayload;

    expect(knowledgeGraph.catalogs.openSourceArtifacts).toHaveLength(
      OPEN_SOURCE_ARTIFACTS.length,
    );

    for (const artifact of OPEN_SOURCE_ARTIFACTS) {
      const canonicalUrl = absoluteUrl(artifact.href);
      const expectedId = `${artifact.kind}:${artifact.slug}`;
      const expectedAccessUrl =
        artifact.kind === "video"
          ? absoluteUrl(artifact.watchHref)
          : artifact.delivery === "source-only"
            ? canonicalUrl
            : absoluteUrl(artifact.launchHref);

      expect(artifact.id, artifact.slug).toBe(expectedId);
      expect(getCrawlRoute(artifact.href).routeClass, artifact.id).toBe(
        "public-indexable",
      );
      expect(
        sitemapUrls.filter((url) => url === canonicalUrl),
        `${artifact.id} canonical sitemap entry`,
      ).toHaveLength(1);
      expect(
        llmsLines.filter(
          (line) => line === `- ${artifact.title}: ${canonicalUrl}`,
        ),
        `${artifact.id} canonical llms.txt entry`,
      ).toHaveLength(1);

      const graphEntries = knowledgeGraph.catalogs.openSourceArtifacts.filter(
        (entry) => entry.id === artifact.id,
      );
      expect(graphEntries, `${artifact.id} knowledge-graph entry`).toHaveLength(
        1,
      );
      expect(graphEntries[0]).toEqual({
        id: expectedId,
        kind: artifact.kind,
        url: canonicalUrl,
        localizedUrls: Object.fromEntries(
          contentLocalesForPath(artifact.href).map((locale) => [
            locale,
            absoluteUrl(localizeHref(artifact.href, locale)),
          ]),
        ),
        sourceUrl: artifact.source.href,
        sourceCommit: artifact.source.revision,
        licenseUrl: absoluteUrl(artifact.license.href),
        accessUrl: expectedAccessUrl,
      });
    }
  });
});
