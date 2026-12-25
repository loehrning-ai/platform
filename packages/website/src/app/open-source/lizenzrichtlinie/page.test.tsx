import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readRootLicensePolicy } from "@/features/open-source/lib/license-policy.server";

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

import LicensePolicyPage, { generateMetadata } from "./page";

/** Markdown marks and white space aside, the words a reader sees. */
const words = (text: string) =>
  text
    .replace(/\]\([^)]*\)/g, "")
    .replace(/^(?:#+|-) /gm, "")
    .replace(/[`[\s]/g, "");

describe("LicensePolicyPage", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
    getRequestLocaleMock.mockResolvedValue("de");
  });

  it.each([
    ["de", "Lizenzrichtlinie", "/open-source", "SHA-256 der Datei:", ", öffnet in neuem Tab"],
    ["en", "License policy", "/en/open-source", "SHA-256 of the file:", ", opens in a new tab"],
  ] as const)(
    "renders the %s page around the whole English policy",
    async (locale, title, backHref, digestLabel, newTab) => {
      getRequestLocaleMock.mockResolvedValue(locale);
      const { container } = render(await LicensePolicyPage());

      expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /^(Alle Apps|All apps)$/ })).toHaveAttribute(
        "href",
        backHref,
      );

      const policy = readRootLicensePolicy();
      expect(screen.getByText(new RegExp(digestLabel))).toHaveTextContent(
        policy.sha256,
      );
      for (const [, heading] of policy.markdown.matchAll(/^## (.+)$/gm)) {
        expect(
          screen.getByRole("heading", { level: 2, name: heading }),
        ).toBeInTheDocument();
      }

      // Every word of the file, in its order; its first line is the page title.
      const text = container.querySelector("[lang='en']")?.textContent ?? "";
      expect(words(text.replaceAll(newTab, ""))).toBe(
        words(policy.markdown.replace(/^# License Policy\n/, "")),
      );

      // Paths in the file lead to the file in the public repository.
      expect(
        screen.getByRole("link", { name: `LICENSES/MIT.txt${newTab}` }),
      ).toHaveAttribute(
        "href",
        "https://github.com/loehrning-ai/platform/blob/main/LICENSES/MIT.txt",
      );
    },
  );

  it.each([
    ["de", "/open-source/lizenzrichtlinie", "de_DE"],
    ["en", "/en/open-source/lizenzrichtlinie", "en_GB"],
  ] as const)(
    "uses the %s metadata canonical and locale",
    async (locale, canonical, openGraphLocale) => {
      getRequestLocaleMock.mockResolvedValue(locale);
      const metadata = await generateMetadata();

      expect(metadata.alternates).toMatchObject({ canonical });
      expect(metadata.openGraph).toMatchObject({
        locale: openGraphLocale,
        url: `https://loehrning.ai${canonical}`,
      });
    },
  );
});
