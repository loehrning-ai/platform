import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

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

import { AccountBand } from "./account-band";

describe("AccountBand", () => {
  it("keeps the frozen account sentence and the unprefetched account link", () => {
    render(<AccountBand />);
    expect(
      screen.getByText(
        "Kostenloses Konto: Fortschritt und Arbeitsbelege auf jedem Gerät.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Zum Konto/ })).toMatchObject({
      href: expect.stringMatching(/\/konto$/),
      dataset: expect.objectContaining({ prefetch: "false" }),
    });
  });

  it("names the author and links to the about page", () => {
    render(<AccountBand />);
    expect(screen.getByRole("link", { name: "Von Tim Löhr" })).toHaveAttribute(
      "href",
      "/ueber-mich",
    );
  });

  it("renders English copy with locale links", () => {
    render(<AccountBand locale="en" />);
    expect(
      screen.getByText("Free account: progress and work artifacts on every device."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Go to account/ })).toHaveAttribute(
      "href",
      "/en/konto",
    );
    expect(screen.getByRole("link", { name: "By Tim Löhr" })).toHaveAttribute(
      "href",
      "/en/ueber-mich",
    );
  });
});
