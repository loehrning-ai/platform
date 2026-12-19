import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HOME_COPY } from "@/components/home/home-copy";
import { BrandButton } from "@/components/ui/brand-button";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

/**
 * The account band: one flat Beton sheet with the sentence about the free
 * account, a Mennige button and the author line. No selling.
 */
export function AccountBand({ locale = "de" }: { readonly locale?: Locale }) {
  const copy = HOME_COPY[locale].account;

  return (
    <div
      data-testid="home-account-band"
      className="home-reveal mb-12 border border-hairline bg-inset p-5 sm:p-6 lg:mb-16"
    >
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8">
        <p className="max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
          {copy.body}
        </p>
        <BrandButton
          href={localizeHref("/konto", locale)}
          variant="primary"
          surface="light"
          size="lg"
          prefetch={false}
          className="rounded-none shadow-none hover:translate-y-0 hover:border-foreground hover:bg-foreground hover:text-background hover:shadow-none max-sm:min-h-12 max-sm:w-full"
        >
          {copy.cta} <ArrowRight size={16} aria-hidden="true" />
        </BrandButton>
      </div>
      <p className="mt-5 border-t border-hairline pt-4 text-sm text-muted-foreground">
        <Link
          href={localizeHref("/ueber-mich", locale)}
          prefetch={false}
          className="inline-flex min-h-11 items-center border-b border-foreground font-semibold text-foreground outline-none transition-colors duration-150 hover:border-brand-orange hover:text-brand-orange"
        >
          {copy.author}
        </Link>
      </p>
    </div>
  );
}
