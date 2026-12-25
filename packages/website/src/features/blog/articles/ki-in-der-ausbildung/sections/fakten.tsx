import { Rich } from "./rich";
import { copyFor, type SectionProps } from "./shared";

/** Who the article is for, how current it is, and what you may do with the list. */
export function Fakten({ locale, context }: SectionProps) {
  return (
    <dl className="art-facts">
      {copyFor(locale).facts.map((fact) => (
        <div key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>
            <Rich source={fact.value} context={context} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
