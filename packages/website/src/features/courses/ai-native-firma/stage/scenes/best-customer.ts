import type { Shape, StageFrame, StageLabel } from "../types";
import customers from "../../data/customers.json";
import { shopColumns } from "./charts";
import { week } from "./poses";

/**
 * The columns of all shops with two of them marked: the one that writes most
 * often and the one that buys the most.
 */

const sum = (shop: number) => {
  const mails = week.shops.flatMap((other, index) => (other === shop ? [index] : []));
  return { shop, mails, euros: Math.round(mails.reduce((total, index) => total + week.value[index]!, 0) / 100) };
};
const shops = customers.map((_, shop) => sum(shop));
const often = shops.reduce((best, next) => (next.mails.length > best.mails.length ? next : best));
const most = shops.reduce((best, next) => (next.euros > best.euros ? next : best));

const labelsOf = (shape: Shape): StageLabel[] =>
  [often, most].flatMap(({ shop, mails, euros }) => {
    const poses = mails.map((index) => shopColumns.pose(index, shape));
    const half = (poses[0]!.scale ?? 1) * 0.3;
    const top = Math.min(...poses.map((pose) => pose.y));
    // The tall picture is also used beside the text on a desk, where it is twice as large.
    const line = shape === "wide" ? 0.95 : 0.64;
    const name = customers[shop]!.shop;
    return [
      { id: `${shop}-name`, at: [poses[0]!.x - half, top - line * 1.95, 0], text: { de: name, en: name }, align: "left", size: "name" },
      {
        id: `${shop}-sum`,
        at: [poses[0]!.x - half, top - line, 0],
        text: { de: `${mails.length} Mails, ${euros.toLocaleString("de-DE")} Euro`, en: `${mails.length} emails, ${euros.toLocaleString("en-GB")} euros` },
        align: "left",
        size: "note",
      },
    ] satisfies StageLabel[];
  });

export const bestCustomer: StageFrame = {
  id: "bester-kunde",
  camera: shopColumns.camera,
  settle: 2,
  pose: (index, _, { shape }) => ({ ...shopColumns.pose(index, shape), tone: [often.shop, most.shop].includes(week.shops[index]!) ? "draft" : "paper" }),
  labels: ({ shape }) => labelsOf(shape),
  lines: ({ shape }) => shopColumns.lines(shape),
};
