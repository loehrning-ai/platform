import { existsSync } from "node:fs";
import { join } from "node:path";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({
    prefetch,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    readonly prefetch?: boolean;
    readonly children?: ReactNode;
  }) => (
    <a {...props} data-prefetch={String(prefetch)}>
      {children}
    </a>
  ),
}));

import { getRequestLocale } from "@/lib/i18n/request-locale";
import EuAiActKursLandingPage, { generateMetadata } from "./page";

describe("EU AI Act course landing page", () => {
  beforeEach(() => {
    vi.mocked(getRequestLocale).mockResolvedValue("de");
  });

  it("does not prefetch the protected course from its public CTAs", async () => {
    render(await EuAiActKursLandingPage());

    const startLinks = screen.getAllByRole("link", {
      name: /Kurs mit Lernkonto starten/,
    });
    expect(startLinks).toHaveLength(1);
    for (const link of startLinks) {
      expect(link).toHaveAttribute("href", "/eu-ai-act-kurs/kurs");
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
  });

  it("renders the audited English landing, localized links, and accurate lesson count", async () => {
    vi.mocked(getRequestLocale).mockResolvedValue("en");
    render(await EuAiActKursLandingPage());

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Roles, risks and duties under the EU AI Act",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/The ten lessons take about an hour/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/a final quiz opens, with 20 questions and 25 minutes/),
    ).toBeInTheDocument();
    // The version of the law the course covers, and when it was last checked.
    expect(
      screen.getByText(
        /Regulation \(EU\) 2024\/1689 in the version in force since 27\sJuly\s2026/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/last reviewed on 4 October 2026/),
    ).toBeInTheDocument();
    // The course plan lists all five modules by title.
    expect(screen.getByText("Does it apply to me?")).toBeInTheDocument();
    expect(screen.getByText("Put it into practice")).toBeInTheDocument();
    expect(
      screen.getByText(/Article 4 has applied since 2 February 2025/),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/not legal advice/)).toHaveLength(1);
    expect(
      screen.queryByText(
        /not accredited, server-signed, or evidence of legal compliance/,
      ),
    ).not.toBeInTheDocument();

    const startLinks = screen.getAllByRole("link", {
      name: /Start with a learning account/,
    });
    expect(startLinks).toHaveLength(1);
    for (const link of startLinks) {
      expect(link).toHaveAttribute("href", "/en/eu-ai-act-kurs/kurs");
      expect(link).toHaveAttribute("data-prefetch", "false");
    }

    const graph = JSON.parse(
      document.getElementById("eu-ai-act-landing-jsonld")?.textContent ?? "{}",
    ) as { "@graph"?: Array<Record<string, unknown>> };
    expect(
      graph["@graph"]?.find((entry) => entry["@type"] === "Course"),
    ).toMatchObject({
      inLanguage: "en",
      url: "https://loehrning.ai/en/eu-ai-act-kurs",
      isAccessibleForFree: true,
    });
  });

  it("emits localized canonical, hreflang, Open Graph, and cover metadata", async () => {
    vi.mocked(getRequestLocale).mockResolvedValue("en");
    const metadata = await generateMetadata();

    expect(metadata.title).toBe("EU AI Act Course: roles, risks, and duties");
    expect(metadata.alternates).toMatchObject({
      canonical: "/en/eu-ai-act-kurs",
      languages: {
        de: "/eu-ai-act-kurs",
        en: "/en/eu-ai-act-kurs",
        "x-default": "/eu-ai-act-kurs",
      },
    });
    expect(metadata.openGraph).toMatchObject({
      url: "https://loehrning.ai/en/eu-ai-act-kurs",
      locale: "en_GB",
      alternateLocale: ["de_DE"],
    });
    // No page image: the route's opengraph-image.tsx is the share image, and
    // an explicit one here would replace it.
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(existsSync(join(__dirname, "opengraph-image.tsx"))).toBe(true);
  });
});
