import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CourseSlug } from "@/features/courses/core/types";

type Owner = {
  readonly kind: "unknown" | "anonymous";
  readonly generation: number;
};

const harness = vi.hoisted(() => ({
  owner: { kind: "unknown", generation: 0 } as Owner,
  ownerListener: null as ((owner: Owner) => void) | null,
  progressListener: null as (() => void) | null,
  eligible: false,
}));

vi.mock("@/features/courses/progress/lib/browser-learning-storage", () => ({
  getLearningOwnerContext: () => harness.owner,
  subscribeLearningOwner: (listener: (owner: Owner) => void) => {
    harness.ownerListener = listener;
    return () => {
      harness.ownerListener = null;
    };
  },
}));

vi.mock("@/features/courses/progress/lib/store", () => ({
  subscribe: (listener: () => void) => {
    harness.progressListener = listener;
    listener();
    return () => {
      harness.progressListener = null;
    };
  },
}));

vi.mock("@/features/courses/core/progress", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/features/courses/core/progress")>();
  return {
    ...original,
    isCertificateEligible: (_courseSlug: CourseSlug) => harness.eligible,
  };
});

import { CompletionCertificateCta } from "./completion-certificate-cta";

function resolveOwner(eligible: boolean): void {
  act(() => {
    harness.owner = {
      kind: "anonymous",
      generation: harness.owner.generation + 1,
    };
    harness.eligible = eligible;
    harness.ownerListener?.(harness.owner);
    harness.progressListener?.();
  });
}

beforeEach(() => {
  harness.owner = { kind: "unknown", generation: 0 };
  harness.ownerListener = null;
  harness.progressListener = null;
  harness.eligible = false;
});

afterEach(cleanup);

describe("<CompletionCertificateCta>", () => {
  it("exposes no certificate route while the learning owner is unresolved", () => {
    harness.eligible = true;
    render(<CompletionCertificateCta courseSlug="data-infrastructure" />);

    expect(
      document.querySelector(
        'a[href="/kurse/open-source/data-infrastructure/kurs/zertifikat"]',
      ),
    ).toBeNull();
  });

  it("stays absent for an identified but ineligible learner", () => {
    render(<CompletionCertificateCta courseSlug="data-infrastructure" />);
    resolveOwner(false);

    expect(
      screen.queryByRole("heading", {
        name: "Deine Teilnahmebestätigung ist bereit.",
      }),
    ).not.toBeInTheDocument();
  });

  it.each([
    {
      courseSlug: "data-infrastructure",
      locale: undefined,
      certificateHref: "/kurse/open-source/data-infrastructure/kurs/zertifikat",
      heading: "Deine Teilnahmebestätigung ist bereit.",
      link: "Teilnahmebestätigung öffnen",
    },
    {
      courseSlug: "data-science",
      locale: "en",
      certificateHref: "/en/kurse/open-source/data-science/zertifikat",
      // Copy lock updated: English UI copy names completion documents "certificate of participation".
      heading: "Your certificate of participation is ready.",
      link: "Open Certificate of participation",
    },
    {
      courseSlug: "data-infrastructure",
      locale: "en",
      certificateHref:
        "/en/kurse/open-source/data-infrastructure/kurs/zertifikat",
      heading: "Your certificate of participation is ready.",
      link: "Open Certificate of participation",
    },
  ] as const)(
    "links eligible $courseSlug progress to its guarded certificate route",
    ({ courseSlug, locale, certificateHref, heading, link }) => {
      render(
        <CompletionCertificateCta courseSlug={courseSlug} locale={locale} />,
      );
      resolveOwner(true);

      expect(
        screen.getByRole("heading", {
          name: heading,
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", {
          name: link,
        }),
      ).toHaveAttribute("href", certificateHref);
    },
  );

  it("removes a visible CTA immediately when the learning owner changes", () => {
    render(<CompletionCertificateCta courseSlug="data-infrastructure" locale="en" />);
    resolveOwner(true);
    expect(
      screen.getByRole("link", {
        // Copy lock updated: English UI copy names completion documents "certificate of participation".
        name: "Open Certificate of participation",
      }),
    ).toBeInTheDocument();

    act(() => {
      harness.owner = {
        kind: "unknown",
        generation: harness.owner.generation + 1,
      };
      harness.ownerListener?.(harness.owner);
    });

    expect(
      screen.queryByRole("link", {
        name: "Open Certificate of participation",
      }),
    ).not.toBeInTheDocument();
  });

  it("uses precise German completion copy for a German course", () => {
    render(<CompletionCertificateCta courseSlug="ai-native" />);
    resolveOwner(true);

    expect(screen.getByText("Kurs abgeschlossen")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Deine Teilnahmebestätigung ist bereit.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Teilnahmebestätigung öffnen" }),
    ).toHaveAttribute("href", "/ai-native/kurs/zertifikat");
  });
});
