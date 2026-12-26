import { SITE_CONTAINER } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { TEXT_BUTTON } from "../editor/field-classes";
import { SIMULATOR_COPY } from "../simulator-copy";
import { decimal, duration, pair, sameDuration, type Duration } from "./format";
import { countPair } from "./sentences";
import { PHRASES } from "./sentences-copy";
import type { Outcome } from "./use-results";

/** The three numbers that matter, at the lower edge of the window while suggestions are tried and the workflow is edited. */
export function ResultStrip({
  outcome,
  locale,
  onShow,
}: {
  readonly outcome: Outcome;
  readonly locale: Locale;
  readonly onShow: () => void;
}) {
  const { today, planned } = outcome.comparison;
  const words = PHRASES[locale].strip;
  const number = (value: number) => decimal(value, locale);
  const short = (one: Duration) => `${number(one.value)} ${words.unit[one.unit](one.value === 1)}`;
  const [hours, hoursToday] = pair(planned.hoursPerWeek, today.hoursPerWeek, locale);
  const [wrong, wrongToday] = countPair(planned.wrongPerWeek, today.wrongPerWeek, locale);
  const late = (planned.tightest?.load ?? 0) > 1;
  const now = duration(planned.medianMinutes);
  const before = duration(today.medianMinutes);
  const time =
    planned.medianMinutes < 1
      ? PHRASES[locale].atOnce
      : (today.tightest?.load ?? 0) > 1
        ? short(now)
        : sameDuration(now, before)
          ? words.same
          : words.insteadOf(now.unit === before.unit ? number(now.value) : short(now), short(before));

  const facts = [
    [words.hours, words.insteadOf(hours, `${hoursToday} ${words.hoursUnit}`), false],
    [words.time, late ? words.pile : time, late],
    [words.wrong, words.insteadOf(wrong, wrongToday), false],
  ] as const;

  return (
    <div className="sticky bottom-[calc(var(--tabbar-band-h,0px)-1px)] z-20 border-y border-foreground bg-white lg:bottom-0">
      <div className={`${SITE_CONTAINER} flex items-center justify-between gap-x-8`}>
        <dl aria-label={words.label} className="flex grow flex-wrap justify-between gap-x-3 gap-y-1 py-2 lg:justify-start lg:gap-x-10 lg:py-3">
          {facts.map(([label, value, bad]) => (
            <div key={label} className="lg:flex lg:items-baseline lg:gap-x-2.5">
              <dt className="text-[0.9375rem] leading-tight text-muted-foreground lg:text-base">{label}</dt>
              {/* A new number arrives on sky and fades to white, so the change is seen from the corner of the eye. */}
              <dd
                key={value}
                className={`whitespace-nowrap transition-colors duration-1000 starting:bg-brand-sky motion-reduce:transition-none text-[0.9375rem] font-bold sm:text-base leading-snug ${bad ? "text-brand-orange" : ""}`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <button type="button" className={`${TEXT_BUTTON} max-sm:hidden`} onClick={onShow}>
          {SIMULATOR_COPY[locale].result.show}
        </button>
      </div>
    </div>
  );
}
