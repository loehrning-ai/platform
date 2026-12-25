import { Fragment, type ReactNode } from "react";
import { cx } from "@/components/werk/cx";

export type CapsLineProps = {
  readonly children: ReactNode;
  readonly as?: "p" | "span" | "div";
  readonly className?: string;
};

/**
 * The one line above a poster's title (`.plakat-caps`): plain sentence case,
 * 17px, in the scene ink. Only inside a `.plakat-*` scope, never as a UI
 * label or on a button.
 */
export function CapsLine({ children, as: Tag = "p", className }: CapsLineProps) {
  return (
    <Tag className={cx("plakat-caps", className)}>
      {typeof children === "string" && children.includes(SEPARATOR) ? (
        <CapsSegments text={children} />
      ) : (
        <span>{children}</span>
      )}
    </Tag>
  );
}

const SEPARATOR = " · ";

/**
 * The line breaks only between its " · " parts, and never shows a dot at
 * the start or end of a line. Each part is one unbreakable run that opens
 * with its separator in a fixed 1.25em box; the first part opens with an
 * empty box. Every line starts 1.25em left of the clip edge, so the box that
 * opens a line (the empty one, or the dot of a part that wrapped) is clipped
 * and the words sit flush with the title. The DOM text stays the same words
 * and separators ("Workshop 02 · Geschäftsberichte").
 */
function CapsSegments({ text }: { readonly text: string }) {
  return (
    <span className="block min-w-0 overflow-x-clip">
      <span className="-ms-[1.25em] block">
        {text.split(SEPARATOR).map((part, index) => (
          <Fragment key={`${index}-${part}`}>
            {index > 0 ? <wbr /> : null}
            <span className="whitespace-nowrap">
              <span aria-hidden="true" className="inline-block w-[1.25em] text-center tracking-normal">
                {index > 0 ? SEPARATOR : null}
              </span>
              {part}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
