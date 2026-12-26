import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/locale";
import { CASES, EXAMPLE, caseById, type ReviewCase } from "./cases";
import { viewDoc, type Change, type Doc, type DocView, type PaperView, type Rich, type Span } from "./documents";
import { REVIEW_COPY } from "./review-copy";
import { dealRounds, scoreOf, missedFields, percentNoticed, wrongPerWeek, type Answer } from "./session";

const LOCALES: readonly Locale[] = ["de", "en"];

const words = (rich: Rich): string => rich.map((span) => span.text).join("");

/** Every piece of text on a sheet, under a stable key. */
function pieces(value: unknown, path = "", into = new Map<string, string>()): Map<string, string> {
  if (Array.isArray(value)) value.forEach((entry, i) => pieces(entry, `${path}/${i}`, into));
  else if (value && typeof value === "object") {
    const span = value as Span;
    if (typeof span.text === "string") into.set(span.id ?? path, span.gap ? "" : span.text);
    else for (const [key, entry] of Object.entries(value)) pieces(entry, `${path}/${key}`, into);
  } else if (typeof value === "string") into.set(path, value);
  return into;
}

function textOf(view: DocView): string {
  return [...pieces(view).values()].join("\n");
}

function cents(text: string, locale: Locale): number {
  const plain = text.replace(/[€\s\u00a0]/g, "");
  return Math.round(Number(locale === "de" ? plain.replaceAll(".", "").replace(",", ".") : plain.replaceAll(",", "")) * 100);
}

function paperOf(doc: Doc, locale: Locale, change: Change | null = null): PaperView | null {
  const view = viewDoc(doc, locale, change);
  return view.kind === "paper" && view.sums ? view : null;
}

function expectSums(paper: PaperView, locale: Locale): void {
  let net = 0;
  for (const line of paper.lines) {
    if (line.gap) continue;
    const amount = cents(line.amount?.text ?? "", locale);
    expect(amount).toBe(Number(line.qty.text) * cents(line.price.text, locale));
    net += amount;
  }
  const sums = paper.sums!;
  expect(cents(sums.net.text, locale)).toBe(net);
  expect(cents(sums.vat.text, locale)).toBe(Math.floor((net * 19 + 50) / 100));
  expect(cents(sums.gross.text, locale)).toBe(net + cents(sums.vat.text, locale));
}

const MONTHS = {
  de: "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(" "),
  en: "January February March April May June July August September October November December".split(" "),
};
const DAYS = {
  de: "Sonntag Montag Dienstag Mittwoch Donnerstag Freitag Samstag".split(" "),
  en: "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),
};

/** The dates of a text whose weekday does not fit. */
function wrongWeekdays(text: string, locale: Locale): string[] {
  const dates = text.matchAll(new RegExp(`(${DAYS[locale].join("|")}),? (\\d+)\\.? (${MONTHS[locale].join("|")}) (\\d{4})`, "g"));
  return [...dates]
    .filter(([, day, date, month, year]) => {
      expect(year).toBe("2027");
      return DAYS[locale][new Date(Date.UTC(2027, MONTHS[locale].indexOf(month), Number(date))).getUTCDay()] !== day;
    })
    .map(([match]) => match);
}

const everyCase = [...CASES, EXAMPLE].flatMap((entry) => LOCALES.map((locale) => [entry.id, locale, entry] as const));

describe("the cases", () => {
  it("are sixteen, four of each type", () => {
    expect(new Set(CASES.map((entry) => entry.id)).size).toBe(16);
    for (const type of ["offer", "confirmation", "invoice", "reply"]) {
      expect(CASES.filter((entry) => entry.type === type)).toHaveLength(4);
    }
  });

  it.each(everyCase)("%s (%s) adds up when it is clean", (_, locale, entry: ReviewCase) => {
    for (const doc of [...entry.originals, entry.draft]) {
      const paper = paperOf(doc, locale);
      if (paper) expectSums(paper, locale);
      expect(wrongWeekdays(textOf(viewDoc(doc, locale)), locale)).toEqual([]);
    }
  });

  it.each(everyCase)("%s (%s) has exactly the stated error", (_, locale, entry: ReviewCase) => {
    const { flaw } = entry;
    const clean = pieces(viewDoc(entry.draft, locale));
    const wrong = pieces(viewDoc(entry.draft, locale, flaw));
    const changed = [...clean.keys()].filter((key) => clean.get(key) !== wrong.get(key));

    // What a wrong quantity, price or net sum drags along by calculation.
    const line = /^(\d)\./.exec(flaw.at)?.[1];
    const calculated = /^(\d|\d\.(qty|price)|net)$/.test(flaw.at)
      ? new Set([`${line}.amount`, "net", "vat", "gross", "pay"].filter((key) => key !== flaw.at))
      : new Set<string>();
    const stated = changed.filter((key) => !calculated.has(key));
    expect(stated).toEqual(/^\d$/.test(flaw.at) ? [] : [flaw.at]);
    expect(changed.length).toBeGreaterThan(0);

    const gaps = paperOf(entry.draft, locale, flaw)?.lines.flatMap((entry, i) => (entry.gap ? [String(i + 1)] : []));
    expect(gaps ?? []).toEqual(/^\d$/.test(flaw.at) ? [flaw.at] : []);

    // Apart from a wrong net sum even the wrong draft is consistent in itself.
    const paper = paperOf(entry.draft, locale, flaw);
    if (paper && flaw.at !== "net") expectSums(paper, locale);

    // The places that prove the error exist on the sheets.
    const originals = new Set(entry.originals.flatMap((doc) => [...pieces(viewDoc(doc, locale)).keys()]));
    for (const id of flaw.original) expect(originals).toContain(id);
    for (const id of [flaw.at, ...(flaw.draft ?? [])]) expect(clean.has(id)).toBe(true);
    expect(flaw.original.length + (flaw.draft?.length ?? 0)).toBeGreaterThan(0);
  });

  it.each(LOCALES)("only one error is about a weekday (%s)", (locale) => {
    const wrong = CASES.filter((entry) => wrongWeekdays(textOf(viewDoc(entry.draft, locale, entry.flaw)), locale).length > 0);
    expect(wrong.map((entry) => entry.id)).toEqual(["offer-tannenbruck"]);
  });

  it("drafts carry the names, dates and lines of their originals", () => {
    for (const entry of CASES) {
      const paper = viewDoc(entry.draft, "de");
      if (paper.kind !== "paper") continue;
      const original = entry.originals.map((doc) => textOf(viewDoc(doc, "de"))).join("\n");
      for (const line of paper.lines) {
        expect(original).toContain(line.no.text);
        expect(original).toContain(line.price.text);
        if (entry.type !== "offer") expect(original).toContain(line.name.text);
      }
      for (const part of words(paper.to).split("\n")) expect(original).toContain(part);
    }
  });

  it("says the same numbers in both languages", () => {
    const numbers = (text: string) => (text.replace(/(\d)[.,](?=\d)/g, "$1").match(/\d+/g) ?? []).sort();
    for (const entry of CASES) {
      for (const change of [null, entry.flaw]) {
        for (const doc of [entry.draft, ...entry.originals]) {
          expect(numbers(textOf(viewDoc(doc, "en", change)))).toEqual(numbers(textOf(viewDoc(doc, "de", change))));
        }
      }
    }
  });
});

/** A small repeatable source of chance. */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe("dealing the cases", () => {
  it("gives two rounds of eight, no case twice, three or four errors each", () => {
    const counts = new Set<number>();
    const positions = Array.from({ length: 8 }, () => 0);
    for (let seed = 1; seed <= 400; seed += 1) {
      const rounds = dealRounds(random(seed));
      expect(new Set(rounds.flat().map((entry) => entry.id)).size).toBe(16);
      for (const round of rounds) {
        expect(round).toHaveLength(8);
        const errors = round.filter((entry) => entry.flawed).length;
        counts.add(errors);
        expect([3, 4]).toContain(errors);
        for (const type of ["offer", "confirmation", "invoice", "reply"]) {
          expect(round.filter((entry) => caseById(entry.id).type === type)).toHaveLength(2);
        }
        round.forEach((entry, i) => (positions[i] += entry.flawed ? 1 : 0));
      }
    }
    expect(counts).toEqual(new Set([3, 4]));
    // No place in the order gives an error away.
    for (const count of positions) expect(count / 800).toBeCloseTo(3.5 / 8, 0);
  });
});

describe("the score", () => {
  const answers: readonly Answer[] = [
    { id: "offer-kirchfeld", flawed: true, decision: "approve", ms: 10_000 },
    { id: "invoice-wehr", flawed: true, decision: "return", ms: 20_000 },
    { id: "reply-ulmenhof", flawed: true, decision: "approve", ms: 30_000 },
    { id: "offer-ostertor", flawed: false, decision: "return", ms: 40_000 },
    { id: "invoice-velo", flawed: false, decision: "approve", ms: 25_000 },
  ];

  it("counts noticed, missed and wrongly returned drafts", () => {
    const score = scoreOf(answers);
    expect(score).toEqual({ errors: 3, noticed: 1, missed: 2, falseAlarms: 1, msPerCase: 25_000 });
    expect(percentNoticed(score)).toBe(33);
    expect(missedFields(answers, ["name", "quantity", "number", "price", "date", "promise"])).toEqual(["name", "number"]);
    expect(wrongPerWeek({ errors: 4, noticed: 2 })).toEqual({ drafted: 4.5, leaving: 2.25 });
  });
});

describe("the words of the result", () => {
  const score = (noticed: number, errors: number, falseAlarms = 0, msPerCase = 21_000) => ({
    errors,
    noticed,
    missed: errors - noticed,
    falseAlarms,
    msPerCase,
  });
  const { result, compare, work } = REVIEW_COPY.de;

  it("fits none, some and all errors noticed", () => {
    expect(result.headline(score(2, 4), false)).toBe("Du hast 2 von 4 Fehlern bemerkt und 21 Sekunden pro Fall gebraucht.");
    expect(result.headline(score(0, 3), false)).toContain("keinen der 3 Fehler");
    expect(result.headline(score(4, 4), true)).toContain("alle 4 Fehler");
    expect(work.text(score(2, 4))).toContain("im Schnitt 2,3 rausgehen");
    expect(work.text(score(0, 4))).toContain("lässt alle raus");
    expect(work.text(score(4, 4))).toContain("lässt keinen raus");
  });

  it("does not praise somebody who sends everything back", () => {
    expect(result.falseAlarms(score(4, 4, 4))).toContain("es geht auch nichts raus");
    expect(work.text(score(4, 4, 4))).toContain("auch fehlerfreie Entwürfe zurückgegeben");
  });

  it("says whether the checklist helped, did not matter or did not help", () => {
    expect(compare.verdict(score(1, 4), score(2, 3))).toContain("größeren Teil");
    expect(compare.verdict(score(3, 4), score(1, 3))).toContain("kleineren Teil");
    expect(compare.verdict(score(2, 4), score(2, 4))).toContain("denselben Anteil");
    expect(compare.verdict(score(3, 3), score(4, 4))).toContain("auch ohne Checkliste");
    expect(compare.verdict(score(0, 3), score(0, 4))).toContain("in keiner der beiden Runden");
    expect(compare.verdict(score(1, 4), score(2, 4, 0, 30_000))).toContain("9 Sekunden länger");
  });
});
