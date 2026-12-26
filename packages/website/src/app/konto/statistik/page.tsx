import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H3,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { cx } from "@/components/werk/cx";
import {
  GLOBAL_ACTIVITY_FLOOR,
  MIN_REPORTABLE_COUNT,
  readAdminAggregates,
  type AdminAggregates,
  type AdminTotalMetric,
  type ReportableCount,
} from "@/features/account/statistics/analytics-aggregates";
import {
  readVercelAnalytics,
  type AnalyticsBreakdownRow,
  type AnalyticsSection,
  type VercelAnalytics,
} from "@/features/account/statistics/vercel-analytics";
import { requireAdminUser } from "@/features/account/statistics/admin-identity";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { localizeCatalog } from "@/features/courses/catalog/catalog-copy";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { reportApiError } from "@/lib/observability/api-error";
import { createNoindexPageMetadata } from "@/lib/seo/page-metadata";
import { KONTO_TEXT, KontoSectionFrame } from "@/features/account/overview/components/section-frame";
import { STATISTIK_COPY, type StatistikPageCopy } from "@/features/account/statistics/statistik-copy";

/**
 * /konto/statistik: operating statistics for the platform owner only.
 *
 * INVARIANTS
 * - Server Component only. No client component lives in this directory, so no
 *   figure is ever serialized into props at a client boundary, and there is
 *   no JSON endpoint behind the page.
 * - The owner gate runs before anything else. Only the `admin` state reads
 *   figures; both readers re-check the gate themselves.
 * - A denied visitor and a deployment without a configured owner both get the
 *   ordinary 404, so the page's existence is never confirmed to anyone else.
 * - A signed-in owner whose sign-in is older than the allowed window gets a
 *   panel, not a redirect: the login page sends a signed-in visitor straight
 *   back to `next`, so a redirect would only bounce between the two pages.
 * - No host or origin is derived from the request. Every link is a fixed
 *   internal path.
 * - The only link here is the operator card on /konto, which the server
 *   renders solely for the configured owner account and never prefetches, so
 *   the address never enters another visitor's HTML or router payload.
 *   Authentication pre-gating, private/no-store headers and the sitemap
 *   exclusion come from the protected /konto/:path* crawl contract entry.
 */

export const dynamic = "force-dynamic";

const STATISTIK_PATH = "/konto/statistik";

/** Rows separated by lines, the label on the left and its value on the right. */
const ROW_CLASS =
  "flex flex-wrap items-baseline justify-between gap-x-8 border-t border-hairline py-3";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createNoindexPageMetadata(STATISTIK_COPY[locale].metadata);
}

function loginHref(locale: Locale): string {
  const statistikHref = localizeHref(STATISTIK_PATH, locale);
  return localizeHref(`/login?next=${statistikHref}`, locale);
}

function formatCount(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale).format(value);
}

function courseTitles(locale: Locale): ReadonlyMap<string, string> {
  return new Map(
    localizeCatalog(COURSE_CATALOG, locale).map((course) => [
      course.slug,
      course.title,
    ]),
  );
}

function PageShell({
  copy,
  children,
}: {
  readonly copy: StatistikPageCopy;
  readonly children: React.ReactNode;
}) {
  return (
    <>
      <PageHead title={copy.title} lead={copy.intro} titleClassName="break-words" />
      {children}
    </>
  );
}

function UnavailablePanel({ copy }: { readonly copy: StatistikPageCopy }) {
  return (
    <div role="alert" className={cx(SITE_CONTAINER, "pb-20 lg:pb-32")}>
      <h2 className={SITE_H3}>{copy.unavailableTitle}</h2>
      <p className={cx(KONTO_TEXT, "mt-2")}>{copy.unavailableBody}</p>
    </div>
  );
}

function ReauthPanel({
  copy,
  locale,
}: {
  readonly copy: StatistikPageCopy;
  readonly locale: Locale;
}) {
  return (
    <div
      className={cx(SITE_CONTAINER, "pb-20 lg:pb-32")}
      data-testid="statistik-reauth"
    >
      <h2 className={SITE_H3}>{copy.reauthTitle}</h2>
      <p className={cx(KONTO_TEXT, "mt-2")}>{copy.reauthBody}</p>
      <p className="mt-7 text-lg font-bold">{copy.reauthSignOutStep}</p>
      <form action="/auth/logout" method="post" className="mt-3">
        <button type="submit" className={SITE_BUTTON}>
          {copy.reauthSignOut}
        </button>
      </form>
      <p className="mt-7 text-lg font-bold">{copy.reauthSignInStep}</p>
      {/* A plain anchor, not next/link: nothing on this page is prefetched. */}
      <a
        href={loginHref(locale)}
        className={cx(SITE_BUTTON_QUIET, "mt-3")}
      >
        {copy.reauthSignIn}
      </a>
    </div>
  );
}

function CountTable({
  caption,
  valueColumn,
  countColumn,
  rows,
  locale,
  monospaceValues = false,
}: {
  readonly caption: string;
  readonly valueColumn: string;
  readonly countColumn: string;
  readonly rows: readonly { readonly label: string; readonly count: number }[];
  readonly locale: Locale;
  readonly monospaceValues?: boolean;
}) {
  return (
    <div className="mt-3 w-full overflow-x-auto">
      <table className="w-full border-collapse text-left text-[1.0625rem]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-foreground">
            <th scope="col" className="py-2.5 pr-4 font-bold">
              {valueColumn}
            </th>
            <th scope="col" className="py-2.5 text-right font-bold">
              {countColumn}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-hairline">
              <td
                className={cx(
                  "py-2.5 pr-4",
                  monospaceValues && "break-all font-mono text-[0.9375rem]",
                )}
              >
                {row.label}
              </td>
              <td className="py-2.5 text-right tabular-nums">
                {formatCount(row.count, locale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function totalValue(
  value: ReportableCount | undefined,
  copy: StatistikPageCopy,
  locale: Locale,
): string {
  if (value === undefined) return copy.metricUnavailable;
  if (value === "suppressed") return copy.suppressed;
  return formatCount(value, locale);
}

function PlatformFigures({
  aggregates,
  copy,
  locale,
}: {
  readonly aggregates: AdminAggregates;
  readonly copy: StatistikPageCopy;
  readonly locale: Locale;
}) {
  if (aggregates.state === "unavailable") {
    return (
      <p role="alert" className={KONTO_TEXT}>
        {copy.platformUnavailable}
      </p>
    );
  }
  if (aggregates.state === "insufficient-data") {
    return (
      <p className={KONTO_TEXT} data-testid="statistik-insufficient">
        {copy.insufficientData}
      </p>
    );
  }

  const titles = courseTitles(locale);
  const totals = Object.entries(copy.totalLabels) as [AdminTotalMetric, string][];
  return (
    <>
      <dl aria-label={copy.totalsLabel} className="border-b border-hairline">
        {totals.map(([metric, label]) => (
          <div key={metric} className={ROW_CLASS}>
            <dt className="text-[1.0625rem]">{label}</dt>
            <dd
              className={
                typeof aggregates.totals[metric] === "number"
                  ? "text-xl font-bold tabular-nums"
                  : "text-[1.0625rem] text-muted-foreground"
              }
            >
              {totalValue(aggregates.totals[metric], copy, locale)}
            </dd>
          </div>
        ))}
      </dl>
      <h3 className={cx(SITE_H3, "mt-12")}>{copy.coursesHeading}</h3>
      {aggregates.courses.length === 0 ? (
        <p className={cx(KONTO_TEXT, "mt-3")}>{copy.coursesNone}</p>
      ) : (
        <CountTable
          caption={copy.coursesHeading}
          valueColumn={copy.courseColumn}
          countColumn={copy.countColumn}
          rows={aggregates.courses.map(({ slug, count }) => ({
            label: titles.get(slug) ?? slug,
            count,
          }))}
          locale={locale}
        />
      )}
      {aggregates.coursesIncomplete ? (
        <p className={cx(KONTO_TEXT, "mt-3")}>{copy.coursesIncomplete}</p>
      ) : null}
    </>
  );
}

function PlatformSection({
  aggregates,
  copy,
  locale,
}: {
  readonly aggregates: AdminAggregates;
  readonly copy: StatistikPageCopy;
  readonly locale: Locale;
}) {
  return (
    <KontoSectionFrame id="statistik-plattform" title={copy.platformHeading}>
      <PlatformFigures aggregates={aggregates} copy={copy} locale={locale} />
      <ul className={cx(KONTO_TEXT, "mt-10 list-disc space-y-1.5 pl-5")}>
        <li>{copy.accountTotalsNote}</li>
        <li>{copy.ownerRowsNote}</li>
        <li>{copy.thresholdNote(GLOBAL_ACTIVITY_FLOOR, MIN_REPORTABLE_COUNT)}</li>
      </ul>
    </KontoSectionFrame>
  );
}

function BreakdownBlock({
  heading,
  valueColumn,
  section,
  label,
  copy,
  locale,
  monospaceValues = false,
}: {
  readonly heading: string;
  readonly valueColumn: string;
  readonly section: AnalyticsSection<readonly AnalyticsBreakdownRow[]>;
  readonly label: (value: string) => string;
  readonly copy: StatistikPageCopy;
  readonly locale: Locale;
  readonly monospaceValues?: boolean;
}) {
  return (
    <div className="mt-12">
      <h3 className={SITE_H3}>{heading}</h3>
      {section.state === "unavailable" ? (
        <p role="status" className={cx(KONTO_TEXT, "mt-3")}>
          {copy.sectionUnavailable}
        </p>
      ) : section.data.length === 0 ? (
        <p className={cx(KONTO_TEXT, "mt-3")}>{copy.sectionEmpty}</p>
      ) : (
        <CountTable
          caption={heading}
          valueColumn={valueColumn}
          countColumn={copy.countColumn}
          rows={section.data.map(({ value, count }) => ({
            label: label(value),
            count,
          }))}
          locale={locale}
          monospaceValues={monospaceValues}
        />
      )}
    </div>
  );
}

function ReachFigures({
  analytics,
  copy,
  locale,
}: {
  readonly analytics: VercelAnalytics;
  readonly copy: StatistikPageCopy;
  readonly locale: Locale;
}) {
  if (analytics.state === "disabled") {
    return <p className={KONTO_TEXT}>{copy.reachDisabled}</p>;
  }
  if (analytics.state === "not-enabled") {
    return <p className={KONTO_TEXT}>{copy.reachNotEnabled}</p>;
  }

  const titles = courseTitles(locale);
  const courseTitle = (slug: string) => titles.get(slug) ?? slug;
  const identity = (value: string) => value;
  const { totals } = analytics;
  return (
    <>
      <p className={cx(KONTO_TEXT, "mt-3")}>
        {copy.reachIntro(analytics.windowDays)}
      </p>
      {totals.state === "unavailable" ? (
        <p role="status" className={KONTO_TEXT}>
          {copy.sectionUnavailable}
        </p>
      ) : (
        <dl
          aria-label={copy.reachTotalsLabel}
          className="mt-6 border-b border-hairline"
        >
          {(
            [
              [copy.pageviews, totals.data.pageviews],
              [copy.visitors, totals.data.visitors],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className={ROW_CLASS}>
              <dt className="text-[1.0625rem]">{label}</dt>
              <dd className="text-xl font-bold tabular-nums">
                {formatCount(value, locale)}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <BreakdownBlock
        heading={copy.routesHeading}
        valueColumn={copy.routeColumn}
        section={analytics.routes}
        label={identity}
        copy={copy}
        locale={locale}
        monospaceValues
      />
      <BreakdownBlock
        heading={copy.eventsHeading}
        valueColumn={copy.eventColumn}
        section={analytics.events}
        label={identity}
        copy={copy}
        locale={locale}
        monospaceValues
      />
      <BreakdownBlock
        heading={copy.courseStartsHeading}
        valueColumn={copy.courseColumn}
        section={analytics.courseStarts}
        label={courseTitle}
        copy={copy}
        locale={locale}
      />
      <BreakdownBlock
        heading={copy.lessonCompletionsHeading}
        valueColumn={copy.courseColumn}
        section={analytics.lessonCompletions}
        label={courseTitle}
        copy={copy}
        locale={locale}
      />
      <BreakdownBlock
        heading={copy.courseCompletionStepsHeading}
        valueColumn={copy.stepColumn}
        section={analytics.courseCompletionSteps}
        label={identity}
        copy={copy}
        locale={locale}
        monospaceValues
      />
      <p className={cx(KONTO_TEXT, "mt-6")}>
        {copy.reachThresholdNote(MIN_REPORTABLE_COUNT)}
      </p>
    </>
  );
}

function ReachSection({
  analytics,
  copy,
  locale,
}: {
  readonly analytics: VercelAnalytics;
  readonly copy: StatistikPageCopy;
  readonly locale: Locale;
}) {
  return (
    <KontoSectionFrame id="statistik-reichweite" title={copy.reachHeading}>
      <ReachFigures analytics={analytics} copy={copy} locale={locale} />
    </KontoSectionFrame>
  );
}

export default async function KontoStatistikPage() {
  // The gate is the first await: nothing else runs before the request is
  // classified.
  const gate = await requireAdminUser();
  const locale = await getRequestLocale();
  const copy = STATISTIK_COPY[locale];

  if (gate === "denied" || gate === "disabled") notFound();
  if (gate === "signed-out") redirect(loginHref(locale));
  if (gate === "unavailable") {
    reportApiError({
      route: STATISTIK_PATH,
      step: "auth-verify-session",
      error: new Error("admin_gate_unavailable"),
    });
    return (
      <PageShell copy={copy}>
        <UnavailablePanel copy={copy} />
      </PageShell>
    );
  }
  if (gate === "reauth") {
    return (
      <PageShell copy={copy}>
        <ReauthPanel copy={copy} locale={locale} />
      </PageShell>
    );
  }

  const [aggregates, analytics] = await Promise.all([
    readAdminAggregates(),
    readVercelAnalytics({ now: new Date() }),
  ]);
  // Both readers re-check the gate. A null here means that check disagreed,
  // so the page fails closed exactly like a denied visitor.
  if (aggregates === null || analytics === null) notFound();

  return (
    <PageShell copy={copy}>
      <PlatformSection aggregates={aggregates} copy={copy} locale={locale} />
      <ReachSection analytics={analytics} copy={copy} locale={locale} />
    </PageShell>
  );
}
