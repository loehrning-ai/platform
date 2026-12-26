import type { Locale } from "@/lib/i18n/locale";

export function Budget({ locale }: { readonly locale: Locale }) {
  return <p>{locale}</p>;
}
