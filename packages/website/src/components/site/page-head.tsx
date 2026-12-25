import type { ReactNode } from "react";
import { cx } from "@/components/werk/cx";
import { SITE_CONTAINER, SITE_H1, SITE_LEAD } from "./classes";
import "./bands.css";

export type SiteBand = "apricot" | "sky" | "pink" | "acid" | "blue";

/**
 * The head of a page: the title, one or two sentences and, if there is one,
 * the main action. White by default; `band` gives it a coloured ground. The
 * picture stands beside the text from lg and below it on a phone.
 */
export function PageHead({
  title,
  lead,
  children,
  picture,
  band,
  titleClassName = "max-w-[18ch]",
  className,
}: {
  readonly title: ReactNode;
  readonly lead?: ReactNode;
  /** The main action or a short fact, below the lead. */
  readonly children?: ReactNode;
  readonly picture?: ReactNode;
  readonly band?: SiteBand;
  readonly titleClassName?: string;
  readonly className?: string;
}) {
  return (
    <header data-band={band} className={className}>
      <div
        className={cx(
          SITE_CONTAINER,
          "pt-10 lg:pt-20",
          band ? "pb-12 lg:pb-20" : "pb-10 lg:pb-16",
          Boolean(picture) &&
            "grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
        )}
      >
        <div>
          <h1 className={cx(SITE_H1, titleClassName)}>{title}</h1>
          {lead ? (
            <p
              className={cx(
                SITE_LEAD,
                "mt-6 max-w-[52ch]",
                !band && "text-muted-foreground",
              )}
            >
              {lead}
            </p>
          ) : null}
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
        {picture}
      </div>
    </header>
  );
}
