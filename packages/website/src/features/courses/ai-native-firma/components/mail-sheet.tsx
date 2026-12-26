import { SITE_PAPER } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import type { Mail } from "../data/mails";

/** One mail of the week as a sheet of paper. */
export function MailSheet({ mail, locale, className }: { readonly mail: Mail; readonly locale: Locale; readonly className?: string }) {
  return (
    <figure className={cn(SITE_PAPER, "max-w-[30rem] px-5 py-4 text-[#121212]", className)}>
      <figcaption className="border-b border-[#121212]/20 pb-2 text-[0.9375rem] leading-snug">
        <span className="font-bold">{mail.subject || (locale === "de" ? "(kein Betreff)" : "(no subject)")}</span>
        <br />
        {mail.from}
      </figcaption>
      <p className="mt-3 whitespace-pre-line text-[1.0625rem] leading-normal">{mail.body}</p>
    </figure>
  );
}
