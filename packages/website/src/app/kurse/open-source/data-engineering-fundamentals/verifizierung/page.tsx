import { VerificationPage } from "@/features/courses/components/kurs/verification-page";
import { getDefLocaleRegistry } from "@/features/courses/data-engineering-fundamentals/lib/content";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function DataEngineeringFundamentalsVerifizierungPage() {
  const locale = await getRequestLocale();
  (await getDefLocaleRegistry()).get(locale);
  return (
    <VerificationPage
      courseSlug="data-engineering-fundamentals"
      locale={locale}
    />
  );
}
