import { describe, expect, it } from "vitest";
import { SPEICHENHOF } from "../data/speichenhof";
import type { CrmData } from "../data/types";
import { QUERIES } from "../queries";
import { ASK_COPY } from "./ask-copy";
import { axisStep } from "./columns";
import { adsFacts, weekFacts } from "./facts";
import { REPORT_COPY } from "./report-copy";
import { between, monthName, signedEuro } from "./words";

const data = SPEICHENHOF;
/** Intl puts a space that does not break between amount and sign. */
const plain = (text: string) => text.replace(/\u00a0|\u202f/g, " ").replace(/\*\*/g, "");

describe("ads page", () => {
  const facts = adsFacts(data, "de");
  const { ads } = REPORT_COPY.de;

  it("adds up the two platforms", () => {
    expect([facts.claimed, facts.booked, facts.known, facts.cost]).toEqual([55, 25, 25, 4198]);
    const season = facts.platforms.flatMap((row) => row.campaigns).find((row) => row.campaign_id === "m-season");
    expect(season).toMatchObject({ claimed_orders: 12, booked_orders: 2, buyers: 1 });
    expect(season?.booked).toHaveLength(2);
  });

  it("answers the question with computed amounts", () => {
    expect(plain(ads.answer(facts))).toBe(
      "Am ehesten bei Meta: Auf jede gebuchte Bestellung kamen dort 487 € Werbekosten, bei Google Ads waren es 107 €.",
    );
    expect(plain(REPORT_COPY.en.ads.answer(adsFacts(data, "en")))).toContain("On Google Ads it was €107.");
  });

  it("survives a platform without a single booked order", () => {
    const meta = new Set(data.campaigns.filter((row) => row.platform === "meta").map((row) => row.id));
    const none: CrmData = {
      ...data,
      orders: data.orders.map((order) => (meta.has(order.campaignId ?? "") ? { ...order, campaignId: null } : order)),
    };
    expect(plain(ads.answer(adsFacts(none, "de")))).toBe(
      "Bei Meta, denn dort stehen 1.948 € keiner einzigen Bestellung gegenüber.",
    );
  });
});

describe("Monday page", () => {
  const facts = weekFacts(data, "de");
  const { week } = REPORT_COPY.de;

  it("compares last week with the eight weeks before", () => {
    expect([facts.monday, facts.sunday, facts.last.net, facts.average]).toEqual([
      "2027-05-31",
      "2027-06-06",
      14015,
      13577.5,
    ]);
    expect(week.title(facts)).toBe("Die Woche vom 31. Mai bis 6. Juni");
    expect(plain(week.revenue(facts))).toBe(
      "Es kamen 18 Bestellungen über 14.015 € herein, 3 Prozent mehr als im Schnitt der acht Wochen davor (13.578 €). Das ist eine normale Woche, davor lag der Umsatz zwischen 8.970 € und 17.335 €.",
    );
  });

  it("names rise, fall, quiet customers, offers and ads", () => {
    expect(plain(week.groups(facts))).toContain(
      "Sättel mit 4.190 € statt 2.394 €, bei fünf Bestellungen statt zwei bis drei",
    );
    expect(plain(week.groups(facts))).toContain("Licht mit 1.075 € statt 2.810 €");
    expect(plain(week.customers(facts))).toMatch(
      /^Neu still geworden ist kein Kunde, aber vier lassen .* Zweirad Quandel mit 40\.980 €/,
    );
    expect(plain(week.offers(facts))).toMatch(
      /^Gewonnen haben wir zwei Angebote über zusammen 3\.010 €, verloren keines\. Bei fünf weiteren über 9\.190 €/,
    );
    expect(plain(week.ads(facts))).toContain(
      "1.063 €. Google Ads und Meta melden dafür 15 Bestellungen, in den Büchern stehen 8.",
    );
  });

  it("knows a customer who has just gone quiet", () => {
    const fresh = facts.quiet.map((row, i) => (i === 0 ? { ...row, is_new: 1 } : row));
    expect(plain(week.customers({ ...facts, quiet: fresh }))).toMatch(
      /^Neu still geworden: Zweirad Quandel \(40\.980 € in zwölf Monaten\), aber drei lassen/,
    );
  });
});

describe("answers", () => {
  const { say } = ASK_COPY.de;

  it("are computed", () => {
    expect(plain(say.topCustomers(QUERIES["ask-top-customers"].run(data)).lead)).toBe(
      "Die zehn größten bringen 62 Prozent des Umsatzes, vorn liegt E-Rad Zentrum Marlen mit 59.030 €.",
    );
    expect(plain(say.topShare(QUERIES["ask-top-share"].run(data), 34).lead)).toBe(
      "27 Prozent, das sind 147.925 € von 544.260 € in zwölf Monaten.",
    );
    expect(plain(say.months(QUERIES["ask-months"].run(data), "2026-06-08").more)).toContain(
      "Der Juni 2026 ist nicht vollständig",
    );
    expect(plain(say.quiet(QUERIES["ask-quiet"].run(data)).lead)).toContain("jetzt seit 41 Tagen keine");
    expect(plain(say.tyres(QUERIES["ask-tyres"].run(data)).lead)).toBe("Im Dezember, fast gleichauf mit dem August.");
    expect(plain(say.groups(QUERIES["ask-groups"].run(data)).lead)).toContain("Licht wächst am stärksten");
    expect(plain(say.openOffers(QUERIES["ask-open-offers"].run(data)).lead)).toBe(
      "25.660 € in zwölf Angeboten, davon 9.190 € ohne Kontakt seit mindestens zehn Tagen.",
    );
  });

  it("do not average three won offers", () => {
    const rows = QUERIES["ask-offer-days"].run(data);
    expect(rows.map((row) => row.days)).toEqual([12, 14, 23]);
    expect(say.offerDays(rows).lead).toBe(
      "Das lässt sich noch nicht sagen, denn drei gewonnene Angebote sind dafür zu wenig.",
    );
  });
});

describe("words", () => {
  it("reads dates, spans and signs", () => {
    expect(monthName("2026-06-08", "de")).toBe("Juni");
    expect(monthName("05", "en")).toBe("May");
    expect(between(2.375, "de")).toBe("zwei bis drei");
    expect(between(3, "en")).toBe("three");
    expect(plain(signedEuro(-1735, "de"))).toBe("−1.735 €");
  });

  it("finds a round step for the axis", () => {
    expect([axisStep(17335), axisStep(64160), axisStep(12005)]).toEqual([5000, 20000, 5000]);
  });
});
