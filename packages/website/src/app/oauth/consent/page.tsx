import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H3,
  SITE_LINK,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { cx } from "@/components/werk/cx";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { reportApiError } from "@/lib/observability/api-error";
import { isOAuthServerReady } from "@/lib/provider-readiness";
import { createNoindexPageMetadata } from "@/lib/seo/page-metadata";
import {
  createAuthServerClient,
  getAuthenticatedUser,
} from "@/lib/supabase/auth-server";
import {
  readAuthorizationId,
  resolveAuthorizationRequest,
  type ConsentDetails,
} from "@/features/ai-access/consent/authorization";
import {
  CONSENT_COPY,
  isConsentErrorKind,
  scopeLine,
  type ConsentErrorKind,
  type ConsentPageCopy,
} from "@/features/ai-access/consent/consent-copy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createNoindexPageMetadata(CONSENT_COPY[locale].metadata);
}

/** A line across the page, the heading on the left, the facts on the right. */
const ROW_CLASS =
  "grid gap-x-16 gap-y-4 border-t border-foreground py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-12";

const NOTE_CLASS =
  "max-w-[62ch] break-words text-[1.0625rem] leading-relaxed text-muted-foreground";

function PageShell({
  copy,
  locale,
  title,
  lead,
  children,
}: {
  readonly copy: ConsentPageCopy;
  readonly locale: Locale;
  readonly title: string;
  readonly lead?: string;
  readonly children: React.ReactNode;
}) {
  return (
    <>
      <PageHead
        title={title}
        lead={lead}
        titleClassName="max-w-[18ch] break-words"
      />
      <div className={cx(SITE_CONTAINER, "pb-16 lg:pb-28")}>
        {children}
        <Link
          href={localizeHref("/konto", locale)}
          className={cx(SITE_LINK, "mt-6 text-[1.0625rem]")}
        >
          {copy.accountLink}
        </Link>
      </div>
    </>
  );
}

function ConsentError({
  copy,
  locale,
  kind,
}: {
  readonly copy: ConsentPageCopy;
  readonly locale: Locale;
  readonly kind: ConsentErrorKind;
}) {
  return (
    <PageShell copy={copy} locale={locale} title={copy.errorHeading}>
      <div role="alert" className="border-t border-foreground pt-8">
        <p className="max-w-[56ch] break-words text-xl leading-relaxed">
          {copy.errorBodies[kind]}
        </p>
        <p className={cx(NOTE_CLASS, "mt-3")}>{copy.errorNextStep}</p>
      </div>
    </PageShell>
  );
}

function RequestField({
  label,
  value,
  mono,
}: {
  readonly label: string;
  readonly value: string;
  readonly mono?: boolean;
}) {
  return (
    <div className="grid gap-x-6 gap-y-0.5 border-t border-hairline py-3 text-[1.0625rem] leading-relaxed first:border-t-0 first:pt-0 sm:grid-cols-[12rem_minmax(0,1fr)]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cx("min-w-0 break-words font-bold", mono && "break-all font-mono font-normal")}
      >
        {value}
      </dd>
    </div>
  );
}

function ConsentScreen({
  copy,
  locale,
  details,
}: {
  readonly copy: ConsentPageCopy;
  readonly locale: Locale;
  readonly details: ConsentDetails;
}) {
  const clientName = details.clientName ?? copy.clientNameUnknown;
  return (
    <PageShell
      copy={copy}
      locale={locale}
      title={copy.title}
      lead={[
        copy.introduction(clientName),
        details.userEmail ? copy.signedInAs(details.userEmail) : "",
      ]
        .join(" ")
        .trim()}
    >
      <section aria-labelledby="oauth-consent-request" className={ROW_CLASS}>
        <h2 id="oauth-consent-request" className={SITE_H3}>
          {copy.requestHeading}
        </h2>
        <div className="min-w-0">
          <dl>
            <RequestField label={copy.clientNameLabel} value={clientName} />
            <RequestField
              label={copy.clientIdLabel}
              value={details.clientId}
              mono
            />
            <RequestField
              label={copy.clientSiteLabel}
              value={details.clientSite ?? copy.clientSiteUnknown}
            />
            <RequestField
              label={copy.redirectHostLabel}
              value={details.redirectHost ?? copy.redirectHostUnknown}
              mono
            />
          </dl>
          <p className={cx(NOTE_CLASS, "mt-4")}>{copy.redirectHostNote}</p>
        </div>
      </section>

      <section aria-labelledby="oauth-consent-scopes" className={ROW_CLASS}>
        <h2 id="oauth-consent-scopes" className={SITE_H3}>
          {copy.scopesHeading}
        </h2>
        <div className="min-w-0">
          {details.scopes.length > 0 ? (
            <ul>
              {details.scopes.map((scope) => (
                <li
                  key={scope}
                  className="grid min-w-0 gap-x-6 gap-y-0.5 border-t border-hairline py-3 text-[1.0625rem] leading-relaxed first:border-t-0 first:pt-0 sm:grid-cols-[12rem_minmax(0,1fr)]"
                >
                  <span className="break-all font-mono text-muted-foreground">
                    {scope}
                  </span>
                  <span className="min-w-0 break-words">
                    {scopeLine(scope, copy)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="max-w-[62ch] break-words text-[1.0625rem] leading-relaxed">
              {copy.noScopes}
            </p>
          )}
          <p className={cx(NOTE_CLASS, "mt-4")}>{copy.platformAccess}</p>
          <p className={cx(NOTE_CLASS, "mt-3")}>{copy.tokenPower}</p>
        </div>
      </section>

      <form
        method="post"
        action="/oauth/consent/entscheidung"
        className="border-t border-foreground pt-8 lg:pt-12"
      >
        <input
          type="hidden"
          name="authorization_id"
          value={details.authorizationId}
        />
        <input type="hidden" name="sprache" value={locale} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            name="entscheidung"
            value="zustimmen"
            className={cx(SITE_BUTTON, "sm:min-w-52")}
          >
            {copy.approve}
          </button>
          <button
            type="submit"
            name="entscheidung"
            value="ablehnen"
            className={cx(SITE_BUTTON_QUIET, "sm:min-w-52")}
          >
            {copy.deny}
          </button>
        </div>
        <p className={cx(NOTE_CLASS, "mt-4")}>
          {copy.denyNote}
        </p>
      </form>
    </PageShell>
  );
}

export default async function OAuthConsentPage({
  searchParams,
}: {
  readonly searchParams: Promise<{
    readonly authorization_id?: string | string[];
    readonly fehler?: string | string[];
  }>;
}) {
  if (!isOAuthServerReady()) notFound();

  const [params, locale] = await Promise.all([
    searchParams,
    getRequestLocale(),
  ]);
  const copy = CONSENT_COPY[locale];

  // A failed decision is rendered from the redirect that carried it. Asking
  // the authorization server again would only report the same request as
  // consumed, which reads as a different problem than the one that happened.
  if (isConsentErrorKind(params.fehler)) {
    return <ConsentError copy={copy} locale={locale} kind={params.fehler} />;
  }

  // A link that names no usable request is answered before sign-in: signing in
  // would only lead back to this same message.
  const identifier = readAuthorizationId(params.authorization_id);
  if (!identifier.ok) {
    return (
      <ConsentError copy={copy} locale={locale} kind={identifier.error} />
    );
  }

  const auth = await getAuthenticatedUser();
  if (auth.error) {
    reportApiError({ step: "auth-get-user", error: auth.error });
    return (
      <ConsentError copy={copy} locale={locale} kind="backend-unavailable" />
    );
  }
  if (!auth.configured) {
    return (
      <ConsentError copy={copy} locale={locale} kind="backend-unavailable" />
    );
  }
  if (!auth.user) {
    // Sign in first, then come back to the same request. `next` carries the
    // unprefixed path; the login page localizes it for the active locale.
    // URLSearchParams does the escaping, so the request id cannot leak out of
    // the parameter it belongs to.
    const back = new URLSearchParams({
      next: `/oauth/consent?authorization_id=${identifier.authorizationId}`,
    });
    redirect(`${localizeHref("/login", locale)}?${back.toString()}`);
  }

  let supabase;
  try {
    supabase = await createAuthServerClient();
  } catch (error) {
    reportApiError({ step: "auth-create-client", error });
    return (
      <ConsentError copy={copy} locale={locale} kind="backend-unavailable" />
    );
  }
  if (!supabase) {
    return (
      <ConsentError copy={copy} locale={locale} kind="backend-unavailable" />
    );
  }

  const request = await resolveAuthorizationRequest(
    supabase,
    identifier.authorizationId,
  );
  if (request.kind === "error") {
    return <ConsentError copy={copy} locale={locale} kind={request.error} />;
  }
  // Already granted for these scopes: the authorization server produced the
  // completed redirect itself, so there is nothing left to consent to.
  if (request.kind === "redirect") redirect(request.url);

  return (
    <ConsentScreen copy={copy} locale={locale} details={request.details} />
  );
}
