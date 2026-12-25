import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectArtifact } from "@/features/open-source/lib/artifacts";

const { PROJECT } = vi.hoisted(() => {
  const revision = "a".repeat(40);
  const project = {
    id: "project:example-project",
    kind: "project",
    publicationLifecycle: "published",
    slug: "example-project",
    title: "Example Project",
    eyebrow: "Open-Source-Projekt",
    description: "A pinned public project with a complete operating guide.",
    href: "/open-source/projects/example-project",
    language: "English (United Kingdom)",
    languageTag: "en-GB",
    source: {
      href: "https://github.com/loehrning-ai/example-project",
      revision,
      revisionHref: `https://github.com/loehrning-ai/example-project/commit/${revision}`,
    },
    license: {
      href: "/artifacts/projects/example-project/LICENSE.txt",
      sourcePath: "LICENSE",
      sha256: "b".repeat(64),
      sizeBytes: 1066,
      licenseId: "MIT",
    },
    delivery: "external-service",
    launchHref: "https://example.com/example-project",
    guide: {
      status: "stable",
      statusNote: "The documented release is stable.",
      dataFlow: "Local project data stays on the local machine.",
      prerequisites: [
        {
          label: "Python",
          detail: "Install the supported runtime.",
        },
      ],
      installation: {
        summary: "Install the pinned release.",
        steps: [
          {
            title: "Install",
            detail: "Install locked dependencies.",
            command: "python -m pip install -r requirements.lock",
          },
        ],
      },
      usage: {
        summary: "Run the local application.",
        steps: [
          {
            title: "Run",
            detail: "Start the documented entry point.",
            command: "python app.py",
          },
        ],
      },
      integration: {
        summary: "Connect the generated document.",
        targets: ["PDF"],
        steps: [
          {
            title: "Export",
            detail: "Read the generated PDF.",
          },
        ],
      },
      documentation: {
        label: "README",
        href: "https://github.com/loehrning-ai/example-project",
      },
      screenshot: {
        src: "/artifacts/projects/example-project/screenshot.webp",
        sourcePath: "docs/screenshots/example-project.webp",
        alt: "Example Project showing a generated document.",
        sha256: "c".repeat(64),
        sizeBytes: 1000,
        width: 1600,
        height: 1000,
      },
      relatedLearning: [
        {
          title: "Open Source",
          description: "Publication context.",
          href: "/open-source",
        },
      ],
      formula: {
        input: "project.yaml",
        process: "The engine renders the page",
        output: "report.pdf",
      },
      quickstart: {
        command: `git clone https://github.com/loehrning-ai/example-project && cd example-project && git checkout ${revision} && python app.py`,
        note: "Needs Python 3.13.",
      },
    },
  } as const satisfies ProjectArtifact;

  return {
    PROJECT: project,
  };
});

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/features/open-source/lib/artifacts", () => ({
  OPEN_SOURCE_PROJECT_ARTIFACTS: [PROJECT],
  OPEN_SOURCE_TOOL_ARTIFACTS: [],
  OPEN_SOURCE_VIDEO_ARTIFACTS: [],
  getOpenSourceArtifactByRoute: (kind: string, slug: string) =>
    kind === "projects" && slug === PROJECT.slug ? PROJECT : undefined,
  plateNumber: () => "01",
}));
vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

import OpenSourceArtifactDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "./page";

const PARAMS = Promise.resolve({
  kind: "projects",
  slug: PROJECT.slug,
});

describe("OpenSourceArtifactDetailPage", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
    getRequestLocaleMock.mockResolvedValue("de");
  });

  it("keeps its mocked artifact aligned with the publication validator", async () => {
    const { assertOpenSourceArtifacts } = await vi.importActual<
      typeof import("@/features/open-source/lib/artifacts")
    >("@/features/open-source/lib/artifacts");

    expect(() => assertOpenSourceArtifacts([PROJECT])).not.toThrow();
  });

  it("publishes artifact metadata while file conventions own social images", async () => {
    const metadata = await generateMetadata({ params: PARAMS });

    expect(metadata.alternates?.canonical).toBe(PROJECT.href);
    expect(metadata.openGraph).toMatchObject({
      title: PROJECT.title,
      url: `https://loehrning.ai${PROJECT.href}`,
      siteName: "loehrning.ai",
      locale: "de_DE",
    });
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: PROJECT.title,
    });
    expect(metadata.twitter).not.toHaveProperty("images");
  });

  it("emits a static route, ownership-linked artifact data, and breadcrumbs", async () => {
    expect(generateStaticParams()).toEqual([
      { kind: "projects", slug: PROJECT.slug },
    ]);
    const { container } = render(
      await OpenSourceArtifactDetailPage({ params: PARAMS }),
    );
    const script = container.querySelector<HTMLScriptElement>(
      `script#open-source-project-${PROJECT.slug}-jsonld`,
    );
    const graph = JSON.parse(script?.textContent ?? "{}")["@graph"];

    expect(graph[0]).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, item: "https://loehrning.ai" },
        { position: 2, item: "https://loehrning.ai/open-source" },
        { position: 3, item: `https://loehrning.ai${PROJECT.href}` },
      ],
    });
    expect(graph[1]).toMatchObject({
      "@type": "SoftwareSourceCode",
      publisher: { "@id": "https://loehrning.ai/#org" },
      creator: { "@id": "https://loehrning.ai/#tim" },
      isAccessibleForFree: true,
      inLanguage: "en-GB",
    });
    expect(
      screen.getByRole("heading", { level: 1, name: PROJECT.title }),
    ).toBeInTheDocument();
    // One && step per display line; the copy button keeps the exact string.
    const quickstart = container.querySelector("code[data-quickstart]")?.textContent ?? "";
    expect(quickstart.split("\n")).toHaveLength(4);
    expect(quickstart.replaceAll("\n", " ")).toBe(PROJECT.guide.quickstart.command);
    expect(screen.getByText(/Needs Python 3\.13\./)).toBeInTheDocument();
    expect(screen.getByText("Das Programm ist stabil.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: PROJECT.source.revision.slice(0, 7) + ", öffnet in neuem Tab" }),
    ).toHaveAttribute("href", PROJECT.source.revisionHref);
    expect(
      screen.getByRole("heading", { name: "Wohin deine Daten gehen" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Local project data stays on the local machine."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Öffnen, öffnet in neuem Tab",
      }),
    ).toHaveAttribute("href", PROJECT.launchHref);
    expect(
      screen.getByRole("link", {
        name: "Quellcode auf GitHub, öffnet in neuem Tab",
      }),
    ).toHaveAttribute("href", PROJECT.source.href);
  });

  it("renders English controls, localized routes, metadata, and breadcrumbs", async () => {
    getRequestLocaleMock.mockResolvedValue("en");
    const metadata = await generateMetadata({ params: PARAMS });
    expect(metadata.alternates).toMatchObject({
      canonical: `/en${PROJECT.href}`,
    });
    expect(metadata.openGraph).toMatchObject({
      locale: "en_GB",
      url: `https://loehrning.ai/en${PROJECT.href}`,
    });

    const { container } = render(
      await OpenSourceArtifactDetailPage({ params: PARAMS }),
    );
    expect(screen.getByRole("link", { name: "All apps" })).toHaveAttribute(
      "href",
      "/en/open-source",
    );
    expect(
      screen.getByRole("heading", { name: "Where your data goes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open, opens in a new tab" }),
    ).toHaveAttribute("href", PROJECT.launchHref);
    expect(
      screen.getByRole("link", {
        name: "Source code on GitHub, opens in a new tab",
      }),
    ).toHaveAttribute("href", PROJECT.source.href);
    expect(
      screen.getByRole("link", {
        name: `${PROJECT.source.revision.slice(0, 7)}, opens in a new tab`,
      }),
    ).toHaveAttribute("href", PROJECT.source.revisionHref);
    expect(
      screen.getByRole("link", { name: "Open Source" }),
    ).toHaveAttribute("href", "/en/open-source");

    const graph = JSON.parse(
      container.querySelector<HTMLScriptElement>(
        `script#open-source-project-${PROJECT.slug}-jsonld`,
      )?.textContent ?? "{}",
    )["@graph"];
    expect(graph[0].itemListElement).toEqual([
      expect.objectContaining({
        name: "Home",
        item: "https://loehrning.ai/en",
      }),
      expect.objectContaining({ item: "https://loehrning.ai/en/open-source" }),
      expect.objectContaining({ item: `https://loehrning.ai/en${PROJECT.href}` }),
    ]);
  });
});
