import { HOME_COPY } from "@/components/home/home-copy";
import { homeFacts } from "@/lib/home/home-facts";
import type { Locale } from "@/lib/i18n/locale";

/**
 * Four facts as big numerals under the hero action. Everything but the price
 * comes from the registries (home-facts.ts); the price is the one constant.
 * Static: no count-up, nothing to wait for.
 */
export function FactStrip({ locale = "de" }: { readonly locale?: Locale }) {
  const copy = HOME_COPY[locale].hero;
  const facts = homeFacts(locale);
  const cells = [
    { key: "courses", value: String(facts.courses), label: copy.facts.courses },
    { key: "lessons", value: String(facts.lessons), label: copy.facts.lessons },
    { key: "demos", value: String(facts.demos), label: copy.facts.demos },
    { key: "price", value: copy.facts.priceValue, label: copy.facts.price },
  ] as const;

  return (
    <ul
      aria-label={copy.factsLabel}
      data-testid="home-facts"
      className="home-facts grid grid-cols-2 gap-px border border-hairline bg-hairline min-[34rem]:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"
    >
      {cells.map((cell) => (
        <li
          key={cell.key}
          data-fact={cell.key}
          className="home-fact min-w-0 bg-background px-3 py-4 sm:px-4"
        >
          <span className="block font-ui-mono text-[2rem] font-semibold leading-none tabular-nums text-foreground sm:text-[2.5rem]">
            {cell.value}
          </span>
          <span className="mt-2 block text-sm leading-snug text-muted-foreground hyphens-auto [overflow-wrap:anywhere]">
            {cell.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
