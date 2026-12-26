import type { Locale } from "@/lib/i18n/locale";

export function SimulatorPage({ locale }: { readonly locale: Locale }) {
  return <h1>{locale === "de" ? "Ablauf-Simulator" : "Workflow simulator"}</h1>;
}
