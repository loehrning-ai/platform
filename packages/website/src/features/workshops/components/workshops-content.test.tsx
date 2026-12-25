import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { letterAnchor } from "@/lib/letter-anchor";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import { WORKSHOP_PLAKAT } from "@/lib/plakat/palettes";
import { orderWorkshopsForHub, WorkshopsContent } from "./workshops-content";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => createElement("img", props),
}));

const SOURCE = readFileSync(
  resolve(process.cwd(), "src/features/workshops/components/workshops-content.tsx"),
  "utf8",
);

/** The page's order: the newest, then the documents, then the figures. */
const ORDER = [
  "ursachen-mit-ki-finden",
  "angebote-mit-ki-vergleichen",
  "audit-vorbereitung-mit-ki",
  "esg-berichte-mit-ki",
  "datenbereitschaft-fuer-ki",
  "geschaeftsberichte-mit-ki-lesen",
  "ki-prognosen-einschaetzen",
] as const;

function facts(row: HTMLElement): Record<string, string> {
  return Object.fromEntries(
    [...row.querySelectorAll("dl > div")].map((fact) => [
      fact.querySelector("dt")!.textContent!,
      fact.querySelector("dd")!.textContent!,
    ]),
  );
}

function rowOf(slug: (typeof ORDER)[number]): HTMLElement {
  return screen
    .getAllByTestId("workshop-row")
    .find((row) => row.id === `workshop-${slug}`)!;
}

describe("<WorkshopsContent>", () => {
  it("says so when no workshop is published, and still offers to ask for one", () => {
    const { container } = render(<WorkshopsContent workshops={[]} locale="de" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "KI-Workshops zum Mitmachen" }),
    ).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Derzeit ist kein Workshop veröffentlicht.",
    );
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryAllByTestId("workshop-row")).toHaveLength(0);
    expect(
      [...container.querySelectorAll("a")].map((link) => link.getAttribute("href")),
    ).toEqual(["/#brief-workshop", "/#brief-workshop"]);
  });

  it("sorts newest first without touching the registry order", () => {
    const workshops = getWorkshops("de");
    expect(orderWorkshopsForHub(workshops).map((w) => w.number)).toEqual([
      "07",
      "06",
      "05",
      "04",
      "03",
      "02",
      "01",
    ]);
    expect(workshops[0]?.number).toBe("01");
  });

  it.each(["de", "en"] as const)(
    "leads with the newest workshop and groups the others by what they work on (%s)",
    (locale) => {
      render(<WorkshopsContent workshops={getWorkshops(locale)} locale={locale} />);

      const rows = screen.getAllByTestId("workshop-row");
      expect(rows.map((row) => row.id)).toEqual(ORDER.map((slug) => `workshop-${slug}`));

      const de = locale === "de";
      const newest = getWorkshops(locale).find((w) => w.number === "07")!;
      expect(within(rows[0]).getByRole("heading", { level: 2 })).toHaveTextContent(
        `${de ? "Neu:" : "New:"} ${newest.title}`,
      );
      for (const row of rows.slice(1)) {
        expect(row).not.toHaveTextContent(/\b(?:Neu|New):/);
      }

      const documents = screen.getByRole("region", {
        name: de
          ? "Angebote, Prüfungen und Fragebögen"
          : "Offers, audits and questionnaires",
      });
      const figures = screen.getByRole("region", {
        name: de
          ? "Berichte, Prognosen und Auswertungen"
          : "Reports, forecasts and analyses",
      });
      expect(within(documents).getAllByTestId("workshop-row")).toEqual(rows.slice(1, 4));
      expect(within(figures).getAllByTestId("workshop-row")).toEqual(rows.slice(4));

      // One h1, then h2 sections, then an h3 per workshop inside a group.
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      for (const row of rows.slice(1)) {
        const slug = row.id.replace(/^workshop-/, "");
        const title = getWorkshops(locale).find((w) => w.slug === slug)!.title;
        expect(within(row).getByRole("heading", { level: 3 })).toHaveAccessibleName(title);
        expect(row).toHaveAccessibleName(title);
      }
    },
  );

  it.each(["de", "en"] as const)(
    "gives every workshop one link that covers its row (%s)",
    (locale) => {
      const { container } = render(
        <WorkshopsContent workshops={getWorkshops(locale)} locale={locale} />,
      );
      const prefix = locale === "de" ? "" : "/en";

      for (const [position, row] of screen.getAllByTestId("workshop-row").entries()) {
        const links = within(row).getAllByRole("link");
        expect(links).toHaveLength(1);
        expect(links[0]).toHaveAttribute("href", `${prefix}/workshops/${ORDER[position]}`);
        // The ::after spans the positioned row, and the row shows the focus.
        expect(row).toHaveClass("relative", "scroll-mt-24", "has-[a:focus-visible]:outline-3");
        expect(links[0]).toHaveClass("after:absolute", "after:inset-0");
      }

      // The hub links to pages only; the files live on the workshop pages.
      const hrefs = [...container.querySelectorAll("a")].map(
        (link) => link.getAttribute("href") ?? "",
      );
      expect(hrefs.filter((href) => /\.(?:html|zip|csv)(?:#|$)/.test(href))).toEqual([]);
      if (locale === "en") {
        expect(
          hrefs.every((href) => href.startsWith("#") || href.startsWith("/en")),
        ).toBe(true);
      }
    },
  );

  it("names the newest workshop's link with its visible label first", () => {
    render(<WorkshopsContent workshops={getWorkshops("de")} locale="de" />);
    const link = screen.getByRole("link", {
      name: "Workshop ansehen: Ursachen mit KI finden",
    });
    expect(link).toHaveTextContent("Workshop ansehen");
    expect(link).toHaveClass("min-h-12");
  });

  it("lists the jobs with a jump to each workshop, in the order of the page", () => {
    render(<WorkshopsContent workshops={getWorkshops("de")} locale="de" />);

    const finder = screen.getByRole("navigation", { name: "Was steht bei dir an?" });
    const links = within(finder).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      ORDER.map((slug) => `#workshop-${slug}`),
    );
    expect(links[1]).toHaveTextContent("Angebote vergleichen");
    expect(links[1]).toHaveTextContent("Teams ohne Einkaufsabteilung");
    for (const link of links) {
      expect(document.querySelector(link.getAttribute("href")!)).not.toBeNull();
      expect(link).toHaveClass("min-h-12");
    }
  });

  it("states time, needs and result of each workshop from its data", () => {
    render(<WorkshopsContent workshops={getWorkshops("de")} locale="de" />);

    for (const workshop of getWorkshops("de")) {
      const row = rowOf(workshop.slug as (typeof ORDER)[number]);
      const listed = facts(row);
      expect(Object.keys(listed)).toEqual([
        "Für wen",
        "Dauer",
        "Du brauchst",
        "Du nimmst mit",
      ]);
      expect(listed.Dauer).toContain(
        workshop.minutesLive === undefined
          ? `Etwa ${workshop.minutesSelfStudy}\u00a0Minuten allein`
          : `${workshop.minutesLive}\u00a0Minuten in der Gruppe, etwa ${workshop.minutesSelfStudy} allein`,
      );
      // "No AI account" is said only where the registry says so.
      const noAccount = workshop.notNeeded.some((item) => /KI-Konto/.test(item));
      expect(/kein KI-Konto/.test(listed["Du brauchst"])).toBe(noAccount);
    }

    // Only Workshop 03 has been run live.
    expect(facts(rowOf("datenbereitschaft-fuer-ki")).Dauer).toMatch(
      /Live gehalten am 25\.\sSeptember\s2026\.$/,
    );
    expect(screen.getAllByText(/Live gehalten/)).toHaveLength(1);
    expect(facts(rowOf("audit-vorbereitung-mit-ki"))["Für wen"]).toContain(
      "Nordmazedonien",
    );
  });

  it("says when the slides or the lab are in the other language", () => {
    const { unmount } = render(
      <WorkshopsContent workshops={getWorkshops("de")} locale="de" />,
    );
    expect(facts(rowOf("geschaeftsberichte-mit-ki-lesen"))["Du brauchst"]).toMatch(
      /Die Folien sind auf Englisch\.$/,
    );
    expect(facts(rowOf("datenbereitschaft-fuer-ki"))["Du brauchst"]).toMatch(
      /Die Folien sind auf Englisch\.$/,
    );
    expect(facts(rowOf("ki-prognosen-einschaetzen"))["Du brauchst"]).toMatch(
      /Das Labor im Browser ist auf Englisch\.$/,
    );
    expect(facts(rowOf("angebote-mit-ki-vergleichen"))["Du brauchst"]).not.toMatch(
      /Englisch/,
    );
    unmount();

    render(<WorkshopsContent workshops={getWorkshops("en")} locale="en" />);
    expect(facts(rowOf("angebote-mit-ki-vergleichen"))["You need"]).toMatch(
      /The slides are in German\.$/,
    );
    expect(screen.getAllByText(/in German\b/)).toHaveLength(1);
  });

  it("keeps Workshop 03 as the recommended start while a newer one leads", () => {
    const { unmount } = render(
      <WorkshopsContent workshops={getWorkshops("de")} locale="de" />,
    );
    const header = document.querySelector("header")!;
    const start = within(header).getByRole("link", {
      name: "Sind deine Daten bereit für KI?",
    });
    expect(start).toHaveAttribute("href", "/workshops/datenbereitschaft-fuer-ki");
    expect(start.parentElement).toHaveTextContent(
      "Zum Einstieg passt Sind deine Daten bereit für KI? Dafür reicht ein Browser.",
    );
    expect(header).toHaveTextContent(/kostenlos und ohne Anmeldung/);
    unmount();

    render(<WorkshopsContent workshops={getWorkshops("en")} locale="en" />);
    expect(
      within(document.querySelector("header")!).getByRole("link", {
        name: "Are your data ready for AI?",
      }),
    ).toHaveAttribute("href", "/en/workshops/datenbereitschaft-fuer-ki");
  });

  it.each([
    ["de", "Workshop anfragen", "/"],
    ["en", "Ask for a workshop", "/en"],
  ] as const)(
    "sends a team to the letter with the workshop chosen (%s)",
    (locale, name, home) => {
      render(<WorkshopsContent workshops={getWorkshops(locale)} locale={locale} />);
      const links = screen.getAllByRole("link", { name });
      expect(links).toHaveLength(2);
      for (const link of links) {
        expect(link).toHaveAttribute("href", `${home}#${letterAnchor("workshop")}`);
      }
      const band = document.querySelector("[data-band]")!;
      expect(band).toContainElement(links[1]!);
      expect(document.querySelectorAll("[data-band]")).toHaveLength(1);
      // Nothing the page cannot promise: no price and no reply time.
      expect(band).not.toHaveTextContent(/€|\bEuro\b|kostenlos|\bfree\b|innerhalb|within/i);
    },
  );

  it("names the workshops whose slides open a presenter view on P", () => {
    const { container, unmount } = render(
      <WorkshopsContent workshops={getWorkshops("de")} locale="de" />,
    );
    // Every HTML deck (02 to 07) has one; Workshop 01 has no slides.
    expect(container.querySelector("[data-workshop-teams]")).toHaveTextContent(
      "Zu allen Workshops außer 01 gibt es Folien mit einer Moderationsansicht und Notizen. Öffne die Folien am Computer und drück P.",
    );
    unmount();

    const three = getWorkshops("en").filter((w) => ["01", "02", "03"].includes(w.number));
    const some = render(<WorkshopsContent workshops={three} locale="en" />);
    expect(some.container.querySelector("[data-workshop-teams]")).toHaveTextContent(
      "All workshops except 01 have slides with a presenter view and notes.",
    );
    some.unmount();

    const one = getWorkshops("en").filter((w) => w.number === "03");
    const view = render(<WorkshopsContent workshops={one} locale="en" />);
    expect(view.container.querySelector("[data-workshop-teams]")).toHaveTextContent(
      "Workshop 03 has slides with a presenter view and notes. Open the slides on a computer and press P.",
    );
  });

  it("says that the companies are invented and the AI answers are not live", () => {
    render(<WorkshopsContent workshops={getWorkshops("de")} locale="de" />);
    expect(
      screen.getByText(/^Alle Übungsfirmen sind erfunden, echte Zahlen haben eine Quelle\./),
    ).toHaveTextContent(/aufgezeichnet oder für die Übung geschrieben/);
  });

  it("shows every workshop's own poster once, whole and in its own palette", () => {
    const { container } = render(
      <WorkshopsContent workshops={getWorkshops("de")} locale="de" />,
    );

    const palettes = screen.getAllByTestId("workshop-row").map((row, position) => {
      const posters = row.querySelectorAll("svg[data-poster]");
      expect(posters).toHaveLength(1);
      const poster = posters[0]!;
      // Decorative: the heading names the workshop.
      expect(poster).toHaveAttribute("aria-hidden", "true");
      expect(poster).toHaveAttribute("focusable", "false");
      const slug = ORDER[position]!;
      expect(poster).toHaveClass(`plakat-${WORKSHOP_PLAKAT[slug].plakat}`);
      expect(poster.querySelector("[data-poster-numeral-text]")).toHaveTextContent(
        getWorkshops("de").find((w) => w.slug === slug)!.number,
      );
      expect(row.querySelector("[data-workshop-tile] :is(a, button, [tabindex])")).toBeNull();
      return poster.getAttribute("data-poster");
    });
    expect(palettes).toEqual(["tide", "kraft", "sage", "autumn", "bloom", "idea", "lemons"]);
    // The deck covers stay social cards; the only photo is Tim.
    expect(SOURCE).not.toContain("card-preview.webp");
    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute("alt", "Tim Löhr vor der Golden Gate Bridge");
  });

  it("keeps to the site's look: two weights, no tilt, no boxes", () => {
    expect(SOURCE).not.toMatch(/font-(?:medium|semibold|mono|black)/);
    expect(SOURCE).not.toMatch(/\brotate-|\btranslate-[xy]-\d|shadow-|\buppercase\b|transition-all/);
    expect(SOURCE).not.toMatch(/bg-brand-|text-brand-|border-l-|rounded-/);
    // Nothing smaller than 15px.
    expect(SOURCE).not.toMatch(/\btext-(?:xs|sm|caption|label)\b|text-\[0\.(?:[0-8]|9[0-2])/);
  });
});
