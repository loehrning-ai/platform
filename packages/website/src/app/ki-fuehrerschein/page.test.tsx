import { existsSync } from "node:fs";
import { join } from "node:path";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const localeState = vi.hoisted(() => ({ value: "de" as "de" | "en" }));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: vi.fn(() => Promise.resolve(localeState.value)),
}));

vi.mock("next/image", () => ({
  default: ({ alt }: { readonly alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} />
  ),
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

import KiFuehrerscheinLandingPage, { generateMetadata } from "./page";

describe("KI-Führerschein landing page", () => {
  it("does not prefetch the protected course from its public CTAs", async () => {
    localeState.value = "de";
    render(await KiFuehrerscheinLandingPage());

    const startLinks = screen.getAllByRole("link", {
      name: /Mit Lernkonto starten/,
    });
    expect(startLinks).toHaveLength(1);
    for (const link of startLinks) {
      expect(link).toHaveAttribute("href", "/ki-fuehrerschein/kurs");
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
  });

  it("renders the reviewed English copy and keeps every internal CTA in /en", async () => {
    localeState.value = "en";
    render(await KiFuehrerscheinLandingPage());

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Which data may go into an AI tool",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("What may go in?")).toBeInTheDocument();
    expect(
      screen.getByText(/does not show that your company complies with the law/),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Article 4/)).toHaveLength(1);
    expect(
      screen.getByText(
        /Your browser creates it as a PDF once you have completed the course/,
      ),
    ).toBeInTheDocument();

    const startLinks = screen.getAllByRole("link", {
      name: /Start with a learning account/,
    });
    expect(startLinks).toHaveLength(1);
    for (const link of startLinks) {
      expect(link).toHaveAttribute("href", "/en/ki-fuehrerschein/kurs");
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
    expect(
      screen.getByRole("link", { name: /More on this in the EU AI Act Course/ }),
    ).toHaveAttribute("href", "/en/eu-ai-act-kurs");
  });

  it("emits locale-specific canonical, hreflang, Open Graph, and cover metadata", async () => {
    localeState.value = "en";
    const metadata = await generateMetadata();

    expect(metadata.title).toBe("Everyday AI Literacy: free foundation course");
    expect(metadata.alternates).toEqual({
      canonical: "/en/ki-fuehrerschein",
      languages: {
        de: "/ki-fuehrerschein",
        en: "/en/ki-fuehrerschein",
        "x-default": "/ki-fuehrerschein",
      },
    });
    expect(metadata.openGraph).toMatchObject({
      url: "https://loehrning.ai/en/ki-fuehrerschein",
      locale: "en_GB",
      alternateLocale: ["de_DE"],
    });
    // No page image: the route's opengraph-image.tsx is the share image, and
    // an explicit one here would replace it.
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(existsSync(join(__dirname, "opengraph-image.tsx"))).toBe(true);
  });
});
