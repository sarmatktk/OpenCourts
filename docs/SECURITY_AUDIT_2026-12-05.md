# OpenCourts security audit — 2026-12-05

## Scope and limits

Reviewed the Pages static frontend and build rules, Pages Preview API bridge, Production API Worker, API route/lib code, D1 migrations and data access, R2 media access, authentication integrations, and iOS/Android API clients. This is a source review plus local verification, not a penetration test or full Cloudflare account configuration review. The API and Pages security changes are now released to Production; CSP remains Report-Only.

The canonical checkout was preserved. It remains on `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`; before this work it had no staged changes, existing unstaged edits in the iOS app and four docs, and existing untracked schedule-related files. Those paths were not edited. Security changes are isolated in three new worktrees:

| Boundary | Branch | Base commit | Worktree |
|---|---|---|---|
| Pages | `feature/security-pages-20261205` | `6cb5905d4b3c85721574b8a9c2de5459437fc7d7` | `/private/tmp/opencourts-security-pages-20261205` |
| API Worker | `feature/security-api-20261205` | `38c0eefe1c23d3c746a77575fb2c124e32d6db13` | `/private/tmp/opencourts-security-api-20261205` |
| Report | `docs/security-audit-20261205` | `6cb5905d4b3c85721574b8a9c2de5459437fc7d7` | `/private/tmp/opencourts-security-docs-20261205` |

These are review candidates, not deployable combined releases. Their exact tested revisions and results are recorded below after verification.

## Findings summary

| ID | Severity | Status | Finding |
|---|---|---|---|
| OC-01 | Moderate (P2) | Confirmed live; fixed in Production API and Pages | Missing clickjacking protections on the site/API responses |
| OC-02 | Moderate (P2) | Confirmed live; CSP Report-Only now in Production | No CSP on the website |
| OC-03 | Low (P3) | Confirmed live initially; fixed and verified in Production Pages | Wildcard CORS on the homepage |
| OC-04 | Low (P3) | Confirmed live; compatibility policy added to Pages candidate | COOP absent |
| OC-05 | Moderate (P2, conditional) | Authentication edge rule verified active by owner; other API routes remain unverified | Auth and upstream-heavy public API abuse protection may depend on edge rate-limit rules |
| OC-06 | Low (P3, conditional) | Production smoke checks passed for reported flows; CSP Report-Only violations identified | CSP reporting and remaining application flows |
| OC-07 | High (P1) | Confirmed in lockfile; fixed in Pages/API candidate lockfiles | Four fixable high/critical advisories in development tooling dependencies |

No confirmed SQL injection, stored/reflected XSS, private-resource authorization bypass, or checked-in production secret was found in this source review. That is not proof these classes are absent from all runtime paths.

## Detailed evidence and changes

### OC-01 — Clickjacking protection missing (Moderate / P2, confirmed)

**Evidence:** The live response review supplied for this audit found no `X-Frame-Options`. The Pages `_headers` source had no framing policy. The API Worker returned handler responses, 404s and 405s without a Worker-wide frame header. The generated native authorization page already uses an enforced CSP with `frame-ancestors 'none'` in `functions/lib/native-auth.ts`.

**Changes:** Pages candidate sets `X-Frame-Options: DENY` on static responses in `public/_headers`. API candidate wraps every Worker result, including 404/405/error responses, with `X-Frame-Options: DENY` in `backend/api-worker.ts`. Existing native-auth CSP remains unchanged.

**Verification:** Preview static pages and the Production Worker return `X-Frame-Options: DENY`. A native authorization page browser check remains outstanding. `DENY` intentionally prevents all embedding; if a legitimate embed integration is introduced, revisit the policy.

### OC-02 — No CSP (Moderate / P2, confirmed)

**Evidence:** Live response review initially found no CSP. The Production homepage now returns a `Content-Security-Policy-Report-Only` response header (confirmed by a read-only live header check). The owner supplied Safari Console output from `opencourts.us`; violations identify `fonts.googleapis.com` for styles, `fonts.gstatic.com` for font files, and `static.cloudflareinsights.com` for Cloudflare Web Analytics. Repeated font-file violations are duplicate requests. The browser also notes no reporting destination is configured; there is no `Reporting-Endpoints` header or collector. The console nevertheless displays the observed Report-Only violations. The native authorization page already has a separate restrictive enforced CSP.

**Changes:** Pages candidate adds `Content-Security-Policy-Report-Only` with a narrow initial allowlist covering the observed site resources, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and a future `frame-ancestors 'none'` directive. The policy does not enforce or block application resources. Inline styles remain allowed for MapLibre-generated style attributes; inline scripts and `unsafe-eval` are not allowed by this candidate policy.

**Important limitation:** There is no report collector or `report-to` endpoint in this change. Browsers can show violations in developer tools, but centralized violation telemetry is not yet available. Also, `frame-ancestors` is not enforced by Report-Only; the active `X-Frame-Options: DENY` header supplies clickjacking protection during this phase. See [MDN’s CSP guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) and [W3C CSP Level 3](https://www.w3.org/TR/CSP3/).

**Observed-resource update:** Pages-only commit `e459c5926f5e8cc6e74fa114ecf86fb1b9036636` adds `https://fonts.googleapis.com` to `style-src`, `https://fonts.gstatic.com` to `font-src`, and `https://static.cloudflareinsights.com` to `script-src`. It remains Report-Only. `npm ci`, `npm run build:frontend:preview`, and `git diff --check` passed. The commit was pushed to `feature/play-together` and manually published to Pages Preview deployment `174323f5-936f-46de-81d7-3a1b5e54cf61`; the stable alias returned the updated header. The automatic Git-triggered deployment `bd1a35f1-4b4c-4cb5-915d-410d3bb30928` was marked Active but the stable alias continued serving its previous header, so the already-built Preview artifact was published manually under the documented fallback condition. The immutable deployment hostname returned 404; verification used the stable Preview alias. `GET /`, `/play-together/`, and Preview `/api/auth/me` returned HTTP 200. No Production deployment occurred. Review these third-party dependencies and CSP messages across more pages before considering enforcement.

**Safe enforcement plan:** Test this candidate on Pages Preview across court discovery/map, weather, account pages, Google and Apple sign-in, Play Together games/groups/discussions/chats, photos, and install flows. Add a privacy-conscious, size-limited and abuse-limited report collector before relying on aggregate reports; redact query strings and avoid storing report bodies containing user data. Fix observed violations and repeat Preview tests, including iOS and Android wrappers. Then enforce the policy on Preview, review another full cycle, and only then propose a separate Production Pages release. Remove inline style allowance only after MapLibre and UI behavior work without it. No Production CSP enforcement is included in the current authorization.

### OC-03 — Wildcard CORS on homepage (Low / P3, confirmed live; provider verification outstanding)

**Evidence:** Live response review found `Access-Control-Allow-Origin: *` on the homepage. No repository-wide wildcard rule explained that response. The only tracked wildcard CORS headers are on the public court-data handlers, `functions/api/courts.ts` and `functions/lib/international-courts.ts`.

**Changes:** Pages candidate sets static responses to `Access-Control-Allow-Origin: https://opencourts.us`. Wildcard CORS remains on public court data because it is an unauthenticated public discovery API. Other API endpoints do not emit CORS allow headers. The API does not use CORS as access control: private operations require sessions and enforce origin/CSRF checks plus resource-level permissions.

**Resolution:** The owner inspected Cloudflare Rules → Page Rules and confirmed none are configured; the Rules menu showed no Transform Rules entry. The security Pages artifact was deployed, and Production GET checks for the homepage and key routes now return exactly one `Access-Control-Allow-Origin: https://opencourts.us`. Public court-data API responses continue to use wildcard CORS. This check verifies current response behavior; Cloudflare account plan/UI may expose additional settings outside the inspected Rules pages.

### OC-04 — COOP absent (Low / P3, confirmed live)

**Evidence:** Live response review found no `Cross-Origin-Opener-Policy`. Website Google and Apple authentication currently starts through a same-origin API and full-page navigation to the provider; the native app uses a system authentication/browser flow. No Google Identity Services popup widget is loaded by the current frontend.

**Changes:** Pages candidate sets `Cross-Origin-Opener-Policy: same-origin-allow-popups`, which isolates the site while preserving popup compatibility better than `same-origin`. Google documents COOP/FedCM as a sign-in compatibility consideration ([Google Identity Services browser guidance](https://developers.google.com/identity/gsi/web/guides/supported-browsers)).

**Verification:** The owner confirmed Preview login works with the new headers. iOS system authentication and Android Trusted Web Activity sign-in were not tested during this release. If either flow fails, remove COOP rather than weakening authentication.

### OC-05 — Rate limits and upstream abuse (Moderate / P2, conditional)

**Evidence:** `functions/lib/auth.ts` enforces persistent sign-in limits (5 starts per browser per minute and 30 per requester per five minutes); it explicitly notes that Cloudflare edge rate limits are also required before public rollout. Chat posting/reporting, group discussions, game/group creation, and invitation creation have application-level per-user or per-resource limits. Public court/geocode/weather handlers call external services and do not show a general per-IP request limiter in repository code.

**Risk:** If Cloudflare edge rate-limit rules are absent, distributed requests can still consume auth/database/upstream capacity. The source tree does not contain Cloudflare account rules, so dashboard evidence is required. The owner supplied a Cloudflare Security Rules screenshot showing one active rule, `OpenCourts auth start protection`, with Block action. Its expression matches POST requests to `/api/auth/google/start`, `/api/auth/apple/start`, and `/api/auth/native/provider/challenge`; IP is the counting characteristic. The owner reports a threshold of 10 requests per 10 seconds and a 10-second mitigation duration. The screenshot showed 0 events and the account's 1/1 rule quota in use. This confirms edge limiting for these auth-start endpoints only; it does not verify callbacks, account recovery/deletion, geocoding, court/weather APIs, uploads or other public endpoints.

**Recommendation:** Keep application-level quotas; edge rules supplement them and must not be treated as authorization. Review rule events and tune carefully for shared-IP false positives. Evaluate separate edge protections for callbacks, account recovery/deletion, public geocoding/court/weather/upstream routes, media upload, and expensive discovery/search APIs. The Free plan currently shows one rate-limit rule slot, so prioritize by observed abuse and service cost.

### OC-07 — Vulnerable development-tool dependency tree (High / P1, confirmed)

**Evidence:** Before remediation, `npm audit` reported one Critical advisory for `cross-spawn` and three High advisories affecting transitive `miniflare`, `wrangler`, and `ws` packages in the lockfile. `npm audit --omit=dev` found no production dependency advisories.

**Changes:** Ran `npm audit fix` separately in the Pages and API candidate worktrees. This updated only each branch’s `package-lock.json` (including `cross-spawn`, Wrangler/Miniflare, Workerd, `undici`, and `ws`). Both candidate dependency trees now report zero advisories in full and production-only `npm audit` checks. No dependency change was applied to the canonical checkout.

**Verification:** Frontend build and API typecheck passed after the lockfile updates. Continue running audit checks in CI and review future lockfile changes; this is a dependency-tree snapshot, not a guarantee against newly disclosed advisories.

## Server-side access-control review

The reviewed route/lib code showed these controls:

- `functions/lib/auth.ts`: environment and exact-origin gates; short-lived session tokens stored as hashes; expiry/revocation and active-account checks; CSRF token checks for writes; `Origin` and Fetch Metadata checks; strict profile field allowlist and bounds. Native bearer sessions are accepted only on gated development/production origins and with native client-type sessions.
- Games: handlers resolve the signed-in actor and apply organizer, participant, invitation, group-membership and role checks in SQL predicates for reads and mutations. Group-game permissions are centralized in `functions/lib/group-game-access.ts`; game/chat access is checked at request time.
- Groups: private group operations require an active membership and role; ownership transfer/archive/edit operations constrain owner/manager identity in the database update predicate. Invitation tokens are hashed, expiring/revocable, and redemption does not bypass membership approval.
- Chats/discussions: `functions/lib/game-chat.ts` and `functions/lib/group-discussions.ts` recheck current membership, participant, role, block, lifecycle and moderation conditions before access/mutation. The reviewed code applies per-user message/report limits.
- Profiles: player endpoints require a session. Profile mutation is on the authenticated account’s own record; discovery is gated by the discoverable preference and validated bounded fields.
- D1 is accessed through server-side bindings, not directly from the mobile clients. iOS uses the API origin and native bearer session path; Android is a Trusted Web Activity scoped to the website. No database migration or native source change was needed.

This was a source review of route and helper code plus existing tests, not a property-based IDOR test across every resource/role permutation. Continue running the existing auth/groups/games/chat/discussion/player suites for any API release.

## Injection, secrets and other checks

- **SQL injection:** D1 queries in reviewed sensitive handlers use prepared statements and `.bind(...)`. Dynamic SQL fragments found in group discussion/game-chat logic are built from fixed route/action allowlists or fixed table/column choices. No user-controlled SQL fragment or confirmed SQL injection was identified.
- **XSS:** React rendering is the normal output path and escapes text. The only `innerHTML` sinks found in `src/App.tsx` and `src/GamesMapDialog.tsx` use fixed literal SVG strings, not user- or API-controlled strings. No `dangerouslySetInnerHTML`, `document.write`, `eval`, or `new Function` use was found in the scanned application source.
- **Secrets:** No tracked `.env`, private-key, certificate, or credential-file names were found. A pattern scan’s matches were in validator/test source rather than confirmed credentials. Cloudflare secret values and git-host secret scanning were not accessible, so actual dashboard bindings and full historical Git contents were not audited. Continue storing secrets only in Cloudflare secret bindings; never copy values into this repository.
- **Database exposure:** D1 binding is server-side and no D1 credentials appear in the app clients. Authorization is application-query based; do not expose a service binding or database endpoint directly to clients.
- **Existing response headers:** HSTS, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin` were reported as already present in live responses. Their correct existing configuration was not changed. HSTS remains Cloudflare-managed with the reported `max-age=2592000`; this audit does not propose changing it. No `X-XSS-Protection` setting was added.

## Changed files

| File | Change |
|---|---|
| `public/_headers` (Pages branch) | Static clickjacking protection, CSP Report-Only baseline, compatible COOP, canonical-origin CORS for static assets |
| `backend/api-worker.ts` (API branch) | Worker-wide X-Frame-Options, and missing-only nosniff/referrer headers on success/error/not-found responses |
| `tests/api-worker-security.test.ts` (API branch) | Regression tests for Worker response headers and no HSTS modification |
| `package-lock.json` (Pages and API branches) | Updated vulnerable development-tool transitive dependencies |
| `docs/SECURITY_AUDIT_2026-12-05.md` (docs branch) | This security report and rollout plan |

## Verification results

Local checks were run against these candidate source revisions (uncommitted worktree changes are not represented by the base commit IDs in the table above):

| Check | Result |
|---|---|
| Pages `npm run build` | Passed after lockfile update. Vite emitted an existing large-chunk advisory for MapLibre; build completed. |
| Pages `npm test` | 477 passed, 2 failed out of 479. The remaining failures are in `tests/social-metadata.test.ts`: the landing page now contains 3 CTA analytics events where this branch’s test expects 2, and the sitemap includes `/organize-tennis-games` where the test’s expected list omits it. The two `.wrangler` directory setup failures from the first run were resolved by creating the ignored local test directory. These failures are unrelated to changed security files. |
| API `npm run typecheck:api` | Passed after lockfile update. |
| API `npm test -- tests/api-worker-security.test.ts` | Passed: 2 tests. |
| API auth/game/group/chat/discussion focused suite | Not clean: 152 passed, 268 failed out of 420 across the selected files. A targeted example, `tests/games.test.ts -t "creates a public game"`, returned the handler’s generic 503 instead of the expected 201. Those tests call route handlers directly and do not exercise the changed Worker response wrapper; the failure needs separate investigation before treating the broad API suite as a release signal. |
| API `npm audit` and `npm audit --omit=dev` | Passed after `npm audit fix`: zero advisories in both checks. |
| Pages `npm audit` | Passed after `npm audit fix`: zero advisories. |
| Pages `npm run test:e2e` | Build passed, but browser tests could not execute in this sandbox. Chromium terminated at launch with macOS `bootstrap_check_in ... Permission denied`; 360 cases failed at launch and 14 were skipped. No browser-level CSP/COOP/auth result is claimed. |
| Pages header artifact inspection | `dist/_headers` contains the added XFO, COOP, CORS and CSP Report-Only rules. HSTS, nosniff and referrer rules were not added to Pages headers. |
| Hosted Preview / Production | Preview headers were checked and the owner confirmed login works. API and Pages security headers are deployed to Production. The owner inspected Page Rules (none configured) and the Rules menu (no Transform Rules entry). Post-deploy GET checks verified the intended headers. No database operation or native build/test was performed. |

## Remaining risks and release gates

1. CSP Report-Only observations are not centrally collected. Review browser console reports across the application and add a privacy-safe collector before considering enforcement.
2. Authentication edge rate limiting is verified active; edge controls for high-cost public APIs and media routes remain unverified.
3. The owner reports the live website and iOS app are working, including sign-in, game creation, search, chat and invitations. The Android TWA uses the live site; an installed-wrapper launch/auth check was not separately evidenced.
4. The API route test failures and existing Pages assertions/load error need triage; the focused security tests and typecheck pass, but broad suites are not fully green.

## Production release update — 2026-12-05

The owner authorized deployment of the security changes after requesting a documented backup/recovery plan. Releases were kept separate:

- **API Worker:** Deployed API-only commit `2da227b` (candidate based on Production schedule API commit `d3c2cbc`) to `opencourts-api-production`. New active version: `eadedc1e-0866-4b4e-ab87-f4105ef8595b`, at 100% on the existing `opencourts.us/api/*` route. The immediate rollback target is the prior version `8c8a44e6-f1b8-4f37-98d0-4a34355d4989`. No D1 migrations, secret edits, binding edits, route edits, or data changes occurred.
- **API post-deploy checks:** `/api/auth/me` returned 200 and Google/Apple provider readiness was true; signed-out `/api/players` returned 401; public `/api/courts` returned 200 and retained `Access-Control-Allow-Origin: *`. Responses included `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and existing HSTS `max-age=2592000`. Private auth/player responses had no ACAO. Existing per-route Referrer-Policy values were preserved.
- **Pages:** Deployed from clean `main` commit `6eff7c2` as Pages deployment `956f6b3e-a73b-499e-987c-f694512e5b5d`. Immediate rollback target: Pages deployment `aa4c6e78-8b2a-4add-ba95-ce2bf775545a` (source `875bd3d`). Owner inspection found no Page Rules and no Transform Rules entry in the Rules menu. Production GET checks for `/`, `/play-together/`, `/play-together/create.html`, `/account.html`, and `/privacy` returned 200 with one canonical ACAO value, Report-Only CSP, XFO DENY, and compatible COOP. HSTS, `nosniff`, and Referrer-Policy remained unchanged.
- **Preview acceptance:** Owner confirmed login works on Preview. Broader browser review of CSP Report-Only behavior across court/map, weather, games, groups, discussions/chats, uploads, profiles and install routes remains outstanding. There is no centralized CSP report collector.
- **Current rollback plan:** API: route 100% to version `8c8a44e6-f1b8-4f37-98d0-4a34355d4989` and leave the route attached. Pages: use the Cloudflare Pages rollback action to restore deployment `aa4c6e78-8b2a-4add-ba95-ce2bf775545a`. No data restore is part of these code-only changes.
- **Test limits:** API typecheck and focused response-header tests passed. Selected handler suites, using a temporary migration-aware local test fixture, passed 388 with 2 stale schema-fixture failures. Pages build and dependency audits passed; the full Pages run reported 481 passed, 3 stale assertions failed, and one unrelated suite load error. These results are detailed in the security release plan; no browser e2e result is claimed.

## Preview CSP follow-up — 2026-12-05

Committed only `public/_headers` as `e459c5926f5e8cc6e74fa114ecf86fb1b9036636` and advanced `feature/play-together` from `da43c112abdb1fa3ce8111f5201b709063520a84`. The Pages Preview deployment is `174323f5-936f-46de-81d7-3a1b5e54cf61` (immutable URL `https://174323f5.opencourts.pages.dev`; stable alias `https://feature-play-together.opencourts.pages.dev`). The deployment-specific hostname returned 404, so checks used the stable alias. `GET /`, `/play-together/`, and `/api/auth/me` returned HTTP 200. The homepage returned CSP Report-Only including the three observed origins, XFO DENY, COOP `same-origin-allow-popups`, canonical CORS, noindex, and the pre-existing `nosniff` and Referrer-Policy. Production, Worker, database and native clients were not changed. Central CSP collection remains unconfigured; keep the policy in Report-Only mode.

## Production CSP follow-up — 2026-12-05

Promoted the reviewed one-file CSP tuning as Pages-only commit `5dc9b12cc507ce83a446a268351574ba5934cbc6` on `main`; deployed static artifact as Pages deployment `8a6326b0-116c-4ca6-9863-f413db87aa58`. Immediate Pages rollback target is prior active deployment `956f6b3e-a73b-499e-987c-f694512e5b5d`. Production API Worker remained at version `eadedc1e-0866-4b4e-ab87-f4105ef8595b` (no API deployment). Production checks: `/`, `/play-together/`, `/account`, `/privacy`, `/terms`, and `/api/auth/me` returned HTTP 200; `/account.html` returned 308 to `/account`. The homepage returned the updated Report-Only allowlist, XFO `DENY`, COOP `same-origin-allow-popups`, canonical ACAO, existing HSTS `max-age=2592000`, `nosniff`, and `strict-origin-when-cross-origin`. No database, secret, binding, Worker, iOS, or Android store change occurred. Policy enforcement and a CSP report collector remain out of scope.
