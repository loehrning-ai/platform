import { VerificationPage } from "@/features/courses/components/kurs/verification-page";
import { getDsLocaleRegistry } from "@/features/courses/data-science/lib/content";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function DataScienceVerifizierungPage() {
  const locale = await getRequestLocale();
  (await getDsLocaleRegistry()).get(locale);
  return <VerificationPage courseSlug="data-science" locale={locale} />;
}
