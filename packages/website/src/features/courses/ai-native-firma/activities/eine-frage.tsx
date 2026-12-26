import type { Locale } from "@/lib/i18n/locale";

export function EineFrage({ locale }: { readonly locale: Locale }) {
  return <p>{locale}</p>;
}
