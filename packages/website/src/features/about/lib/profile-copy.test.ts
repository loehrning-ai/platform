import { describe, expect, it } from "vitest";
import { PROFILE_COPY } from "./profile-copy";

describe("profile locale copy", () => {
  it("preserves factual career and credential structure across locales", () => {
    expect(PROFILE_COPY.de.timeline.milestones).toHaveLength(5);
    expect(PROFILE_COPY.en.timeline.milestones).toHaveLength(5);
    expect(
      PROFILE_COPY.de.timeline.milestones.map(({ company }) => company),
    ).toEqual(
      PROFILE_COPY.en.timeline.milestones.map(({ company }) => company),
    );
    expect(
      PROFILE_COPY.de.timeline.milestones.map(({ period }) =>
        period.replace("Seit ", "Since ").replace(" bis ", " to "),
      ),
    ).toEqual(PROFILE_COPY.en.timeline.milestones.map(({ period }) => period));
    for (const locale of ["de", "en"] as const) {
      expect(PROFILE_COPY[locale].studies.items.map(({ id }) => id)).toEqual([
        "degree",
        "oxford",
        "pisa",
      ]);
      expect(PROFILE_COPY[locale].offers.items.map(({ id }) => id)).toEqual([
        "test",
        "workshop",
        "app",
      ]);
    }
  });

  it("cites the same papers and links the same proof in both languages", () => {
    const papers = (locale: "de" | "en") =>
      PROFILE_COPY[locale].publications.items.map(({ year, title, href }) => ({
        year,
        title,
        href,
      }));
    expect(papers("de")).toHaveLength(2);
    expect(papers("de")).toEqual(papers("en"));
    const proof = (locale: "de" | "en") =>
      PROFILE_COPY[locale].offers.items.map(({ links }) =>
        links.map(({ href }) => href),
      );
    expect(proof("de")).toEqual(proof("en"));
  });

  it("keeps explicit no-endorsement framing in both languages", () => {
    expect(PROFILE_COPY.de.timeline.notice).toMatch(
      /nur als berufliche Stationen/,
    );
    expect(PROFILE_COPY.de.timeline.notice).toMatch(/nicht/);
    expect(PROFILE_COPY.en.timeline.notice).toMatch(/only as past roles/);
    expect(PROFILE_COPY.en.timeline.notice).toMatch(
      /do not endorse or support/,
    );
    // The rows never imply a partnership or endorsement; only the notice
    // speaks to it.
    expect(JSON.stringify(PROFILE_COPY.de.timeline.milestones)).not.toMatch(
      /Partnerschaft|bestätig/u,
    );
    expect(JSON.stringify(PROFILE_COPY.en.timeline.milestones)).not.toMatch(
      /partner|endorse/iu,
    );
  });

  it("uses direct editorial language without promotional stock phrases", () => {
    const allCopy = JSON.stringify(PROFILE_COPY);
    for (const phrase of [
      /KI-Transformation/i,
      /KI-beschleunigt/i,
      /Jetzt loslegen/i,
      /game.?chang/i,
      /revolution/i,
      /unlock/i,
      /supercharge/i,
    ]) {
      expect(allCopy).not.toMatch(phrase);
    }
  });

  it("never claims that everything on the site is open without an account", () => {
    // Four foundation readers need a free learning account.
    for (const locale of ["de", "en"] as const) {
      const { hero, offers, timeline, contact } = PROFILE_COPY[locale];
      expect(JSON.stringify([hero, offers, timeline, contact])).not.toMatch(
        /frei zugänglich|ohne Konto|ohne Anmeldung|freely accessible|freely available|without an account/iu,
      );
    }
  });
});
