import type { ReactNode } from "react";
import { SITE_PAPER } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { DETAIL_COPY } from "./detail-copy";
import { KIT_SHEETS, type KitSheetBlock } from "./kit-sheets";

function Block({ block }: { readonly block: KitSheetBlock }): ReactNode {
  switch (block.kind) {
    case "title":
      return <p className="text-lg font-bold leading-snug text-pretty">{block.text}</p>;
    case "text":
      return <p className="text-pretty">{block.text}</p>;
    case "facts":
      return (
        <dl className="grid gap-y-3">
          {block.rows.map(([label, value]) => (
            <div key={label} className="grid gap-x-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-pretty">{value}</dd>
            </div>
          ))}
        </dl>
      );
    case "pairs":
      return (
        <dl>
          {block.rows.map(([label, value]) => (
            <div key={label} className="border-t border-border py-3 last:pb-0">
              <dt className="font-bold text-pretty">{label}</dt>
              <dd className="mt-0.5 text-pretty text-muted-foreground [overflow-wrap:anywhere]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "list":
      return (
        <ul className="list-disc space-y-1.5 pl-5">
          {block.items.map((item) => (
            <li key={item} className="text-pretty">
              {item}
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <table className="w-full border-collapse tabular-nums">
          <thead>
            <tr>
              {block.head.map((cell, column) => (
                <th
                  key={cell}
                  scope="col"
                  className={cx(
                    "border-b border-foreground pb-2 font-normal text-muted-foreground",
                    column === 0 ? "text-left" : "pl-3 text-right",
                    column === block.wideColumn && "max-[439px]:hidden",
                  )}
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, index) => (
              <tr key={row[0]} className={cx(index === block.strongRow && "font-bold")}>
                {row.map((cell, column) => (
                  <td
                    key={column}
                    className={cx(
                      "whitespace-nowrap border-b border-hairline py-2",
                      column === 0 ? "text-left" : "pl-3 text-right",
                      column === block.wideColumn && "max-[439px]:hidden",
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
  }
}

/** One file of the workshop's kit, as it reads, with its path under it. */
export function KitSheet({
  slug,
  locale,
  className,
}: {
  readonly slug: string;
  readonly locale: Locale;
  readonly className?: string;
}) {
  const sheet = KIT_SHEETS[slug]?.[locale];
  if (!sheet) return null;
  const copy = DETAIL_COPY[locale].sheet;

  return (
    <figure data-kit-sheet="" className={className}>
      <div
        lang={sheet.lang}
        className={cx(
          SITE_PAPER,
          "space-y-4 px-4 py-6 text-[0.9375rem] leading-normal min-[380px]:px-5 sm:p-8 sm:text-base",
        )}
      >
        {sheet.blocks.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </div>
      <figcaption className="mt-5 max-w-[56ch] text-[0.9375rem] leading-normal text-muted-foreground text-pretty">
        {copy.from}{" "}
        <code className="font-mono [overflow-wrap:anywhere]">{sheet.path}</code>.
        {sheet.note ? ` ${sheet.note}` : null}
      </figcaption>
    </figure>
  );
}
