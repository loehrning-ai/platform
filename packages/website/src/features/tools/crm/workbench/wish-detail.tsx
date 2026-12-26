import type { Locale } from "@/lib/i18n/locale";
import { CRM_COPY } from "../crm-copy";
import type { WishId } from "../model";
import { QUERIES } from "../queries";
import { wishById } from "../wishes";

/** What the last fulfilled wish means: who reads, who writes, who decides, and the query. */
export function WishDetail({ id, locale }: { readonly id: WishId; readonly locale: Locale }) {
  const copy = CRM_COPY[locale].bench;
  const { text, query, speaker } = wishById(id);
  const { sentence, reads, writes, person, rule } = text[locale];
  const rows = [
    [copy.reads, reads],
    [copy.writes, writes],
    [copy.person, person],
  ] as const;
  return (
    <section aria-label={sentence}>
      <p className="font-bold text-[var(--day-soft)]">{copy.said[speaker]}</p>
      <h3 className="mt-1 max-w-[44ch] font-headline text-[1.375rem] font-semibold leading-[1.2] text-pretty sm:text-2xl">
        {copy.quote(sentence)}
      </h3>
      <dl className="mt-5 border-b border-[var(--day-line)]">
        {rows.map(([term, value]) => (
          <div key={term} className="grid gap-x-8 border-t border-[var(--day-line)] py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="font-bold">{term}</dt>
            <dd className="max-w-[65ch] leading-relaxed">{value}</dd>
          </div>
        ))}
      </dl>
      {/* Stays open or closed while the visitor goes from wish to wish. */}
      <details className="group">
        <summary className="inline-flex min-h-12 cursor-pointer list-none items-center font-bold underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
          {copy.query}
        </summary>
        <p className="max-w-[65ch] pb-4 pt-1 leading-relaxed">{rule}</p>
        <pre
          tabIndex={0}
          className="max-h-[28rem] overflow-auto rounded-md bg-[var(--color-inset)] p-4 font-mono text-[0.9375rem] leading-[1.55] text-[#121212] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white sm:p-6"
        >
          <code>{QUERIES[query].sql}</code>
        </pre>
      </details>
    </section>
  );
}
