import { describe, expect, it } from "vitest";
import { DUPLICATES, SHEET_CUSTOMERS, SHEET_ROWS } from "../data/sheet";
import { SPEICHENHOF } from "../data/speichenhof";
import { TODAY } from "../data/types";
import { QUERIES } from "../queries";
import type { WishId } from "../model";
import { callsToday, draft, reasons } from "./calls";
import { pagesFor } from "./crm-app";
import { matches } from "./customers-view";
import { wrongFacts } from "./duplicates";
import { columns, entryOfRow, nextQuestion, openDoubles, withDecisions, withMove, wrongMerges, type Answers } from "./state";

const ALL_MERGED: Answers = { 0: "merged", 1: "merged", 2: "merged", 3: "merged", 4: "merged" };
const TRAP = DUPLICATES.findIndex((pair) => !pair.same);
const board = (moves: Parameters<typeof columns>[1] = []) =>
  columns(QUERIES.offers.run(withDecisions(SPEICHENHOF, {}, moves)), moves);

describe("the Excel list", () => {
  it("has every customer once and four of them twice", () => {
    expect(SHEET_ROWS.de).toHaveLength(38);
    expect(SHEET_ROWS.en).toHaveLength(38);
    expect(new Set(SHEET_CUSTOMERS)).toEqual(new Set(SPEICHENHOF.customers.map(({ id }) => id)));
    expect(new Set(SHEET_CUSTOMERS.map((_, i) => entryOfRow(i))).size).toBe(38);
  });

  it("asks about five pairs, and only the one with two customers is not the same", () => {
    expect(DUPLICATES).toHaveLength(5);
    for (const { customerId, rows, same } of DUPLICATES) {
      expect(SHEET_CUSTOMERS[rows[0]]).toBe(customerId);
      expect(SHEET_CUSTOMERS[rows[1]] === customerId).toBe(same);
      const [a, b] = rows.map((row) => SHEET_ROWS.de[row]?.email.split("@")[1]);
      expect(a === b).toBe(same);
    }
    expect(DUPLICATES.filter(({ same }) => !same)).toHaveLength(1);
  });
});

describe("merging", () => {
  it("keeps second rows as entries without orders until they are merged", () => {
    expect(openDoubles({}, "de")).toHaveLength(4);
    expect(openDoubles({ 0: "merged", 1: "apart" }, "de")).toHaveLength(3);
    expect(openDoubles(ALL_MERGED, "de")).toHaveLength(0);
    expect(nextQuestion({ 0: "merged" })).toBe(1);
    expect(nextQuestion(ALL_MERGED)).toBeNull();
  });

  it("loses nothing when the right pairs are merged", () => {
    const right: Answers = { ...ALL_MERGED, [TRAP]: "apart" };
    expect(wrongMerges(right)).toEqual([]);
    expect(withDecisions(SPEICHENHOF, right, []).customers).toHaveLength(34);
  });

  it("hides a quiet customer when the wrong pair is merged", () => {
    const merged = withDecisions(SPEICHENHOF, ALL_MERGED, []);
    expect(merged.customers).toHaveLength(33);
    expect(merged.orders).toHaveLength(SPEICHENHOF.orders.length);
    expect(callsToday(SPEICHENHOF, "de").some(({ name }) => name === "Zweirad Quandel")).toBe(true);
    const calls = callsToday(merged, "de");
    expect(calls.some(({ name }) => name === "Zweirad Quandel")).toBe(false);
    // The offer for one customer would now go to the other.
    const kept = calls.find(({ customerId }) => customerId === "K-1034");
    expect(kept?.offers.map(({ offer_id }) => offer_id)).toContain("27-0431");
    expect(wrongFacts(SPEICHENHOF, TRAP, "de").join(" ")).toContain("seit 41 Tagen nichts bestellt");
  });
});

describe("calls", () => {
  it("gives a reason from the data for everyone on the list", () => {
    const calls = callsToday(SPEICHENHOF, "de");
    expect(calls).toHaveLength(8);
    expect(reasons(calls[0]!, "de")).toEqual([
      "Bestellt sonst alle 11 Tage, letzte Bestellung vor 41 Tagen.",
      `Angebot über 2.760\u00a0€, seit 19 Tagen kein Kontakt.`,
    ]);
    expect(reasons(callsToday(SPEICHENHOF, "en")[2]!, "en")).toEqual(["Usually orders every 16 days, last order 52 days ago."]);
  });

  it("writes every letter with the customer's own facts", () => {
    for (const locale of ["de", "en"] as const) {
      for (const call of callsToday(SPEICHENHOF, locale)) {
        const customer = SPEICHENHOF.customers.find(({ id }) => id === call.customerId);
        const letter = draft(call, SPEICHENHOF, locale);
        expect(letter.to).toBe(customer?.email);
        expect(letter.text).toContain(customer?.contact);
        for (const { offer_id } of call.offers) expect(letter.text).toContain(offer_id);
        expect(`${letter.subject}${letter.text}`).not.toMatch(/undefined|null|NaN|[–—]/);
      }
    }
  });
});

describe("offers", () => {
  const nets = (moves?: Parameters<typeof board>[0]) => Object.fromEntries(board(moves).map(({ stage, net }) => [stage, net]));

  it("moves an amount from one column to the other", () => {
    const before = nets();
    const after = nets([{ id: "27-0431", stage: "won", index: 0 }]);
    expect(after.sent).toBe((before.sent ?? 0) - 2760);
    expect(after.won).toBe((before.won ?? 0) + 2760);
  });

  it("lays a card where it was dropped and keeps one place per offer", () => {
    const once = withMove([], { id: "27-0431", stage: "won", index: 1 });
    expect(board(once)[3]?.rows[1]?.id).toBe("27-0431");
    const twice = withMove(once, { id: "27-0431", stage: "lost", index: 9 });
    expect(twice).toHaveLength(1);
    expect(board(twice)[4]?.rows.at(-1)?.id).toBe("27-0431");
  });

  it("counts a move as contact, so the offer leaves the call list, until it is moved back", () => {
    const moved = withDecisions(SPEICHENHOF, {}, [{ id: "27-0427", stage: "won", index: 0 }]);
    expect(moved.offers.find(({ id }) => id === "27-0427")?.touched).toBe(TODAY);
    expect(callsToday(moved, "de")).toHaveLength(7);
    const back = withDecisions(SPEICHENHOF, {}, [{ id: "27-0427", stage: "followed", index: 0 }]);
    expect(callsToday(back, "de")).toHaveLength(8);
  });
});

it("finds a customer by parts of the name, town or contact, without umlauts", () => {
  const entry = { name: "Radküche Altmarkt", city: "Salzbrück", contact: "Hatice Yıldız", email: "" };
  expect(matches(entry, "radkuche salz")).toBe(true);
  expect(matches(entry, "yildiz")).toBe(true);
  expect(matches(entry, "quandel")).toBe(false);
});

it("shows only pages that a wish has built", () => {
  expect(pagesFor(new Set())).toEqual(["sheet"]);
  expect(pagesFor(new Set<WishId>(["list", "mail"]))).toEqual(["customers", "calls", "sheet"]);
});
