import week from "../data/week.json";

/**
 * One question, three definitions: which day an order belongs to. Everything
 * is worked out from the week, nothing is written down by hand.
 */

export type DefinitionId = "bestellt" | "eingetragen" | "verschickt";

/** Monday to Friday and the Monday after. */
export const COLUMNS = 6;
const DAY = 1440;
/** Kofi packs what is in the system by three o'clock. Assumed, see the notes. */
const PACKED_BY = 15 * 60;

const column = (minute: number) => Math.min(COLUMNS - 1, Math.floor(minute / DAY));

const DAY_OF: Record<DefinitionId, (index: number) => number> = {
  bestellt: (index) => column(week.arrival[index]!),
  eingetragen: (index) => column(week.today[index]![1]!),
  verschickt: (index) => {
    const entered = week.today[index]![1]!;
    return column(entered) + (entered % DAY > PACKED_BY ? 1 : 0);
  },
};

/** Mails without a finished order have no value and do not count. */
const ORDERS = week.ids.map((_, index) => index).filter((index) => week.value[index]! > 0);

export interface Sheet {
  readonly index: number;
  /** Ordered on Monday: these keep their colour wherever they are counted. */
  readonly monday: boolean;
  /** Column and place in the column for each definition. */
  readonly places: Readonly<Record<DefinitionId, readonly [column: number, rank: number]>>;
}

export interface Monday {
  readonly orders: number;
  readonly euros: number;
  /** Ordered on Monday, but counted on a later day. */
  readonly later: number;
}

const IDS = Object.keys(DAY_OF) as DefinitionId[];

/**
 * Slips that share a day in more definitions lie further down, so a new choice
 * moves only the ones that really change their day.
 */
const depth = (index: number, id: DefinitionId) => {
  const same = (other: DefinitionId) => DAY_OF[other](index) === DAY_OF[id](index);
  if (IDS.every(same)) return 0;
  return id !== "verschickt" && same("bestellt") && same("eingetragen") ? 1 : id !== "bestellt" && same("eingetragen") && same("verschickt") ? 2 : 3;
};

export const SHEETS: readonly Sheet[] = (() => {
  const ranks = new Map<DefinitionId, ReadonlyMap<number, number>>(
    IDS.map((id) => {
      const filled = Array.from({ length: COLUMNS }, () => 0);
      const sorted = [...ORDERS].sort((a, b) => depth(a, id) - depth(b, id) || a - b);
      return [id, new Map(sorted.map((index) => [index, filled[DAY_OF[id](index)]!++]))];
    }),
  );
  return ORDERS.map((index) => ({
    index,
    monday: DAY_OF.bestellt(index) === 0,
    places: Object.fromEntries(IDS.map((id) => [id, [DAY_OF[id](index), ranks.get(id)!.get(index)!]])) as unknown as Sheet["places"],
  }));
})();

export const MONDAY = Object.fromEntries(
  IDS.map((id) => {
    const counted = ORDERS.filter((index) => DAY_OF[id](index) === 0);
    const cents = counted.reduce((sum, index) => sum + week.value[index]!, 0);
    const later = ORDERS.filter((index) => DAY_OF.bestellt(index) === 0 && DAY_OF[id](index) > 0).length;
    return [id, { orders: counted.length, euros: Math.round(cents / 100), later }];
  }),
) as Record<DefinitionId, Monday>;

/** The highest column of all three pictures. */
export const HIGHEST = Math.max(...SHEETS.flatMap((sheet) => IDS.map((id) => sheet.places[id][1] + 1)));
