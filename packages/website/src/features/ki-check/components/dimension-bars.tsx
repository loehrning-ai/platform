import type { DimensionResult } from "@/features/ki-check/lib/types";

/**
 * One row per topic: its name, what it covers, and the value as a bar, a
 * number and a word. The bar repeats the number, so it is hidden from screen
 * readers.
 */
export function DimensionBars({
  dimensions,
  valueLabel,
}: {
  readonly dimensions: readonly DimensionResult[];
  readonly valueLabel: (score: number) => string;
}) {
  return (
    <ul className="border-b border-hairline" data-ki-check-values>
      {dimensions.map((dimension) => {
        const score = Math.round(dimension.normalizedScore);
        return (
          <li
            key={dimension.id}
            className="grid gap-x-16 gap-y-3 border-t border-hairline py-5 lg:grid-cols-2 lg:items-center"
          >
            <div>
              <h3 className="text-xl font-semibold leading-snug">
                {dimension.name}
              </h3>
              {dimension.description ? (
                <p className="mt-1 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
                  {dimension.description}
                </p>
              ) : null}
            </div>
            <div>
              <p className="flex flex-wrap justify-between gap-x-6 text-[1.0625rem]">
                <span className="font-bold">{dimension.ratingLabel}</span>
                <span className="tabular-nums text-muted-foreground">
                  {valueLabel(score)}
                </span>
              </p>
              <div aria-hidden="true" className="mt-2 h-2 bg-track">
                <div
                  className="h-full bg-brand-cobalt"
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
