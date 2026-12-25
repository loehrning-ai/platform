import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  assertOpenSourceArtifacts,
  type ToolArtifact,
} from "@/features/open-source/lib/artifacts";
import { dataFlowFacts, SoftwareArtifactGuide } from "./software-artifact-guide";

const TOOL = {
  id: "tool:report-builder",
  kind: "tool",
  publicationLifecycle: "published",
  slug: "report-builder",
  title: "Report Builder",
  eyebrow: "Tool",
  description: "Builds a structured local report.",
  href: "/open-source/tools/report-builder",
  language: "Deutsch",
  languageTag: "de",
  source: {
    href: "https://github.com/loehrning-ai/report-builder",
    revision: "a".repeat(40),
    revisionHref: `https://github.com/loehrning-ai/report-builder/commit/${"a".repeat(40)}`,
  },
  license: {
    href: "/artifacts/tools/report-builder/LICENSE.txt",
    sourcePath: "LICENSE",
    sha256: "b".repeat(64),
    sizeBytes: 1,
  },
  delivery: "source-only",
  guide: {
    status: "experimental",
    statusNote: "The input contract is usable but may still change.",
    dataFlow:
      "Input and generated reports remain on the local machine.",
    prerequisites: [
      {
        label: "Bun",
        detail: "Use the supported package-manager version.",
        href: "https://bun.sh/docs/installation",
      },
    ],
    installation: {
      summary: "Install the repository dependencies.",
      steps: [
        {
          title: "Install dependencies",
          detail: "Run the install command in the tool directory.",
          command: "bun install",
        },
      ],
    },
    usage: {
      summary: "Generate a report from a local input file.",
      steps: [
        {
          title: "Generate the report",
          detail: "Pass the input file to the documented script.",
          command: "bun run report -- input.json",
        },
      ],
    },
    integration: {
      summary: "Use the resulting JSON in a local document workflow.",
      targets: ["JSON", "Document pipeline"],
      steps: [
        {
          title: "Connect the output",
          detail: "Configure the consumer to read report.json.",
        },
      ],
    },
    documentation: {
      label: "Operating guide",
      href: "/hilfe",
    },
    screenshot: {
      src: "/artifacts/tools/report-builder/screenshot.jpg",
      sourcePath: "docs/screenshots/report-builder.jpg",
      alt: "Report Builder showing a completed report preview.",
      sha256: "6e67076e584ca88b8b497bacebc1f2b5373fe8c6a1547108f65f66b856ee5c46",
      sizeBytes: 269791,
      width: 2880,
      height: 1800,
    },
    relatedLearning: [
      {
        title: "Data Science course",
        description: "Learn the workflow used to maintain the tool.",
        href: "/kurse/open-source/data-science",
      },
    ],
  },
} as const satisfies ToolArtifact;

assertOpenSourceArtifacts([TOOL]);

describe("SoftwareArtifactGuide", () => {
  it("renders the complete operating contract for a future tool detail page", () => {
    const { container } = render(<SoftwareArtifactGuide artifact={TOOL} />);

    for (const heading of [
      "Das brauchst du",
      "Schritt für Schritt installieren",
      "So benutzt du es",
      "Mit anderen Programmen",
      "Wohin deine Daten gehen",
      "Grenzen",
      "Zum Weiterlesen",
    ]) {
      expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
    }
    expect(
      screen.getByText(
        "Input and generated reports remain on the local machine.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("The input contract is usable but may still change."),
    ).toBeInTheDocument();
    const commands = [...container.querySelectorAll("pre code")].map(
      (code) => code.textContent,
    );
    expect(commands).toEqual(["bun install", "bun run report -- input.json"]);
    expect(
      screen.getByRole("button", {
        name: "Befehl für Install dependencies: Kopieren",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Befehl für Generate the report: Kopieren",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("JSON")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Bun, öffnet in neuem Tab",
      }),
    ).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "Operating guide" })).toHaveAttribute(
      "href",
      "/hilfe",
    );
    expect(screen.getByRole("link", { name: "Data Science course" })).toHaveAttribute(
      "href",
      "/kurse/open-source/data-science",
    );
  });

  it("shows one install command and folds the steps behind it", () => {
    const revision = TOOL.source.revision;
    const command = `git clone ${TOOL.source.href} && cd report-builder && git checkout ${revision} && bun install`;
    const tool: ToolArtifact = {
      ...TOOL,
      guide: { ...TOOL.guide, quickstart: { command, note: "Needs `bun`." } },
    };
    assertOpenSourceArtifacts([tool]);
    const { container } = render(<SoftwareArtifactGuide artifact={tool} />);

    const start = screen.getByRole("region", { name: "Auf deinem Rechner starten" });
    // The button in the page head jumps to this heading.
    expect(within(start).getByRole("heading", { level: 2 })).toHaveAttribute(
      "id",
      "quickstart",
    );
    expect(
      within(start).getByRole("button", {
        name: "Befehl für Report Builder: Kopieren",
      }),
    ).toBeVisible();
    const steps = start.querySelector("details")!;
    expect(steps).not.toHaveAttribute("open");
    expect(steps.querySelector("summary")).toHaveTextContent(
      "Schritte einzeln zeigen",
    );
    expect(steps.querySelector("pre code")).toHaveTextContent("bun install");
    expect(
      screen.queryByRole("heading", { name: "Schritt für Schritt installieren" }),
    ).toBeNull();
    // `Backticks` in the copy become code, never visible marks.
    expect(within(start).getByText("bun", { selector: "p code" })).toBeVisible();
    expect(container.textContent).not.toContain("`");
  });

  it("puts the main way of use before the commands and leaves its steps open", () => {
    const tool: ToolArtifact = {
      ...TOOL,
      guide: {
        ...TOOL.guide,
        integration: { ...TOOL.guide.integration, title: "Describe the report" },
      },
    };
    const { container } = render(<SoftwareArtifactGuide artifact={tool} />);

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings.indexOf("Describe the report")).toBeLessThan(
      headings.indexOf("So benutzt du es"),
    );
    expect(headings).not.toContain("Mit anderen Programmen");
    expect(container.querySelector("details")).toBeNull();
  });

  it("leaves status, screenshot and demo frames to the detail page", () => {
    const { container } = render(<SoftwareArtifactGuide artifact={TOOL} />);
    expect(screen.queryByText("Experimentell")).not.toBeInTheDocument();
    expect(container.querySelector("img, figure")).toBeNull();
  });

  it("renders English guide controls and locale-preserving internal links", () => {
    render(<SoftwareArtifactGuide artifact={TOOL} locale="en" />);

    for (const heading of [
      "What you need",
      "Install it step by step",
      "How to use it",
      "With other programs",
      "Where your data goes",
      "Limits",
      "Read more",
    ]) {
      expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
    }
    expect(
      screen.getByRole("button", {
        name: "Command for Install dependencies: Copy",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Operating guide" })).toHaveAttribute(
      "href",
      "/en/hilfe",
    );
    expect(screen.getByRole("link", { name: "Data Science course" })).toHaveAttribute(
      "href",
      "/en/kurse/open-source/data-science",
    );
  });
});

describe("dataFlowFacts", () => {
  it("lists one fact per sentence or clause, never breaking inside 127.0.0.1 or DEPLOY.md", () => {
    const facts = dataFlowFacts(
      "The core runs locally: cv.yaml stays in the checkout; the build opens no socket. Unconfigured, the editor talks only to 127.0.0.1. Only the Supabase variant (DEPLOY.md) saves them.",
    );
    expect(facts).toEqual([
      "The core runs locally: cv.yaml stays in the checkout.",
      "The build opens no socket.",
      "Unconfigured, the editor talks only to 127.0.0.1.",
      "Only the Supabase variant (DEPLOY.md) saves them.",
    ]);
    for (const fact of facts) expect(fact.split(/\s+/).length).toBeLessThanOrEqual(20);
  });
});
