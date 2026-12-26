import type { Locale } from "@/lib/i18n/locale";
import { asToday } from "./model";
import { presetWorkflow } from "./presets";
import { comparisonOf, summaryOf } from "./results/summary";
import { SimulatorApp } from "./simulator-app";
import { suggest } from "./suggest";
import "@/components/site/bands.css";

/** The first example is computed here once, so the page arrives with its result. */
export function SimulatorPage({ locale }: { readonly locale: Locale }) {
  const workflow = presetWorkflow("angebot", locale);
  return (
    <SimulatorApp
      locale={locale}
      first={{
        outcome: { workflow, comparison: comparisonOf(workflow) },
        help: { workflow, suggestions: suggest(workflow, asToday(workflow), {}, summaryOf) },
      }}
    />
  );
}
