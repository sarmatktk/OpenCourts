# OpenCourts security release and recovery plan — 2026-12-05

## Purpose and release boundaries

This plan covers the security-audit changes for OpenCourts. It keeps Cloudflare
Pages (static website), the API Worker, and database/native clients as separate
release products. Production deployment is not considered complete until each
authorized component has its own build, verification, release record, and
rollback point. HSTS, `X-Content-Type-Options`, and `Referrer-Policy` are already
configured in Production and must remain unchanged. No `X-XSS-Protection` header
will be added.

## Preserved source state and recovery anchors

- Canonical checkout: `/Users/bigdataanalalytica/Documents/OpenCourts`, branch
  `feature/ios-performance-reconciled-20261201`, HEAD
  `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`. It has user-owned staged,
  unstaged, and untracked iOS/documentation/schedule work. It was not changed,
  staged, stashed, or switched for this release preparation.
- Current Production website: Pages deployment
  `aa4c6e78-8b2a-4add-ba95-ce2bf775545a`, source `875bd3d` on `main`, URL
  `https://aa4c6e78.opencourts.pages.dev`. The later Git-triggered deployment
  `95c4a467-0021-4e13-bc7c-88466ec988a3` from docs-only commit `a2e51f6` is idle;
  the manually published `aa4c6e78` deployment is the current live rollback
  anchor. Automatic Production Pages deployment is disabled.
- Current Production API Worker: `opencourts-api-production`, 100% traffic on
  version `8c8a44e6-f1b8-4f37-98d0-4a34355d4989`, source API commit `d3c2cbc`.
  The route `opencourts.us/api/*` is attached. The exact current version, rather
  than an older pre-schedule Worker, is the rollback target so recurring
  schedule API behavior is retained.
- Production D1 `opencourts-courts` reported no pending migrations on
  2026-12-05. The security candidate contains no migration or data operation.
  Do not create or apply a migration as part of this release. No database
  export is necessary for this code/header-only change; if review later adds a
  migration, stop and follow the separate private-backup and migration approval
  process in `DEPLOYMENT_WORKFLOW.md`.
- Production baseline response headers were rechecked: homepage has wildcard
  `Access-Control-Allow-Origin`, no CSP/XFO/COOP, and retains HSTS
  `max-age=2592000`, `nosniff`, and strict-origin Referrer-Policy. `/api/auth/me`
  and `/api/courts` responses also retain HSTS and existing MIME protections.
- Security source candidates are not commits yet. Their original worktrees are
  preserved at `/private/tmp/opencourts-security-pages-20261205`,
  `/private/tmp/opencourts-security-api-20261205`, and
  `/private/tmp/opencourts-security-docs-20261205`; do not deploy from them.
  Fresh release-preview worktrees are based on current source: Pages from
  `origin/main` `a2e51f6`, API from deployed API source `d3c2cbc`. Only the
  reviewed Pages header/lockfile and API response-wrapper/test/lockfile changes
  are transferred. This avoids dropping the recurring-schedule Production
  feature flag that is absent from the older API candidate's Wrangler config.

## Rollback procedure

### Pages

1. Detect a regression through the post-deploy route/header checks or an
   owner-reported browser/auth issue.
2. In Cloudflare Dashboard → Pages → `opencourts` → Deployments, select the
   previous active deployment
   `aa4c6e78-8b2a-4add-ba95-ce2bf775545a` (source `875bd3d`) and use the
   deployment rollback action. Confirm it is active, then repeat homepage,
   affected-route, CORS, and `/api/auth/me` checks.
3. Do not delete the failed deployment or change Pages project settings while
   rolling back. Keep the API Worker route attached.

### API Worker

1. Keep `opencourts.us/api/*` attached throughout rollback.
2. From a clean checkout with the matching Production Worker config, route 100%
   traffic back to the immutable pre-security active version:

   ```sh
   npx wrangler versions deploy 8c8a44e6-f1b8-4f37-98d0-4a34355d4989@100% \
     --name opencourts-api-production --env production \
     --config backend/wrangler.jsonc
   ```

3. Confirm `wrangler deployments status` shows the rollback version at 100%,
   then check `/api/auth/me`, public court data, expected signed-out 401s, and
   the changed response headers. Do not restore an older Worker version that
   predates the recurring-schedule API.

### Data, secrets, and clients

- No SQL/data writes, schema migrations, API secret/binding edits, DNS changes,
  or native application changes are planned. Therefore the recovery action is a
  code/version rollback; it does not restore or mutate user data.
- Preserve all Production secrets, especially the Apple token-encryption key.
  Never copy, print, rotate, or reset secret values for this release.
- Website and API changes do not publish iOS or Android store binaries. If a
  client compatibility regression is reported, first roll back the responsible
  web/Worker component and leave native releases untouched.

## Ordered rollout and gates

### 1. Candidate review and test

- Confirm scoped diffs against their correct bases: Pages `a2e51f6`; API
  `d3c2cbc`. Exclude native source, D1 migrations, Worker bindings/secrets,
  scheduler/APNs Workers, and unrelated feature code.
- Pages: build the Preview artifact; inspect the generated `_headers` and route
  output. Run available unit tests, recording unrelated known failures. The
  Play Together/map, weather, group/chat, profile, and install flows must be
  exercised with Report-Only policy.
- API: run `npm run typecheck:api`, the Worker response-header regression
  tests, and auth/game/group/chat/discussion/profile suites. An initial local
  run failed because the test fixture did not apply the later D1 migration set.
  With a temporary, uncommitted test fixture overlay using the checkout's
  migrations 0041–0044 and separately maintained 0045–0048 migration sources,
  the selected suites produced 388 passed/2 failed across the selected
  auth/game/group/chat/discussion suites. The remaining failures are stale
  test fixtures: one applies only legacy migrations before asserting a column
  introduced later, and another inserts a positional notification row using
  the older column count. They are outside the security diff, but the complete
  suite still needs a reproducible current migration fixture before Production.
  Earlier audit evidence also recorded a broader 152 passed/268 failed run;
  that run is not treated as validation of this release candidate.
- Re-run `npm audit` after lockfile reconciliation. Dependency changes are
  development tooling only; do not introduce runtime dependency changes.

### 2. Preview deployment and compatibility review

- Publish a committed Pages candidate to its Preview branch; deploy the API
  candidate only to `opencourts-api-preview` with Preview config/resources.
  Never point the Preview service at Production D1/R2 or Production secrets.
- Confirm static and API success/error responses have the intended XFO and
  policy headers. Check that static responses have exactly one acceptable CORS
  origin and that public court-data API CORS remains available. Inspect
  Cloudflare response-header/Transform Rules because the Production wildcard
  may be provider-managed; a duplicate `*` plus canonical origin is a stop
  condition.
- Test Google and Apple website authentication end-to-end on hosted Preview,
  including callback/session completion. Check iOS system auth and Android
  Trusted Web Activity auth compatibility; native source stays unchanged.
- Exercise public court/map tiles, weather, analytics, games, groups,
  discussions/chats, images/uploads, account/profile, and install routes while
  observing CSP Report-Only violations. The policy is diagnostic only and
  must not be promoted to enforcement in this release.
- Confirm API auth, ownership, and authorization behavior remains unchanged;
  CORS headers are not an authorization control.

### 3. Production readiness checkpoint

Proceed only when the following are true:

1. The security Pages and API changes are committed on separate, current
   release branches and reviewed path-by-path.
2. Required typechecks and focused security/auth tests pass. Any known broad
   suite failures are explained with evidence and are not silently waived.
3. Hosted Preview checks pass, including both provider auth flows and the CORS
   header multiplicity check. If a Cloudflare Transform Rule needs adjustment,
   review and document that separate config change before deployment.
4. The exact rollback anchors in this plan are still current. Recheck Pages
   active deployment and Worker active version immediately before Production.
5. Production D1 still has no pending migrations. If this changes, stop; a
   migration needs its own explicit review, private current backup, and approval.

If a gate cannot be checked, pause the Production release and report the
specific missing evidence. Do not substitute the audit report's source review
for hosted Preview acceptance.

## Preview work completed on 2026-12-05

- The current stable Pages Preview alias is tied to the active
  `feature/play-together` branch, not arbitrary release branches. The branch
  deployment URLs for the isolated security branch returned 404, so the site
  header change was applied as a fast-forward commit based on the active branch
  rather than replacing that branch with a stale `main` snapshot. Remote branch
  head was `b619536` before this work; it now advances to `da43c11`.
- Pages commit `583e852` adds the security headers and development-tool lockfile
  remediation; `da43c11` fixes Preview header preparation so `X-Robots-Tag` and
  the security headers share one `/*` block. Pages deployment
  `c720d1fa-ea9e-4a0a-8320-367226fb5e0a` is Active and serves the stable alias.
  GET checks for `/`, `/play-together/`, `/play-together/create.html`, and
  `/account.html` confirmed the CSP remains Report-Only, XFO is `DENY`, COOP is
  `same-origin-allow-popups`, static ACAO is exactly `https://opencourts.us`,
  and existing `nosniff` and Referrer-Policy remain present. HEAD on the Pages
  alias did not show all static headers, so verification uses GET responses.
- API commit `2da227b` was deployed only to `opencourts-api-preview`, version
  `62c72871-6bc1-4b99-89b5-a73fe2f18f47`, using Preview bindings. Read-only
  `GET /api/auth/me` returned 200, XFO `DENY`, `nosniff`, and no CORS allow-origin
  header. Public `/api/courts` still returned 200 and `Access-Control-Allow-Origin: *`.
  Preview D1 reported no pending migrations. Production Worker, D1, secrets,
  and Pages remain unchanged.
- `npm audit --audit-level=low` on the current Preview branch reports zero
  vulnerabilities after the lockfile-only remediation. Its Pages build passed.
  The full Pages test run reported 481 passed and 3 failed, plus one suite load
  failure. The failures are existing mismatches: expected landing CTA count 2
  versus source count 3; expected sitemap to omit the existing
  `/organize-tennis-games` route; and release-config test still expects the
  old `build:dev` script rather than `build:frontend:preview`. The suite load
  failure references absent `functions/lib/notification-inbox` from the
  unrelated iOS performance investigation test.
- API typecheck and both new Worker security-header tests pass. The selected
  API handler suites passed 388/390 only with the current migration set applied
  in a temporary test fixture; remaining failures are stale migration/schema
  fixtures. The owner completed the hosted Preview sign-in check and confirmed
  login works, closing interactive sign-in acceptance for the tested flow.
  Browser CSP violation review across the remaining listed application flows
  and Cloudflare dashboard Transform Rule inspection remain open.

- Before the Pages Production release, a fresh `GET /` returned
  `Access-Control-Allow-Origin: *`, while the candidate static Pages rule sets
  the canonical origin. The owner inspected Cloudflare **Rules → Page Rules**;
  there were no Page Rules, and no Transform Rules entry appeared in the Rules
  menu. Preview had already returned one canonical ACAO value, so the guarded
  Pages release proceeded with a post-deploy single-value check.

### 4. Separate Production deployments

1. Deploy the reviewed static Pages artifact through
   `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets`
   from a clean `main` checkout only. Never deploy from repository root with
   `wrangler pages deploy` and never include Pages Functions.
2. Verify deployed Pages routes and response headers. If they pass, deploy the
   reviewed API commit separately with
   `npx wrangler deploy --env production --config backend/wrangler.jsonc` from
   its clean API release worktree. Do not merge API code into the Pages-only
   `main` deployment as a substitute for the Worker release.
3. Keep traffic on the attached API route; verify Worker active version and
   100% traffic. Confirm read-only endpoint responses, access-denial behavior,
   and unchanged HSTS/nosniff/referrer headers.
4. Do not deploy a CSP enforcement policy, add X-XSS-Protection, modify HSTS,
   rotate secrets, apply D1 migrations, or publish native apps in this release.

### 5. Post-deploy monitoring and record

- Repeat homepage, privacy/terms, Play Together, account, games/groups/chat,
  player discovery, and API health/auth-denial checks. Recheck exact CORS and
  security-header values and verify the new Pages and Worker versions are
  active.
- If a relevant regression appears, roll back only the affected component by
  the procedures above and verify service health again.
- Update `DEPLOYMENT_ARCHITECTURE.md`, `FRONTEND_BACKEND_SEPARATION_LOG.md`,
  and `SECURITY_AUDIT_2026-12-05.md` with commit IDs, deployment IDs, exact
  checks/results, rollback anchors, unresolved risks, and any test not run.

## Current status — December 5, 2026

The API security change is live in Production as Worker version
`eadedc1e-0866-4b4e-ab87-f4105ef8595b`, based on API-only commit `2da227b`.
Its rollback version is `8c8a44e6-f1b8-4f37-98d0-4a34355d4989`. The Pages
security change is live as deployment `956f6b3e-a73b-499e-987c-f694512e5b5d`
from clean `main` commit `6eff7c2`; its rollback deployment is
`aa4c6e78-8b2a-4add-ba95-ce2bf775545a`. The guarded static-only build passed, but
`npm run build:frontend:preview` is not a script in this repository; the
supported `CF_PAGES_BRANCH=<branch> npm run build:pages` command built
successfully. The API typecheck and two new Worker header tests passed. The
selected API suites passed 388/390 only after temporarily applying the current
migration set in the test fixture; the two remaining failures expose stale
legacy test fixtures as described above. The Pages unit suite reported 481
passed, 3 pre-existing assertion failures, and one unrelated suite load failure.
The failures are detailed in the Preview rollout section.
These test limitations remain recorded. Hosted Preview is active and the owner
confirmed login works. Post-deploy Production GET checks confirmed the
canonical ACAO value and Report-Only policy on the homepage and key routes.
Broader browser CSP Report-Only observations, iOS/Android auth smoke tests, and
Cloudflare edge rate-limit verification remain open. No CSP enforcement change
is included.

## CSP Report-Only tuning follow-up — 2026-12-05

After the owner supplied Preview console evidence showing the three observed
third-party origins and no remaining individual asset violations on the tested
homepage, the narrow CSP update was promoted separately from the Worker/API
release. Pages-only commit `5dc9b12cc507ce83a446a268351574ba5934cbc6` is on
`main`; Production Pages deployment is `8a6326b0-116c-4ca6-9863-f413db87aa58`.
Immediate Pages rollback target is prior active deployment
`956f6b3e-a73b-499e-987c-f694512e5b5d`. The guarded static build and deploy
completed. Production GET checks returned 200 for `/`, `/play-together/`,
`/account`, `/privacy`, `/terms`, and `/api/auth/me`; `/account.html` redirects
308 to `/account`. Production serves the updated Report-Only header and retains
XFO, compatible COOP, canonical CORS, HSTS `max-age=2592000`, `nosniff`, and
strict-origin Referrer-Policy. The API Worker remained at version
`eadedc1e-0866-4b4e-ab87-f4105ef8595b`; no database, secrets, bindings, or
native app changes were made. Keep CSP in Report-Only mode while reviewing
additional routes. No `Reporting-Endpoints` collector is configured, and no
CSP enforcement rollout is authorized by this follow-up.
