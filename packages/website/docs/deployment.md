# Deployment (Vercel)

How to deploy this repository to production on Vercel. All facts below come
from the code in this tree (`scripts/validate-env.mjs`, `next.config.ts`,
`package.json`); update this file whenever those change.

## Vercel project settings

| Setting                                        | Value                   | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root Directory                                 | `packages/website`      | Bun workspace monorepo; `next` is a dependency of the nested package only.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Include source files outside of Root Directory | ON (default)            | `next.config.ts` sets `outputFileTracingRoot` to the repo root; `bun.lock` lives at the repo root; `/open-source/lizenzrichtlinie` reads `LICENSE_POLICY.md` from the repo root at build time.                                                                                                                                                                                                                                                                                                                   |
| Framework Preset                               | Next.js                 |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Install / Build command                        | pinned in `vercel.json` | `packages/website/vercel.json` sets `framework: nextjs`, `buildCommand: bun run build` (triggers `prebuild`: `validate-env`; `registry:check` and `english-routes:check` run in the CI `static` job), and `installCommand: cd ../.. && bun install --frozen-lockfile --ignore-scripts` — install must run from the repo root because `bun.lock` and the fail-closed `bunfig.toml` live there. Regenerate a reviewed legal-date change explicitly with `bun run registry:export` before commit. Keep the dashboard overrides empty so `vercel.json` wins. |
| Node.js version                                | 24.x                    | Development and CI pin 24.22.1 in `.nvmrc` and `.node-version`; the root engine range is `^24.22.1`.                                                                                                                                                                                                                                                                                                                                               |
| Fluid Compute                                  | ON (default)            | `src/proxy.ts` uses Next.js 16's Node.js proxy runtime.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## Checked preview and production pipeline

Automatic Git deployments are disabled in `vercel.json`. A branch push runs GitHub validation; creating a hosted build is a deliberate action after the exact commit passes. The commands use the operator's authenticated `gh` and `vercel` CLIs and an existing matching project link. They do not load a deployment token file or automatically create/relink a project.

```bash
bun run deploy:preview -- --wait --yes
# After the required pull-request checks and squash merge:
bun run deploy:production -- --wait --yes
```

Preview defaults to the current branch; `--ref` chooses another branch. `--sha` requires that exact current branch head. Production always uses current `main`. Both paths validate the team, project, repository, source SHA and successful GitHub Actions `verify`, and recheck the branch after waiting and before mutation.

Production creates a build with automatic domain assignment disabled. The command waits for READY, verifies its unique protected URL through `vercel curl`, and only then promotes that same production deployment. Checks cover application documents, both course languages, kit bytes and deck runtime assets pinned to the requested GitHub commit. The canonical domains are checked afterward. A preview is never promoted as a production build.

An already-current healthy production deployment succeeds without rebuilding. In-flight and staged deployments are reused. Creation and promotion are never retried automatically. A timed-out new build can be cancelled only by the invocation that created it; existing or observed builds remain untouched. `--observe` validates and checks a deployment without promotion.

Production ownership comes from both canonical `/v4/aliases` records under the linked team scope, with matching domain, project and deployment IDs. The deployment's `alias` summary can omit promoted custom domains and is not readiness evidence. Missing, conflicting or partial ownership cannot report a successful release; promotion observation only polls reads within its existing deadline.

For dependency, workflow, shared-layout, security or other broad changes:

```bash
gh workflow run nightly.yml --ref main
# Wait for Extended to pass on that exact merge commit:
bun run deploy:production -- --require-extended --wait --yes
```

No staging or smoke failure authorizes promotion. The command reports the deployment id and the error; inspect that build before taking another action. Main's existing ruleset separately enforces Verify, dependency review, CodeQL, squash pull requests and resolved review conversations. [Contributing](../../../CONTRIBUTING.md) is the complete change-to-release workflow; [CI contract](ci-contract.md) defines the test tiers and proof limits.

## Environment variables

The prebuild gate (`scripts/validate-env.mjs`) fails any Vercel production or
preview build until the required attestations are present. See `.env.example`
for the authoritative, commented list. Summary:

**Required for every Vercel build:**

- `VERCEL_DPA_CONFIRMED_AT` — `YYYY-MM-DD`, past or present. The build exits 1
  without it whenever `VERCEL=1`.

**Optional groups (all-or-nothing; a partial group fails the build):**

Disabled means every runtime, region, retention, and attestation variable for
that provider is absent or empty. A standalone compliance attestation is still
partial configuration and fails instead of surviving as stale release state.

- Supabase account core (sessions, course progress, feedback): `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`,
  `SUPABASE_SERVICE_ROLE_KEY`, `RATE_LIMIT_HMAC_SECRET`,
  `SUPABASE_REGION` (must match `^eu`),
  and `SUPABASE_DPA_CONFIRMED_AT`. Also apply `supabase/migrations/` and add the
  exact application callback, such as
  `https://loehrning.ai/auth/callback`, to Supabase Auth's redirect allow-list.
  Magic-link and Google login are separate optional readiness groups. A core
  account configuration with neither group passes validation but exposes no
  new-session method until one group is verified.
- Magic-link login additionally requires `NEXT_PUBLIC_TURNSTILE_SITE_KEY`,
  `SUPABASE_CAPTCHA_CONFIRMED_AT`, and
  `TURNSTILE_CONFIGURATION_CONFIRMED_AT`. Configure custom SMTP with German
  templates in the Supabase dashboard. Enable Cloudflare Turnstile under
  Supabase Auth > Bot and Abuse Protection with the matching server-side
  secret, restrict the widget to exact deployment hostnames, and verify one
  real Magic-link request before dating the attestations. The Turnstile secret
  belongs in Supabase, never in Vercel. Turnstile protects only the OTP request;
  the Google OAuth action does not load or submit it.
- Google login additionally requires the server-only, non-secret
  `SUPABASE_GOOGLE_OAUTH_CONFIRMED_AT` attestation set to a past-or-present
  `YYYY-MM-DD`. Keep the Google
  client ID and client secret exclusively in the Google and Supabase provider
  consoles. In Google, register the exact Supabase Auth callback shown by the
  project. In Supabase, enable the Google provider and allow-list each exact
  application callback. Complete a real Google sign-in in the target
  environment before dating the attestation. The application calls
  `signInWithOAuth` with provider `google` and a sanitized application callback;
  it requests no additional Google scopes. Keep every other social provider
  disabled. The callback verifies the exchanged user and signed AMR claim, then
  rejects and clears an OAuth session unless the Google attestation is active;
  a Magic-link attestation cannot authorize an OAuth callback.
  The visible control uses Google's current standard-gradient G asset and light
  button measurements. Recheck the current
  [Sign in with Google branding guidelines](https://developers.google.com/identity/branding-guidelines)
  during Google app verification; the attestation does not substitute for that
  external review.
- GitHub login is the third optional sign-in group and mirrors the Google one:
  it additionally requires the server-only, non-secret
  `SUPABASE_GITHUB_OAUTH_CONFIRMED_AT` attestation set to a past-or-present
  `YYYY-MM-DD`, on top of the complete account configuration. Keep the OAuth
  app's client ID and client secret exclusively in the GitHub and Supabase
  provider consoles. In GitHub, register the exact Supabase Auth callback shown
  by the project; in Supabase, enable the GitHub provider and allow-list each
  exact application callback. Complete a real GitHub sign-in in the target
  environment before dating the attestation. The application calls
  `signInWithOAuth` with provider `github` and a sanitized application
  callback, requests no additional scopes, and hides the control entirely while
  the attestation is absent. An attestation without the account configuration
  fails the build.
- The hosted cv-engine is an optional account-connected tool, off unless its
  whole group is present: `CV_ENGINE_HOSTED_URL` as an exact `loehrning.ai`
  HTTPS origin on the default port and with no path, query, fragment, or
  credentials (such as `https://cv.loehrning.ai`), the past-or-present
  `CV_ENGINE_HOSTED_CONFIRMED_AT` review marker, and the complete Supabase
  group, because the tool keeps learner documents inside the account boundary.
  A third-party host requires a code-reviewed allowlist, and an orphaned
  attestation without the origin fails the build. While the group is
  incomplete, `/konto` offers the tool as source code and a self-host guide
  only, reads no documents, and the session handoff answers 404.
- The platform's own MCP server is a separate opt-in: `MCP_SERVER_ENABLED` must
  be exactly `true` or `false` when set, and `true` additionally requires the
  complete Supabase group, because agent grants, tokens, and the audit trail
  live in the account backend. While it is off or absent, the account page
  shows no connection panel and the endpoint advertises nothing.
- With zero
  Supabase vars the site builds and runs with auth cleanly disabled.
  `NEXT_PUBLIC_*` values are inlined at build time and feed the CSP, so
  adding them later requires a redeploy.
- Generate `RATE_LIMIT_HMAC_SECRET` once per environment as
  `printf 'rlh1_%s\n' "$(openssl rand -hex 32)"`. Store it only as a server
  secret. The runtime rejects missing, unversioned, short, uppercase, or
  whitespace-bearing values and returns the existing fail-closed rate-limit
  response without logging the secret, raw identity, or derived token.
- Migration `20260730010000_retire_unkeyed_rate_limit_identifiers.sql` deletes
  only the obsolete `sha256` and `user-sha256` counter-key shapes. This creates
  an intentional one-time quota reset at the HMAC cutover; the rows are
  ephemeral abuse counters, not user content. The new
  `ip-hmac-sha256-v1`/`user-hmac-sha256-v1` prefixes prevent collisions and make
  future format migrations explicit. HMAC-secret rotation also resets active
  counters, so rotate through a controlled release and record the event. No
  schema change or backfill is required.
- Supabase URLs must use the standard
  `https://<project-ref>.supabase.co` origin. A custom domain is rejected until
  its exact origin receives a code-reviewed allowlist entry.
- Sentry runtime reporting requires at least one DSN plus the DPA and retention
  attestations. Server and browser DSNs must match when both are set.
  `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, and `SENTRY_PROJECT` form an
  all-or-nothing source-map upload group.
- Analytics: `VERCEL_TELEMETRY_ENABLED` must be exactly `true` or `false`, and
  it governs Web Analytics pageviews, Speed Insights, and the app-authored
  product events. `true` requires `VERCEL=1` and two separate past-or-present
  `YYYY-MM-DD` attestations: `VERCEL_TDDDG_ASSESSMENT_AT` for pageviews and
  Speed Insights, and `VERCEL_EVENT_ASSESSMENT_AT` for product events. Either
  date without the flag fails as an orphan, and a date in the future fails, so
  the written assessment has to exist before the deploy. Without the complete
  set, the telemetry components are not rendered and no event is sent.
  Web Analytics must additionally be switched on for the project in the Vercel
  dashboard. Until then the injected script answers 404, the SDK writes a single
  console line, and the code ships and measures nothing, which on a dashboard
  looks exactly like zero traffic.
- Operating statistics: `LOEHRNING_ADMIN_USER_ID` is the operator's own account
  id as a lowercase canonical UUID. It is server-only, must never appear in a
  `NEXT_PUBLIC_` variable (the build refuses public names containing `ADMIN` and
  public values equal to the id), and requires the complete Supabase account
  group. An email address, padding, uppercase, or a wildcard fails the build.
  Absent means the page is disabled, which is a valid state. Set it in Vercel
  Preview and Production only; never commit a value, because this repository is
  public and the id is a pseudonymous personal identifier. Changing it takes
  effect on the next deployment. Re-creating the operator account changes the
  id, and the page then denies access until the variable is updated.
- The statistics page can also show aggregate Web Analytics numbers read
  server-side from the Vercel API. `VERCEL_ANALYTICS_API_TOKEN` (a Vercel access
  token, secret) and `VERCEL_ANALYTICS_TEAM_ID` (`team_` followed by 8-64
  letters or digits) are all-or-nothing, and either one requires a valid
  `LOEHRNING_ADMIN_USER_ID`, `VERCEL_TELEMETRY_ENABLED=true`, and `VERCEL=1`.
  Neither may use a `NEXT_PUBLIC_` name. The token has team-wide authority, so
  it is handled like `SUPABASE_SERVICE_ROLE_KEY`: server-only, blanked in every
  verification process, hashed by presence only in build receipts, and blocked
  by the export secret scan. Scope it to the one team, give it an expiry, and
  rotate it like any other secret. The runtime also reads `VERCEL_PROJECT_ID`,
  which Vercel injects at build and runtime; do not set it by hand.
- Analytics activation order. Each step assumes the previous one:
  1. Switch Web Analytics on for the project in the Vercel dashboard.
  2. Merge the code.
  3. Make one Production environment change that sets
     `VERCEL_TELEMETRY_ENABLED=true`, `VERCEL_TDDDG_ASSESSMENT_AT`, and
     `VERCEL_EVENT_ASSESSMENT_AT` together.
  4. Set `LOEHRNING_ADMIN_USER_ID`, `VERCEL_ANALYTICS_API_TOKEN`, and
     `VERCEL_ANALYTICS_TEAM_ID`.
  5. Redeploy.
- Provider-backed practice is feature-flagged by `AI_NATIVE_PRACTICE_ENABLED` and
  requires the full Supabase group, the applied
  `20260813000000_add_usage_budget_counter.sql` migration with both
  `usage_budget_consume_pair` and `rate_limit_consume_multi`, positive
  `AI_NATIVE_PRACTICE_USER_DAILY_TOKEN_BUDGET` and
  `AI_NATIVE_PRACTICE_GLOBAL_DAILY_TOKEN_BUDGET`, plus an exact
  `AI_NATIVE_PRACTICE_ALLOWED_MODELS` list. `anthropic/claude-haiku-4.5`
  requires `ANTHROPIC_API_KEY`, `ANTHROPIC_DPA_CONFIRMED_AT`, and
  `ANTHROPIC_RETENTION_DAYS`. `google/gemini-2.5-flash-lite` requires the
  server-only `GEMINI_API_KEY`, `GEMINI_DPA_CONFIRMED_AT`,
  `GEMINI_PAID_TIER_CONFIRMED_AT`, and `GEMINI_RETENTION_DAYS`. Do not enable
  Gemini free-tier traffic for learner text. The paid-tier date is a
  deployer-supplied review marker; application code does not inspect or prove
  the Google billing tier. `openai/gpt-5-mini` requires the server-only
  `OPENAI_API_KEY` from a dedicated OpenAI Platform project,
  `OPENAI_DPA_CONFIRMED_AT`, and `OPENAI_RETENTION_DAYS`; the optional
  `OPENAI_PRACTICE_MODEL` pins a dated `gpt-5-mini` snapshot. Set a monthly
  spend limit on that project. A personal ChatGPT or Codex subscription cannot
  back the site. Keys never enter client code.
  Practice and AI exercise grading reserve the caller and global daily ledgers
  together in one database transaction. Authenticated traffic from both routes
  shares the `ai-model-token-day` caller namespace; anonymous grading remains
  bound to a separate pseudonymous trusted-IP quota. These values reserve
  estimated model tokens, not price, currency, provider balance, or spend.
- The real synthetic course terminal is independently feature-flagged by
  `COURSE_TERMINAL_ENABLED`. Activation requires Vercel runtime OIDC,
  `VERCEL_DPA_CONFIRMED_AT`, `COURSE_TERMINAL_POLICY_CONFIRMED_AT`, a positive
  `COURSE_TERMINAL_DAILY_RUN_BUDGET`, a reviewed immutable
  `COURSE_TERMINAL_SANDBOX_IMAGE` in `repository@sha256:<64 lowercase hex>`
  form, the full Supabase group, and the applied
  `20260813000000_add_usage_budget_counter.sql` migration. Terminal account,
  IP, and global run quotas use its service-role-only
  `rate_limit_consume_multi` RPC atomically; provider-token reservations use
  `usage_budget_consume_pair`. Run quotas count accepted runs and do not measure
  Sandbox price or spend.
  `VERCEL_OIDC_TOKEN` is runtime-injected; never place it in `.env.example` or a
  client variable. Mutable image tags and bare image names fail closed; no
  digest is guessed by source code. The route runs only each workspace's exact,
  ordered synthetic command-ID contract in a non-persistent,
  deny-all-network Sandbox and fails closed when any readiness input is absent.
  The route covers the fixed Data Science, Data Engineering, and Data
  Infrastructure programs, plus the retired repository fixture of the removed
  Codex course, which no page calls. Their browser-entered plans are not
  executable SQL and are never sent to Sandbox.

Outside CI, Vercel, and release validation, credential-free local development
can continue after a validation warning. An invalid environment containing
`SENTRY_AUTH_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`,
`GEMINI_API_KEY`, `OPENAI_API_KEY`, or `VERCEL_ANALYTICS_API_TOKEN` fails
instead because those credentials can authorize uploads, writes, or paid calls.

## Domain

Add `loehrning.ai` in the Vercel Domains tab and follow its DNS instructions
(apex A record plus `www` CNAME, or nameserver delegation). Configure
`www.loehrning.ai` to redirect to the apex. The canonical origin
`https://loehrning.ai` is hardcoded in `src/lib/seo/entity.ts` and used by
metadata, sitemap, robots and JSON-LD; no env var controls it.

## Hosted tool subdomain

One tool is designed to run outside this Vercel project: the resume editor at
`https://cv.loehrning.ai`, on a container host we operate in the EU. It is not
provisioned yet. That name has no DNS record, nothing answers on it, and the
platform side is off, so every surface still describes cv-engine as a tool you
run yourself. It is not a Vercel domain and must not be added in the Vercel
Domains tab; its A record belongs in the DNS zone at the registrar, pointing at
that host. `docs/hosted-tools.md` is the operator runbook: what runs where, the
provisioning checklist, the two database gates that have to pass before DNS
exists, what is logged, how each secret is rotated, and the running cost.

Two server-only variables gate the platform side, and they are required
together:

- `CV_ENGINE_HOSTED_URL` is the exact HTTPS origin of the hosted deployment. It
  is accepted only on a `loehrning.ai` host with no path, port, query, fragment
  or credentials, because a one-time sign-in token is handed to whatever it
  resolves to. Anything else is rejected and the capability stays off.
- `CV_ENGINE_HOSTED_CONFIRMED_AT` is a `YYYY-MM-DD` date, today or earlier. It
  records that someone actually reached the deployment and reviewed it.

Both belong in Vercel preview and production, and both sit behind the complete
Supabase account group: without accounts there is nobody to hand a session to.
With either one absent or malformed the readiness predicate returns false and
the handoff route answers 404. The Werkzeuge card on `/konto`
(`src/features/account/overview/components/werkzeuge.tsx`) reads the same
predicate: while it is false, the card offers only the repository and the
self-host guide, and no form that posts to the route. Removing the two variables
is therefore the whole rollback for the account side, one deploy and no code
change.

`/open-source` is a separate decision and separate work. It lists cv-engine as
`delivery: "internal-route"`, because the site shows an example that was rendered
ahead of time. The value is a build-time constant in
`src/features/open-source/lib/artifacts.ts` rather than an environment read, so the
sitemap, `llms.txt` and the knowledge-graph endpoint stay identical across
environments. Setting the two variables does not change that page, and must
not: switching it to `hosted-service` is a code commit, and only once
`cv.loehrning.ai` resolves and answers over TLS. The comment above that
constant lists the preconditions and the copy that has to change with it.

The platform's auth cookies stay host scoped. `AUTH_COOKIE_OPTIONS` in
`src/lib/supabase/config.ts` sets no `domain`, so the session cookie is issued
for `loehrning.ai` alone and the subdomain never receives it; a single-use token
is the only thing that crosses the host boundary. Do not widen that cookie to
`.loehrning.ai` to make a subdomain feel integrated. `httpOnly` is false because
the browser client reads the token, so a wider domain would hand a live,
script-readable platform session to every current and future `*.loehrning.ai`
host. `docs/hosted-tools.md` carries the full argument and the alternative.

## Pre-deploy verification

```
bun run verify
```

runs the same static checks, unit tests, production build and browser smoke
that CI runs (it is an alias of `bun run ci`). `docs/ci-contract.md` documents
the pipeline and the release signal.
