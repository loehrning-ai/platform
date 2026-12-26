/**
 * The data behind the example CRM of Speichenhof GmbH. The firm, its
 * customers and all numbers are invented. The same rows feed the app on the
 * page, the shown queries and the starter app people download.
 */
import type { Locale } from "@/lib/i18n/locale";

/** "Today" in the example: a Monday. */
export const TODAY = "2027-06-07";

export type CustomerKind = "shop" | "workshop" | "online" | "club";
export type OrderChannel = "phone" | "mail" | "shop";
export type ProductGroup = "chains" | "brakes" | "tyres" | "lights" | "saddles" | "tools";
export type OfferStage = "draft" | "sent" | "followed" | "won" | "lost";
export type AdPlatform = "google" | "meta";

export interface Customer {
  /** "K-1001" and so on. */
  readonly id: string;
  readonly name: string;
  readonly city: string;
  readonly kind: CustomerKind;
  readonly contact: string;
  readonly email: string;
  /** ISO date of the first order ever. */
  readonly since: string;
  /** Who looks after the customer at Speichenhof. */
  readonly owner: "Mehmet" | "Jana";
}

export interface Order {
  readonly id: string;
  readonly customerId: string;
  /** ISO date. */
  readonly date: string;
  /** Net amount in whole euros. */
  readonly net: number;
  readonly group: ProductGroup;
  readonly channel: OrderChannel;
  /** The campaign whose ad was clicked in the 30 days before, or null. */
  readonly campaignId: string | null;
}

export interface Offer {
  /** "27-0412" and so on. */
  readonly id: string;
  readonly customerId: string;
  readonly title: Readonly<Record<Locale, string>>;
  readonly net: number;
  readonly stage: OfferStage;
  readonly created: string;
  /** Last mail or call about it. */
  readonly touched: string;
}

export interface Campaign {
  readonly id: string;
  readonly platform: AdPlatform;
  readonly name: Readonly<Record<Locale, string>>;
}

/** What a campaign cost in a month and what the platform claims it sold. */
export interface AdMonth {
  readonly campaignId: string;
  /** "2027-05" */
  readonly month: string;
  /** Whole euros. */
  readonly cost: number;
  readonly claimedOrders: number;
  readonly claimedNet: number;
}

/** One line of the old Excel list, as messy as such lists are. */
export interface SheetRow {
  readonly name: string;
  readonly city: string;
  readonly contact: string;
  readonly email: string;
  readonly note: string;
}

/** A pair that may be the same customer. `same` is the right answer, `why` what Claude noticed. */
export interface PossibleDuplicate {
  readonly customerId: string;
  readonly rows: readonly [number, number];
  readonly same: boolean;
  readonly why: Readonly<Record<Locale, string>>;
}

export interface CrmData {
  readonly customers: readonly Customer[];
  readonly orders: readonly Order[];
  readonly offers: readonly Offer[];
  readonly campaigns: readonly Campaign[];
  readonly adMonths: readonly AdMonth[];
}
