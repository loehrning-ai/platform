import type { Locale } from "@/lib/i18n/locale";

export function CrmBauen({ locale }: { readonly locale: Locale }) {
  return <p>{locale}</p>;
}
