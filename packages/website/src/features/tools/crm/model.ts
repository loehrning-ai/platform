/**
 * What the visitor can wish for in the example CRM. A wish is one sentence to
 * Claude. It adds one ability to the app; the order is free, only the list
 * comes first because it turns the Excel sheet into the app.
 */
import type { Locale } from "@/lib/i18n/locale";
import type { CrmData } from "./data/types";

export const WISH_IDS = ["list", "history", "board", "calls", "mail", "ads", "week", "ask"] as const;
export type WishId = (typeof WISH_IDS)[number];

/** The pages of the app. A page exists once its wish is fulfilled; "sheet" is the old Excel list. */
export const VIEW_IDS = ["sheet", "customers", "offers", "calls", "ads", "week", "ask"] as const;
export type ViewId = (typeof VIEW_IDS)[number];

/** The page a wish adds or changes, so the app can show it right away. */
export const WISH_VIEW: Readonly<Record<WishId, ViewId>> = {
  list: "customers",
  history: "customers",
  board: "offers",
  calls: "calls",
  mail: "calls",
  ads: "ads",
  week: "week",
  ask: "ask",
};

/** What every page of the app gets. */
export interface ViewProps {
  readonly data: CrmData;
  readonly wishes: ReadonlySet<WishId>;
  readonly locale: Locale;
  /** Opens a customer on the customers page. */
  readonly onOpenCustomer: (customerId: string) => void;
}
