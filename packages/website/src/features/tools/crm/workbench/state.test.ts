import { describe, expect, it } from "vitest";
import { WISH_IDS } from "../model";
import { START, connectedSystems, fulfil, nextWish, pick, stateFromSearch, undo } from "./state";

const ALL = WISH_IDS.reduce(fulfil, START);

describe("the workbench", () => {
  it("starts with the list and allows any order after it", () => {
    expect(nextWish(START)).toBe("list");
    expect(fulfil(START, "ads")).toBe(START);
    const ads = fulfil(pick(fulfil(START, "list"), "ads"), "ads");
    expect(ads).toMatchObject({ done: ["list", "ads"], shown: "ads", view: "ads" });
    expect(nextWish(ads)).toBe("history");
  });

  it("has no next wish after all eight", () => {
    expect(nextWish(ALL)).toBeNull();
    expect(connectedSystems(ALL.done).size).toBe(7);
  });

  it("takes a wish back together with its page and its line", () => {
    const after = undo(pick(ALL, "week"), "week");
    expect(after).toMatchObject({ view: "customers", shown: "history" });
    expect(nextWish(after)).toBe("week");
    expect(connectedSystems(after.done).has("notion")).toBe(false);
    expect(undo(ALL, "list")).toBe(START);
  });
});

describe("?wunsch=", () => {
  it("opens the page of one wish and the list it needs", () => {
    expect(stateFromSearch("?wunsch=ads")).toMatchObject({ done: ["list", "ads"], view: "ads" });
    expect(stateFromSearch("?wunsch=list")).toMatchObject({ done: ["list"], view: "customers" });
  });

  it("ignores everything else", () => {
    for (const search of ["", "?wunsch=", "?wunsch=toString", "?wunsch=ADS", "?wish=ads"]) {
      expect(stateFromSearch(search)).toBeNull();
    }
  });
});
