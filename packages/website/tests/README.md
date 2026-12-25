# E2E Tests

Playwright suites live in `tests/e2e/` and are configured in
`playwright.config.ts`. All commands run from this package
(`packages/website`); the same commands exist at the repository root and
delegate here. Commands ending in `:built` are internal reuse commands that
are valid only after a build made in the same workspace with the same
environment (`bun run ci:browser` does it) has produced a receipt-bound,
provider-free build. A plain `bun run build` uses the
current environment and does not establish provider-free reuse. Built gates
recheck the receipt after execution and fail if source, toolchain, or immutable
build output changed while the gate was running.

## Tiers

- **Smoke (the pull-request and `main` gate):** twenty capability cases in
  `baseline-smoke.spec.ts`, selected by `tests/e2e/smoke.list`, run in Chromium
  and mobile WebKit. `bun run ci:browser` builds once, runs the privacy probe,
  then Chromium and five fresh-process WebKit batches of four cases. Both
  engines have zero retries. The capability reporter rejects omitted,
  duplicated, skipped, expected-failure or flaky cases. Update the explicit
  capability contract when deliberately changing scope; retain exhaustive
  coverage in Extended. Both locked browsers must be installed.
- **Public (full suite, weekly):** every spec on desktop Chromium (`chromium`
  project), plus the capability baseline on the iPhone 13 WebKit viewport
  (`mobile-webkit`). Phone specs in the full Chromium tier set their own phone
  context (`test.use` with a phone viewport, `isMobile` and `hasTouch`);
  specs that branch on the project's `isMobile` (for example
  `plakat-contrast`) only exercise their desktop branch there. Run locally with
  `bun run test:e2e` (desktop Chromium, builds first); narrow it with `bun run --cwd packages/website e2e:shard:built test <spec>` after a build.
  `bun run test:e2e:dev` runs against the dev server instead of a production
  build. The scheduled workflow disables retries and fails on flaky verdicts.
  Failed traces are retained. Do not remove a failing test/job or add a
  quarantine exclusion to hide a regression.
- **Konto DOM, mocked session (runs weekly):** the `konto-dom-mocked` project
  builds with three fictional-but-well-formed public Supabase variables and
  serves the endpoints the server calls during SSR from an in-process preload
  (`tests/e2e/fixtures/mock-auth-backend.cjs`), so the signed-in `/konto` DOM
  renders without any credential. Because the mock derives its user from the
  presented token's own claims, this does prove that the session cookie reaches
  the server, that the bearer token and apikey survive `@supabase/ssr` into the
  outbound call, and that the account page renders from the result. **It is not
  authentication proof:** no JWT signature is ever verified, so token refresh,
  expiry, RLS on `user_course_progress`, logout revocation, magic-link/OTP and
  Turnstile remain covered only by the live tier. It is scoped to
  `authenticated-routes.authed.spec.ts`; the datenschutz round-trips and gated
  lesson routes need a fully configured runtime (service role, region, DPA)
  that no auth-tier build carries. Run with
  `bun run test:e2e:konto-dom-mocked`.
- **Authenticated live (opt-in, fail-closed):** the `authenticated-live`
  project runs only when `E2E_AUTH_LIVE=1` and a dedicated Supabase test
  project supplies the exact nine-variable contract documented in
  [`docs/ci-contract.md`](../docs/ci-contract.md). Run with
  `bun run test:e2e:authenticated-live`; the command validates the environment
  before Playwright starts and has no mock-key fallback.
- **Release / launch gate:** tests tagged `@launch-gate` are excluded from
  every default run (`grepInvert`). They require the real service address on
  the legal pages and run only via `bun run test:e2e:release`
  (`RUN_LAUNCH_GATE=1`), after strict release-mode validation.

An additional desktop WebKit project is available locally by setting
`RUN_WEBKIT` after installing the locked WebKit build
(`bun run --cwd packages/website playwright install webkit` from the
repository root).

## Production server-log privacy probe

`bun run test:server-log-privacy` creates a fresh production build, starts that
build in a Node subprocess, and exercises the installed Next.js
`uncaughtException` and `unhandledRejection` handlers with fixed synthetic
canaries. The probe fails if either canary reaches stdout or stderr, if the
fixed redaction marker is absent, or if the separately validated structured
API log is lost.

`bun run test:server-log-privacy:built` reuses `.next` and is valid only after
`bun run ci:browser` has produced a
receipt-matching provider-free build from the same checkout. The preload is test-only, does not add or remove process
listeners, and is activated only inside the probe subprocess.

## Test selectors

Components must include data-testid attributes for test selectors:
- journey-section: The transformation journey wrapper
- journey-step: Individual journey step sentinels
- journey-step-{n}: Specific step content (0-3)
- accordion-header-{n}: Mobile accordion headers
- accordion-content-{n}: Mobile accordion content panels
- readiness-cta: The KI-Readiness inline question section
- readiness-option: Individual answer option buttons
