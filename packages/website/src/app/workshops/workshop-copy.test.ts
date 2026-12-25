import { describe, expect, it } from "vitest";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import { WORKSHOP_TEXT, workshopText } from "@/features/workshops/components/workshop-copy";

/** Who a workshop is for, as the registry puts it, so a label cannot name somebody else. */
const AUDIENCE: Readonly<Record<string, RegExp>> = {
  "Planung und Disposition": /Disponentinnen und Planer/,
  "Controlling und Finanzen": /Controllerinnen und Controller.*Finance-Teams/,
  "Datenanalyse und Controlling": /Analystinnen und Controller/,
  "Geschäftsführung und Vertrieb": /Geschäftsführung.*Vertrieb/,
  "Büro und Buchhaltung": /Büroleitungen, Buchhaltung/,
  "Teams ohne Einkaufsabteilung": /ohne eigene Einkaufsabteilung/,
  "Studierende und Berufstätige": /Studierende und Berufstätige/,
  "Planning and scheduling": /Planners who set quantities/,
  "Finance teams": /Controllers.*Finance teams/,
  "Data analysis and finance": /Analysts and controllers/,
  "Management and sales": /Owners.*Sales/,
  "Office and accounting": /Office managers, accountants/,
  "Teams without a purchasing department": /without their own purchasing department/,
  "Students and professionals": /Students and professionals/,
};

/** The registry's text without line breaks, and its numbers without separators for thousands. */
const numbers = (text: string) =>
  (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((number) => number.replace(/[.,](?=\d{3}\b)/g, ""));

describe("WORKSHOP_TEXT", () => {
  for (const locale of ["de", "en"] as const) {
    it(`holds exactly the published workshops (${locale})`, () => {
      expect(Object.keys(WORKSHOP_TEXT[locale]).sort()).toEqual(
        getWorkshops(locale).map((workshop) => workshop.slug).sort(),
      );
    });

    it.each(getWorkshops(locale).map((workshop) => [workshop.slug, workshop] as const))(
      `${locale}/%s agrees with the registry`,
      (_, workshop) => {
        const text = workshopText(workshop, locale);
        expect(workshop.audience.join(" ")).toMatch(AUDIENCE[text.who]!);
        // One sentence for each step of the workshop.
        expect(text.steps).toHaveLength(workshop.steps.length);
        // Every number a page states stands in the registry too.
        const known = new Set(numbers(JSON.stringify(workshop)));
        for (const number of numbers(JSON.stringify(text))) {
          expect(known, `${number} in ${JSON.stringify(text)}`).toContain(number);
        }
      },
    );
  }

  it("keeps to the site's voice: no dashes as pauses, no exclamation marks, no sie/Sie", () => {
    const all = JSON.stringify(WORKSHOP_TEXT);
    expect(all).not.toMatch(/[–—!]/);
    expect(JSON.stringify(WORKSHOP_TEXT.de)).not.toMatch(/\b(?:Ihr|Ihnen|Ihre[nmrs]?)\b/);
  });
});
