import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OPEN_SOURCE_TOOL_ARTIFACTS } from "@/features/open-source/lib/artifacts";
import { ContentsTable } from "@/features/open-source/components/contents-table";
import { ToolWall, plateEntries } from "@/features/open-source/components/tool-plate";

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

import OpenSourcePage, { generateMetadata } from "./page";

// jsdom measures nothing; the CV page only needs the observer to exist.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    disconnect() {}
  },
);

describe("OpenSourcePage", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
    getRequestLocaleMock.mockResolvedValue("de");
  });

  it("shows every published tool and says that the website's code is open", async () => {
    const { container } = render(await OpenSourcePage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Apps, die ich gebaut habe" }),
    ).toBeInTheDocument();
    const wall = screen.getByRole("list", { name: "Apps" });
    expect(wall).toHaveAttribute(
      "data-entry-count",
      String(OPEN_SOURCE_TOOL_ARTIFACTS.length),
    );
    expect(container.querySelector("#nr-01")).not.toBeNull();
    // Two listed; rotfaden is staged (pending/rotfaden.test.tsx renders the
    // wall with all three) and never reaches the public page before admission.
    expect(OPEN_SOURCE_TOOL_ARTIFACTS).toHaveLength(2);
    expect(container.querySelector("#nr-03")).toBeNull();
    expect(screen.queryByText(/rotfaden/)).toBeNull();
    // Below three tools the plates are the contents: no table repeats them.
    expect(screen.queryByRole("navigation", { name: "Auf dieser Seite" })).toBeNull();
    expect(screen.getByRole("link", { name: /^auf GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/loehrning-ai/platform",
    );
    expect(screen.getByRole("link", { name: "Lizenzrichtlinie" })).toHaveAttribute(
      "href",
      "/open-source/lizenzrichtlinie",
    );

    const graph = JSON.parse(
      container.querySelector<HTMLScriptElement>("script#open-source-jsonld")
        ?.textContent ?? "{}",
    )["@graph"];
    expect(graph[1].hasPart).toHaveLength(OPEN_SOURCE_TOOL_ARTIFACTS.length);
  });

  it("puts the newest app first, each with its real output and its links", () => {
    const artifacts = OPEN_SOURCE_TOOL_ARTIFACTS;

    const { container } = render(
      <>
        <ContentsTable entries={plateEntries(artifacts)} locale="de" />
        <ToolWall artifacts={artifacts} locale="de" />
      </>,
    );

    const plates = [...container.querySelectorAll("ol[data-entry-count] > li")];
    expect(plates.map((plate) => plate.id)).toEqual(["nr-02", "nr-01"]);
    expect(
      container.querySelector("ol[data-entry-count]"),
    ).toHaveAttribute("data-entry-count", "2");
    const contents = within(container.querySelector("nav")!).getAllByRole("link");
    expect(contents.map((link) => link.getAttribute("href"))).toEqual([
      "#nr-02",
      "#nr-01",
    ]);

    // reelcode plays its film; CV Engine shows the file beside the page.
    const [reelcode, cvEngine] = plates.map((plate) =>
      within(plate as HTMLElement),
    );
    expect(
      reelcode.getByRole("slider", { name: "Zeitleiste reelcode" }),
    ).toBeInTheDocument();
    expect(
      reelcode.getByRole("button", { name: "Abspielen: reelcode" }),
    ).toBeInTheDocument();
    expect(
      within(reelcode.getByRole("list", { name: "Szenen von reelcode" }))
        .getAllByRole("listitem")
        .map((scene) => scene.textContent?.replace(/[,.]\s*$/, "")),
    ).toEqual([
      "scale",
      "kinetic",
      "slam",
      "ticker",
      "grid",
      "montage",
      "formats",
      "end",
    ]);
    expect(
      cvEngine.getByRole("region", { name: "cv.yaml von Mira Kessler" }),
    ).toHaveTextContent("name: Mira Kessler");
    expect(
      cvEngine.getByRole("img", { name: /Lebenslauf von Mira Kessler/ }),
    ).toBeInTheDocument();
    expect(
      cvEngine.getByRole("link", { name: "Im Browser ausprobieren: CV Engine" }),
    ).toHaveAttribute("href", "/open-source/tools/cv-engine/live");

    artifacts.forEach((artifact) => {
      const plate = artifact.title === "reelcode" ? reelcode : cvEngine;
      expect(
        plate.getByRole("link", { name: `Zur Anleitung: ${artifact.title}` }),
      ).toHaveAttribute("href", artifact.href);
      expect(
        plate.getByRole("link", {
          name: `Quellcode auf GitHub: ${artifact.title}, öffnet in neuem Tab`,
        }),
      ).toHaveAttribute("href", artifact.source.href);
    });
    // How to install an app, and at which revision, stands on its own page.
    expect(container.querySelector("code[data-quickstart]")).toBeNull();
    expect(screen.queryByRole("button", { name: /^Befehl für / })).toBeNull();
  });

  it("says before the apps what they cost, that they are English and unfinished", async () => {
    for (const { guide, language, license } of OPEN_SOURCE_TOOL_ARTIFACTS) {
      expect(guide.status).toBe("experimental");
      expect(language).toMatch(/Englisch|English/);
      expect(license.licenseId).toBe("MIT");
      expect(guide.quickstart?.command).toMatch(/^git clone /);
    }
    render(await OpenSourcePage());
    expect(
      screen.getByText(/kostenlos, auf Englisch und noch experimentell/),
    ).toHaveTextContent("Zum Installieren brauchst du das Terminal.");
  });

  it("renders the English page with localized routes and structured data", async () => {
    getRequestLocaleMock.mockResolvedValue("en");
    const { container } = render(await OpenSourcePage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Apps I built" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "licence policy" }),
    ).toHaveAttribute("href", "/en/open-source/lizenzrichtlinie");

    const graph = JSON.parse(
      container.querySelector<HTMLScriptElement>("script#open-source-jsonld")
        ?.textContent ?? "{}",
    )["@graph"];
    expect(graph[1]).toMatchObject({
      url: "https://loehrning.ai/en/open-source",
      inLanguage: "en-GB",
    });
    expect(graph[1].hasPart[0].url).toBe(
      "https://loehrning.ai/en/open-source/tools/cv-engine",
    );
  });

  it.each([
    ["de", "/open-source", "Apps, die ich gebaut habe", "de_DE"],
    ["en", "/en/open-source", "Apps I built", "en_GB"],
  ] as const)(
    "emits %s metadata with a language-specific canonical",
    async (locale, canonical, title, openGraphLocale) => {
      getRequestLocaleMock.mockResolvedValue(locale);
      const metadata = await generateMetadata();

      expect(metadata.title).toBe(title);
      expect(metadata.alternates).toMatchObject({ canonical });
      expect(metadata.openGraph).toMatchObject({
        locale: openGraphLocale,
        url: `https://loehrning.ai${canonical}`,
      });
    },
  );
});
