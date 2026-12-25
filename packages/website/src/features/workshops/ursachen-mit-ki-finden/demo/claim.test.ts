import { describe, expect, it, vi } from "vitest";
import { modelFor } from "@/features/workshops/ursachen-mit-ki-finden/case/kit";
import { digestView, shareFor, suspectSlots } from "./claim";
import { formatter } from "./fmt";

vi.mock("server-only", () => ({}));

const model = modelFor("en");
const fmt = formatter({ locale: "en", months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] });

describe("the core samples", () => {
  it("print the numbers of the answer key", () => {
    expect(suspectSlots(model, fmt, "delivery")).toMatchObject({ heavy: "−55.4", light: "−3.6", pts: "15.5", ticket: model.facts.ticketId });
    expect(suspectSlots(model, fmt, "meta")).toMatchObject({ share: "10", light: "−3.6" });
    expect(suspectSlots(model, fmt, "deploy")).toMatchObject({ nl: "−0.7" });
  });

  it("explain most of the loss with the courier row and little with the others", () => {
    expect(shareFor(model, "delivery")).toBeGreaterThan(80);
    expect(shareFor(model, "meta")).toBeCloseTo(9.7, 1);
    expect(shareFor(model, "payment")).toBeCloseTo(3.3, 1);
    expect(shareFor(model, "deploy")).toBe(0);
  });
});

describe("the digest of 4 Nov", () => {
  it("flags German heavy parcels only and lists the courier row and the deploy nearby, Austria announced", () => {
    const view = digestView(model, "2026-11-04");
    expect(view.flagged.map((move) => `${move.country} ${move.band}`)).toEqual(["DE heavy"]);
    expect(view.first).toBe(model.facts.firstLowDay);
    expect(view.near.map((entry) => `${entry.kind} ${entry.date}`)).toEqual([`courier ${model.facts.firstLowDay}`, `change ${model.facts.deployDate}`]);
    expect(view.announced.map((row) => row.country)).toEqual(["AT"]);
  });
});
