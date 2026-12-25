import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Credentials } from "./credentials";

describe("<Credentials>", () => {
  it("lists the German degree and both courses abroad", () => {
    render(<Credentials locale="de" />);

    const studies = screen.getByRole("region", { name: "Studium" });
    expect(studies).toHaveAttribute("id", "ausbildung");
    expect(
      within(studies)
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      "M.Sc. Informatik",
      "Oxford ML Summer School",
      "Scuola Superiore Sant'Anna",
    ]);
    expect(
      within(studies).getByText(
        /FAU Erlangen-Nürnberg, Abschluss mit Auszeichnung und Deutschlandstipendium/,
      ),
    ).toBeVisible();
    expect(within(studies).getByText(/NLP und Finance/)).toBeVisible();
    expect(within(studies).getByText(/Innovation Management/)).toBeVisible();
    expect(within(studies).queryByRole("link")).not.toBeInTheDocument();
  });

  it.each([
    ["de", "Publikationen"],
    ["en", "Publications"],
  ] as const)("cites both papers with their links in %s", (locale, name) => {
    render(<Credentials locale={locale} />);

    const publications = screen.getByRole("region", { name });
    const items = within(publications).getAllByRole("listitem");
    expect(items).toHaveLength(2);

    const [podcasts, trial] = items as [HTMLElement, HTMLElement];
    const podcastLink = within(podcasts).getByRole("link", {
      name: /^Artificial intelligence trend analysis on healthcare podcasts/,
    });
    expect(podcastLink).toHaveAttribute(
      "href",
      "https://doi.org/10.1007/s12065-023-00878-4",
    );
    expect(podcastLink).toHaveAttribute("lang", "en");
    expect(within(podcasts).getByText("2024")).toBeVisible();
    expect(podcasts).toHaveTextContent(/Tim Löhr.*Evolutionary Intelligence/);

    const trialLink = within(trial).getByRole("link", {
      name: /^Identifying a Trial Population/,
    });
    expect(trialLink).toHaveAttribute(
      "href",
      "https://dl.gi.de/handle/20.500.12116/37772",
    );
    expect(within(trial).getByText("2021")).toBeVisible();
    expect(trial).toHaveTextContent(/Tim Löhr.*SKILL 2021/);
    expect(publications).not.toHaveTextContent(/Best Paper Award/i);
  });

  it("renders English credential copy with no German section labels", () => {
    render(<Credentials locale="en" />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Studies" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 3, name: "M.Sc. Computer Science" }),
    ).toBeVisible();
    expect(screen.getByText(/graduated with distinction/)).toBeVisible();
    expect(screen.queryByText("Studium")).not.toBeInTheDocument();
    expect(screen.queryByText("Publikationen")).not.toBeInTheDocument();
  });
});
