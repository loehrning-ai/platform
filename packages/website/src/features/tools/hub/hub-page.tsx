import type { Locale } from "@/lib/i18n/locale";

export function ToolsHubPage({ locale }: { readonly locale: Locale }) {
  return <h1>{locale === "de" ? "Werkzeuge" : "Tools"}</h1>;
}
