import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getWorkshops, type Workshop } from "@/lib/workshops";
import { WORKSHOP_PLAKAT } from "@/lib/plakat/palettes";
import { WORKSHOP_PAGE_COPY } from "./workshop-copy";
import { orderWorkshopsForHub, WorkshopsContent } from "./workshops-content";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => createElement("img", props),
}));

const SOURCE = readFileSync(
  resolve(process.cwd(), "src/app/workshops/workshops-content.tsx"),
  "utf8",
);
/** The list rows only: the paper header above them keeps the pastel look. */
const ROW_SOURCE = SOURCE.slice(SOURCE.indexOf("function WorkshopRow("));

describe("<WorkshopsContent>", () => {
  it("renders the German paper header without motion-hidden styles and an empty state", () => {
    const { container } = render(
      <WorkshopsContent workshops={[]} locale="de" />,
    );

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Workshops mit Fall und Vorlage.",
    });
    expect(heading).not.toHaveStyle({ opacity: "0" });
    // A paper header, not a poster band: no scene, even without a workshop.
    expect(heading.closest("[data-cover-band]")).toBeNull();
    expect(heading.closest("[data-workshop-hero]")).toHaveClass("bg-paper");
    expect(container.querySelector("[data-plakat-page]")).toBeNull();
    // The tail of the title sits on the sky highlight band.
    expect(heading.querySelector("span.box-decoration-clone")).toHaveTextContent(
      "mit Fall und Vorlage.",
    );
    expect(screen.getByText("Workshops · 0 Fälle")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Derzeit ist kein Workshop veröffentlicht.",
    );
    // No workshop, no start button and no catalogue link; the card still
    // states the count.
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(container.querySelectorAll("a")).toHaveLength(0);
    expect(
      screen.getByRole("complementary", { name: "Im Katalog" }).querySelector("strong"),
    ).toHaveTextContent("00");
  });

  it("renders English rows newest first with one link each and no material links", () => {
    const { container } = render(
      <WorkshopsContent workshops={getWorkshops("en")} locale="en" />,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Workshops with a case and a template.",
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

    const rows = screen.getAllByTestId("workshop-row");
    const decommission = getWorkshops("en").find((w) => w.number === "09");
    const shipping = getWorkshops("en").find((w) => w.number === "08");
    const rootCause = getWorkshops("en").find((w) => w.number === "07");
    const offers = getWorkshops("en").find((w) => w.number === "06");
    const audit = getWorkshops("en").find((w) => w.number === "05");
    const esg = getWorkshops("en").find((w) => w.number === "04");
    expect(rows.map((row) => row.id)).toEqual([
      "workshop-betrieb-kosten-stilllegung",
      "workshop-apps-mit-claude-ausliefern",
      "workshop-ursachen-mit-ki-finden",
      "workshop-angebote-mit-ki-vergleichen",
      "workshop-audit-vorbereitung-mit-ki",
      "workshop-esg-berichte-mit-ki",
      "workshop-datenbereitschaft-fuer-ki",
      "workshop-geschaeftsberichte-mit-ki-lesen",
      "workshop-ki-prognosen-einschaetzen",
    ]);
    expect(
      rows.map(
        (row) => within(row).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual([
      decommission?.title,
      shipping?.title,
      rootCause?.title,
      offers?.title,
      audit?.title,
      esg?.title,
      "Are your data ready for AI?",
      "Read business reports with AI",
      "Checking AI forecasts before you plan with them",
    ]);
    expect(
      rows.map((row) => row.querySelector("[data-workshop-output]")?.textContent),
    ).toEqual([
      decommission?.outcome,
      shipping?.outcome,
      rootCause?.outcome,
      offers?.outcome,
      audit?.outcome,
      esg?.outcome,
      "The question card",
      "Metric card + skill",
      "Release rule",
    ]);

    const [, , , , , , w03, w02, w01] = rows;
    expect(
      within(w03).getByText("Workshop 03 · Live 90 min · Self-paced about 75 min"),
    ).toBeInTheDocument();
    expect(
      within(w01).getByText("Workshop 01 · Self-paced about 55 min"),
    ).toBeInTheDocument();
    // The fixed question is the first thing on the workshop page; the hub
    // row does not repeat it.
    expect(
      within(w03).queryByText(
        "“Show ending MRR by month for the last complete quarter.”",
      ),
    ).toBeNull();
    expect(within(w03).getByText("A browser, no AI account")).toBeInTheDocument();
    expect(
      within(w02).getByText(
        "The Claude desktop app and a Claude plan that includes Claude Code",
      ),
    ).toBeInTheDocument();
    // U+2212 reads like a dash in the brand face; the hub shows ASCII minus.
    expect(w03.textContent).not.toContain("\u2212");
    // The summary carries no negative amount, so nothing is wrapped as one.
    expect(w03.querySelector("p:not([data-workshop-meta]) > .tabular-nums")).toBeNull();
    // Each workshop offers its deck, its practice demo and its kit, nothing else.
    expect(w03.querySelector("[data-workshop-roles]")?.textContent).toBe(
      "Deck · Demo · Kit",
    );
    expect(w03.textContent).not.toContain("For data teams");
    for (const item of w03.querySelectorAll("[data-workshop-roles] > span")) {
      expect(item).toHaveClass("whitespace-nowrap");
    }
    expect(screen.getByText("Newest first")).toBeInTheDocument();
    expect(
      screen.getAllByText(/\bfree\b/i).map((node) => node.textContent),
    ).toEqual(["All materials free, no sign-up"]);
    expect(
      within(w03).getByText("Run live on 25 September 2026"),
    ).toBeInTheDocument();
    expect(within(w02).queryByText(/^Run live on/)).toBeNull();
    expect(
      w02.querySelector("[data-workshop-roles]")?.textContent,
    ).toBe("Deck · Demo · Kit");

    for (const row of rows) {
      const actions = within(row).getAllByRole("link");
      expect(actions).toHaveLength(1);
      expect(actions[0]).toHaveAccessibleName(/^View workshop:/);
      expect(actions[0]).toHaveClass("min-h-11", "motion-reduce:transition-none");
      expect(actions[0].querySelector("svg")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
    }
    expect(
      screen.getByRole("link", { name: "View workshop: Checking AI forecasts before you plan with them" }),
    ).toHaveAttribute("href", "/en/workshops/ki-prognosen-einschaetzen");

    // The one primary action goes into the recommended start, Workshop 03.
    expect(
      screen.getByRole("link", { name: "Start with Workshop 03" }),
    ).toHaveAttribute("href", "/en/workshops/datenbereitschaft-fuer-ki");

    // The catalogue card indexes the rows in number order: numbered squares
    // on a phone, topic bars from sm, both jump links into the list.
    const catalogue = screen.getByRole("complementary", {
      name: "In the catalogue",
    });
    expect(catalogue.querySelector("strong")).toHaveTextContent("09");
    const jumps = within(catalogue)
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);
    const index = [
      ["01", "Forecasts", "#workshop-ki-prognosen-einschaetzen"],
      ["02", "Business reports", "#workshop-geschaeftsberichte-mit-ki-lesen"],
      ["03", "Data readiness", "#workshop-datenbereitschaft-fuer-ki"],
      ["04", esg?.topic, "#workshop-esg-berichte-mit-ki"],
      ["05", audit?.topic, "#workshop-audit-vorbereitung-mit-ki"],
      ["06", offers?.topic, "#workshop-angebote-mit-ki-vergleichen"],
      ["07", rootCause?.topic, "#workshop-ursachen-mit-ki-finden"],
      ["08", shipping?.topic, "#workshop-apps-mit-claude-ausliefern"],
      ["09", decommission?.topic, "#workshop-betrieb-kosten-stilllegung"],
    ];
    expect(jumps).toEqual([
      ...index.map(([number, topic, href]) => [`${number} ${topic}`, href]),
      ...index.map(([number, topic, href]) => [`${number}${topic}`, href]),
    ]);
    expect(screen.queryByRole("navigation")).toBeNull();

    // The hub links to workshop pages only; materials live on the detail page.
    const hrefs = Array.from(container.querySelectorAll("a")).map(
      (link) => link.getAttribute("href") ?? "",
    );
    expect(hrefs.filter((href) => /\.(?:html|zip|csv)(?:#|$)/.test(href))).toEqual(
      [],
    );
    expect(
      hrefs.every((href) => href.startsWith("#") || href.startsWith("/en/")),
    ).toBe(true);
  });

  it("shows no route rail: the five stations described one workshop, and every workshop page shows its own agenda", () => {
    render(<WorkshopsContent workshops={getWorkshops("de")} locale="de" />);

    expect(screen.queryByRole("list", { name: /So läuft Workshop/ })).toBeNull();
    expect(screen.queryByRole("group", { name: /So läuft Workshop/ })).toBeNull();
    expect(document.querySelector("#workshop-route-heading")).toBeNull();
    expect(
      screen
        .getByText(/Gezeigte KI-Antworten sind aufgezeichnet oder für die Übung konstruiert/)
        .closest("[data-callout]"),
    ).toHaveAttribute("data-callout", "boundary");
  });

  it("marks workshop 09 as new and lists it first, while the button keeps 03", () => {
    const workshops = getWorkshops("de");

    expect(orderWorkshopsForHub(workshops).map((w) => w.number)).toEqual([
      "09",
      "08",
      "07",
      "06",
      "05",
      "04",
      "03",
      "02",
      "01",
    ]);
    render(<WorkshopsContent workshops={workshops} locale="de" />);
    const rows = screen.getAllByTestId("workshop-row");
    expect(rows).toHaveLength(9);
    // Desktop carries the "Neu" chip; the phone row says it in its meta line.
    const newMarks = within(rows[0]).getAllByText("Neu");
    expect(newMarks).toHaveLength(2);
    expect(newMarks[0].closest("[data-workshop-meta]")).not.toBeNull();
    expect(newMarks[1]).toHaveAttribute("data-chip", "meta");
    expect(within(rows[1]).queryByText("Neu")).toBeNull();
    expect(within(rows[2]).queryByText("Neu")).toBeNull();
    expect(within(rows[3]).queryByText("Neu")).toBeNull();
    expect(within(rows[4]).queryByText("Neu")).toBeNull();
    expect(within(rows[5]).queryByText("Neu")).toBeNull();
    expect(within(rows[6]).queryByText("Neu")).toBeNull();
    expect(within(rows[6]).getByText(/Fünf Kästchen fangen den Fehler/).tagName).toBe("P");
    // Hyphenated words such as "ESG-Anfragen" and "Claude-Konto" are not amounts.
    expect(within(rows[5]).getByText(/Das erfundene Weingut Crvena Zemja muss Importeur, Marketing und Bank antworten/).tagName).toBe("P");
    expect(rows[5].querySelector("p:not([data-workshop-meta]) > .whitespace-nowrap")).toBeNull();
    expect(within(rows[4]).getByText(/Eine erfundene Firma bekommt Besuch vom Arbeitsinspektor/).tagName).toBe("P");
    expect(rows[4].querySelector("p:not([data-workshop-meta]) > .whitespace-nowrap")).toBeNull();
    expect(within(rows[3]).getByText(/Angebote auf einer Basis/).tagName).toBe("P");
    expect(rows[3].querySelector("p:not([data-workshop-meta]) > .whitespace-nowrap")).toBeNull();
    expect(within(rows[2]).getByText(/Weniger Bestellungen, fünf Verdächtige/).tagName).toBe("P");
    expect(rows[2].querySelector("p:not([data-workshop-meta]) > .whitespace-nowrap")).toBeNull();
    expect(within(rows[1]).getByText(/Du ordnest vier Diensten den Auslieferweg zu/).tagName).toBe("P");
    expect(rows[1].querySelector("p:not([data-workshop-meta]) > .whitespace-nowrap")).toBeNull();
    expect(within(rows[0]).getByText(/Du rechnest Kosten pro aktiver Person/).tagName).toBe("P");
    expect(rows[0].querySelector("p:not([data-workshop-meta]) > .whitespace-nowrap")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Mit Workshop 03 beginnen" }),
    ).toHaveAttribute("href", "/workshops/datenbereitschaft-fuer-ki");
    expect(screen.queryByRole("link", { name: /Workshop 0[456789] beginnen/ })).toBeNull();
    // Every HTML deck (02 to 09) opens a presenter view on P, so the team note says it once and lists no numbers.
    expect(screen.getByText(/^Jedes Deck hat eine Moderationsansicht mit Notizen\./)).toBeInTheDocument();
    expect(screen.queryByText(/Workshops 02, 03/)).toBeNull();
  });

  it("turns each row into a compact phone list item with one tap target", () => {
    render(<WorkshopsContent workshops={getWorkshops("de")} locale="de" />);
    const rows = screen.getAllByTestId("workshop-row");

    for (const row of rows) {
      // Poster thumb column plus text column below md, the poster cover
      // beside the text from md.
      expect(row).toHaveClass(
        "grid-cols-[6.5rem_minmax(0,1fr)]",
        "md:grid-cols-[14rem_minmax(0,1fr)]",
        "lg:grid-cols-[18rem_minmax(0,1fr)]",
        "py-4",
        "md:py-10",
      );
      // The details the workshop page repeats stay out of a phone row.
      expect(row.querySelector("[data-workshop-question]")).toBeNull();
      expect(row.querySelector("[data-workshop-roles]")).toHaveClass(
        "hidden",
        "md:block",
      );
      // The title is the phone hook: the summary returns from md.
      const summary = row.querySelector("h3 + p");
      expect(summary).toHaveClass("hidden", "md:block");
      expect(summary).not.toHaveClass("line-clamp-2");
      // "Du nimmst mit" is one flowing sentence over the full width.
      const facts = row.querySelector("dl")!;
      expect(facts).toHaveClass("max-md:line-clamp-2", "grid");
      expect(facts.querySelector("dt")).toHaveClass(
        "max-md:inline",
        "max-md:after:content-[':']",
      );
      expect(row.querySelector("[data-workshop-output]")).toHaveClass("max-md:inline");
      // One link; on a phone it covers the row and shows only the arrow, so
      // the text keeps the full width. Tapping gives visible feedback.
      const links = within(row).getAllByRole("link");
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveClass(
        "min-h-11",
        "min-w-11",
        "after:inset-0",
        "max-md:absolute",
        "max-md:inset-0",
        "[-webkit-tap-highlight-color:transparent]",
      );
      expect(links[0].querySelector("span")).toHaveClass("max-md:sr-only");
      expect(links[0].parentElement).not.toHaveClass("grid");
      expect(row).toHaveClass("relative", "has-[a:active]:outline-mennige");
      expect(row.querySelector("h3")).toHaveClass("pr-8");
      expect(
        row.querySelector("[data-workshop-meta] > span:last-child"),
      ).toHaveClass("whitespace-nowrap");
    }

    // The phone meta line is a short duration line; the row the cover
    // button recommends says so.
    expect(rows[0].querySelector("[data-workshop-meta]")).toHaveTextContent(
      "Neu · Live 60 Min. · Selbstlernen ca. 90 Min.",
    );
    expect(rows[1].querySelector("[data-workshop-meta]")).toHaveTextContent(
      "Live 60 Min. · Selbstlernen ca. 90 Min.",
    );
    expect(rows[2].querySelector("[data-workshop-meta]")).toHaveTextContent(
      "Live 90 Min. · Selbstlernen ca. 90 Min.",
    );
    expect(rows[3].querySelector("[data-workshop-meta]")).toHaveTextContent(
      "Live 90 Min. · Selbstlernen ca. 45 Min.",
    );
    expect(rows[4].querySelector("[data-workshop-meta]")).toHaveTextContent(
      "Live 90 Min. · Selbstlernen ca. 90 Min.",
    );
    expect(rows[6].querySelector("[data-workshop-meta]")).toHaveTextContent(
      /^Einstieg · /,
    );
    for (const row of [rows[0], rows[1], rows[2], rows[3], rows[4], rows[5], rows[7], rows[8]]) {
      expect(row.querySelector("[data-workshop-meta]")).not.toHaveTextContent(
        "Einstieg",
      );
    }
    expect(rows[1].querySelector("[data-workshop-meta]")).not.toHaveTextContent("Neu");
    expect(rows[8].querySelector("[data-workshop-meta]")).toHaveTextContent(
      /^Selbstlernen ca\. \d+ Min\.$/,
    );
    // A title without a subtitle has no hidden part; a title with one shows its head on the phone
    // and keeps the subtitle in the accessible name (W09 and W05 below).
    const w09 = getWorkshops("de").find((w) => w.number === "09")!;
    const decommissionHeading = within(rows[0]).getByRole("heading", { level: 3 });
    expect(decommissionHeading).toHaveAccessibleName(w09.title);
    expect(decommissionHeading.querySelector(".sr-only")).toHaveTextContent(": Kosten, Sicherheit und Rückweg");
    const w08 = getWorkshops("de").find((w) => w.number === "08")!;
    const shippingHeading = within(rows[1]).getByRole("heading", { level: 3 });
    expect(shippingHeading).toHaveAccessibleName(w08.title);
    expect(shippingHeading.querySelector(".sr-only")).toBeNull();
    const w07 = getWorkshops("de").find((w) => w.number === "07")!;
    const rootCauseHeading = within(rows[2]).getByRole("heading", { level: 3 });
    expect(rootCauseHeading).toHaveAccessibleName(w07.title);
    expect(rootCauseHeading.querySelector(".sr-only")).toBeNull();
    const w06 = getWorkshops("de").find((w) => w.number === "06")!;
    const offersHeading = within(rows[3]).getByRole("heading", { level: 3 });
    expect(offersHeading).toHaveAccessibleName(w06.title);
    expect(offersHeading.querySelector(".sr-only")).toBeNull();
    const w05 = getWorkshops("de").find((w) => w.number === "05")!;
    const heading = within(rows[4]).getByRole("heading", { level: 3 });
    expect(heading).toHaveAccessibleName(w05.title);
    // W05's title has a head and a subtitle: the phone shows the head, the subtitle stays in the name.
    expect(heading.querySelector(".sr-only")).toHaveTextContent(": Nachweise ordnen, Lücken finden");
    const w04 = getWorkshops("de").find((w) => w.number === "04")!;
    const esgHeading = within(rows[5]).getByRole("heading", { level: 3 });
    expect(esgHeading).toHaveAccessibleName(w04.title);
    expect(esgHeading.querySelector(".sr-only")).toBeNull();

    // One one-sentence lead at every width; no second lede from sm.
    const lead = screen.getByText(/^Du rechnest oder prüfst an den Daten/);
    expect(lead).not.toHaveClass("sm:hidden");
    expect(lead).not.toHaveClass("hidden");
    expect(screen.queryByText(/^Jeder Workshop dreht sich/)).toBeNull();
    // No route rail on any width: the list follows the cover.
    expect(document.querySelector("#workshop-route-heading")).toBeNull();
    // Each time on a phone meta line stays whole and keeps its separator,
    // with a break opportunity between the times: at 320px the pair wraps
    // instead of running into the arrow.
    const times = rows[4].querySelectorAll("[data-workshop-meta] > span.whitespace-nowrap");
    expect([...times].map((time) => time.textContent)).toEqual([
      "Live 90 Min. ·",
      "Selbstlernen ca. 90 Min.",
    ]);
    // The H1 is the old display head at the leading the highlight band is
    // built for (0.9): a 36px phone size, fluid from sm.
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveClass("leading-[0.9]", "text-[2.25rem]", "text-foreground");
    expect(h1).not.toHaveClass("poster-title");
  });

  it("keeps the team note small and names the decks with a presenter view", () => {
    const { container } = render(
      <WorkshopsContent workshops={getWorkshops("de")} locale="de" />,
    );

    // A note under the last row's hairline: no heading, no rule of its own.
    expect(screen.queryByRole("heading", { name: "Mit deinem Team" })).toBeNull();
    const note = container.querySelector("[data-workshop-teams]")!;
    expect(note.tagName).toBe("P");
    expect(note).not.toHaveClass("border-t");
    expect(note).toHaveTextContent(
      /^Mit deinem Team\. Jedes Deck hat eine Moderationsansicht mit Notizen\. Öffne das Deck und drück P\.$/,
    );
    // The key hint is for a keyboard: shown from lg only.
    expect(note.querySelector("[data-workshop-key-hint]")).toHaveClass("max-lg:hidden");
    expect(screen.getByText("Neueste zuerst")).toBeInTheDocument();
    expect(screen.getByText("Workshops · 9 Fälle")).toBeInTheDocument();
    expect(
      screen.getAllByText(/kostenlos/).map((node) => node.textContent),
    ).toEqual(["Alle Materialien kostenlos, ohne Anmeldung"]);
  });

  it("names the decks one by one only while the list is short, and says the self-study time is a rounded total", () => {
    const de = WORKSHOP_PAGE_COPY.de.catalog;
    const en = WORKSHOP_PAGE_COPY.en.catalog;
    expect(de.teamsBody(["02", "03", "04"])).toBe("Workshops 02, 03 und 04 haben eine Moderationsansicht mit Notizen.");
    expect(en.teamsBody(["02", "03", "04"])).toBe("Workshops 02, 03 and 04 have a presenter view with notes.");
    expect(de.teamsBody(["05"])).toBe("Workshop 05 hat eine Moderationsansicht mit Notizen.");
    // Four or more numbers become one sentence with no number in it, so the note does not grow with every workshop.
    expect(de.teamsBody(["02", "03", "04", "05"])).toBe("Jedes Deck hat eine Moderationsansicht mit Notizen.");
    expect(en.teamsBody(["02", "03", "04", "05", "06", "07", "08", "09"])).toBe("Every deck has a presenter view with notes.");
    // The phone line says "ca." / "about" exactly as the detail page does for the same number.
    expect(de.rowTimes(90, 75)).toBe("Live 90 Min. · Selbstlernen ca. 75 Min.");
    expect(de.rowTimes(undefined, 55)).toBe("Selbstlernen ca. 55 Min.");
    expect(en.rowTimes(90, 75)).toBe("Live 90 min · self-paced about 75 min");
    expect(en.rowTimes(undefined, 55)).toBe("Self-paced about 55 min");
    expect(de.rowTimes(90, 120)).toBe("Live 90 Min. · Selbstlernen ca. 120 Min.");
    expect(de.minutesSelfStudy(75)).toBe("Selbstlernen ca. 75 Min.");
    expect(en.minutesSelfStudy(75)).toBe("Self-paced about 75 min");
  });

  it("sets the header on paper with the highlighted title, pastel geometry and the tilted catalogue card", () => {
    const workshops = getWorkshops("de");
    const { container } = render(<WorkshopsContent workshops={workshops} locale="de" />);

    const hero = container.querySelector("[data-workshop-hero]") as HTMLElement;
    expect(hero).toHaveClass("bg-paper", "overflow-hidden", "isolate");
    expect(hero).toHaveAttribute("aria-labelledby", "workshops-hub-heading");
    // No poster band, no key numeral and no dark surface on the hub: the
    // header and the rows never take an ink-black or graphit fill (the
    // route's 16px station squares are markers, not surfaces).
    expect(container.querySelector("[data-cover-band]")).toBeNull();
    expect(container.querySelector("[data-poster-numeral]")).toBeNull();
    expect(container.querySelector(".dark-section")).toBeNull();
    const surfaces = [hero, ...container.querySelectorAll("[data-testid='workshop-row']")];
    for (const node of surfaces.flatMap((surface) => [surface, ...surface.querySelectorAll("*")])) {
      const classes = node.getAttribute("class")?.split(/\s+/) ?? [];
      for (const name of classes) {
        expect(name, "a dark fill on the hub").not.toMatch(
          /^(?:hover:)?bg-(?:foreground|graphit|black|dark-bg|neutral-9\d\d)$/,
        );
      }
    }

    // The geometry: a tilted sky band and a tilted pink band, decorative
    // and behind the text.
    const geometry = [...hero.querySelectorAll("[data-workshop-geometry]")];
    expect(geometry.map((shape) => shape.getAttribute("data-workshop-geometry"))).toEqual([
      "sky",
      "pink",
    ]);
    expect(geometry[0]).toHaveClass("bg-brand-sky/60", "rotate-3", "-z-10");
    expect(geometry[1]).toHaveClass("bg-brand-pink/55", "-rotate-6", "-z-10");
    for (const shape of geometry) {
      expect(shape).toHaveAttribute("aria-hidden", "true");
      expect(shape).toHaveClass("pointer-events-none", "absolute");
    }

    // The kicker and the H1 with its tail on the sky band; the lead is
    // positioned so a descender paints above the next line's band.
    expect(within(hero).getByText("Workshops · 9 Fälle")).toHaveClass(
      "font-mono",
      "uppercase",
      "text-brand-orange",
    );
    const h1 = within(hero).getByRole("heading", { level: 1 });
    const mark = h1.querySelector("span.box-decoration-clone") as HTMLElement;
    expect(mark).toHaveTextContent("mit Fall und Vorlage.");
    expect(mark.style.backgroundImage).toContain("var(--color-brand-sky)");
    expect(h1.firstElementChild).toHaveClass("relative");
    expect(h1.firstElementChild).toHaveTextContent("Workshops");

    // The one primary action: Mennige with a paper label.
    const start = within(hero).getByRole("link", { name: "Mit Workshop 03 beginnen" });
    expect(start).toHaveClass("bg-mennige", "text-paper", "min-h-11");
    expect(within(hero).getByText("Alle Materialien kostenlos, ohne Anmeldung")).toBeInTheDocument();

    // The catalogue card: tilted, on an acid offset sheet, with the count.
    const card = within(hero).getByRole("complementary", { name: "Im Katalog" });
    expect(card).toHaveClass("-rotate-1");
    expect(card.querySelector("span[aria-hidden='true']")).toHaveClass(
      "bg-brand-acid/75",
      "translate-x-3",
      "translate-y-3",
    );
    expect(card.querySelector("strong")).toHaveTextContent(/^09$/);
    // Phones: four numbered 44px squares, one per workshop; from sm the
    // topic bars, widest first.
    const chips = card.querySelector("[data-workshop-catalogue-chips]") as HTMLElement;
    expect(chips).toHaveClass("sm:hidden");
    const squares = within(chips).getAllByRole("link");
    expect(squares.map((square) => square.textContent)).toEqual([
      "01 Prognosen",
      "02 Geschäftsberichte",
      "03 Datenbereitschaft",
      "04 ESG",
      "05 Audit-Vorbereitung",
      "06 Angebotsvergleich",
      "07 Ursachenanalyse",
      "08 Auslieferung",
      "09 Stilllegung",
    ]);
    for (const square of squares) {
      expect(square).toHaveClass("size-11", "focus-visible:outline-brand-orange");
    }
    const bars = [...card.querySelectorAll("ol:not([data-workshop-catalogue-chips]) a")];
    expect(bars.map((bar) => bar.getAttribute("href"))).toEqual([
      "#workshop-ki-prognosen-einschaetzen",
      "#workshop-geschaeftsberichte-mit-ki-lesen",
      "#workshop-datenbereitschaft-fuer-ki",
      "#workshop-esg-berichte-mit-ki",
      "#workshop-audit-vorbereitung-mit-ki",
      "#workshop-angebote-mit-ki-vergleichen",
      "#workshop-ursachen-mit-ki-finden",
      "#workshop-apps-mit-claude-ausliefern",
      "#workshop-betrieb-kosten-stilllegung",
    ]);
    expect(bars[0]).toHaveClass("w-full", "bg-brand-pink/70", "min-h-11");
    expect(bars[3]).toHaveClass("w-[71%]", "bg-brand-acid/80");
    expect(bars[4]).toHaveClass("w-[62%]");
    expect(bars[5]).toHaveClass("w-[52%]", "bg-brand-sky/70");
    expect(bars[6]).toHaveClass("w-[43%]", "bg-brand-peach/75");
    expect(bars[7]).toHaveClass("w-[34%]", "bg-brand-acid/80");
    expect(bars[8]).toHaveClass("w-[25%]", "bg-brand-pink/70");
    expect(bars[0].closest("ol")).toHaveClass("hidden", "sm:block");
  });

  it("gives every row its own poster in its own palette on flat paper rows", () => {
    const { container } = render(
      <WorkshopsContent workshops={getWorkshops("de")} locale="de" />,
    );

    // The deck covers stay social cards; the hub draws SVG posters only.
    expect(SOURCE).not.toContain("card-preview.webp");
    expect(SOURCE).not.toContain("transition-all");
    expect(SOURCE).not.toMatch(/text-\[(?:9|10|11)(?:\.\d+)?px\]/);
    expect(SOURCE).not.toMatch(/rounded-(?:lg|xl|2xl|3xl|full)/);
    // The pastel geometry, the highlight and the tilted card belong to the
    // paper header; the rows stay flat poster rows on the page ground.
    expect(ROW_SOURCE).not.toMatch(/bg-brand-(?:acid|sky|pink|peach|cobalt|teal)/);
    expect(ROW_SOURCE).not.toContain("HighlightedText");
    expect(ROW_SOURCE).not.toMatch(/\btranslate-[xy]-\d/);
    expect(ROW_SOURCE).not.toMatch(/\brotate-\d/);
    expect(ROW_SOURCE).not.toMatch(/shadow-(?:card|tile|\[)/);
    expect(ROW_SOURCE).not.toMatch(/\buppercase\b/);
    expect(ROW_SOURCE).not.toMatch(/border-l-\[\d+px\]/);
    expect(SOURCE).not.toContain("font-black");
    expect(ROW_SOURCE).not.toMatch(/tracking-\[-0\.0[2-9]/);
    // No row tint, no palette fill on a row (the retired ROW_TONES pattern).
    expect(SOURCE).not.toMatch(/bg-(?:ultramarin|kreide|sand|rost|butter|creme|kobalt|aubergine)/);
    expect(SOURCE).not.toContain("MiniCover");
    expect(SOURCE).not.toContain("GlobeLines");

    const rows = container.querySelectorAll("[data-testid='workshop-row']");
    for (const row of rows) {
      expect(row).toHaveClass("border-b", "border-hairline");
      expect(row.className).not.toMatch(/\bbg-(?!card-hover)/);
    }
    expect(container.querySelectorAll("img")).toHaveLength(0);

    // From md: nine posters, one per row, in nine distinct palettes, each
    // with its own numeral; all decorative.
    const covers = container.querySelectorAll("[data-workshop-mini-cover]");
    expect(covers).toHaveLength(9);
    const numbers = ["09", "08", "07", "06", "05", "04", "03", "02", "01"];
    const slugs = [...rows].map((row) => row.id.replace(/^workshop-/, ""));
    const palettes = [...covers].map((cover, position) => {
      expect(cover).toHaveAttribute("aria-hidden", "true");
      expect(cover).toHaveClass("hidden", "md:block");
      const poster = cover.querySelector("svg[data-poster]")!;
      expect(poster).toHaveAttribute("aria-hidden", "true");
      expect(poster).toHaveAttribute("focusable", "false");
      expect(poster.querySelector("[data-poster-numeral-text]")?.textContent).toBe(numbers[position]);
      const slug = slugs[position] as keyof typeof WORKSHOP_PLAKAT;
      expect(poster).toHaveClass(`plakat-${WORKSHOP_PLAKAT[slug].plakat}`);
      return poster.getAttribute("data-poster");
    });
    expect(new Set(palettes).size).toBe(9);
    expect(palettes).toEqual(["ash", "beacon", "tide", "kraft", "sage", "autumn", "bloom", "idea", "lemons"]);

    // Phones: an 80x100 poster thumb in the same palette replaces the cover.
    const tiles = container.querySelectorAll("[data-workshop-tile]");
    expect(tiles).toHaveLength(9);
    for (const [position, tile] of [...tiles].entries()) {
      expect(tile).toHaveAttribute("aria-hidden", "true");
      expect(tile).toHaveClass("md:hidden");
      expect(tile.querySelector("[data-poster-thumb]")).toHaveClass("w-20", "aspect-[4/5]");
      expect(tile.querySelector("svg")).toHaveAttribute("data-poster", palettes[position]);
      expect(tile.textContent).toBe(numbers[position]);
      expect(tile.querySelector("a, button, [tabindex]")).toBeNull();
    }
    // Keyboard focus rings the whole clickable row.
    for (const row of rows) {
      expect(row).toHaveClass("has-[a:focus-visible]:outline-[3px]");
    }
  });
});
