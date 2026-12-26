import type { Locale } from "@/lib/i18n/locale";

import { TestBench } from "./test-bench";

/** The kinds and grades are small; the mails load when somebody opens one. */
export function TestBauen({ locale }: { readonly locale: Locale }) {
  return <TestBench locale={locale} />;
}
