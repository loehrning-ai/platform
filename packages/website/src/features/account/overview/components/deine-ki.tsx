import Link from "next/link";
import { SITE_H3, SITE_LINK } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { isAgentAccessReady } from "@/lib/provider-readiness";
import { DEFAULT_LOCALE, localizeHref, type Locale } from "@/lib/i18n/locale";
import {
  AGENT_ACCESS_COPY,
  agentInstallSnippet,
  agentMcpEndpoint,
} from "../lib/region-copy";
import { CopyValueButton } from "./copy-value-button";
import { KONTO_TEXT, KontoSectionFrame } from "./section-frame";

/**
 * Deine KI: the connection panel for the platform's own agent access.
 *
 * The region occupies its slot in the account order after Werkzeuge and
 * renders nothing at all unless `isAgentAccessReady()` in
 * src/lib/provider-readiness.ts confirms the explicit opt-in together with the
 * complete account boundary that stores grants and the audit trail. Handing an
 * external client a view of one learner's account is not something a heading
 * may advertise before that exists, so with the capability off the region
 * emits no markup and the section nav offers no anchor for it.
 *
 * When it is on, the panel stays deliberately static: the endpoint is one
 * constant derived from the site origin, the three install snippets are the
 * same for every learner, and nothing here reads or writes account data. What
 * a connected client may actually see is decided by the grant, which lives on
 * its own page together with the audit trail.
 *
 * `locale` is optional and falls back to the default locale, so a caller that
 * renders the region while the capability is off needs no props at all. A
 * caller that can reach the enabled state passes the request locale.
 */

/**
 * Anchor id for this region. It is intentionally absent from
 * `KONTO_SECTION_IDS`: an anchor may only be offered for an element that
 * renders, and this one renders only where agent access is on.
 */
export const DEINE_KI_SECTION_ID = "konto-deine-ki";

export function DeineKiSection({
  locale = DEFAULT_LOCALE,
}: {
  readonly locale?: Locale;
} = {}) {
  if (!isAgentAccessReady()) return null;

  const copy = AGENT_ACCESS_COPY[locale];
  const endpoint = agentMcpEndpoint();

  return (
    <KontoSectionFrame
      id={DEINE_KI_SECTION_ID}
      title={copy.heading}
      intro={copy.intro}
    >
      {/* The endpoint itself. One value, copied far more often than read. */}
      <h3 className={SITE_H3}>{copy.endpointLabel}</h3>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <code className="min-w-0 break-all font-mono text-[1.0625rem]">
          {endpoint}
        </code>
        <CopyValueButton
          value={endpoint}
          label={copy.endpointCopyLabel}
          copyAction={copy.copyAction}
          copiedAction={copy.copiedAction}
        />
      </div>
      {/* The note ends with what the endpoint does before a grant exists. */}
      <p className={cx(KONTO_TEXT, "mt-3")}>
        {copy.endpointNote} {copy.status}
      </p>

      {/* One snippet per client. Three alternatives, not three steps. */}
      <h3
        id="konto-deine-ki-install"
        className={cx(SITE_H3, "mt-12 scroll-mt-24")}
      >
        {copy.installHeading}
      </h3>
      <ul className="mt-5 border-b border-hairline">
        {copy.clients.map((client) => {
          const snippet = agentInstallSnippet(client.id, endpoint);
          return (
            <li key={client.id} className="border-t border-hairline py-6">
              <p className="text-lg font-bold">{client.client}</p>
              <p className={cx(KONTO_TEXT, "mt-1")}>{client.where}</p>
              <div className="mt-3 flex flex-wrap items-start gap-x-5 gap-y-3">
                <pre className="min-w-0 max-w-full flex-1 basis-80 whitespace-pre-wrap break-words border border-hairline px-4 py-3 font-mono text-[0.9375rem] leading-relaxed">
                  <code>{snippet}</code>
                </pre>
                <CopyValueButton
                  value={snippet}
                  label={copy.snippetCopyLabel(client.client)}
                  copyAction={copy.copyAction}
                  copiedAction={copy.copiedAction}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <ul className="mt-8 space-y-4">
        {(
          [
            ["/konto/ki", copy.grantsLink, copy.grantsSummary],
            ["/hilfe/eigene-ki", copy.helpLink, copy.helpSummary],
          ] as const
        ).map(([href, label, summary]) => (
          <li key={href}>
            <Link
              href={localizeHref(href, locale)}
              className={cx(SITE_LINK, "text-[1.0625rem]")}
            >
              {label}
            </Link>
            <p className={KONTO_TEXT}>{summary}</p>
          </li>
        ))}
      </ul>
    </KontoSectionFrame>
  );
}
