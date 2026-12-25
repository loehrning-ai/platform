import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ContentsNav, TEXT_GRID } from "@/components/site/text-layout";
import { SITE_CONTAINER, SITE_H3, SITE_LINK } from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { CommandCopyButton } from "@/features/open-source/components/command-copy-button";
import { AGENT_HELP_PATH } from "@/lib/mcp/open-with-your-ai-copy";
import {
  ACCOUNT_CHAT_MAX_MESSAGE_BYTES,
  ACCOUNT_CHAT_MAX_TOOL_CALLS,
  ACCOUNT_CHAT_USER_RATE_LIMIT_MAX,
} from "@/features/ai-access/chat/lib/config";
import {
  MAX_ACTIVE_TOKENS,
  TOKEN_NAME_MAX_LENGTH,
} from "@/features/ai-access/settings/lib/agent-account-contract";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import {
  MCP_ENDPOINT_PATH,
  MCP_MAX_OUTPUT_BYTES,
  MCP_RATE_LIMIT_MAX,
  MCP_SEARCH_MAX_QUERY_LENGTH,
  MCP_SEARCH_RESULT_LIMIT,
} from "@/lib/mcp/config";
import { MCP_TOOLS } from "@/features/ai-access/mcp/tools/registry";
import {
  getAgentRuntimeFeatures,
  type AgentRuntimeFeatures,
} from "@/lib/runtime-features";
import { absoluteUrl } from "@/lib/seo/entity";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";
import {
  AGENT_HELP_COPY,
  AGENT_HELP_SECTION_IDS,
  AGENT_HELP_SECTION_ORDER,
  type AgentHelpCopy,
  type AgentHelpSectionKey,
  type AgentHelpWalkthrough,
} from "@/features/ai-access/help/eigene-ki-copy";

const PATH = AGENT_HELP_PATH;
const ACCOUNT_AGENT_PATH = "/konto/ki";

/** The shared copy button in this page's type: Figtree, sentence case. */
const COPY_BUTTON =
  "rounded-md font-sans! text-base! normal-case! tracking-normal!";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = AGENT_HELP_COPY[locale].metadata;
  const localizedPath = localizeHref(PATH, locale);
  const metadata = createPublicPageMetadata({
    title: copy.title,
    description: copy.description,
    path: localizedPath,
    locale,
  });

  return {
    ...metadata,
    alternates: {
      ...buildLocaleAlternates(PATH, contentLocalesForPath(PATH)),
      canonical: localizedPath,
    },
    openGraph: metadata.openGraph
      ? {
          ...metadata.openGraph,
          locale: locale === "de" ? "de_DE" : "en_GB",
        }
      : metadata.openGraph,
  };
}

function Section({
  sectionKey,
  copy,
  children,
}: {
  readonly sectionKey: AgentHelpSectionKey;
  readonly copy: AgentHelpCopy;
  readonly children: ReactNode;
}) {
  const id = AGENT_HELP_SECTION_IDS[sectionKey];
  const headingId = `${id}-titel`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="min-w-0 border-t border-foreground pb-12 pt-5 last:pb-0"
    >
      <h2 id={headingId} className={`${SITE_H3} sm:text-3xl`}>
        {copy.sectionTitles[sectionKey]}
      </h2>
      <div className="mt-4 max-w-[60ch] space-y-4">{children}</div>
    </section>
  );
}

function Steps({ steps }: { readonly steps: readonly string[] }) {
  return (
    <ol className="ml-6 list-decimal space-y-2 marker:font-bold">
      {steps.map((step) => (
        <li key={step} className="break-words pl-1">
          {step}
        </li>
      ))}
    </ol>
  );
}

function Facts({ facts }: { readonly facts: readonly string[] }) {
  return (
    <ul className="ml-5 list-disc space-y-2">
      {facts.map((fact) => (
        <li key={fact} className="break-words pl-1">
          {fact}
        </li>
      ))}
    </ul>
  );
}

function Snippet({
  label,
  code,
  locale,
}: {
  readonly label: string;
  readonly code: string;
  readonly locale: Locale;
}) {
  return (
    <div className="min-w-0 py-2">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <p className="font-bold">{label}</p>
        <CommandCopyButton
          command={code}
          label={label}
          locale={locale}
          className={COPY_BUTTON}
        />
      </div>
      <pre className="mt-3 whitespace-pre-wrap rounded-md border border-border p-4 font-mono text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]">
        {code}
      </pre>
    </div>
  );
}

function Walkthrough({
  sectionKey,
  copy,
  walkthrough,
  serverUrl,
  locale,
}: {
  readonly sectionKey: AgentHelpSectionKey;
  readonly copy: AgentHelpCopy;
  readonly walkthrough: AgentHelpWalkthrough;
  readonly serverUrl: string;
  readonly locale: Locale;
}) {
  return (
    <Section sectionKey={sectionKey} copy={copy}>
      <p>{walkthrough.intro}</p>
      <Steps steps={walkthrough.steps} />
      <Snippet
        label={walkthrough.snippetLabel}
        code={walkthrough.snippet(serverUrl)}
        locale={locale}
      />
      <p>{walkthrough.note}</p>
    </Section>
  );
}

function AccountLink({
  label,
  locale,
}: {
  readonly label: string;
  readonly locale: Locale;
}) {
  return (
    <p>
      <Link
        href={localizeHref(ACCOUNT_AGENT_PATH, locale)}
        prefetch={false}
        className={SITE_LINK}
      >
        {label}
      </Link>
    </p>
  );
}

function StateNote({
  title,
  body,
}: {
  readonly title: string;
  readonly body: string;
}) {
  return (
    <p>
      <strong>{title} </strong>
      {body}
    </p>
  );
}

function AgentHelpContent({
  locale,
  features,
}: {
  readonly locale: Locale;
  readonly features: AgentRuntimeFeatures;
}) {
  const copy = AGENT_HELP_COPY[locale];
  const serverUrl = absoluteUrl(MCP_ENDPOINT_PATH);
  const status = features.agentAccess ? copy.statusReady : copy.statusOff;

  return (
    <article className="pb-20 lg:pb-28" data-agent-help>
      <PageHead title={copy.title} lead={copy.intro} titleClassName="max-w-[14ch]">
        <p className="text-lg">{copy.endpointLabel}</p>
        <div className="mt-2 flex max-w-[44rem] flex-wrap items-center gap-x-5 gap-y-3 border-y border-foreground py-3">
          <code className="min-w-0 flex-1 basis-64 break-all font-mono text-lg">
            {serverUrl}
          </code>
          <CommandCopyButton
            command={serverUrl}
            label={copy.endpointLabel}
            locale={locale}
            className={COPY_BUTTON}
          />
        </div>
        <p className="mt-4 max-w-[60ch] text-[1.0625rem] leading-relaxed">
          <strong>{status.title} </strong>
          {status.body}
        </p>
      </PageHead>

      <div className={`${SITE_CONTAINER} ${TEXT_GRID} gap-y-12`}>
        <ContentsNav
          label={copy.indexLabel}
          items={AGENT_HELP_SECTION_ORDER.map((key) => ({
            href: localizeHref(`${PATH}#${AGENT_HELP_SECTION_IDS[key]}`, locale),
            title: copy.sectionTitles[key],
          }))}
        />

        <div className="min-w-0 text-[1.0625rem] leading-relaxed">
          <Section sectionKey="overview" copy={copy}>
            <p>{copy.overview.intro}</p>
            <Facts facts={copy.overview.facts(MCP_TOOLS.length)} />
            <StateNote
              title={copy.overview.readOnlyTitle}
              body={copy.overview.readOnlyBody}
            />
          </Section>

          <Walkthrough
            sectionKey="desktop"
            copy={copy}
            walkthrough={copy.desktop}
            serverUrl={serverUrl}
            locale={locale}
          />
          <Walkthrough
            sectionKey="code"
            copy={copy}
            walkthrough={copy.code}
            serverUrl={serverUrl}
            locale={locale}
          />
          <Walkthrough
            sectionKey="codex"
            copy={copy}
            walkthrough={copy.codex}
            serverUrl={serverUrl}
            locale={locale}
          />

          <Section sectionKey="tokens" copy={copy}>
            <p>{copy.tokens.intro}</p>
            <Steps steps={copy.tokens.steps} />
            <Snippet
              label={copy.tokens.snippetLabel}
              code={copy.tokens.snippet(serverUrl)}
              locale={locale}
            />
            <p>{copy.tokens.format}</p>
            <p>{copy.tokens.bearerActive}</p>
            {copy.tokens.bearerPending ? (
              <p>{copy.tokens.bearerPending}</p>
            ) : null}
            {features.oauthServer ? null : <p>{copy.tokens.oauthPending}</p>}
            {features.agentAccess ? (
              <AccountLink label={copy.tokens.accountLink} locale={locale} />
            ) : null}
          </Section>

          <Section sectionKey="chat" copy={copy}>
            <p>{copy.chat.intro}</p>
            {features.byoChat ? (
              <>
                <Steps steps={copy.chat.steps} />
                <p>{copy.chat.cost}</p>
                <p>{copy.chat.transcript}</p>
                <p>
                  {copy.chat.limits(
                    ACCOUNT_CHAT_USER_RATE_LIMIT_MAX,
                    ACCOUNT_CHAT_MAX_TOOL_CALLS,
                  )}
                </p>
                <AccountLink label={copy.chat.accountLink} locale={locale} />
              </>
            ) : (
              <StateNote title={copy.chat.offTitle} body={copy.chat.offBody} />
            )}
          </Section>

          <Section sectionKey="addresses" copy={copy}>
            <p>{copy.addresses.intro}</p>
            <dl className="border-b border-hairline">
              {copy.addresses.examples.map((example) => (
                <div
                  key={example.uri}
                  className="grid gap-x-6 border-t border-hairline py-3 sm:grid-cols-[9.5rem_minmax(0,1fr)]"
                >
                  <dt>{example.label}</dt>
                  <dd>
                    <code className="break-all font-mono text-base">
                      {example.uri}
                    </code>
                  </dd>
                </div>
              ))}
            </dl>
            <p>{copy.addresses.localeNote}</p>
            <p>{copy.addresses.islandNote}</p>
          </Section>

          <Section sectionKey="limits" copy={copy}>
            <p>{copy.limits.intro}</p>
            <Facts
              facts={[
                copy.limits.requests(MCP_RATE_LIMIT_MAX),
                copy.limits.output(MCP_MAX_OUTPUT_BYTES / 1024),
                copy.limits.search(
                  MCP_SEARCH_RESULT_LIMIT,
                  MCP_SEARCH_MAX_QUERY_LENGTH,
                ),
                copy.limits.chat(
                  ACCOUNT_CHAT_USER_RATE_LIMIT_MAX,
                  ACCOUNT_CHAT_MAX_MESSAGE_BYTES / 1024,
                ),
                copy.limits.tokens(MAX_ACTIVE_TOKENS, TOKEN_NAME_MAX_LENGTH),
              ]}
            />
            <p>{copy.limits.unavailable}</p>
          </Section>

          <Section sectionKey="privacy" copy={copy}>
            <p>{copy.privacy.intro}</p>
            <Facts
              facts={[...copy.privacy.logged, ...copy.privacy.notLogged]}
            />
            <p>{copy.privacy.revoke}</p>
            {features.agentAccess ? (
              <AccountLink label={copy.privacy.accountLink} locale={locale} />
            ) : null}
          </Section>

          <p className="mt-12 border-t border-foreground pt-4">
            <Link
              href={localizeHref("/hilfe", locale)}
              prefetch={false}
              className={SITE_LINK}
            >
              {copy.backToHelp}
            </Link>
          </p>
        </div>
      </div>
    </article>
  );
}

export default async function EigeneKiHelpPage() {
  const locale = await getRequestLocale();
  return (
    <AgentHelpContent locale={locale} features={getAgentRuntimeFeatures()} />
  );
}
