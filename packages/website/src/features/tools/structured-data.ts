import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { absoluteUrl } from "@/lib/seo/entity";
import { ORG_ID, WEBSITE_ID, type JsonLdGraph } from "@/lib/seo/json-ld";
import { OWN_TOOLS, TOOLS, type Tool } from "./catalog";
import { TOOLS_PAGE_COPY } from "./page-copy";

const HUB_PATH = "/werkzeuge";
const HUB_NAME: Readonly<Record<Locale, string>> = { de: "Werkzeuge", en: "Tools" };
const HOME_NAME: Readonly<Record<Locale, string>> = { de: "Start", en: "Home" };

const urlOf = (path: string, locale: Locale) => absoluteUrl(localizeHref(path, locale));
const languageOf = (locale: Locale) => (locale === "de" ? "de-DE" : "en-GB");
/** One id per tool and language, so that the hub and the tool's page describe the same thing. */
const applicationId = (tool: Tool, locale: Locale) => `${urlOf(tool.href, locale)}#app`;

function breadcrumb(locale: Locale, tool?: Tool) {
  const trail: readonly (readonly [name: string, path: string])[] = [
    [HOME_NAME[locale], "/"],
    [HUB_NAME[locale], HUB_PATH],
    ...(tool ? [[tool.copy[locale].name, tool.href] as const] : []),
  ];
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: urlOf(path, locale),
    })),
  };
}

function application(tool: Tool, locale: Locale) {
  return {
    "@type": "WebApplication",
    "@id": applicationId(tool, locale),
    name: tool.copy[locale].name,
    description: tool.copy[locale].text,
    url: urlOf(tool.href, locale),
    screenshot: absoluteUrl(tool.picture),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    browserRequirements: "JavaScript",
    inLanguage: languageOf(locale),
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

/** The page of one tool under /werkzeuge. */
export function toolGraph(slug: string, locale: Locale): JsonLdGraph {
  const tool = OWN_TOOLS.find((entry) => entry.slug === slug);
  if (!tool) throw new Error(`No tool page for "${slug}" in the catalog.`);
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb(locale, tool), application(tool, locale)],
  };
}

/** The hub: both browser tools in full, the open source apps by name and address. */
export function toolsHubGraph(locale: Locale): JsonLdGraph {
  const copy = TOOLS_PAGE_COPY.hub[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumb(locale),
      {
        "@type": "CollectionPage",
        name: copy.title,
        description: copy.description,
        url: urlOf(HUB_PATH, locale),
        inLanguage: languageOf(locale),
        publisher: { "@id": ORG_ID },
        isPartOf: { "@id": WEBSITE_ID },
        hasPart: TOOLS.map((tool) =>
          tool.own
            ? { "@id": applicationId(tool, locale) }
            : {
                "@type": "SoftwareApplication",
                name: tool.copy[locale].name,
                description: tool.copy[locale].text,
                url: urlOf(tool.href, locale),
              },
        ),
      },
      ...OWN_TOOLS.map((tool) => application(tool, locale)),
    ],
  };
}
