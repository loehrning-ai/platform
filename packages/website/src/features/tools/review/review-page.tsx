import type { Locale } from "@/lib/i18n/locale";

export function ReviewPage({ locale }: { readonly locale: Locale }) {
  return <h1>{locale === "de" ? "Fehler finden" : "Spot the error"}</h1>;
}
