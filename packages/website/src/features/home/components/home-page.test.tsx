import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSolution } from "@/features/lab/lib/solutions";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { HOME_COPY } from "../lib/home-copy";
import { letterAnchor } from "@/lib/letter-anchor";
import { HomePage } from "./home-page";
import { LetterForm } from "./letter-form";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("<HomePage />", () => {
  it.each(["de", "en"] as const)(
    "links every task and every workshop (%s)",
    (locale) => {
      const { container } = render(<HomePage locale={locale} latest={{}} />);
      const prefix = locale === "en" ? "/en" : "";
      const hrefs = [...container.querySelectorAll("a")].map((link) =>
        link.getAttribute("href"),
      );
      for (const task of LAB_TASKS) {
        expect(hrefs).toContain(`${prefix}/tests/${task.slug}`);
      }
      for (const workshop of getWorkshops(locale)) {
        expect(hrefs).toContain(`${prefix}/workshops/${workshop.slug}`);
      }
      expect(
        screen.getByRole("heading", { level: 1 }),
      ).toHaveTextContent(HOME_COPY[locale].hero.title);
    },
  );

  it("claims no result while no round is published", () => {
    const { container } = render(<HomePage locale="de" latest={{}} />);
    screen.getByText(HOME_COPY.de.hero.legendNone);
    expect(container.textContent).not.toMatch(
      /von \d richtig|Testsieger|\d ?%|Von mir getestet am/,
    );
  });

  it("holds no solution, neither in the page nor in what the globe receives", () => {
    const { container } = render(<HomePage locale="de" latest={{}} />);
    for (const { slug } of LAB_TASKS) {
      const { answer, checks } = getSolution(slug);
      for (const text of [answer, ...checks.map(({ label }) => label)]) {
        expect(container.innerHTML).not.toContain(text);
      }
    }
  });
});

describe("<LetterForm />", () => {
  function mail(): URL {
    const link = screen.getByRole("link", { name: HOME_COPY.de.letter.open });
    return new URL(link.getAttribute("href") ?? "");
  }

  it("puts the chosen reason and the visitor's words into the mail", () => {
    render(<LetterForm locale="de" />);
    const kinds = HOME_COPY.de.letter.kinds;
    expect(screen.getAllByRole("radio")).toHaveLength(kinds.length);

    for (const kind of kinds) {
      fireEvent.click(document.getElementById(letterAnchor(kind.id))!);
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: " Fristen & Preise " },
      });
      expect(mail().pathname).toBe(TIM_ENTITY.email);
      expect(mail().searchParams.get("subject")).toBe(kind.subject);
      expect(mail().searchParams.get("body")).toContain(
        `${kind.opening} Fristen & Preise${kind.end}`,
      );
    }
  });

  it("preselects the reason a link further up names", () => {
    window.history.replaceState(null, "", `#${letterAnchor("workshop")}`);
    render(<LetterForm locale="de" />);
    expect(document.getElementById(letterAnchor("workshop"))).toBeChecked();
  });

  it("says that nothing is sent from the page", () => {
    render(<LetterForm locale="de" />);
    expect(
      within(document.body).getByText(HOME_COPY.de.letter.note, {
        exact: false,
      }),
    ).toBeInTheDocument();
  });
});
