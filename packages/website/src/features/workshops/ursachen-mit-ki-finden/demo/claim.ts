import type { Model, SuspectId } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import { movementAsOf } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import type { Fmt } from "./fmt";

/**
 * The numbers each suspect's core sample prints, as slot values for the copy (never a sentence of their
 * own), and the share of the lost orders a suspect explains. All from the answer key through the model.
 */

const value = (model: Model, id: SuspectId, key: string): number => {
  const found = model.drill[id].values.find(([name]) => name.endsWith(key));
  const raw = found?.[1];
  return typeof raw === "number" ? raw : raw === true ? 1 : 0;
};

export type Slots = Readonly<Record<string, string | number>>;

export function suspectSlots(model: Model, fmt: Fmt, id: SuspectId): Slots {
  const { facts } = model;
  switch (id) {
    case "deploy":
      return { date: fmt.date(facts.deployDate), low: fmt.date(facts.firstLowDay), nl: fmt.signed(value(model, id, "nl_change_pct")) };
    case "meta":
      return { date: fmt.date(facts.metaDate), share: fmt.num(value(model, id, "share_pct"), 0), light: fmt.signed(value(model, id, "de_light_change_pct")) };
    case "payment":
      return { date: fmt.date(facts.paymentDate), lost: fmt.int(value(model, id, "lost_orders")), share: fmt.num(value(model, id, "share_pct"), 0) };
    case "goods_demand":
      return { carts: fmt.signed(value(model, id, "carts_change_pct")), stockout: fmt.int(value(model, id, "heavy_stockout_days")) };
    case "delivery":
      return {
        ticket: facts.ticketId,
        heavy: fmt.signed(value(model, id, "heavy_change_pct")),
        light: fmt.signed(value(model, id, "light_change_pct")),
        pts: fmt.num(Math.abs(value(model, id, "ship_pass_drop_pts")), 1),
      };
  }
}

/** Percent of the lost German orders a suspect explains (0 to 100). Delivery: the heavy parcels' share of the loss. */
export function shareFor(model: Model, id: SuspectId): number {
  const { facts, series } = model;
  if (id === "meta" || id === "payment") return value(model, id, "share_pct");
  if (id === "delivery") {
    const afterDays = series.days.length - series.days.indexOf(facts.boundary);
    const heavyLost = (facts.deHeavyBase - facts.deHeavyAfter) * afterDays;
    return facts.deLost <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((100 * heavyLost) / facts.deLost)));
  }
  return 0;
}

/** The digest as of one day: the movement table and the lists the sample e-mail shows. */
export function digestView(model: Model, asOf: string) {
  const moves = movementAsOf(model.series, asOf);
  const flagged = moves.filter((move) => move.flagged);
  const first = model.series.days[model.series.days.indexOf(asOf) - 2] ?? asOf;
  const near = [
    ...model.courier.filter((row) => row.from === first && row.band === "over_2kg" && row.country === "DE").map((row) => ({ kind: "courier" as const, date: row.from, row })),
    ...model.log.filter((row) => row.date > first && row.date <= asOf && (row.scope === "DE" || row.scope === "all")).map((row) => ({ kind: "change" as const, date: row.date, row })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const announced = model.courier.filter((row) => row.from > asOf && row.band === "over_2kg" && row.from <= addDays(asOf, 14));
  return { moves, flagged, near, announced, first };
}

function addDays(iso: string, count: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + count * 86_400_000).toISOString().slice(0, 10);
}
