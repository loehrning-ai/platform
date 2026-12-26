import type { Text } from "../program";

/**
 * Four invented campaigns with which Speichenhof wins new shops. All amounts
 * are per day, worked out over the first quarter in which a new shop orders.
 */

export const DAILY = 120;

/** With this budget a campaign brings exactly the sales written below. */
const EVEN = 30;

export interface Campaign {
  readonly id: string;
  readonly name: Text;
  readonly platform: "Google Ads" | "Meta";
  /** Sales the platform reports. */
  readonly reported: number;
  /** Sales that are really in the orders. */
  readonly sold: number;
  /** Share of the sales that is left after buying the goods. */
  readonly margin: number;
}

export const CAMPAIGNS: readonly Campaign[] = [
  { id: "reifen", name: { de: "Reifen", en: "Tyres" }, platform: "Google Ads", reported: 380, sold: 250, margin: 0.08 },
  { id: "licht", name: { de: "Licht", en: "Lights" }, platform: "Meta", reported: 300, sold: 150, margin: 0.15 },
  { id: "ketten", name: { de: "Ketten", en: "Chains" }, platform: "Google Ads", reported: 200, sold: 140, margin: 0.28 },
  { id: "bremsen", name: { de: "Bremsbeläge", en: "Brake pads" }, platform: "Meta", reported: 170, sold: 130, margin: 0.43 },
];

export type Budgets = Readonly<Record<string, number>>;
export type Measure = "reported" | "left";

/** Twice the money brings about 1.6 times the sales, not twice. */
const CURVE = 0.7;
const growth = (euros: number) => (euros / EVEN) ** CURVE;

const pull = (campaign: Campaign, measure: Measure) => (measure === "reported" ? campaign.reported : campaign.sold * campaign.margin);

export const resultOf = (campaign: Campaign, euros: number, measure: Measure) =>
  growth(euros) * pull(campaign, measure) - (measure === "left" ? euros : 0);

/** The campaign that gives most for the same money comes first. */
export const ranked = (measure: Measure) => [...CAMPAIGNS].sort((a, b) => pull(b, measure) - pull(a, measure));

export const even = (): Budgets => Object.fromEntries(CAMPAIGNS.map((campaign) => [campaign.id, EVEN]));

/** The split with the highest result: each further euro brings the same everywhere. */
export function best(measure: Measure): Budgets {
  const weights = CAMPAIGNS.map((campaign) => pull(campaign, measure) ** (1 / (1 - CURVE)));
  const all = weights.reduce((sum, weight) => sum + weight, 0);
  return Object.fromEntries(CAMPAIGNS.map((campaign, index) => [campaign.id, (DAILY * weights[index]!) / all]));
}

/** Money for one campaign comes from the others, in proportion to what they have. */
export function move(budgets: Budgets, id: string, euros: number): Budgets {
  const rest = DAILY - euros;
  const others = DAILY - budgets[id]!;
  return Object.fromEntries(
    CAMPAIGNS.map((campaign) => {
      if (campaign.id === id) return [id, euros];
      return [campaign.id, others > 0.01 ? (budgets[campaign.id]! * rest) / others : rest / (CAMPAIGNS.length - 1)];
    }),
  );
}

export interface Totals {
  readonly reported: number;
  readonly sold: number;
  readonly goods: number;
  readonly left: number;
}

export function totalsOf(budgets: Budgets): Totals {
  const sum = (value: (campaign: Campaign) => number) => CAMPAIGNS.reduce((all, campaign) => all + growth(budgets[campaign.id]!) * value(campaign), 0);
  const sold = sum((campaign) => campaign.sold);
  const goods = sum((campaign) => campaign.sold * (1 - campaign.margin));
  return { reported: sum((campaign) => campaign.reported), sold, goods, left: sold - goods - DAILY };
}

/** Whole euros that still add up to the rounded sum. */
export function rounded(values: Budgets): Budgets {
  const all = Object.values(values).reduce((sum, value) => sum + value, 0);
  const parts = Object.entries(values).map(([id, value]) => ({ id, whole: Math.floor(value), rest: value - Math.floor(value) }));
  let missing = Math.round(all) - parts.reduce((sum, part) => sum + part.whole, 0);
  for (const part of [...parts].sort((a, b) => b.rest - a.rest)) {
    if (missing <= 0) break;
    part.whole += 1;
    missing -= 1;
  }
  return Object.fromEntries(parts.map((part) => [part.id, part.whole]));
}
