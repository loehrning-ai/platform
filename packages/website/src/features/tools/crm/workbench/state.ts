/** What the visitor has asked for so far. Kept in memory only. */
import { WISH_IDS, WISH_VIEW, type ViewId, type WishId } from "../model";
import { SYSTEMS, wishById, type SystemId } from "../wishes";

export interface WorkbenchState {
  /** Fulfilled wishes in the order they were granted. */
  readonly done: readonly WishId[];
  /** The open wish the visitor picked, or null for the first open one. */
  readonly picked: WishId | null;
  /** The fulfilled wish explained below the app. */
  readonly shown: WishId | null;
  readonly view: ViewId;
}

export const START: WorkbenchState = { done: [], picked: null, shown: null, view: "sheet" };

/** The wish standing large on the left, or null once all eight are fulfilled. */
export function nextWish({ done, picked }: WorkbenchState): WishId | null {
  if (picked && !done.includes(picked)) return picked;
  return WISH_IDS.find((id) => !done.includes(id)) ?? null;
}

/** The list is what turns the sheet into an app, so nothing can come before it. */
export function canPick({ done }: WorkbenchState, id: WishId): boolean {
  return id === "list" || done.includes("list");
}

export function fulfil(state: WorkbenchState, id: WishId): WorkbenchState {
  if (state.done.includes(id) || !canPick(state, id)) return state;
  return { done: [...state.done, id], picked: null, shown: id, view: WISH_VIEW[id] };
}

/** Whether a page is still there with these wishes. */
function hasView(done: readonly WishId[], view: ViewId): boolean {
  if (view === "sheet") return true;
  return done.some((id) => WISH_VIEW[id] === view);
}

/** The wish that explains a page: the latest one that added something to it. */
export function wishBehind(done: readonly WishId[], view: ViewId): WishId | null {
  return done.findLast((id) => WISH_VIEW[id] === view) ?? null;
}

export function undo(state: WorkbenchState, id: WishId): WorkbenchState {
  if (!state.done.includes(id)) return state;
  if (id === "list") return START;
  const done = state.done.filter((other) => other !== id);
  const view = hasView(done, state.view) ? state.view : "customers";
  return { done, picked: id, shown: wishBehind(done, view), view };
}

/** A press on a row of the list: an open wish becomes the next one, a fulfilled one shows its page. */
export function pick(state: WorkbenchState, id: WishId): WorkbenchState {
  if (state.done.includes(id)) return { ...state, shown: id, view: WISH_VIEW[id] };
  return canPick(state, id) ? { ...state, picked: id } : state;
}

/** `?wunsch=ads` opens the page with this wish fulfilled, and the list it needs. */
export function stateFromSearch(search: string): WorkbenchState | null {
  const wanted = new URLSearchParams(search).get("wunsch");
  const id = WISH_IDS.find((candidate) => candidate === wanted);
  if (!id) return null;
  return fulfil(fulfil(START, "list"), id);
}

export function connectedSystems(done: readonly WishId[]): ReadonlySet<SystemId> {
  const used = new Set(done.flatMap((id) => wishById(id).systems));
  return new Set(SYSTEMS.map(({ id }) => id).filter((id) => used.has(id)));
}

/** The visitor moved to another page inside the app. The text below follows. */
export function show(state: WorkbenchState, view: ViewId): WorkbenchState {
  const same = state.shown !== null && WISH_VIEW[state.shown] === view;
  return { ...state, view, shown: same ? state.shown : (wishBehind(state.done, view) ?? state.shown) };
}
