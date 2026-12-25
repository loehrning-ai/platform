import { CertificatePage } from "@/features/courses/components/kurs/certificate-page";
import { getAiNativeOperatorLocaleRegistry } from "@/features/courses/ai-native-operator/lib/data";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function AiNativeOperatorZertifikatPage() {
  const locale = await getRequestLocale();
  (await getAiNativeOperatorLocaleRegistry()).get(locale);
  return <CertificatePage courseSlug="ai-native-operator" locale={locale} />;
}
