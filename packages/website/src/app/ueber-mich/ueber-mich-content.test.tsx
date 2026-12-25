import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LOEHRNING_LINKEDIN_URL, TIM_ENTITY } from "@/lib/seo/entity";
import { UeberMichContent } from "./ueber-mich-content";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

describe("<UeberMichContent>", () => {
  it("renders the complete German profile as static document content", () => {
    const { container } = render(<UeberMichContent locale="de" />);

    expect(
      screen.getByRole("heading", { level: 1, name: /^Ich bin Tim\sLöhr$/ }),
    ).toBeVisible();
    expect(
      screen.getByRole("img", {
        name: "Tim Löhr vor der Golden Gate Bridge",
      }),
    ).toHaveAttribute("width", "800");
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      "Was ich für dich tun kann",
      "Berufliche Stationen",
      "Studium",
      "Publikationen",
      "Schreib mir",
    ]);
    expect(
      container.querySelector("article > section:last-of-type"),
    ).toHaveAttribute("id", "kontakt");
    expect(container.querySelector(".js-reveal")).toBeNull();
    expect(container.querySelector('[style*="opacity: 0"]')).toBeNull();
  });

  it("keeps the anchors other pages may point to", () => {
    const { container } = render(<UeberMichContent locale="de" />);

    for (const id of ["laufbahn", "ausbildung", "kontakt"]) {
      expect(container.querySelectorAll(`#${id}`), id).toHaveLength(1);
    }
    expect(screen.getByRole("link", { name: "Schreib mir" })).toHaveAttribute(
      "href",
      "#kontakt",
    );
  });

  it("uses one coloured band, for the contact part, and no dark ground", () => {
    const { container } = render(<UeberMichContent locale="de" />);

    expect(container.innerHTML).not.toMatch(
      /\bbg-(?:graphit|black|foreground|dark-bg|neutral-9\d\d|zinc-9\d\d|stone-9\d\d)\b/,
    );
    const bands = container.querySelectorAll("[data-band]");
    expect(bands).toHaveLength(1);
    expect(bands[0]).toHaveAttribute("id", "kontakt");
  });

  it("introduces Tim with the jobs the timeline lists", () => {
    render(<UeberMichContent locale="de" />);

    const intro = screen.getByText(/Informatik studiert/);
    for (const fact of [
      "FAU Erlangen-Nürnberg",
      "Data Scientist bei Apple und Red Bull",
      "Data Engineer bei Meta",
      "2021 als Werkstudent bei Amazon",
    ]) {
      expect(intro).toHaveTextContent(fact);
    }
  });

  it("renders full English copy without German UI leakage", () => {
    const { container } = render(<UeberMichContent locale="en" />);

    expect(
      screen.getByRole("heading", { level: 1, name: /^I am Tim\sLöhr$/ }),
    ).toBeVisible();
    for (const heading of [
      "What I can do for you",
      "Professional timeline",
      "Studies",
      "Publications",
      "Write to me",
    ]) {
      expect(
        screen.getByRole("heading", { level: 2, name: heading }),
      ).toBeVisible();
    }
    expect(container).not.toHaveTextContent(
      /Schreib mir|Berufliche|Studium|Publikationen|Kontakt/,
    );
  });

  it("preserves external destinations and hardened rel attributes", () => {
    render(<UeberMichContent locale="en" />);

    const links = [
      ["Message me on LinkedIn, opens in a new tab", TIM_ENTITY.linkedInUrl],
      ["loehrning.ai on LinkedIn, opens in a new tab", LOEHRNING_LINKEDIN_URL],
      ["My GitHub profile, opens in a new tab", TIM_ENTITY.personalGithubUrl],
    ] as const;
    const ways = screen.getByRole("navigation", {
      name: "Other ways to reach me",
    });
    expect(within(ways).getAllByRole("link")).toHaveLength(links.length);
    for (const [name, href] of links) {
      const link = within(ways).getByRole("link", {
        name: new RegExp(`^${escapeRegExp(name)}$`, "i"),
      });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it.each([
    ["de", "E-Mail schreiben", "Beratung, Workshop oder App"],
    ["en", "Send an email", "Consulting, workshop or app"],
  ] as const)(
    "opens an email with the subject filled in (%s)",
    (locale, name, subject) => {
      render(<UeberMichContent locale={locale} />);

      const href = screen.getByRole("link", { name }).getAttribute("href");
      const url = new URL(href ?? "");
      expect(`${url.protocol}${url.pathname}`).toBe(
        `mailto:${TIM_ENTITY.email}`,
      );
      // Mail programs decode %20, not "+".
      expect(href).not.toContain("+");
      expect(url.searchParams.get("subject")).toBe(subject);
      // The address stays readable for people without a mail program.
      expect(
        screen.getByRole("link", { name: TIM_ENTITY.email }),
      ).toHaveAttribute("href", `mailto:${TIM_ENTITY.email}`);
    },
  );

  it("localizes the internal feedback link", () => {
    render(<UeberMichContent locale="en" />);

    expect(
      screen.getByRole("link", { name: "the feedback form" }),
    ).toHaveAttribute("href", "/en/feedback");
  });

  it("names former employers only as past roles, with one short note", () => {
    render(<UeberMichContent locale="en" />);

    const jobs = screen.getByRole("region", { name: "Professional timeline" });
    for (const employer of ["Apple", "Red Bull", "Meta", "Amazon"]) {
      expect(within(jobs).getByText(employer)).toBeVisible();
    }
    expect(
      screen.getAllByText(/do not endorse or support loehrning\.ai/),
    ).toHaveLength(1);
  });
});
