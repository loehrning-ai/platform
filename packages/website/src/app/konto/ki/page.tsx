import Link from "next/link";
import { redirect } from "next/navigation";
import {
  SITE_CONTAINER,
  SITE_H3,
  SITE_LINK,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { cx } from "@/components/werk/cx";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { MCP_ENDPOINT_PATH, MCP_HELP_PATH } from "@/lib/mcp/config";
import { reportApiError } from "@/lib/observability/api-error";
import { getAgentRuntimeFeatures } from "@/lib/runtime-features";
import { absoluteUrl } from "@/lib/seo/entity";
import {
  createAuthServerClient,
  getAuthenticatedUser,
} from "@/lib/supabase/auth-server";
import { fetchAccountLlmKeySummary } from "@/features/ai-access/keys/store";
import { KontoSectionFrame } from "@/features/account/overview/components/section-frame";
import {
  fetchAgentAccessEvents,
  fetchAgentTokens,
  fetchOAuthGrants,
  type AgentAccessEventView,
  type AgentTokenView,
  type OAuthGrantView,
  type RegionOutcome,
} from "@/features/ai-access/settings/lib/account-agent-data";
import { ACCOUNT_CHAT_PROVIDER } from "@/features/ai-access/settings/lib/agent-account-contract";
import { ChatWorkbench } from "@/features/ai-access/chat/components/chat-workbench";
import { KI_TEXT } from "@/features/ai-access/settings/controls";
import { GrantsPanel } from "@/features/ai-access/settings/components/grants-panel";
import { AGENT_ACCOUNT_COPY, type AgentAccountCopy } from "@/features/ai-access/settings/lib/ki-copy";
import type { StoredKeyState } from "@/features/ai-access/settings/components/key-form";
import { readLessonContext } from "@/features/ai-access/chat/lib/lesson-context";
import { formatUtcMoment } from "@/features/ai-access/settings/lib/moment";
import { TokensPanel } from "@/features/ai-access/settings/components/tokens-panel";

/**
 * /konto/ki: everything an account owner needs in order to let their own AI
 * program reach this platform, and everything they need in order to see what
 * it did afterwards.
 *
 * The page is deliberately built from independent regions. Each one is gated
 * on its own readiness predicate and carries its own empty, off, and failure
 * state, so a deployment with the agent surface on and the chat off (or the
 * reverse) renders exactly what it can actually do. Nothing here fails
 * because a neighbouring capability is missing.
 */

interface KontoKiSearchParams {
  readonly lektion?: string | string[];
}

function ActivityRegion({
  copy,
  locale,
  events,
}: {
  readonly copy: AgentAccountCopy;
  readonly locale: Locale;
  readonly events: RegionOutcome<AgentAccessEventView>;
}) {
  if (!events.ok) {
    return (
      <p role="alert" className={KI_TEXT}>
        {copy.activityUnavailable}
      </p>
    );
  }
  if (events.items.length === 0) {
    return (
      <p className={KI_TEXT}>
        {copy.activityEmpty}
      </p>
    );
  }
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[42rem] border-collapse text-left text-[1.0625rem]">
        <caption className="sr-only">{copy.activityTableLabel}</caption>
        <thead>
          <tr className="border-b border-foreground">
            {[
              copy.activityColumnMoment,
              copy.activityColumnClient,
              copy.activityColumnTool,
              copy.activityColumnResult,
              copy.activityColumnDuration,
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="py-2.5 pr-5 font-bold"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {events.items.map((event) => (
            <tr key={event.id} className="border-b border-hairline">
              <td className="py-2.5 pr-5 align-top text-muted-foreground">
                {formatUtcMoment(event.createdAt, locale) ?? event.createdAt}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-5 align-top font-mono text-[0.9375rem]">
                {event.client}
              </td>
              <td className="py-2.5 pr-5 align-top font-mono text-[0.9375rem]">
                {event.tool}
              </td>
              <td className="py-2.5 pr-5 align-top">
                {event.ok ? copy.activityOk : copy.activityFailed}
              </td>
              <td className="whitespace-nowrap py-2.5 align-top text-muted-foreground">
                {copy.activityDuration(event.durationMs)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ConnectionRegion({
  copy,
  locale,
  ready,
}: {
  readonly copy: AgentAccountCopy;
  readonly locale: Locale;
  readonly ready: boolean;
}) {
  return (
    <div className={SITE_CONTAINER}>
      <div className="grid gap-x-16 gap-y-3 border-t border-foreground py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:py-14">
        <h2 className={SITE_H3}>{copy.endpointHeading}</h2>
        {ready ? (
          <div className="min-w-0">
            <p className={KI_TEXT}>{copy.endpointBody}</p>
            <p className="mt-4 flex flex-wrap gap-x-2 text-[1.0625rem]">
              <span className="font-bold">{copy.endpointLabel}:</span>
              <code className="min-w-0 break-all font-mono max-sm:text-[0.9375rem]">
                {absoluteUrl(MCP_ENDPOINT_PATH)}
              </code>
            </p>
            <Link
              href={localizeHref(MCP_HELP_PATH, locale)}
              className={cx(SITE_LINK, "mt-2 text-[1.0625rem]")}
            >
              {copy.endpointHelpLink}
            </Link>
          </div>
        ) : (
          <div className="min-w-0">
            <p className="text-lg font-bold">{copy.endpointOffTitle}</p>
            <p className={cx(KI_TEXT, "mt-1")}>{copy.endpointOffBody}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function KiHeader({
  copy,
  locale,
}: {
  readonly copy: AgentAccountCopy;
  readonly locale: Locale;
}) {
  return (
    <PageHead title={copy.title} lead={copy.intro}>
      <Link
        href={localizeHref("/konto", locale)}
        className={cx(SITE_LINK, "text-[1.0625rem]")}
      >
        {copy.backToAccount}
      </Link>
    </PageHead>
  );
}

export default async function KontoKiPage({
  searchParams,
}: {
  readonly searchParams: Promise<KontoKiSearchParams>;
}) {
  const [locale, auth, params] = await Promise.all([
    getRequestLocale(),
    getAuthenticatedUser(),
    searchParams,
  ]);
  const copy = AGENT_ACCOUNT_COPY[locale];
  const { configured, user, error: authError } = auth;

  // An auth-backend outage returns {configured:true, user:null, error}, the
  // same shape as "logged out" minus the error. Redirecting on it would sign
  // a learner out of a page they are still entitled to see.
  if (authError) {
    reportApiError({
      route: "/konto/ki",
      step: "auth-get-user",
      error: authError,
    });
  }
  if (configured && !user && !authError) {
    const target = localizeHref("/konto/ki", locale);
    redirect(localizeHref(`/login?next=${target}`, locale));
  }

  const features = getAgentRuntimeFeatures();

  // Without a verified account there is nothing account-scoped to render, and
  // an empty audit trail would be a lie. Say the account is unreadable and
  // show only what does not depend on it.
  if (!user) {
    return (
      <>
        <KiHeader copy={copy} locale={locale} />
        <div role="alert" className={cx(SITE_CONTAINER, "pb-12 lg:pb-16")}>
          <p className="text-xl font-bold">{copy.accountUnavailableTitle}</p>
          <p className={cx(KI_TEXT, "mt-2")}>{copy.accountUnavailableBody}</p>
        </div>
        <ConnectionRegion
          copy={copy}
          locale={locale}
          ready={features.agentAccess}
        />
      </>
    );
  }

  const lesson = readLessonContext(params.lektion);

  let supabase: Awaited<ReturnType<typeof createAuthServerClient>> = null;
  try {
    supabase = await createAuthServerClient();
  } catch (error) {
    reportApiError({ route: "/konto/ki", step: "auth-create-client", error });
  }

  const unavailable = { ok: false, reason: "unavailable" } as const;
  let events: RegionOutcome<AgentAccessEventView> = unavailable;
  let tokens: RegionOutcome<AgentTokenView> = unavailable;
  let grants: RegionOutcome<OAuthGrantView> = unavailable;
  let storedKey: StoredKeyState = {
    hint: null,
    validatedAt: null,
    unavailable: true,
  };

  if (supabase) {
    const [eventsResult, tokensResult, grantsResult, keyResult] =
      await Promise.all([
        fetchAgentAccessEvents(supabase, user.id),
        fetchAgentTokens(supabase, user.id),
        features.oauthServer
          ? fetchOAuthGrants(supabase)
          : Promise.resolve<RegionOutcome<OAuthGrantView>>({
              ok: false,
              reason: "not-configured",
            }),
        features.byoChat
          ? fetchAccountLlmKeySummary(supabase, user.id, ACCOUNT_CHAT_PROVIDER)
          : Promise.resolve({ ok: true as const, summary: null }),
      ]);
    events = eventsResult;
    tokens = tokensResult;
    grants = grantsResult;
    storedKey = keyResult.ok
      ? {
          hint: keyResult.summary?.hint ?? null,
          validatedAt: keyResult.summary?.validatedAt ?? null,
          unavailable: false,
        }
      : { hint: null, validatedAt: null, unavailable: true };
  }

  const sectionLinks: readonly {
    readonly href: string;
    readonly label: string;
  }[] = [
    { href: "#konto-ki-chat", label: copy.sections.chat },
    { href: "#konto-ki-schluessel", label: copy.sections.tokens },
    { href: "#konto-ki-freigaben", label: copy.sections.grants },
    { href: "#konto-ki-aktivitaet", label: copy.sections.activity },
  ];

  return (
    <>
      <KiHeader copy={copy} locale={locale} />

      {/* Second navigation on the page: carries its own accessible name so
          it never collides with the site navigation in a role query. */}
      <nav
        aria-label={copy.sectionNavigationLabel}
        data-konto-ki-section-nav
        className={cx(
          SITE_CONTAINER,
          "flex flex-wrap items-center gap-x-8 pb-10 text-[1.0625rem]",
        )}
      >
        {sectionLinks.map((item) => (
          <Link key={item.href} href={item.href} className={SITE_LINK}>
            {item.label}
          </Link>
        ))}
      </nav>

      <ConnectionRegion
        copy={copy}
        locale={locale}
        ready={features.agentAccess}
      />

      <KontoSectionFrame
        id="konto-ki-chat"
        title={copy.chatHeading}
        intro={copy.chatIntro}
      >
        {features.byoChat ? (
          <ChatWorkbench
            locale={locale}
            ownerId={user.id}
            models={features.byoChatModels}
            initialKey={storedKey}
            lesson={lesson}
          />
        ) : (
          <>
            <p className="text-lg font-bold">{copy.chatOffTitle}</p>
            <p className={cx(KI_TEXT, "mt-1")}>{copy.chatOffBody}</p>
          </>
        )}
      </KontoSectionFrame>

      <KontoSectionFrame
        id="konto-ki-schluessel"
        title={copy.tokensHeading}
        intro={copy.tokensIntro}
      >
        <TokensPanel
          locale={locale}
          ownerId={user.id}
          initial={tokens}
          agentAccessReady={features.agentAccess}
        />
      </KontoSectionFrame>

      <KontoSectionFrame
        id="konto-ki-freigaben"
        title={copy.grantsHeading}
        intro={copy.grantsIntro}
      >
        <GrantsPanel
          locale={locale}
          ownerId={user.id}
          initial={grants}
          oauthServerReady={features.oauthServer}
        />
      </KontoSectionFrame>

      <KontoSectionFrame
        id="konto-ki-aktivitaet"
        title={copy.activityHeading}
        intro={copy.activityIntro}
      >
        <ActivityRegion copy={copy} locale={locale} events={events} />
        <p className={cx(KI_TEXT, "mt-4")}>{copy.activityRetention}</p>
      </KontoSectionFrame>
    </>
  );
}
