/** The numbers behind the sentences of the ads page and the Monday page. */
import type { Locale } from "@/lib/i18n/locale";
import { TODAY, type AdPlatform, type CrmData } from "../data/types";
import {
  QUERIES,
  mondayOf,
  type AdsOrderRow,
  type AdsRow,
  type QuietRow,
  type WeekAdsRow,
  type WeekGroupRow,
  type WeekOfferRow,
  type WeekOrderRow,
  type WeekRow,
} from "../queries";

export const sumOf = <T>(rows: readonly T[], value: (row: T) => number): number =>
  rows.reduce((total, row) => total + value(row), 0);

export interface Campaign extends AdsRow {
  /** The orders in the books, oldest first. */
  readonly booked: readonly AdsOrderRow[];
  /** How many different customers these orders came from. */
  readonly buyers: number;
  /** Null when no order was booked. */
  readonly perOrder: number | null;
}

export interface Platform {
  readonly id: AdPlatform;
  readonly campaigns: readonly Campaign[];
  readonly cost: number;
  readonly claimed: number;
  readonly claimedNet: number;
  readonly booked: number;
  readonly bookedNet: number;
  readonly perOrder: number | null;
}

export interface AdsFacts {
  readonly platforms: readonly Platform[];
  readonly claimed: number;
  readonly booked: number;
  readonly known: number;
  readonly cost: number;
  /** The platform where a booked order cost most, and the other one. */
  readonly worst: Platform | undefined;
  readonly other: Platform | undefined;
}

const perOrder = (cost: number, orders: number): number | null => (orders > 0 ? cost / orders : null);

export function adsFacts(data: CrmData, locale: Locale): AdsFacts {
  const orders = QUERIES["ads-orders"].run(data, { locale });
  const campaigns = QUERIES.ads.run(data, { locale }).map((row): Campaign => {
    const booked = orders.filter((order) => order.campaign_id === row.campaign_id);
    return {
      ...row,
      booked,
      buyers: new Set(booked.map((order) => order.customer_id)).size,
      perOrder: perOrder(row.cost, row.booked_orders),
    };
  });
  const platforms = (["google", "meta"] as const).map((id): Platform => {
    const own = campaigns.filter((campaign) => campaign.platform === id);
    const cost = sumOf(own, (row) => row.cost);
    const booked = sumOf(own, (row) => row.booked_orders);
    return {
      id,
      campaigns: own,
      cost,
      claimed: sumOf(own, (row) => row.claimed_orders),
      claimedNet: sumOf(own, (row) => row.claimed_net),
      booked,
      bookedNet: sumOf(own, (row) => row.booked_net),
      perOrder: perOrder(cost, booked),
    };
  });
  const ranked = [...platforms].sort((a, b) => (b.perOrder ?? Infinity) - (a.perOrder ?? Infinity));
  return {
    platforms,
    claimed: sumOf(platforms, (row) => row.claimed),
    booked: sumOf(platforms, (row) => row.booked),
    known: sumOf(campaigns, (row) => row.known_orders),
    cost: sumOf(platforms, (row) => row.cost),
    worst: ranked[0],
    other: ranked[1],
  };
}

export interface WeekFacts {
  readonly monday: string;
  readonly sunday: string;
  readonly weeks: readonly WeekRow[];
  readonly last: WeekRow;
  /** The eight weeks before the last one. */
  readonly average: number;
  readonly lowest: number;
  readonly highest: number;
  /** 0.03 is three per cent above the average. */
  readonly change: number;
  readonly groups: readonly WeekGroupRow[];
  readonly orders: readonly WeekOrderRow[];
  readonly quiet: readonly QuietRow[];
  readonly offers: readonly WeekOfferRow[];
  readonly ads: readonly WeekAdsRow[];
}

function shiftDay(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

export function weekFacts(data: CrmData, locale: Locale): WeekFacts {
  const weeks = QUERIES.week.run(data);
  const monday = shiftDay(mondayOf(TODAY), -7);
  const last = weeks.find((week) => week.monday === monday) ?? {
    monday,
    orders: 0,
    net: 0,
  };
  const before = weeks.filter((week) => week.monday < monday && week.monday >= shiftDay(monday, -56));
  const average = sumOf(before, (week) => week.net) / 8;
  return {
    monday,
    sunday: shiftDay(monday, 6),
    weeks,
    last,
    average,
    lowest: Math.min(...before.map((week) => week.net)),
    highest: Math.max(...before.map((week) => week.net)),
    change: last.net / average - 1,
    groups: QUERIES["week-groups"].run(data),
    orders: QUERIES["week-orders"].run(data),
    quiet: QUERIES["week-quiet"].run(data),
    offers: QUERIES["week-offers"].run(data, { locale }),
    ads: QUERIES["week-ads"].run(data),
  };
}
