import { VerificationPage } from "@/features/courses/components/kurs/verification-page";
import { getAiNativeOperatorLocaleRegistry } from "@/features/courses/ai-native-operator/lib/data";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function AiNativeOperatorVerifizierungPage() {
  const locale = await getRequestLocale();
  (await getAiNativeOperatorLocaleRegistry()).get(locale);
  return <VerificationPage courseSlug="ai-native-operator" locale={locale} />;
}
