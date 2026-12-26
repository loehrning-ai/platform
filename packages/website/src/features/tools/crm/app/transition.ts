import { flushSync } from "react-dom";

/**
 * The change of shape: the same customer or offer moves from where it stood to
 * where it stands now, although React has drawn a completely new page.
 *
 * Use: mark each element with `{...shape(customerShape(id))}` and wrap the
 * state update in `changeShape(() => setState(...))`. The names exist only
 * while a transition runs, and only on elements the visitor can see, so a long
 * list costs nothing. If two elements carry the same name, the first one in
 * the document wins, a `spareShape` only when there is no other. Everything
 * outside named elements changes at once and stays usable.
 */

/**
 * `kin` is a second name for elements that grow out of something else: an
 * offer that is not on the old page comes out of the row of its customer.
 */
export function shape(name: string, kin?: string): { readonly "data-shape": string; readonly "data-shape-kin"?: string } {
  return kin ? { "data-shape": name, "data-shape-kin": kin } : { "data-shape": name };
}

/**
 * For the head of an opened entry: where the window is too narrow for the list
 * beside it, the row grows into this head. With the list in sight the row stays a row.
 */
export const spareShape = (name: string) => ({ "data-shape": name, "data-shape-spare": "" }) as const;

export const customerShape = (customerId: string) => `customer-${customerId}`;
export const offerShape = (offerId: string) => `offer-${offerId}`;

/** The app window itself: its content cross-fades while the rows fly above it. */
export const WINDOW_SHAPE = "crm-window";

/**
 * For a block whose text changes in place: the old text goes before the new
 * one comes, so that the two never stand on top of each other.
 */
export const textShape = (name: string) => `text-${name}`;

/**
 * Such a block with something in it that may stay: as long as `key` is the
 * same, only details change, and old and new swap at the same time.
 */
export const paneShape = (key: string) =>
  ({ "data-shape": textShape("pane"), "data-shape-key": key }) as const;

/**
 * On another page the old content goes first; on the same one it changes
 * without a dip to white. A pane that takes the place of its list is a page too.
 */
function pageOf(): string {
  const find = (name: string) => document.querySelector<HTMLElement>(`[data-shape="${name}"]`);
  const page = find(WINDOW_SHAPE)?.dataset.page;
  const list = find(textShape("list"));
  const isCovered = list !== null && list.offsetWidth === 0;
  return `${page} ${isCovered ? find(textShape("pane"))?.dataset.shapeKey : ""}`;
}

const FLIGHT_MS = 460;
/** A row has the width of a card long before it arrives, so it covers less on the way. */
const RESIZE_MS = 230;
/** The time between the first and the last element to leave. */
const STAGGER_MS = 170;
const MAX_STEP_MS = 18;
/** Early in the flight the old content goes, and the new one comes just before it is gone. */
const GO_MS = 90;
const COME_MS = 120;
/** What stays where it is swaps in one go, without getting pale in between. */
const STAY_MS = 120;
const GO_AFTER_MS = 60;
const COME_AFTER_MS = 110;
/** A pane beside the list slides in at the right edge while the rows make room. It never leaves the window. */
const PANE_MS = 320;
const MAX_SHAPES = 64;
const EASE = "cubic-bezier(0.5, 0, 0.1, 1)";

interface Place {
  readonly name: string;
  readonly kin?: string;
  /** Only for blocks of text. */
  readonly key?: string;
  readonly ground?: string;
  readonly rect: DOMRect;
}

const named = new Set<HTMLElement>();
let sheet: CSSStyleSheet | null = null;
let latest = 0;

function clearNames(): void {
  for (const element of named) {
    element.style.viewTransitionName = "";
  }
  named.clear();
}

/**
 * A captured element is drawn above everything and no scroll area cuts it off,
 * so a half hidden row would hang out of the list. Those stay part of the page.
 */
function isInSight(element: HTMLElement, rect: DOMRect): boolean {
  if (rect.width === 0 || rect.height === 0) return false;
  if (rect.bottom <= 0 || rect.right <= 0 || rect.top >= window.innerHeight || rect.left >= window.innerWidth) {
    return false;
  }
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (overflowX === "visible" && overflowY === "visible") continue;
    const clip = parent.getBoundingClientRect();
    if (rect.top < clip.top - 1 || rect.bottom > clip.bottom + 1) return false;
    if (rect.right <= clip.left || rect.left >= clip.right) return false;
  }
  return true;
}

/** Names every visible element. `find` gives the name to use, or null to leave the element alone. */
function nameVisible(find: (name: string, kin: string | undefined, taken: ReadonlyMap<string, Place>) => string | null) {
  const places = new Map<string, Place>();
  const visible: [HTMLElement, string][] = [];
  const marked = [
    ...document.querySelectorAll<HTMLElement>("[data-shape]:not([data-shape-spare])"),
    ...document.querySelectorAll<HTMLElement>("[data-shape-spare]"),
  ];
  for (const element of marked) {
    const { shape: own, shapeKin: kin, shapeKey: key } = element.dataset;
    const name = own ? find(own, kin, places) : null;
    if (!name || places.has(name)) continue;
    if (places.size >= MAX_SHAPES) break;
    const rect = element.getBoundingClientRect();
    if (!isInSight(element, rect)) continue;
    const ground = name.startsWith(textShape("")) ? getComputedStyle(element).backgroundColor : undefined;
    places.set(name, { name, kin, key, ground, rect });
    visible.push([element, name]);
  }
  // Written after all reading, so the browser computes the layout only once.
  for (const [element, name] of visible) {
    element.style.viewTransitionName = CSS.escape(name);
    named.add(element);
  }
  return places;
}

/** The name an element had, or its kin had, on the old page. Blocks of text belong to their page. */
function nameFrom(before: ReadonlyMap<string, Place>, isNewPage: boolean) {
  const byKin = new Map<string, string>();
  for (const { name, kin } of before.values()) if (kin && !byKin.has(kin)) byKin.set(kin, name);
  return (own: string, kin: string | undefined, taken: ReadonlyMap<string, Place>): string | null => {
    if (own.startsWith(textShape(""))) return isNewPage ? null : own;
    if (before.has(own)) return own;
    if (kin && before.has(kin) && !taken.has(kin)) return kin;
    const other = byKin.get(own);
    return other && !taken.has(other) ? other : null;
  };
}

/**
 * The browser would stretch the picture of the old and the new element to the
 * size between them, which smears the text. Here only the frame changes its
 * size; both pictures keep theirs and swap quickly.
 */
const BASE_CSS = `
::view-transition { pointer-events: none; }
::view-transition-group(*) {
  animation-duration: ${FLIGHT_MS}ms;
  animation-timing-function: ${EASE};
}
::view-transition-old(*), ::view-transition-new(*) {
  width: auto; height: auto; max-width: none;
  animation-duration: ${STAY_MS}ms;
  animation-timing-function: linear;
}
@keyframes crm-pane { from { translate: 100%; clip-path: inset(0 100% 0 0); } to { translate: 0; clip-path: inset(0); } }
::view-transition-group(${WINDOW_SHAPE}) { background: #fff; }
::view-transition-old(${WINDOW_SHAPE}), ::view-transition-new(${WINDOW_SHAPE}) { animation-duration: 180ms; }
`;
const NEW_PAGE_CSS = `
::view-transition-old(${WINDOW_SHAPE}) { animation-duration: 120ms; }
::view-transition-new(${WINDOW_SHAPE}) { animation-duration: 190ms; animation-delay: 90ms; }
`;

function writeRules(
  before: ReadonlyMap<string, Place>,
  after: ReadonlyMap<string, Place>,
  isNewPage: boolean,
): void {
  // What has no place on the new page fades out together with the old page.
  const order = [...before.values()]
    .filter(({ name, rect }) => {
      const to = name === WINDOW_SHAPE || name.startsWith(textShape("")) ? undefined : after.get(name)?.rect;
      return (
        to &&
        (Math.abs(rect.top - to.top) + Math.abs(rect.left - to.left) + Math.abs(rect.width - to.width) > 1 ||
        Math.abs(rect.height - to.height) > 1)
      );
    })
    .sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);
  const step = Math.min(MAX_STEP_MS, STAGGER_MS / Math.max(1, order.length));
  const rules = order.map(({ name, rect: from }, i) => {
    const to = after.get(name)?.rect as DOMRect;
    const ident = CSS.escape(name);
    const delay = Math.round(i * step);
    // The browser's own animation changes place and size in the same time.
    return `@keyframes crm-move-${i} { from { translate: ${from.left - to.left}px ${from.top - to.top}px; } }
@keyframes crm-size-${i} { from { width: ${from.width}px; height: ${from.height}px; } }
::view-transition-group(${ident}) {
  animation: crm-move-${i} ${FLIGHT_MS}ms ${EASE} ${delay}ms both, crm-size-${i} ${RESIZE_MS}ms ${EASE} ${delay}ms both;
  overflow: clip;
  background: #fff;
}
::view-transition-old(${ident}) { animation-duration: ${GO_MS}ms; animation-delay: ${delay + GO_AFTER_MS}ms; }
::view-transition-new(${ident}) { animation-duration: ${COME_MS}ms; animation-delay: ${delay + COME_AFTER_MS}ms; }`;
  });
  for (const { name, key, ground } of after.values()) {
    if (!name.startsWith(textShape("")) || (key && key === before.get(name)?.key)) continue;
    const ident = CSS.escape(name);
    if (key && !before.has(name)) {
      rules.push(`::view-transition-group(${ident}) { animation: crm-pane ${PANE_MS}ms ${EASE} both; }
::view-transition-new(${ident}) { animation: none; }`);
      continue;
    }
    // Its frame and ground change at once; only the texts take turns.
    rules.push(`::view-transition-group(${ident}) { animation-duration: 1ms; background: ${ground}; }
::view-transition-old(${ident}) { animation-duration: ${GO_MS}ms; }
::view-transition-new(${ident}) { animation-duration: ${COME_MS}ms; animation-delay: ${GO_MS}ms; }`);
  }
  if (!isNewPage) {
    for (const { name, key } of before.values()) {
      if (!key || after.has(name)) continue;
      const ident = CSS.escape(name);
      rules.push(`::view-transition-group(${ident}) { animation: crm-pane ${PANE_MS}ms ${EASE} reverse both; }
::view-transition-old(${ident}) { animation: none; }`);
    }
  }
  if (!sheet) {
    sheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }
  sheet.replaceSync(BASE_CSS + (isNewPage ? NEW_PAGE_CSS : "") + rules.join("\n"));
}

function canAnimate(): boolean {
  return (
    typeof document.startViewTransition === "function" &&
    typeof CSSStyleSheet === "function" &&
    "adoptedStyleSheets" in document &&
    !document.hidden &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Runs a state update as a change of shape. Called again while one is still
 * running, it finishes that one at once and starts from there.
 */
export function changeShape(update: () => void): void {
  if (!canAnimate()) {
    update();
    return;
  }
  const mine = ++latest;
  clearNames();
  const root = document.documentElement;
  // Without this the whole page would be photographed and faded as well.
  root.style.viewTransitionName = "none";
  const before = nameVisible((own) => own);
  const page = pageOf();

  const transition = document.startViewTransition(() => {
    flushSync(update);
    if (mine !== latest) return;
    clearNames();
    const isNewPage = page !== pageOf();
    writeRules(before, nameVisible(nameFrom(before, isNewPage)), isNewPage);
  });
  // Rejects when a second change overtakes this one or the tab goes away.
  transition.ready.catch(() => undefined);
  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (mine !== latest) return;
      clearNames();
      root.style.viewTransitionName = "";
      sheet?.replaceSync("");
    });
}
