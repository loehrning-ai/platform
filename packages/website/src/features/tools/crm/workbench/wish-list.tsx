import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { CRM_COPY } from "../crm-copy";
import type { WishId } from "../model";
import { WISHES } from "../wishes";

const FOCUS =
  "outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white";

export const wishRowId = (id: WishId) => `wish-${id}`;

/** All eight wishes in one order. A fulfilled one opens its page, an open one becomes the next. */
export function WishList({
  done,
  next,
  shown,
  open,
  locale,
  onPick,
  onUndo,
}: {
  readonly done: readonly WishId[];
  readonly next: WishId | null;
  readonly shown: WishId | null;
  /** False until the list is fulfilled: nothing can come before it. */
  readonly open: boolean;
  readonly locale: Locale;
  readonly onPick: (id: WishId) => void;
  readonly onUndo: (id: WishId) => void;
}) {
  const copy = CRM_COPY[locale].bench;
  return (
    <div>
      <h3 className="sr-only">{copy.list}</h3>
      <ul className="border-t border-[var(--day-line)]">
        {WISHES.map(({ id, text }) => {
          const { short } = text[locale];
          const isDone = done.includes(id);
          const current = isDone ? id === shown : id === next;
          return (
            <li key={id} className="flex min-h-11 items-center gap-x-3 border-b border-[var(--day-line)]">
              <button
                type="button"
                id={wishRowId(id)}
                disabled={!isDone && !open && id !== "list"}
                aria-current={current || undefined}
                aria-label={isDone ? copy.showLabel(short) : copy.pickLabel(short)}
                onClick={() => onPick(id)}
                className={cx(
                  FOCUS,
                  "flex min-h-11 flex-1 items-center gap-x-3 text-left text-[1.0625rem] leading-snug enabled:cursor-pointer enabled:hover:underline enabled:hover:underline-offset-4",
                  isDone ? "font-bold" : "text-[#d6dffa]",
                )}
              >
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5">
                  {isDone ? <path d="M2 8.5L6.2 12.5L14 3.5" /> : null}
                  {!isDone && current ? <path d="M1 8H14M9 3L14 8L9 13" strokeWidth="2" /> : null}
                </svg>
                {short}
              </button>
              {isDone && current ? (
                <button
                  type="button"
                  aria-label={id === "list" && done.length > 1 ? copy.undoAll : copy.undoLabel(short)}
                  onClick={() => onUndo(id)}
                  className={cx(FOCUS, "min-h-11 cursor-pointer text-[0.9375rem] underline decoration-1 underline-offset-4 hover:decoration-[3px]")}
                >
                  {id === "list" && done.length > 1 ? copy.undoAll : copy.undo}
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {open ? null : <p className="pt-3 text-[0.9375rem] leading-relaxed text-[var(--day-soft)]">{copy.first}</p>}
    </div>
  );
}
